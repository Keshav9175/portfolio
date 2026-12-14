import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiArrowDown, FiArrowLeft, FiArrowRight, FiArrowUp, FiArrowUpRight, FiCheck, FiTrash2, FiUploadCloud, FiX } from "react-icons/fi";
import { checkImage } from "./admin-firebase";
import { ToastContext, useToast } from "./hooks";

/* ---------- Form controls ---------- */

export const inputClass = "w-full rounded-2xl border border-[var(--line-strong)] bg-white px-4 py-3 text-base outline-none md:text-[15px] transition placeholder:text-black/40 hover:border-black/40 focus:border-[var(--blue)] focus:ring-4 focus:ring-[#0a37ff]/15 disabled:bg-black/5";

const BUTTON = "inline-flex flex-none items-center justify-center gap-2 rounded-full text-sm font-medium transition-[background-color,border-color,color,transform] active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";
const VARIANTS = {
  primary: "bg-[var(--ink)] text-white hover:bg-black/80",
  secondary: "border border-[var(--line-strong)] bg-white hover:border-[var(--ink)]",
  ghost: "text-black/70 hover:bg-black/[.06] hover:text-black",
  danger: "bg-[var(--danger)] text-white hover:bg-[#a51d14]",
};
// Sizes live here, not in className, so two height or padding classes never compete.
// "touch" is 44px tall on phones, so it is easy to tap, and compact (like xs) from md up.
const SIZES = { md: "h-11 px-5", sm: "h-9 px-4", xs: "h-8 px-3", touch: "h-11 px-4 md:h-8 md:px-3" };
const ICON_ONLY = { md: "h-11 w-11", sm: "h-9 w-9", xs: "h-8 w-8", touch: "h-11 w-11 md:h-8 md:w-8" };

export function Button({ variant = "secondary", size = "md", icon: Icon, children, className = "", to, href, ...props }) {
  const cls = `${BUTTON} ${children ? SIZES[size] : ICON_ONLY[size]} ${VARIANTS[variant]} ${className}`;
  const body = <>{Icon && <Icon className="h-[18px] w-[18px] flex-none" aria-hidden="true" />}{children}</>;
  if (to) return <Link to={to} className={cls} {...props}>{body}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{body}</a>;
  return <button type="button" className={cls} {...props}>{body}</button>;
}

/** The portfolio's black "label + round arrow" pair, for the main action on a screen. */
export function PillAction({ label, to, light = false, type = "button", ...props }) {
  const cls = `adm-pill${light ? " adm-pill--light" : ""}`;
  const body = (
    <>
      <span className="adm-pill__label">{label}</span>
      <span className="adm-pill__arrow"><FiArrowUpRight aria-hidden="true" /></span>
    </>
  );
  if (to) return <Link to={to} className={cls} {...props}>{body}</Link>;
  return <button type={type} className={cls} {...props}>{body}</button>;
}

export function Field({ label, hint, error, children, optional = false }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between gap-3 text-sm font-medium">
        {label}
        {optional && <span className="text-xs font-normal text-[var(--muted)]">Optional</span>}
      </span>
      {children}
      {error
        ? <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[var(--danger)]"><FiAlertCircle aria-hidden="true" />{error}</span>
        : hint && <span className="mt-1.5 block text-[13px] text-[var(--muted)]">{hint}</span>}
    </label>
  );
}

/** An error shown inside the page, with what to do next. */
export function Notice({ children, onClose }) {
  if (!children) return null;
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-[#c8261c40] bg-[#c8261c0d] px-4 py-3 text-sm text-[#8d1a12]">
      <FiAlertCircle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
      <span className="flex-1">{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="-m-1 rounded-full p-1 opacity-70 hover:opacity-100" aria-label="Dismiss">
          <FiX aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/* ---------- Page structure ---------- */

export function PageHeader({ title, count, description, children }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="flex items-center gap-3 text-[32px] font-bold leading-tight tracking-[-.02em] md:text-[40px]">
          {title}
          {count != null && <span className="rounded-full border border-[var(--line-strong)] px-3 py-0.5 text-base font-medium tracking-normal">{count}</span>}
        </h1>
        {description && <p className="mt-2 max-w-[60ch] text-[15px] text-[var(--muted)]">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

/** What to do when a section has nothing in it yet. */
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] border border-dashed border-[var(--line-strong)] bg-white/60 px-6 py-14 text-center">
      {Icon && <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-[var(--ink)] text-white"><Icon className="h-6 w-6" aria-hidden="true" /></span>}
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-[46ch] text-[15px] text-[var(--muted)]">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "", light = false }) {
  return <div className={`adm-skeleton${light ? " adm-skeleton--light" : ""} ${className}`} aria-hidden="true" />;
}

/* ---------- Actions ---------- */

/** Delete with a second, explicit click instead of a browser pop-up. */
export function ConfirmDelete({ onConfirm, what, compact = false }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!asking || busy) return undefined;
    const timer = window.setTimeout(() => setAsking(false), 5000);
    return () => window.clearTimeout(timer);
  }, [asking, busy]);

  if (!asking) {
    return compact
      ? <button type="button" className="grid h-11 w-11 flex-none place-items-center rounded-full text-black/60 md:h-9 md:w-9 transition hover:bg-[#c8261c14] hover:text-[var(--danger)]" onClick={() => setAsking(true)} aria-label={`Delete ${what}`}><FiTrash2 aria-hidden="true" /></button>
      : <Button variant="ghost" icon={FiTrash2} onClick={() => setAsking(true)} aria-label={`Delete ${what}`}>Delete</Button>;
  }

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setAsking(false);
    }
  };

  return (
    <span className="inline-flex flex-none items-center gap-0.5 rounded-full bg-[#c8261c0f] p-0.5" role="group" aria-label={`Confirm deleting ${what}`}>
      <Button variant="danger" size={compact ? "touch" : "sm"} onClick={confirm} disabled={busy} autoFocus>{busy ? "Deleting…" : "Delete"}</Button>
      <Button variant="ghost" size={compact ? "touch" : "sm"} onClick={() => setAsking(false)} disabled={busy}>Keep</Button>
    </span>
  );
}

