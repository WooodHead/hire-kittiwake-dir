import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BUDGET_SCENARIOS,
  COMPARE_PAIRS,
  GUIDES,
  type BudgetScenario,
  type ComparePair,
} from "../data/collections";
import {
  bySlug,
  commercialItems,
  computeMedianMonthly,
  estimateMonthlyCost,
  items,
  safeExternalHref,
  type HiringInputs,
} from "../lib/catalog";
import { localizePath, type Locale } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { formatCurrency, formatScaleSummary, formatUnitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface GuideContent {
  slug: string;
  title: string;
  summary: string;
  publishedDate: string;
  sections: Array<{
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    table?: { headers: string[]; rows: string[][] };
  }>;
  faqs?: Array<{ q: string; a: string }>;
  sources?: Array<{ label: string; url: string }>;
}

const GUIDE_LOADERS: Record<string, () => Promise<GuideContent>> = {
  "ats-headcount-and-seat-pricing-cliffs-2026:en": () =>
    import("../data/guides/ats-headcount-and-seat-pricing-cliffs-2026.en.json").then((x) => x.default as GuideContent),
  "ats-headcount-and-seat-pricing-cliffs-2026:zh": () =>
    import("../data/guides/ats-headcount-and-seat-pricing-cliffs-2026.zh.json").then((x) => x.default as GuideContent),
  "agency-recruiting-crm-and-sourcing-tco-2026:en": () =>
    import("../data/guides/agency-recruiting-crm-and-sourcing-tco-2026.en.json").then((x) => x.default as GuideContent),
  "agency-recruiting-crm-and-sourcing-tco-2026:zh": () =>
    import("../data/guides/agency-recruiting-crm-and-sourcing-tco-2026.zh.json").then((x) => x.default as GuideContent),
  "skills-assessment-and-interview-ops-budget-2026:en": () =>
    import("../data/guides/skills-assessment-and-interview-ops-budget-2026.en.json").then((x) => x.default as GuideContent),
  "skills-assessment-and-interview-ops-budget-2026:zh": () =>
    import("../data/guides/skills-assessment-and-interview-ops-budget-2026.zh.json").then((x) => x.default as GuideContent),
  "open-source-ats-and-self-hosted-hiring-guide-2026:en": () =>
    import("../data/guides/open-source-ats-and-self-hosted-hiring-guide-2026.en.json").then((x) => x.default as GuideContent),
  "open-source-ats-and-self-hosted-hiring-guide-2026:zh": () =>
    import("../data/guides/open-source-ats-and-self-hosted-hiring-guide-2026.zh.json").then((x) => x.default as GuideContent),
};

export function ToolDetailView({ slug, locale, m }: { slug: string; locale: Locale; m: Messages }) {
  const tool = bySlug.get(slug);
  const [headcount, setHeadcount] = useState(50);
  const [activeJobs, setActiveJobs] = useState(8);
  const [hiringSeats, setHiringSeats] = useState(5);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");

  useEffect(() => {
    if (tool) trackEvent("tool_opened", { slug: tool.slug });
  }, [tool]);

  if (!tool) return null;

  const est = estimateMonthlyCost(tool, { headcount, activeJobs, hiringSeats, cycle, monthlyCandidates: activeJobs * 6 });
  const related = items.filter((it) => it.cat === tool.cat && it.slug !== tool.slug).slice(0, 6);

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell" style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <img
            src={`/media/logos/${tool.slug}.png`}
            alt=""
            width={52}
            height={52}
            className="hk-logo"
            style={{ width: 52, height: 52 }}
          />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
              <h1>{tool.name}</h1>
              {tool.model === "oss" ? (
                <span className="hk-badge hk-badge-oss">{tool.license || m.badgeOss}</span>
              ) : tool.rate && tool.rate.unit !== "quote" ? (
                <span className="hk-badge hk-badge-verified">{m.badgeVerified}</span>
              ) : (
                <span className="hk-badge hk-badge-quote">{m.badgeQuote}</span>
              )}
            </div>
            <p>{tool.desc}</p>
          </div>
        </div>
      </section>

      <div className="hk-shell hk-main">
        <div className="hk-detail-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="hk-panel" style={{ padding: 0, overflow: "hidden" }}>
              <img
                src={`/media/previews/${tool.slug}.jpg`}
                alt={`${tool.name} homepage preview`}
                style={{ width: "100%", display: "block", aspectRatio: "16 / 9", objectFit: "cover", objectPosition: "top center" }}
              />
            </div>

            {tool.rate && (
              <div className="hk-panel">
                <h2 style={{ fontSize: 19, marginBottom: 12 }}>{m.detailRateCard}</h2>
                <div className="hk-table-wrap">
                  <table className="hk-table">
                    <tbody>
                      <tr><th>{m.colPlan}</th><td>{tool.rate.planName}</td></tr>
                      <tr><th>{m.colModel}</th><td>{formatUnitLabel(tool.rate.unit, locale)}</td></tr>
                      <tr><th>{m.billingAnnual}</th><td>{tool.rate.annualMonthly > 0 ? `${formatCurrency(tool.rate.annualMonthly)}/mo` : m.freeSelfHost}</td></tr>
                      <tr><th>{m.billingMonthly}</th><td>{tool.rate.monthlyRate > 0 ? `${formatCurrency(tool.rate.monthlyRate)}/mo` : m.freeSelfHost}</td></tr>
                      <tr><th>{m.detailVerified}</th><td>{tool.rate.verifiedDate}</td></tr>
                      <tr><th>Notes</th><td>{tool.rate.note}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tool.cliffNote && (
              <div className="hk-panel">
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>{m.detailCliffNote}</h2>
                <p style={{ margin: 0, color: "var(--hk-ink-muted)", lineHeight: 1.6 }}>{tool.cliffNote}</p>
              </div>
            )}
          </div>

          <aside className="hk-receipt">
            <div className="hk-receipt-title">{m.receiptTitle}</div>
            <div className="hk-inline-controls">
              <label className="hk-ctrl">
                <span>{m.staffUnit}</span>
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
                  <select className="hk-select" value={activeJobs} onChange={(e) => setActiveJobs(Number(e.target.value))}>
                    {[1, 2, 4, 8, 12, 20, 40].map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                  <i className="ri-arrow-down-s-line" aria-hidden="true" />
                </span>
              </label>
              <label className="hk-ctrl">
                <span>{m.seatsLabel}</span>
                <span className="hk-select-wrap">
                  <select className="hk-select" value={hiringSeats} onChange={(e) => setHiringSeats(Number(e.target.value))}>
                    {[1, 2, 3, 5, 8, 15, 25].map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                  <i className="ri-arrow-down-s-line" aria-hidden="true" />
                </span>
              </label>
            </div>
            <div className="hk-cycle-toggle" style={{ width: "fit-content" }}>
              <button type="button" data-active={cycle === "annual" ? "true" : undefined} onClick={() => setCycle("annual")}>{m.billingAnnual}</button>
              <button type="button" data-active={cycle === "monthly" ? "true" : undefined} onClick={() => setCycle("monthly")}>{m.billingMonthly}</button>
            </div>
            <div className="hk-receipt-row" style={{ paddingTop: 8, borderTop: "1px solid var(--hk-border)" }}>
              <span>{m.colEstimate}</span>
              <span className="hk-receipt-num-lg">
                {tool.model === "oss" ? m.freeSelfHost : est !== null ? `${formatCurrency(est)}/mo` : m.customQuote}
              </span>
            </div>
            <div className="hk-receipt-actions">
              <a href={safeExternalHref(tool.url)} target="_blank" rel="nofollow noopener noreferrer" className="hk-btn hk-btn-primary">
                {m.detailWebsite}
              </a>
              <a href={safeExternalHref(tool.pricingUrl)} target="_blank" rel="nofollow noopener noreferrer" className="hk-btn hk-btn-outline hk-btn-sm">
                {m.detailPricing}
              </a>
              {tool.repo && (
                <a href={safeExternalHref(`https://github.com/${tool.repo}`)} target="_blank" rel="nofollow noopener noreferrer" className="hk-btn hk-btn-outline hk-btn-sm">
                  {m.detailRepo} ({tool.stars ?? 0} ★)
                </a>
              )}
              <a href={`${localizePath("/submit", locale)}?claim=${encodeURIComponent(tool.slug)}`} className="hk-btn hk-btn-outline hk-btn-sm">
                {m.discoveryClaim}
              </a>
            </div>
          </aside>
        </div>

        <section className="hk-section">
          <div className="hk-section-head">
            <h2>{m.detailAlternatives}</h2>
          </div>
          <div className="hk-cards-3">
            {related.map((it) => (
              <Link key={it.slug} to="/$" params={{ _splat: localizePath(`/tools/${it.slug}`, locale).replace(/^\//, "") }} className="hk-link-card">
                <strong style={{ color: "var(--hk-navy)", fontSize: 15 }}>{it.name}</strong>
                <span style={{ fontSize: 13, color: "var(--hk-ink-muted)" }}>{it.desc}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export function CompareHubView({ locale, m, idsParam }: { locale: Locale; m: Messages; idsParam?: string }) {
  const isZh = locale === "zh";
  const selectedSlugs = useMemo(
    () => (idsParam ? idsParam.split(",").map((x) => x.trim()).filter((x) => bySlug.has(x)).slice(0, 3) : []),
    [idsParam],
  );
  const input: HiringInputs = { headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "annual", monthlyCandidates: 48 };

  useEffect(() => {
    trackEvent("compare_opened", { count: selectedSlugs.length });
  }, [selectedSlugs.length]);

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{m.compareTitle}</h1>
          <p>{m.compareSubtitle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        {selectedSlugs.length > 0 && (
          <div className="hk-panel" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 19, marginBottom: 12 }}>Custom Comparison (50 staff · 8 jobs · 5 seats)</h2>
            <div className="hk-table-wrap">
              <table className="hk-table">
                <thead>
                  <tr>
                    <th>{m.colTool}</th>
                    <th>{m.colModel}</th>
                    <th>{m.colPlan}</th>
                    <th>{m.colEstimate}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSlugs.map((sl) => {
                    const it = bySlug.get(sl)!;
                    const est = estimateMonthlyCost(it, input);
                    return (
                      <tr key={sl}>
                        <td><strong>{it.name}</strong></td>
                        <td>{formatUnitLabel(it.rate?.unit || (it.model === "oss" ? "open_source" : "quote"), locale)}</td>
                        <td>{it.rate?.planName || "—"}</td>
                        <td style={{ fontFamily: "var(--hk-font-mono)", fontWeight: 700 }}>
                          {it.model === "oss" ? m.freeSelfHost : est !== null ? `${formatCurrency(est)}/mo` : m.customQuote}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="hk-cards-3">
          {COMPARE_PAIRS.map((p) => (
            <Link
              key={p.slug}
              to="/$"
              params={{ _splat: localizePath(`/compare/${p.slug}`, locale).replace(/^\//, "") }}
              className="hk-link-card"
            >
              <strong style={{ color: "var(--hk-navy)", fontSize: 15 }}>{isZh ? p.titleZh : p.titleEn}</strong>
              <span style={{ fontSize: 12, color: "var(--hk-copper)", fontWeight: 600 }}>10 → 500 staff matrix</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

export function ComparePairView({ pair, locale, m }: { pair: ComparePair; locale: Locale; m: Messages }) {
  const isZh = locale === "zh";
  const a = bySlug.get(pair.left);
  const b = bySlug.get(pair.right);
  const bands = [
    { headcount: 10, activeJobs: 2, hiringSeats: 2 },
    { headcount: 25, activeJobs: 4, hiringSeats: 3 },
    { headcount: 50, activeJobs: 8, hiringSeats: 5 },
    { headcount: 100, activeJobs: 15, hiringSeats: 8 },
    { headcount: 250, activeJobs: 25, hiringSeats: 15 },
    { headcount: 500, activeJobs: 40, hiringSeats: 25 },
  ];

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{isZh ? pair.titleZh : pair.titleEn}</h1>
          <p>{m.compareSubtitle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-panel hk-table-wrap">
          <table className="hk-table">
            <thead>
              <tr>
                <th>Scale</th>
                <th>{a?.name || pair.left}</th>
                <th>{b?.name || pair.right}</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((sc) => {
                const inp: HiringInputs = { ...sc, cycle: "annual", monthlyCandidates: sc.activeJobs * 6 };
                const ca = a ? estimateMonthlyCost(a, inp) : null;
                const cb = b ? estimateMonthlyCost(b, inp) : null;
                return (
                  <tr key={sc.headcount}>
                    <td>{formatScaleSummary(locale, sc.headcount, sc.activeJobs, sc.hiringSeats)}</td>
                    <td style={{ fontFamily: "var(--hk-font-mono)", fontWeight: 600 }}>
                      {a?.model === "oss" ? m.freeSelfHost : ca !== null ? `${formatCurrency(ca)}/mo` : m.customQuote}
                    </td>
                    <td style={{ fontFamily: "var(--hk-font-mono)", fontWeight: 600 }}>
                      {b?.model === "oss" ? m.freeSelfHost : cb !== null ? `${formatCurrency(cb)}/mo` : m.customQuote}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export function BudgetHubView({ locale, m }: { locale: Locale; m: Messages }) {
  const isZh = locale === "zh";
  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{m.budgetTitle}</h1>
          <p>{m.budgetSubtitle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-cards-3">
          {BUDGET_SCENARIOS.map((sc) => {
            const inp: HiringInputs = { headcount: sc.headcount, activeJobs: sc.activeJobs, hiringSeats: sc.hiringSeats, cycle: sc.cycle, monthlyCandidates: sc.activeJobs * 6 };
            const med = computeMedianMonthly(sc.focusCat === "all" ? items : items.filter((i) => i.cat === sc.focusCat), inp);
            return (
              <Link key={sc.slug} to="/$" params={{ _splat: localizePath(`/budget/${sc.slug}`, locale).replace(/^\//, "") }} className="hk-link-card">
                <strong style={{ color: "var(--hk-navy)", fontSize: 15 }}>{isZh ? sc.titleZh : sc.titleEn}</strong>
                <span style={{ fontFamily: "var(--hk-font-mono)", fontSize: 13, color: "var(--hk-copper)", fontWeight: 600 }}>
                  {med > 0 ? `Median ${formatCurrency(med)}/mo` : "See verified plans"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export function BudgetScenarioView({ scenario, locale, m }: { scenario: BudgetScenario; locale: Locale; m: Messages }) {
  const isZh = locale === "zh";
  const inp: HiringInputs = {
    headcount: scenario.headcount,
    activeJobs: scenario.activeJobs,
    hiringSeats: scenario.hiringSeats,
    cycle: scenario.cycle,
    monthlyCandidates: scenario.activeJobs * 6,
  };
  const scoped = commercialItems
    .filter((it) => scenario.focusCat === "all" || it.cat === scenario.focusCat)
    .map((it) => ({ it, cost: estimateMonthlyCost(it, inp) ?? 0 }))
    .filter((x) => x.cost > 0)
    .sort((a, b) => a.cost - b.cost);

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{isZh ? scenario.titleZh : scenario.titleEn}</h1>
          <p>{formatScaleSummary(locale, scenario.headcount, scenario.activeJobs, scenario.hiringSeats)} · {scenario.cycle}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-panel hk-table-wrap">
          <table className="hk-table">
            <thead>
              <tr>
                <th>{m.colTool}</th>
                <th>{m.colPlan}</th>
                <th>{m.colModel}</th>
                <th>{m.colEstimate}</th>
                <th>Annual Total</th>
              </tr>
            </thead>
            <tbody>
              {scoped.map(({ it, cost }) => (
                <tr key={it.slug}>
                  <td>
                    <Link to="/$" params={{ _splat: localizePath(`/tools/${it.slug}`, locale).replace(/^\//, "") }} className="hk-tool-link">
                      {it.name}
                    </Link>
                  </td>
                  <td>{it.rate?.planName}</td>
                  <td>{formatUnitLabel(it.rate?.unit || "quote", locale)}</td>
                  <td style={{ fontFamily: "var(--hk-font-mono)", fontWeight: 700 }}>{formatCurrency(cost)}/mo</td>
                  <td style={{ fontFamily: "var(--hk-font-mono)" }}>{formatCurrency(cost * 12)}/yr</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export function GuidesHubView({ locale, m }: { locale: Locale; m: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <h1>{m.guidesTitle}</h1>
          <p>{m.guidesSubtitle} {m.guidesBilingualNote}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <div className="hk-cards-2">
          {GUIDES.map((g) => (
            <Link key={g.slug} to="/$" params={{ _splat: localizePath(`/guides/${g.slug}`, locale).replace(/^\//, "") }} className="hk-link-card">
              <span className="hk-badge hk-badge-copper" style={{ width: "fit-content" }}>{g.publishedDate}</span>
              <h2 style={{ fontSize: 19, color: "var(--hk-navy)" }}>{isZh ? g.titleZh : g.titleEn}</h2>
              <p style={{ margin: 0, fontSize: 14, color: "var(--hk-ink-muted)", lineHeight: 1.55 }}>{isZh ? g.summaryZh : g.summaryEn}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

export function GuideDetailView({ slug, locale, m }: { slug: string; locale: Locale; m: Messages }) {
  const langKey = locale === "zh" || locale === "zh-tw" ? "zh" : "en";
  const [content, setContent] = useState<GuideContent | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const loader = GUIDE_LOADERS[`${slug}:${langKey}`] || GUIDE_LOADERS[`${slug}:en`];
    if (!loader) {
      setFailed(true);
      return;
    }
    loader()
      .then((d) => setContent(d))
      .catch(() => setFailed(true));
  }, [slug, langKey]);

  if (failed) {
    return (
      <main id="main" className="hk-shell hk-main">
        <div className="hk-empty"><p>{m.notFoundTitle}</p></div>
      </main>
    );
  }

  if (!content) {
    return (
      <main id="main" className="hk-shell hk-main">
        <p style={{ color: "var(--hk-ink-muted)" }}>{m.loadingText}</p>
      </main>
    );
  }

  return (
    <main id="main">
      <section className="hk-page-head">
        <div className="hk-shell">
          <p className="hk-eyebrow">{content.publishedDate} · {langKey === "zh" ? "中文采购指南" : "English Guide"}</p>
          <h1>{content.title}</h1>
          <p>{content.summary}</p>
        </div>
      </section>
      <div className="hk-shell hk-main">
        <article className="hk-panel hk-guide-prose">
          {content.sections.map((sec, i) => (
            <section key={i}>
              <h2>{sec.heading}</h2>
              {sec.paragraphs?.map((p, j) => <p key={j}>{p}</p>)}
              {sec.bullets && (
                <ul>
                  {sec.bullets.map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              )}
              {sec.table && (
                <div className="hk-table-wrap" style={{ margin: "16px 0" }}>
                  <table className="hk-table">
                    <thead>
                      <tr>{sec.table.headers.map((h, k) => <th key={k}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, k) => (
                        <tr key={k}>{row.map((cell, c) => <td key={c}>{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}

          {content.faqs && content.faqs.length > 0 && (
            <section>
              <h2>{langKey === "zh" ? "常见问题" : "Frequently Asked Questions"}</h2>
              {content.faqs.map((faq, i) => (
                <div key={i} style={{ marginBottom: 14 }}>
                  <h3>{faq.q}</h3>
                  <p>{faq.a}</p>
                </div>
              ))}
            </section>
          )}

          {content.sources && content.sources.length > 0 && (
            <section>
              <h2>{langKey === "zh" ? "核验来源" : "Verified Official Sources"}</h2>
              <ul>
                {content.sources.map((src, i) => (
                  <li key={i}>
                    <a href={safeExternalHref(src.url)} target="_blank" rel="nofollow noopener noreferrer" style={{ color: "var(--hk-copper)" }}>
                      {src.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="hk-notice" style={{ marginTop: 24 }}>{m.footerNotice}</p>
        </article>
      </div>
    </main>
  );
}
