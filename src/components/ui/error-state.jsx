/**
 * A friendly error screen, centred and read top to bottom: the message first
 * (two lines, the second in the accent colour), a short explanation, then the
 * error code drawn large with an emoji in place of its first zero (4😲4) or
 * its first "o" for words (O😴ps), and finally the way out.
 */
export default function ErrorState({ code, emoji, title, accent, text, children, as = "h1" }) {
  const Heading = as;
  const digit = code.indexOf("0");
  const zero = digit >= 0 ? digit : code.indexOf("o");
  return (
    <section className="hl-error hl-wrap" aria-labelledby="error-title">
      <Heading id="error-title">
        <span>{title}</span> <span className="hl-error__accent">{accent}</span>
      </Heading>
      {text && <p className="hl-error__text">{text}</p>}
      <p className="hl-error__art" aria-hidden="true">
        {zero < 0 ? code : (
          <>
            {code.slice(0, zero)}
            <img src={emoji} alt="" />
            {code.slice(zero + 1)}
          </>
        )}
      </p>
      <div className="hl-error__actions">{children}</div>
    </section>
  );
}
