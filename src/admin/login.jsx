import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { FiAlertTriangle, FiArrowLeft, FiCheckCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { auth, ready } from "./admin-firebase";
import { useAdmin } from "./use-admin";
import { useNoIndex } from "./use-no-index";
import { Field, Notice, PillAction, inputClass } from "./ui";
import { useCollection } from "./hooks";
import "./admin.css";

function messageFor(error) {
  switch (error.code) {
    case "auth/invalid-credential":
    case "auth/invalid-email":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "That email and password don't match. Check both and try again.";
    case "auth/too-many-requests":
      return "Too many attempts, so sign-in is paused for a few minutes. Wait, or reset your password.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    default:
      return "Couldn't sign in. Try again in a moment.";
  }
}

/** Live project covers fanned out like the tilted card in "Selected work". */
function ProjectFan() {
  const { items } = useCollection("projects");
  const covers = items.map((p) => p.thumbnail).filter(Boolean).slice(0, 3);
  // Fan out only once every cover has loaded, so no empty cards show.
  const [loaded, setLoaded] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (covers.length && loaded >= covers.length) requestAnimationFrame(() => setOpen(true));
  }, [covers.length, loaded]);

  const spread = [
    "translate(-62%, 6%) rotate(-11deg)",
    "translate(0, -4%) rotate(2deg)",
    "translate(62%, 8%) rotate(12deg)",
  ];

  return (
    <div className="adm-fan absolute inset-x-0 top-[18%] hidden h-[48%] lg:block" aria-hidden="true">
      {covers.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className="absolute top-1/2 left-1/2 -mt-[13%] -ml-[19%] aspect-[16/11] w-[38%] rounded-[24px] object-cover"
          onLoad={() => setLoaded((n) => n + 1)}
          style={{ transform: open ? spread[i] : "translate(0, 14%) rotate(0deg)", opacity: open ? 1 : 0, zIndex: i === 1 ? 2 : 1, transitionDelay: `${i * 70}ms` }}
        />
      ))}
    </div>
  );
}

export default function Login() {
  useNoIndex();
  const { status, error: accessError } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (status === "admin") return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim() || !password) { setError("Enter your email and password."); return; }
    setBusy(true);
    try {
      await ready;
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) { setError("Type your email above first, then choose “Forgot password”."); return; }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch {
      // Same message either way, so this can't reveal which emails have accounts.
    }
    setNotice("If that email has an account, a reset link is on its way. Check your inbox.");
  };

  const watchCaps = (e) => setCaps(e.getModifierState?.("CapsLock") ?? false);
  const working = busy || status === "checking";

  return (
    <main className="adm grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <section className="relative h-44 overflow-hidden bg-[var(--blue)] text-white sm:h-56 lg:h-auto">
        <span className="adm-watermark pointer-events-none absolute -bottom-[.06em] -left-[.04em] text-[27vw] lg:text-[14.5vw]" aria-hidden="true">ADMIN</span>
        <ProjectFan />
        <p className="absolute top-8 left-8 hidden max-w-[22ch] text-[28px] leading-tight font-bold tracking-[-.02em] lg:block xl:left-12 xl:top-12">
          Your portfolio, updated in minutes.
        </p>
      </section>

      <section className="flex flex-col px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
        <span className="inline-flex h-10 items-center self-start rounded-full border border-[var(--line)] px-4">
          <img src="/images/creative.svg" alt="Creative" className="h-[15px] w-auto" />
        </span>

        <form onSubmit={submit} noValidate className="mx-auto my-auto grid w-full max-w-[400px] gap-5 py-10">
          <div>
            <h1 className="text-[40px] leading-none font-bold tracking-[-.03em]">Sign in</h1>
            <p className="mt-3 text-[15px] text-[var(--muted)]">Manage the projects, graphics and testimonials on your portfolio.</p>
          </div>

          <Notice>{error || accessError}</Notice>
          {notice && (
            <p role="status" className="flex items-start gap-3 rounded-2xl border border-[#17a67340] bg-[#17a6730d] px-4 py-3 text-sm text-[#0d6b49]">
              <FiCheckCircle className="mt-0.5 flex-none" aria-hidden="true" />{notice}
            </p>
          )}

          <Field label="Email">
            <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" inputMode="email" autoFocus spellCheck={false} />
          </Field>

          <Field label="Password">
            <span className="relative block">
              <input
                type={show ? "text" : "password"}
                className={`${inputClass} pr-12`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={watchCaps}
                onKeyDown={watchCaps}
                onBlur={() => setCaps(false)}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-black/60 hover:bg-black/5 hover:text-black"
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
              >
                {show ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
              </button>
            </span>
            {caps && <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#8a5a00]"><FiAlertTriangle aria-hidden="true" /> Caps Lock is on</span>}
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <PillAction type="submit" label={status === "checking" ? "Checking access…" : busy ? "Signing in…" : "Sign in"} disabled={working} />
            <button type="button" onClick={reset} className="text-sm font-medium text-[var(--muted)] underline-offset-4 hover:text-black hover:underline">
              Forgot password?
            </button>
          </div>
        </form>

        <a href="/" className="inline-flex items-center gap-2 self-start text-sm font-medium text-[var(--muted)] hover:text-black">
          <FiArrowLeft aria-hidden="true" /> Back to portfolio
        </a>
      </section>
    </main>
  );
}
