import { useState } from "react";
import { FaBehance, FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { person, services, socialLinks, web3formsKey } from "../../data/home-content";
import CopyEmail from "../../components/ui/copy-email";
import LocalTime from "../../components/ui/local-time";
import { Arrow } from "../../components/ui/pill-button";

const SOCIAL_ICONS = { LinkedIn: FaLinkedinIn, YouTube: FaYoutube, Behance: FaBehance, Instagram: FaInstagram, Facebook: FaFacebookF };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ENDPOINT = "https://api.web3forms.com/submit";

/**
 * A short contact form. Messages go straight to Keshav's inbox through
 * Web3Forms. Until its access key is set, sending opens the visitor's email
 * app with the message filled in instead.
 */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topics, setTopics] = useState([]);
  const [message, setMessage] = useState("");
  // idle, sending, sent, opened (email app fallback) or error
  const [status, setStatus] = useState("idle");

  const toggle = (topic) =>
    setTopics((list) => (list.includes(topic) ? list.filter((t) => t !== topic) : [...list, topic]));

  // The subject leads with what they need, so the inbox shows it at a glance.
  const subject = topics.length ? `New enquiry: ${topics.join(", ")} from ${name}` : `New enquiry from ${name}`;

  const mailto = () => {
    const body = [
      "Hi Keshav,",
      "",
      topics.length ? `I'd love your help with: ${topics.join(", ")}.` : null,
      topics.length ? "" : null,
      message,
      "",
      "Thanks,",
      name,
      email,
    ].filter((line) => line !== null).join("\n");
    return `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const send = async (event) => {
    event.preventDefault();
    if (!EMAIL.test(email) || status === "sending") return;

    if (!web3formsKey) {
      setStatus("opened");
      window.location.href = mailto();
      return;
    }

    // A hidden box only bots tick: pretend it worked and send nothing.
    if (event.currentTarget.elements.botcheck?.checked) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject,
          from_name: "Keshav Divate · Portfolio",
          // These become the rows of the email, in this order, with these labels.
          Name: name,
          email,
          "Interested in": topics.join(", ") || "Not specified",
          Message: message,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setTopics([]);
    setMessage("");
  };

  const first = name.trim().split(" ")[0];

  return (
    <section className="hl-contact hl-wrap" aria-labelledby="contact-title">
      <div className="hl-contact__head">
        <h2 id="contact-title">Let's work together</h2>
        <p>Tell me a little about your project and I'll get back to you.</p>
      </div>

      <div className="hl-contact__grid">
        {status === "sent" && (
          <div className="hl-sent" role="status">
            <h3>Thanks, {first}!</h3>
            <p>Your message is in my inbox. I'll reply to {email} soon.</p>
            <div className="hl-sent__actions">
              <button type="button" className="hl-ghost" onClick={reset}>Send another message</button>
            </div>
          </div>
        )}

        {status === "opened" && (
          <div className="hl-sent" role="status">
            <h3>Thanks, {first}!</h3>
            <p>Your email app should now be open with your message. Press send there and it will reach me.</p>
            <div className="hl-sent__actions">
              <a className="hl-play" href={mailto()}>
                <i aria-hidden="true" />
                Open email again
              </a>
              <button type="button" className="hl-ghost" onClick={reset}>Write another</button>
            </div>
          </div>
        )}

        {!["sent", "opened"].includes(status) && (
          <form className="hl-contact__form" onSubmit={send}>
            <div className="hl-contact__row">
              <label className="hl-field">
                <span>Name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              </label>
              <label className="hl-field">
                <span>Email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              </label>
            </div>

            <fieldset className="hl-field">
              <legend>I need help with <small>(optional)</small></legend>
              <div className="hl-topics">
                {services.map((service) => (
                  <button type="button" aria-pressed={topics.includes(service.name)} onClick={() => toggle(service.name)} key={service.name}>
                    {service.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="hl-field">
              <span>Message</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What are you building, and when do you need it?"
                rows={5}
                required
              />
            </label>

            <input type="checkbox" name="botcheck" className="hl-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="hl-contact__send">
              <button type="submit" className="hl-send" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send message"}
                <i aria-hidden="true"><Arrow /></i>
              </button>
              {!web3formsKey && <p>Opens your email app with this filled in.</p>}
            </div>

            {status === "error" && (
              <p className="hl-contact__error" role="alert">
                Your message didn't send. Please try again, or email me at <a href={`mailto:${person.email}`}>{person.email}</a>.
              </p>
            )}
          </form>
        )}

        <aside className="hl-contact__side" aria-labelledby="direct-title">
          <h3 id="direct-title">Prefer a direct line?</h3>
          <CopyEmail />
          <dl>
            <div>
              <dt>Phone</dt>
              <dd><a href={`tel:${person.phone.replaceAll("-", "")}`}>{person.phone}</a></dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{person.location}</dd>
            </div>
            <div>
              <dt>My time</dt>
              <dd>India · <LocalTime /></dd>
            </div>
          </dl>
          <ul>
            {socialLinks.map((link) => {
              const Icon = SOCIAL_ICONS[link.label];
              return (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    <span className="hl-contact__social">
                      {Icon && <i aria-hidden="true"><Icon /></i>}
                      {link.label}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </section>
  );
}
