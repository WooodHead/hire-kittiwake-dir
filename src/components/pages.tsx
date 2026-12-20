import { useEffect, useState, type FormEvent } from "react";
import { commercialItems, items, ossItems } from "../lib/catalog";
import { localizePath, type Locale } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { trackEvent } from "../lib/telemetry";

interface AccountOverview {
  loggedIn: boolean;
  active: boolean;
  featuredActive: boolean;
  email?: string | null;
}

export function PricingView({ locale, m }: { locale: Locale; m: Messages }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    trackEvent("pricing_view", { locale });
  }, [locale]);

  async function startCheckout(planSlug: "pro" | "featured") {
    setBusy(planSlug);
    setErr("");
    trackEvent("checkout_started", { planSlug });
    try {
      const res = await fetch("/api/account/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug }),
      });
      if (res.status === 401) {
        window.location.href = `https://windseed.app/api/account/google/start?productId=hire-kittiwake-dir&returnTo=${encodeURIComponent(window.location.href)}`;
        return;
      }
      const data = (await res.json()) as { ok?: boolean; checkoutUrl?: string; url?: string; error?: string };
      const target = data.checkoutUrl || data.url;
      if (target) {
        window.location.href = target;
        return;
      }
      setErr(data.error || "Checkout unavailable. Please retry.");
    } catch {
      setErr("Network error starting checkout.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h1>{m.pricingTitle}</h1>
            <p>{m.pricingSubtitle}</p>
          </div>
          <button
            type="button"
            className="hk-btn hk-btn-outline"
            onClick={() => {
              const back = typeof window !== "undefined" ? window.location.href : "https://hirekittiwake.windseed.app/pricing";
              window.location.href = `https://windseed.app/api/account/google/start?productId=hire-kittiwake-dir&returnTo=${encodeURIComponent(back)}`;
            }}
          >
            <i className="ri-google-line" aria-hidden="true" />
            <span>{m.navSignIn} with Google</span>
          </button>
        </div>
      </section>
      <div className="hk-shell hk-main">
        {err && <p className="hk-notice" style={{ color: "#9c3c1e", marginBottom: 16 }}>{err}</p>}
        <div className="hk-cards-2">
          <div className="hk-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="hk-badge hk-badge-copper" style={{ width: "fit-content" }}>{m.proTag}</span>
            <h2 style={{ fontSize: 22 }}>{m.proTitle}</h2>
            <div style={{ fontFamily: "var(--hk-font-mono)", fontSize: 34, fontWeight: 700, color: "var(--hk-navy)" }}>
              {m.proPrice}
            </div>
            <p style={{ margin: 0, color: "var(--hk-ink-muted)", lineHeight: 1.55 }}>{m.proDesc}</p>
            <ul style={{ margin: 0, paddingLeft: 20, color: "var(--hk-ink)", lineHeight: 1.7, fontSize: 14 }}>
              <li>{commercialItems.length} verified 2026 USD commercial rate cards</li>
              <li>{ossItems.length} active open-source recruiting repos with raw license check</li>
              <li>Headcount cliff sheet from 10 to 500 staff</li>
              <li>Free sample (10 plans) available before buying</li>
            </ul>
            <div style={{ marginTop: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="hk-btn hk-btn-primary"
                disabled={busy === "pro"}
                onClick={() => startCheckout("pro")}
              >
                {busy === "pro" ? m.loadingText : m.proCta}
              </button>
              <a href="/api/export/workbook?mode=sample" className="hk-btn hk-btn-outline">
                {m.receiptSample}
              </a>
            </div>
          </div>

          <div className="hk-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span className="hk-badge hk-badge-oss" style={{ width: "fit-content" }}>{m.featuredTag}</span>
            <h2 style={{ fontSize: 22 }}>{m.featuredTitle}</h2>
            <div style={{ fontFamily: "var(--hk-font-mono)", fontSize: 34, fontWeight: 700, color: "var(--hk-navy)" }}>
              {m.featuredPrice}
            </div>
            <p style={{ margin: 0, color: "var(--hk-ink-muted)", lineHeight: 1.55 }}>{m.featuredDesc}</p>
            <ul style={{ margin: 0, paddingLeft: 20, color: "var(--hk-ink)", lineHeight: 1.7, fontSize: 14 }}>
              <li>Priority editorial verification within 48 hours</li>
              <li>Permanent dofollow backlink without reciprocal badge</li>
              <li>Verified vendor badge & top placement in category</li>
              <li>Upgrade any auto-indexed listing with one click</li>
            </ul>
            <div style={{ marginTop: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="hk-btn hk-btn-navy"
                disabled={busy === "featured"}
                onClick={() => startCheckout("featured")}
              >
                {busy === "featured" ? m.loadingText : m.featuredCta}
              </button>
              <a href={localizePath("/submit", locale)} className="hk-btn hk-btn-outline">
                {m.navSubmit}
              </a>
            </div>
          </div>
        </div>
        <p className="hk-notice" style={{ marginTop: 22 }}>{m.footerNotice}</p>
      </div>
    </main>
  );
}

export function ExportView({ locale, m }: { locale: Locale; m: Messages }) {
  const [account, setAccount] = useState<AccountOverview | null>(null);
  const [headcount, setHeadcount] = useState(50);
  const [jobs, setJobs] = useState(8);
  const [seats, setSeats] = useState(5);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");

  useEffect(() => {
    fetch("/api/account/overview")
      .then((r) => (r.ok ? (r.json() as Promise<AccountOverview>) : null))
      .then((d) => setAccount(d))
      .catch(() => undefined);
  }, []);

  const qs = `headcount=${headcount}&jobs=${jobs}&seats=${seats}&cycle=${cycle}`;

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{m.exportTitle}</h1>
          <p>{m.exportSubtitle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-panel" style={{ maxWidth: 680 }}>
          <div className="hk-inline-controls" style={{ marginBottom: 20 }}>
            <label className="hk-ctrl">
              <span>{m.bandLabel}</span>
              <span className="hk-select-wrap">
                <select className="hk-select" value={headcount} onChange={(e) => setHeadcount(Number(e.target.value))}>
                  {[10, 25, 50, 100, 250, 500].map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </span>
            </label>
            <label className="hk-ctrl">
              <span>{m.jobsLabel}</span>
              <span className="hk-select-wrap">
                <select className="hk-select" value={jobs} onChange={(e) => setJobs(Number(e.target.value))}>
                  {[1, 2, 4, 8, 12, 20, 40].map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </span>
            </label>
            <label className="hk-ctrl">
              <span>{m.seatsLabel}</span>
              <span className="hk-select-wrap">
                <select className="hk-select" value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                  {[1, 2, 3, 5, 8, 15, 25].map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </span>
            </label>
            <label className="hk-ctrl">
              <span>{m.filterModel}</span>
              <span className="hk-select-wrap">
                <select className="hk-select" value={cycle} onChange={(e) => setCycle(e.target.value as "annual" | "monthly")}>
                  <option value="annual">{m.billingAnnual}</option>
                  <option value="monthly">{m.billingMonthly}</option>
                </select>
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </span>
            </label>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a href={`/api/export/workbook?mode=sample&${qs}`} className="hk-btn hk-btn-outline">
              {m.receiptSample}
            </a>
            {account?.active ? (
              <a
                href={`/api/export/workbook?mode=pro&${qs}`}
                className="hk-btn hk-btn-primary"
                onClick={() => trackEvent("export_download", { headcount })}
              >
                {m.receiptCta}
              </a>
            ) : (
              <a href={localizePath("/pricing", locale)} className="hk-btn hk-btn-primary">
                {m.proCta}
              </a>
            )}
          </div>
          <p className="hk-notice" style={{ marginTop: 18 }}>{m.footerNotice}</p>
        </div>
      </div>
    </main>
  );
}

export function SubmitView({ locale, m }: { locale: Locale; m: Messages }) {
  const [toolName, setToolName] = useState("");
  const [website, setWebsite] = useState("");
  const [category, setCategory] = useState("core-ats");
  const [summary, setSummary] = useState("");
  const [pricingModel, setPricingModel] = useState("commercial");
  const [startingPrice, setStartingPrice] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [tier, setTier] = useState<"free" | "featured">("free");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [refId, setRefId] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolName,
          website,
          category,
          summary,
          pricingModel,
          startingPrice,
          contactEmail,
          tier,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; id?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        return;
      }
      setRefId(data.id || "");
      setStatus("done");
      trackEvent("vendor_submitted", { tier });
    } catch {
      setStatus("error");
    }
  }

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{m.submitTitle}</h1>
          <p>{m.submitSubtitle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-panel" style={{ maxWidth: 680 }}>
          {status === "done" ? (
            <div>
              <h2 style={{ fontSize: 20, marginBottom: 8 }}>Submission received ({refId})</h2>
              <p style={{ color: "var(--hk-ink-muted)", marginBottom: 16 }}>
                {tier === "featured"
                  ? "Complete your $29 priority verification on the Pricing page to start 48-hour review."
                  : "Your free listing is queued for standard review (14-21 days)."}
              </p>
              {tier === "featured" && (
                <a href={localizePath("/pricing", locale)} className="hk-btn hk-btn-primary">
                  {m.featuredCta}
                </a>
              )}
            </div>
          ) : (
            <form onSubmit={onSubmit} className="hk-form">
              <div className="hk-field">
                <label htmlFor="hk-sub-name">Product Name</label>
                <input id="hk-sub-name" required className="hk-input" value={toolName} onChange={(e) => setToolName(e.target.value)} />
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-url">Official HTTPS URL</label>
                <input id="hk-sub-url" type="url" required placeholder="https://" className="hk-input" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-cat">Category</label>
                <span className="hk-select-wrap">
                  <select id="hk-sub-cat" className="hk-select" style={{ width: "100%" }} value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="core-ats">{m.catCoreAts}</option>
                    <option value="agency-crm">{m.catAgencyCrm}</option>
                    <option value="sourcing-outreach">{m.catSourcing}</option>
                    <option value="assessment-testing">{m.catAssessment}</option>
                    <option value="interview-ops">{m.catInterviewOps}</option>
                    <option value="oss-self-hosted">{m.catOss}</option>
                  </select>
                  <i className="ri-arrow-down-s-line" aria-hidden="true" />
                </span>
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-model">{m.filterModel}</label>
                <span className="hk-select-wrap">
                  <select id="hk-sub-model" className="hk-select" style={{ width: "100%" }} value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
                    <option value="commercial">Commercial USD</option>
                    <option value="freemium">Freemium</option>
                    <option value="oss">Open Source</option>
                    <option value="quote">Custom Quote</option>
                  </select>
                  <i className="ri-arrow-down-s-line" aria-hidden="true" />
                </span>
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-price">Starting Price (optional)</label>
                <input id="hk-sub-price" placeholder="$99/mo or MIT license" className="hk-input" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} />
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-sum">Short Summary</label>
                <textarea id="hk-sub-sum" required minLength={10} rows={3} className="hk-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} />
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-email">Work Email</label>
                <input id="hk-sub-email" type="email" required className="hk-input" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
              <div className="hk-field">
                <label htmlFor="hk-sub-tier">Review Tier</label>
                <span className="hk-select-wrap">
                  <select id="hk-sub-tier" className="hk-select" style={{ width: "100%" }} value={tier} onChange={(e) => setTier(e.target.value as "free" | "featured")}>
                    <option value="free">Free standard queue (nofollow, 14-21 days)</option>
                    <option value="featured">Featured verification ($29 one-time, dofollow, 48h)</option>
                  </select>
                  <i className="ri-arrow-down-s-line" aria-hidden="true" />
                </span>
              </div>
              {status === "error" && <p style={{ color: "#9c3c1e", margin: 0, fontSize: 13 }}>Please verify all fields and try again.</p>}
              <button type="submit" className="hk-btn hk-btn-primary" disabled={status === "saving"}>
                {status === "saving" ? m.loadingText : tier === "featured" ? m.featuredCta : "Submit Free Listing"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export function AccountView({ locale, m }: { locale: Locale; m: Messages }) {
  const [account, setAccount] = useState<AccountOverview | null>(null);

  useEffect(() => {
    fetch("/api/account/overview")
      .then((r) => (r.ok ? (r.json() as Promise<AccountOverview>) : null))
      .then((d) => setAccount(d))
      .catch(() => undefined);
  }, []);

  async function signOut() {
    await fetch("/api/account/logout", { method: "POST" });
    setAccount({ loggedIn: false, active: false, featuredActive: false });
  }

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{m.accountTitle}</h1>
          <p>{m.accountSubtitle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-panel" style={{ maxWidth: 560 }}>
          {!account?.loggedIn ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ margin: 0, color: "var(--hk-ink-muted)" }}>
                Sign in with Google via Windseed to access purchased Excel workbooks and saved hiring presets.
              </p>
              <a
                href={`https://windseed.app/api/account/google/start?productId=hire-kittiwake-dir&returnTo=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "https://hirekittiwake.windseed.app/account")}`}
                className="hk-btn hk-btn-primary"
                style={{ width: "fit-content" }}
              >
                {m.navSignIn} with Google
              </a>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div><strong>Email:</strong> {account.email || "—"}</div>
              <div><strong>Pro Excel Workbook:</strong> {account.active ? "Unlocked" : "Not purchased"}</div>
              <div><strong>Featured Vendor Credit:</strong> {account.featuredActive ? "Active" : "None"}</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
                <a href={localizePath("/export", locale)} className="hk-btn hk-btn-primary">{m.navExport}</a>
                <button type="button" className="hk-btn hk-btn-outline" onClick={signOut}>{m.navSignOut}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export function LegalView({
  kind,
  m,
}: {
  kind: "privacy" | "terms" | "refund" | "media-credits";
  m: Messages;
}) {
  const title =
    kind === "privacy"
      ? m.privacy
      : kind === "terms"
        ? m.terms
        : kind === "refund"
          ? m.refund
          : m.mediaCredits;

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{title}</h1>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-panel hk-guide-prose">
          {kind === "privacy" && (
            <>
              <p>HireKittiwake stores only essential account identifiers (via Windseed Google Sign-In), user-submitted software listings, and aggregate anonymous traffic metrics to improve pricing coverage.</p>
              <p>We never sell email addresses or recruitment dataset inputs to third parties.</p>
            </>
          )}
          {kind === "terms" && (
            <>
              <p>{m.footerNotice}</p>
              <p>Commercial prices listed on HireKittiwake are transcribed from publicly accessible vendor pricing pages and remain subject to vendor updates and negotiated enterprise terms.</p>
            </>
          )}
          {kind === "refund" && (
            <>
              <p>One-time Pro Excel Workbook ($12) purchases are digital downloads. If a file fails to open or contains verified formula errors we cannot resolve within 5 business days, contact support via the Feedback button for a full refund.</p>
              <p>Featured vendor verification fees ($29) are refunded if a submitted tool is rejected during editorial review.</p>
            </>
          )}
          {kind === "media-credits" && (
            <>
              <p>All {items.length} product logos and homepage preview captures belong to their respective software publishers and are cached locally strictly for factual directory identification and price comparison.</p>
              <p>No generative image tools or decorative stock photos are used for product listings. Publishers may request updated captures via Feedback.</p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
