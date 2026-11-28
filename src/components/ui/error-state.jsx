/**
 * A friendly error screen. The error code is drawn large with an emoji in
 * place of its first zero (4😲4), or its first "o" for words (O😴ps), beside
 * a short explanation and a way out.
 */
export default function ErrorState({ code, emoji, label, title, text, children, as = "h1" }) {
  const Heading = as;
  const digit = code.indexOf("0");
  const zero = digit >= 0 ? digit : code.indexOf("o");
  return (
    <section className="hl-error hl-wrap" aria-labelledby="error-title">
      <div className="hl-error__copy">
        <p className="hl-label">{label}</p>
        <Heading id="error-title">{title}</Heading>
        <p>{text}</p>
        <div className="hl-error__actions">{children}</div>
      </div>
      <p className="hl-error__art" aria-hidden="true">
        {zero < 0 ? code : (
          <>
            {code.slice(0, zero)}
            <img src={emoji} alt="" />
            {code.slice(zero + 1)}
          </>
        )}
      </p>
    </section>
  );
}
