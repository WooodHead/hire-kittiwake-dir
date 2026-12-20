import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  categories,
  commercialItems,
  computeLowestCommercialMonthly,
  computeMedianMonthly,
  estimateMonthlyCost,
  items,
  ossItems,
  type HiringInputs,
  type ToolItem,
} from "../lib/catalog";
import {
  fmt,
  LOCALE_LABELS,
  localizePath,
  SUPPORTED_LOCALES,
  type Locale,
} from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import {
  formatCurrency,
  formatScaleSummary,
  formatUnitLabel,
  HEADCOUNT_PRESETS,
  type CategorySlug,
} from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

const FeedbackModal = lazy(() => import("./feedback"));

export interface DiscoveredRepoView {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
  status: string;
}

export function SiteHeader({
  locale,
  barePath,
  m,
}: {
  locale: Locale;
  barePath: string;
  m: Messages;
}) {
  const [langOpen, setLangOpen] = useState(false);

  const navItems: Array<{ bare: string; label: string }> = [
    { bare: "/", label: m.navDirectory },
    { bare: "/compare", label: m.navCompare },
    { bare: "/budget", label: m.navBudget },
    { bare: "/guides", label: m.navGuides },
    { bare: "/pricing", label: m.navPricing },
    { bare: "/export", label: m.navExport },
    { bare: "/submit", label: m.navSubmit },
  ];

  function hrefFor(path: string) {
    return localizePath(path, locale);
  }

  return (
    <header className="hk-topbar">
      <div className="hk-shell hk-topbar-inner">
        <Link
          to={locale === "en" ? "/" : "/$"}
          params={locale === "en" ? undefined : ({ _splat: locale } as never)}
          className="hk-brand"
        >
          <span className="hk-monogram" aria-hidden="true">HK</span>
          <span>{m.brand}</span>
        </Link>

        <nav className="hk-nav" aria-label={m.footerLinks}>
          {navItems.map((nav) => {
            const target = hrefFor(nav.bare);
            const active = barePath === nav.bare || (nav.bare !== "/" && barePath.startsWith(`${nav.bare}/`));
            return nav.bare === "/" && locale === "en" ? (
              <Link key={nav.bare} to="/" aria-current={active ? "page" : undefined}>
                {nav.label}
              </Link>
            ) : (
              <Link
                key={nav.bare}
                to="/$"
                params={{ _splat: target.replace(/^\//, "") }}
                aria-current={active ? "page" : undefined}
              >
                {nav.label}
              </Link>
            );
          })}
        </nav>

        <div className="hk-topbar-actions">
          <div className="hk-lang-wrap">
            <button
              type="button"
              className="hk-lang-btn"
              aria-expanded={langOpen}
              aria-label={m.langSwitchLabel}
              onClick={() => setLangOpen((v) => !v)}
            >
              <i className="ri-global-line" aria-hidden="true" />
              <span>{LOCALE_LABELS[locale]}</span>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </button>
            {langOpen && (
              <div className="hk-lang-menu" role="menu">
                {SUPPORTED_LOCALES.map((loc) => {
                  const dest = localizePath(barePath, loc);
                  return (
                    <a
                      key={loc}
                      href={dest}
                      role="menuitem"
                      data-active={loc === locale ? "true" : undefined}
                      onClick={() => setLangOpen(false)}
                    >
                      {LOCALE_LABELS[loc]}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            to="/$"
            params={{ _splat: hrefFor("/account").replace(/^\//, "") }}
            className="hk-btn hk-btn-nav-ghost"
          >
            {m.navAccount}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({
  locale,
  barePath,
  m,
}: {
  locale: Locale;
  barePath: string;
  m: Messages;
}) {
  const [fbOpen, setFbOpen] = useState(false);

  return (
    <footer className="hk-footer">
      <div className="hk-shell">
        <div className="hk-footer-grid">
          <div>
            <div className="hk-brand" style={{ marginBottom: 10 }}>
              <span className="hk-monogram" aria-hidden="true">HK</span>
              <span>{m.brand}</span>
            </div>
            <p style={{ margin: "0 0 10px", fontSize: 13, color: "#c7d4e6", lineHeight: 1.55, maxWidth: 420 }}>
              {m.tagline}. {m.footerNotice}
            </p>
          </div>
          <div>
            <h3>{m.footerLinks}</h3>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <a href={localizePath("/", locale)}>{m.navDirectory}</a>
              <a href={localizePath("/compare", locale)}>{m.navCompare}</a>
              <a href={localizePath("/budget", locale)}>{m.navBudget}</a>
              <a href={localizePath("/guides", locale)}>{m.navGuides}</a>
              <a href={localizePath("/pricing", locale)}>{m.navPricing}</a>
              <a href={localizePath("/export", locale)}>{m.navExport}</a>
              <a href={localizePath("/submit", locale)}>{m.navSubmit}</a>
            </div>
          </div>
          <div>
            <h3>{m.footerLegal}</h3>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <a href={localizePath("/privacy", locale)}>{m.privacy}</a>
              <a href={localizePath("/terms", locale)}>{m.terms}</a>
              <a href={localizePath("/refund", locale)}>{m.refund}</a>
              <a href={localizePath("/media-credits", locale)}>{m.mediaCredits}</a>
              <button
                type="button"
                className="hk-btn hk-btn-nav-ghost"
                style={{ width: "fit-content", marginTop: 6 }}
                onClick={() => setFbOpen(true)}
              >
                {m.feedbackBtn}
              </button>
            </div>
          </div>
        </div>

        <div className="hk-footer-langs" aria-label={m.footerLanguages}>
          {SUPPORTED_LOCALES.map((loc) => (
            <a key={loc} href={localizePath(barePath, loc)}>
              {LOCALE_LABELS[loc]}
            </a>
          ))}
        </div>

        <div className="hk-footer-bottom">
          <span>© 2026 {m.brand} · Windseed</span>
          <span>{items.length} tools · {commercialItems.length} USD rates · {ossItems.length} OSS</span>
        </div>
      </div>

      {fbOpen && (
        <Suspense fallback={null}>
          <FeedbackModal locale={locale} onClose={() => setFbOpen(false)} />
        </Suspense>
      )}
    </footer>
  );
}

function categoryLabel(slug: CategorySlug, m: Messages): string {
  switch (slug) {
    case "core-ats":
      return m.catCoreAts;
    case "agency-crm":
      return m.catAgencyCrm;
    case "sourcing-outreach":
      return m.catSourcing;
    case "assessment-testing":
      return m.catAssessment;
    case "interview-ops":
      return m.catInterviewOps;
    case "oss-self-hosted":
      return m.catOss;
    default:
      return m.catAll;
  }
}

export function DirectoryView({ locale, m }: { locale: Locale; m: Messages }) {
  const [headcount, setHeadcount] = useState<number>(50);
  const [activeJobs, setActiveJobs] = useState<number>(8);
  const [hiringSeats, setHiringSeats] = useState<number>(5);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [cat, setCat] = useState<CategorySlug>("all");
  const [modelFilter, setModelFilter] = useState<"all" | "commercial" | "oss" | "quote">("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc" | "name">("default");
  const [viewMode, setViewMode] = useState<"ledger" | "grid">("ledger");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepoView[]>([]);

  const inputs: HiringInputs = useMemo(
    () => ({ headcount, activeJobs, hiringSeats, cycle, monthlyCandidates: activeJobs * 6 }),
    [headcount, activeJobs, hiringSeats, cycle],
  );

  useEffect(() => {
    trackEvent("directory_visit", { locale });
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepoView[] }>) : null))
      .then((d) => {
        if (d?.items) setDiscovered(d.items.slice(0, 9));
      })
      .catch(() => undefined);
  }, [locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (modelFilter === "commercial" && (!it.rate || it.rate.unit === "open_source" || it.rate.unit === "quote")) return false;
      if (modelFilter === "oss" && it.model !== "oss") return false;
      if (modelFilter === "quote" && it.rate && it.rate.unit !== "quote") return false;
      if (q) {
        const hay = `${it.name} ${it.desc} ${it.cat} ${it.license || ""} ${it.rate?.planName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "price_asc") {
        const av = estimateMonthlyCost(a, inputs) ?? Number.MAX_SAFE_INTEGER;
        const bv = estimateMonthlyCost(b, inputs) ?? Number.MAX_SAFE_INTEGER;
        return av - bv;
      }
      if (sortBy === "price_desc") {
        const av = estimateMonthlyCost(a, inputs) ?? -1;
        const bv = estimateMonthlyCost(b, inputs) ?? -1;
        return bv - av;
      }
      // default: featured & verified rate cards first, then OSS, then quote
      const score = (x: ToolItem) =>
        (x.featured ? 40 : 0) +
        (x.rate && x.rate.unit !== "open_source" && x.rate.unit !== "quote" ? 20 : 0) +
        (x.model === "oss" ? 10 : 0);
      return score(b) - score(a) || a.name.localeCompare(b.name);
    });
  }, [cat, modelFilter, query, sortBy, inputs]);

  const activeScopeList = useMemo(
    () => (cat === "all" ? items : items.filter((it) => it.cat === cat)),
    [cat],
  );
  const medianCost = useMemo(() => computeMedianMonthly(activeScopeList, inputs), [activeScopeList, inputs]);
  const lowest = useMemo(() => computeLowestCommercialMonthly(activeScopeList, inputs), [activeScopeList, inputs]);

  function toggleCompare(slug: string) {
    setCompareIds((prev) => {
      if (prev.includes(slug)) return prev.filter((x) => x !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      trackEvent("compare_added", { slug });
      return [...prev, slug];
    });
  }

  function resetFilters() {
    setCat("all");
    setModelFilter("all");
    setQuery("");
    setSortBy("default");
  }

  const compareUrl = `${localizePath("/compare", locale)}?ids=${encodeURIComponent(compareIds.join(","))}`;
  const sampleUrl = `/api/export/workbook?mode=sample&headcount=${headcount}&jobs=${activeJobs}&seats=${hiringSeats}&cycle=${cycle}`;

  return (
    <main id="main">
      {/* Asymmetric Hero + Headcount Band Ruler + Live Cost Summary Receipt */}
      <section className="hk-hero-band">
        <div className="hk-shell hk-hero-grid">
          <div>
            <p className="hk-eyebrow">{m.heroEyebrow}</p>
            <h1 className="hk-hero-title">{m.heroTitle}</h1>
            <p className="hk-hero-sub">{m.heroSubtitle}</p>

            <div className="hk-ruler-block">
              <span className="hk-ruler-label">{m.bandLabel}</span>
              <div className="hk-band-row" role="group" aria-label={m.bandLabel}>
                {HEADCOUNT_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="hk-band-btn"
                    data-active={headcount === n ? "true" : undefined}
                    onClick={() => {
                      setHeadcount(n);
                      trackEvent("budget_changed", { headcount: n });
                    }}
                  >
                    {n} {m.staffUnit}
                  </button>
                ))}
              </div>

              <div className="hk-inline-controls">
                <label className="hk-ctrl">
                  <span>{m.jobsLabel}</span>
                  <span className="hk-select-wrap">
                    <select
                      className="hk-select"
                      value={activeJobs}
                      onChange={(e) => setActiveJobs(Number(e.target.value))}
                    >
                      {[1, 2, 4, 8, 12, 20, 30, 50].map((j) => (
                        <option key={j} value={j}>{j}</option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line" aria-hidden="true" />
                  </span>
                </label>

                <label className="hk-ctrl">
                  <span>{m.seatsLabel}</span>
                  <span className="hk-select-wrap">
                    <select
                      className="hk-select"
                      value={hiringSeats}
                      onChange={(e) => setHiringSeats(Number(e.target.value))}
                    >
                      {[1, 2, 3, 5, 8, 12, 20, 30].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line" aria-hidden="true" />
                  </span>
                </label>

                <div className="hk-cycle-toggle" role="group" aria-label={m.filterModel}>
                  <button
                    type="button"
                    data-active={cycle === "annual" ? "true" : undefined}
                    onClick={() => setCycle("annual")}
                  >
                    {m.billingAnnual}
                  </button>
                  <button
                    type="button"
                    data-active={cycle === "monthly" ? "true" : undefined}
                    onClick={() => setCycle("monthly")}
                  >
                    {m.billingMonthly}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <aside className="hk-receipt" aria-label={m.receiptTitle}>
            <div className="hk-receipt-title">{m.receiptTitle}</div>
            <div className="hk-receipt-meta">
              {formatScaleSummary(locale, headcount, activeJobs, hiringSeats)}
            </div>
            <div className="hk-receipt-rows">
              <div className="hk-receipt-row">
                <span>{m.receiptMedian}</span>
                <span className="hk-receipt-num-lg">{medianCost > 0 ? formatCurrency(medianCost) : "—"}</span>
              </div>
              <div className="hk-receipt-row">
                <span>{m.receiptLowest}</span>
                <span className="hk-receipt-num">
                  {lowest.tool ? `${formatCurrency(lowest.monthly)} (${lowest.tool.name})` : "—"}
                </span>
              </div>
              <div className="hk-receipt-row">
                <span>{m.receiptPriced}</span>
                <span className="hk-receipt-num">{commercialItems.length}</span>
              </div>
              <div className="hk-receipt-row">
                <span>{m.receiptOss}</span>
                <span className="hk-receipt-num">{ossItems.length}</span>
              </div>
            </div>
            <div className="hk-receipt-actions">
              <Link
                to="/$"
                params={{ _splat: localizePath("/export", locale).replace(/^\//, "") }}
                className="hk-btn hk-btn-primary"
              >
                <i className="ri-file-excel-2-line" aria-hidden="true" />
                <span>{m.receiptCta}</span>
              </Link>
              <a
                href={sampleUrl}
                className="hk-btn hk-btn-outline hk-btn-sm"
                onClick={() => trackEvent("sample_download", { headcount })}
              >
                {m.receiptSample}
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* Horizontal underline category tabs — no select, no scrollIntoView */}
      <div className="hk-cat-bar">
        <div className="hk-shell hk-cat-tabs" role="tablist" aria-label={m.navDirectory}>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={cat === c.slug}
              data-active={cat === c.slug ? "true" : undefined}
              className="hk-cat-tab"
              onClick={() => setCat(c.slug)}
            >
              <span>{categoryLabel(c.slug, m)}</span>
              <span className="hk-cat-count">{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Directory Workspace */}
      <div className="hk-shell hk-main">
        <div className="hk-toolbar">
          <div className="hk-toolbar-left">
            <div className="hk-search-wrap">
              <i className="ri-search-line" aria-hidden="true" />
              <input
                type="search"
                className="hk-search"
                aria-label={m.searchPlaceholder}
                placeholder={m.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <span className="hk-select-wrap">
              <select
                className="hk-select"
                aria-label={m.filterModel}
                value={modelFilter}
                onChange={(e) => setModelFilter(e.target.value as typeof modelFilter)}
              >
                <option value="all">{m.modelAll}</option>
                <option value="commercial">{m.modelCommercial}</option>
                <option value="oss">{m.modelOss}</option>
                <option value="quote">{m.modelQuote}</option>
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </span>

            <span className="hk-select-wrap">
              <select
                className="hk-select"
                aria-label={m.sortLabel}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="default">{m.sortDefault}</option>
                <option value="price_asc">{m.sortPriceAsc}</option>
                <option value="price_desc">{m.sortPriceDesc}</option>
                <option value="name">{m.sortName}</option>
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </span>
          </div>

          <div className="hk-toolbar-right">
            <span className="hk-count">{fmt(m.resultsCount, { count: filtered.length })}</span>
            <div className="hk-cycle-toggle">
              <button
                type="button"
                data-active={viewMode === "ledger" ? "true" : undefined}
                onClick={() => setViewMode("ledger")}
              >
                {m.viewLedger}
              </button>
              <button
                type="button"
                data-active={viewMode === "grid" ? "true" : undefined}
                onClick={() => setViewMode("grid")}
              >
                {m.viewGrid}
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="hk-empty">
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>{m.emptyTitle}</h2>
            <p style={{ color: "var(--hk-ink-muted)", marginBottom: 16 }}>{m.emptyHint}</p>
            <button type="button" className="hk-btn hk-btn-primary" onClick={resetFilters}>
              {m.clearFilters}
            </button>
          </div>
        ) : viewMode === "ledger" ? (
          <div className="hk-ledger">
            <div className="hk-ledger-head" aria-hidden="true">
              <span>{m.colTool}</span>
              <span>{m.colModel}</span>
              <span>{m.colPlan}</span>
              <span>{m.colEstimate}</span>
              <span style={{ textAlign: "right" }}>{m.colActions}</span>
            </div>
            {filtered.map((it) => {
              const est = estimateMonthlyCost(it, inputs);
              const selected = compareIds.includes(it.slug);
              const detailPath = localizePath(`/tools/${it.slug}`, locale).replace(/^\//, "");
              return (
                <article key={it.slug} className="hk-tool-row">
                  <div className="hk-tool-ident">
                    <img
                      src={`/media/logos/${it.slug}.png`}
                      alt=""
                      width={38}
                      height={38}
                      loading="lazy"
                      className="hk-logo"
                    />
                    <div className="hk-tool-text">
                      <div className="hk-tool-name-line">
                        <Link to="/$" params={{ _splat: detailPath }} className="hk-tool-link">
                          {it.name}
                        </Link>
                        {it.featured && <span className="hk-badge hk-badge-copper">{m.badgeFeatured}</span>}
                        {it.model === "oss" ? (
                          <span className="hk-badge hk-badge-oss">{it.license || m.badgeOss}</span>
                        ) : it.rate && it.rate.unit !== "quote" ? (
                          <span className="hk-badge hk-badge-verified">{m.badgeVerified}</span>
                        ) : (
                          <span className="hk-badge hk-badge-quote">{m.badgeQuote}</span>
                        )}
                      </div>
                      <p className="hk-tool-desc">{it.desc}</p>
                    </div>
                  </div>
                  <div className="hk-col-unit">
                    {formatUnitLabel(it.rate?.unit || (it.model === "oss" ? "open_source" : "quote"), locale)}
                  </div>
                  <div className="hk-col-plan">{it.rate?.planName || "—"}</div>
                  <div className="hk-col-est">
                    {it.model === "oss" ? (
                      <span>{m.freeSelfHost}</span>
                    ) : est !== null ? (
                      <span>
                        {formatCurrency(est)}
                        <small>{m.estPerMo}</small>
                      </span>
                    ) : (
                      <small>{m.customQuote}</small>
                    )}
                  </div>
                  <div className="hk-col-actions">
                    <button
                      type="button"
                      className={`hk-btn hk-btn-sm ${selected ? "hk-btn-selected" : "hk-btn-outline"}`}
                      onClick={() => toggleCompare(it.slug)}
                    >
                      {selected ? m.btnCompared : m.btnCompare}
                    </button>
                    <Link
                      to="/$"
                      params={{ _splat: detailPath }}
                      className="hk-btn hk-btn-outline hk-btn-sm"
                    >
                      {m.btnDetails}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="hk-grid">
            {filtered.map((it) => {
              const est = estimateMonthlyCost(it, inputs);
              const selected = compareIds.includes(it.slug);
              const detailPath = localizePath(`/tools/${it.slug}`, locale).replace(/^\//, "");
              return (
                <article key={it.slug} className="hk-tool-row hk-grid-card" style={{ display: "flex", padding: 0, border: "1px solid var(--hk-border)" }}>
                  <img
                    src={`/media/previews/${it.slug}.jpg`}
                    alt={`${it.name} website preview`}
                    loading="lazy"
                    className="hk-preview-img"
                  />
                  <div className="hk-grid-body">
                    <div className="hk-tool-ident">
                      <img
                        src={`/media/logos/${it.slug}.png`}
                        alt=""
                        width={34}
                        height={34}
                        loading="lazy"
                        className="hk-logo"
                      />
                      <div className="hk-tool-text">
                        <div className="hk-tool-name-line">
                          <Link to="/$" params={{ _splat: detailPath }} className="hk-tool-link">
                            {it.name}
                          </Link>
                          {it.model === "oss" ? (
                            <span className="hk-badge hk-badge-oss">{it.license || m.badgeOss}</span>
                          ) : it.rate && it.rate.unit !== "quote" ? (
                            <span className="hk-badge hk-badge-verified">{m.badgeVerified}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <p className="hk-tool-desc">{it.desc}</p>
                    <div className="hk-grid-foot">
                      <div className="hk-col-est">
                        {it.model === "oss" ? (
                          <span>{m.freeSelfHost}</span>
                        ) : est !== null ? (
                          <span>
                            {formatCurrency(est)}
                            <small>{m.estPerMo}</small>
                          </span>
                        ) : (
                          <small>{m.customQuote}</small>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          className={`hk-btn hk-btn-sm ${selected ? "hk-btn-selected" : "hk-btn-outline"}`}
                          onClick={() => toggleCompare(it.slug)}
                        >
                          {selected ? m.btnCompared : m.btnCompare}
                        </button>
                        <Link to="/$" params={{ _splat: detailPath }} className="hk-btn hk-btn-outline hk-btn-sm">
                          {m.btnDetails}
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Auto-discovered open-source recruiting repositories */}
        {discovered.length > 0 && (
          <section className="hk-section" aria-label={m.discoveryTitle}>
            <div className="hk-section-head">
              <h2>{m.discoveryTitle}</h2>
              <p>{m.discoverySubtitle}</p>
            </div>
            <div className="hk-disc-grid">
              {discovered.map((repo) => (
                <div key={repo.slug} className="hk-disc-card">
                  <a
                    href={repo.website}
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    className="hk-disc-title"
                  >
                    {repo.name}
                  </a>
                  <div className="hk-disc-meta">
                    <span>{repo.topic}</span>
                    <span>★ {repo.stars}</span>
                  </div>
                  <a
                    href={`${localizePath("/submit", locale)}?claim=${encodeURIComponent(repo.slug)}`}
                    className="hk-btn hk-btn-outline hk-btn-sm"
                    style={{ width: "fit-content" }}
                  >
                    {m.discoveryClaim}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {compareIds.length > 0 && (
        <div className="hk-compare-bar" role="status">
          <span>{fmt(m.compareBarCount, { count: compareIds.length })}</span>
          <button
            type="button"
            className="hk-btn hk-btn-primary hk-btn-sm"
            onClick={() => {
              window.location.href = compareUrl;
            }}
          >
            {m.compareBarOpen}
          </button>
          <button
            type="button"
            className="hk-btn hk-btn-nav-ghost"
            onClick={() => setCompareIds([])}
          >
            {m.compareBarClear}
          </button>
        </div>
      )}
    </main>
  );
}
