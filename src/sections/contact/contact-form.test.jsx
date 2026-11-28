import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ContactForm from "./contact-form";

// Network calls are faked: these tests never send a real email.
const reply = (body, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) });

async function fillIn(user, { name = "Ana Silva", email = "ana@example.com", topic = "UI UX Design", message = "I need a landing page by June." } = {}) {
  await user.type(screen.getByLabelText("Name"), name);
  await user.type(screen.getByLabelText("Email"), email);
  if (topic) await user.click(screen.getByRole("button", { name: topic }));
  await user.type(screen.getByLabelText("Message"), message);
}

describe("ContactForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(() => reply({ success: true })));
  });

  it("sends the enquiry to Web3Forms with a clear subject and labelled rows", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillIn(user);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("https://api.web3forms.com/submit");
    const body = JSON.parse(options.body);
    expect(body).toMatchObject({
      subject: "New enquiry: UI UX Design from Ana Silva",
      from_name: "Keshav Divate · Portfolio",
      Name: "Ana Silva",
      email: "ana@example.com",
      "Interested in": "UI UX Design",
      Message: "I need a landing page by June.",
    });
    expect(body.access_key).toEqual(expect.any(String));
    expect(await screen.findByText("Thanks, Ana!")).toBeInTheDocument();
  });

  it("says when no topic was picked", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillIn(user, { topic: null });
    await user.click(screen.getByRole("button", { name: /send message/i }));

    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.subject).toBe("New enquiry from Ana Silva");
    expect(body["Interested in"]).toBe("Not specified");
  });

  it("keeps the message and shows an error when sending fails", async () => {
    fetch.mockImplementationOnce(() => reply({ success: false, message: "Invalid key" }));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillIn(user);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/didn't send/i);
    expect(screen.getByLabelText("Message")).toHaveValue("I need a landing page by June.");
  });

  it("does not send when the email address is invalid", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillIn(user, { email: "not-an-email" });
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(fetch).not.toHaveBeenCalled();
  });

  it("drops submissions that tick the hidden spam trap", async () => {
    const user = userEvent.setup();
    const { container } = render(<ContactForm />);
    await fillIn(user);
    container.querySelector('input[name="botcheck"]').checked = true;
    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => expect(screen.getByText("Thanks, Ana!")).toBeInTheDocument());
    expect(fetch).not.toHaveBeenCalled();
  });
});
