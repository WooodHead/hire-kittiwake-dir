import { Link } from "@tanstack/react-router";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type Locale } from "../lib/i18n";

export function MissingView({ locale, m }: { locale: Locale; m: Messages }) {
  const home = localizePath("/", locale);
  return (
    <main id="main" className="hk-shell hk-main">
      <div className="hk-empty" style={{ maxWidth: 520, margin: "40px auto" }}>
        <h1 style={{ fontSize: 28, marginBottom: 10 }}>{m.notFoundTitle}</h1>
        <p style={{ color: "var(--hk-ink-muted)", marginBottom: 20 }}>{m.notFoundHint}</p>
        <Link to="/$" params={{ _splat: home.replace(/^\//, "") }} className="hk-btn hk-btn-primary">
          {m.notFoundBack}
        </Link>
      </div>
    </main>
  );
}

export function MissingPage() {
  return (
    <main id="main" className="hk-shell hk-main">
      <div className="hk-empty" style={{ maxWidth: 520, margin: "40px auto" }}>
        <h1 style={{ fontSize: 28, marginBottom: 10 }}>Page not found</h1>
        <p style={{ color: "var(--hk-ink-muted)", marginBottom: 20 }}>
          The route you requested does not exist on HireKittiwake.
        </p>
        <a href="/" className="hk-btn hk-btn-primary">Return to directory</a>
      </div>
    </main>
  );
}