export function MoveButtons({ index, count, onMove, label, across = false }) {
  const cls = "grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] bg-white text-black/70 transition hover:border-[var(--ink)] hover:text-black disabled:opacity-30 disabled:hover:border-[var(--line)] md:h-8 md:w-8";
  const [Earlier, Later] = across ? [FiArrowLeft, FiArrowRight] : [FiArrowUp, FiArrowDown];
  return (
    <div className={`flex flex-none gap-1 ${across ? "" : "flex-col"}`}>
      <button type="button" className={cls} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${label} earlier`}><Earlier aria-hidden="true" /></button>
      <button type="button" className={cls} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${label} later`}><Later aria-hidden="true" /></button>
    </div>
  );
}

/* ---------- Images ---------- */

/** Words for a mouse ("drop or click") or for a touch screen ("tap"), whichever the device has. */
export function Touch({ mouse, touch }) {
  return (
    <>
      <span className="[@media(hover:none)]:hidden">{mouse}</span>
      <span className="hidden [@media(hover:none)]:inline">{touch}</span>
    </>
  );
}

/** Click to pick, or drag files onto it. Images by default; pass accept and check for other files. */
export function Dropzone({ onFiles, multiple = false, disabled = false, className = "", children, accept = "image/*", check = checkImage }) {
  const [over, setOver] = useState(false);
  const toast = useToast();

  const take = (list) => {
    const files = [...list];
    const bad = files.map(check).find(Boolean);
    if (bad) { toast(bad, "error"); return; }
    if (files.length) onFiles(multiple ? files : [files[0]]);
  };

  // Callers may set their own display (grid, inline-flex); otherwise it is a block.
  const display = /(^|\s)(block|inline-block|flex|inline-flex|grid)(\s|$)/.test(className) ? "" : "block ";

  return (
    <label
      data-over={over}
      className={`adm-drop ${display}cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-[var(--focus)] ${disabled ? "pointer-events-none opacity-60" : ""} ${className}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) take(e.dataTransfer.files); }}
    >
      {children}
      <input type="file" accept={accept} multiple={multiple} disabled={disabled} className="sr-only" onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
    </label>
  );
}

/** Shows the current image, or the newly chosen one, with drop-to-replace. */
export function ImageField({ label, url, file, onFile, hint, aspect = "aspect-[16/10]", optional = false, onClear }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : url), [file, url]);
  useEffect(() => () => { if (file) URL.revokeObjectURL(preview); }, [file, preview]);

  return (
    <div>
      <span className="mb-2 flex items-baseline justify-between text-sm font-medium">
        {label}
        {optional && <span className="text-xs font-normal text-[var(--muted)]">Optional</span>}
      </span>
      <Dropzone onFiles={([f]) => onFile(f)} className={`group relative overflow-hidden rounded-[22px] border-2 border-dashed border-[var(--line-strong)] bg-[#faf9f7] ${aspect}`}>
        {preview ? (
          <>
            <img src={preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
              <FiUploadCloud aria-hidden="true" /> <Touch mouse="Drop or click to replace" touch="Tap to replace" />
            </span>
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
            <FiUploadCloud className="h-7 w-7 text-black/50" aria-hidden="true" />
            <span className="text-sm font-medium"><Touch mouse="Drop an image or click to choose" touch="Tap to choose an image" /></span>
            <span className="text-xs text-[var(--muted)]">PNG, JPG, WEBP or SVG, up to 25 MB</span>
          </span>
        )}
      </Dropzone>
      <div className="mt-1.5 flex items-center justify-between gap-3 text-[13px] text-[var(--muted)]">
        <span className="min-w-0 break-words">{file ? `${file.name} uploads when you save` : hint}</span>
        {(file || (optional && url)) && onClear && (
          <button type="button" className="-my-3 flex-none py-3 font-medium text-black underline-offset-4 hover:underline" onClick={onClear}>
            {file ? "Undo" : "Remove"}
          </button>
        )}
      </div>
    </div>
  );
}

export function Progress({ value, label }) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-sm" role="status">
      <span className="h-1.5 w-24 flex-none overflow-hidden md:w-32 rounded-full bg-black/10">
        <span className="block h-full rounded-full bg-[var(--blue)] transition-[width]" style={{ width: `${Math.round(value * 100)}%` }} />
      </span>
      {label}
    </div>
  );
}

/* ---------- Toasts ---------- */

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const id = useRef(0);

  const toast = useCallback((text, tone = "success") => {
    const key = ++id.current;
    setToasts((list) => [...list.slice(-2), { key, text, tone }]);
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.key !== key)), tone === "error" ? 7000 : 3500);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 md:inset-x-auto md:right-6 md:bottom-6 md:items-end" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.key} className="adm-toast pointer-events-auto flex max-w-md items-center gap-3 rounded-[24px] bg-[var(--ink)] py-2.5 pr-5 pl-2.5 text-sm text-white shadow-[0_16px_40px_-12px_rgba(0,0,0,.45)]">
            <span className={`grid h-7 w-7 flex-none place-items-center rounded-full ${t.tone === "error" ? "bg-[var(--danger)]" : "bg-[var(--lime)] text-[var(--ink)]"}`}>
              {t.tone === "error" ? <FiAlertCircle aria-hidden="true" /> : <FiCheck aria-hidden="true" />}
            </span>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
