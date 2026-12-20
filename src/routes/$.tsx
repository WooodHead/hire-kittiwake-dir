import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { DirectoryView, SiteFooter, SiteHeader } from "../components/directory";
import { MissingView } from "../components/missing";
import { AccountView, ExportView, LegalView, PricingView, SubmitView } from "../components/pages";
import {
  BudgetHubView,
  BudgetScenarioView,
  CompareHubView,
  ComparePairView,
  GuideDetailView,
  GuidesHubView,
  ToolDetailView,
} from "../components/subpages";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { bySlug } from "../lib/catalog";
import { getMessagesSync, loadMessages, normalizeLocale, type Locale } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import {
  BILINGUAL_ONLY_LOCALES,
  buildMultilingualHeadLinks,
  stripLocalePrefix,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";

const ORIGIN = "https://hirekittiwake.windseed.app";

export const Route = createFileRoute("/$")({
  validateSearch: (search: Record<string, unknown>): { ids?: string } => ({
    ...(typeof search.ids === "string" ? { ids: search.ids } : {}),
  }),
  loader: async ({ params, context }) => {
    const raw = `/${params._splat || ""}`;
    const barePath = stripLocalePrefix(raw);
    const norm = normalizeLocale(context.getLocale());
    const messages = await loadMessages(norm);
    return { locale: norm, barePath, messages };
  },
  head: ({ loaderData }) => {
    const m = loaderData?.messages || getMessagesSync("en");
    const loc = loaderData?.locale || "en";
    const bare = loaderData?.barePath || "/";
    const isZh = loc === "zh" || loc === "zh-tw";
    let title = `${m.brand} — ${m.heroTitle}`;
    let description = m.heroSubtitle;
    let hreflangLocales: readonly SiteLocale[] | undefined;

    if (bare === "/compare") {
      title = `${m.compareTitle} | ${m.brand}`;
      description = m.compareSubtitle;
    } else if (bare.startsWith("/compare/")) {
      const slug = bare.slice("/compare/".length);
      const pair = COMPARE_PAIRS.find((p) => p.slug === slug);
      if (pair) {
        title = `${isZh ? pair.titleZh : pair.titleEn} | ${m.brand}`;
        description = m.compareSubtitle;
      }
    } else if (bare === "/budget") {
      title = `${m.budgetTitle} | ${m.brand}`;
      description = m.budgetSubtitle;
    } else if (bare.startsWith("/budget/")) {
      const slug = bare.slice("/budget/".length);
      const sc = BUDGET_SCENARIOS.find((s) => s.slug === slug);
      if (sc) {
        title = `${isZh ? sc.titleZh : sc.titleEn} | ${m.brand}`;
        description = m.budgetSubtitle;
      }
    } else if (bare === "/guides") {
      title = `${m.guidesTitle} | ${m.brand}`;
      description = m.guidesSubtitle;
      hreflangLocales = BILINGUAL_ONLY_LOCALES;
    } else if (bare.startsWith("/guides/")) {
      const slug = bare.slice("/guides/".length);
      const g = GUIDES.find((x) => x.slug === slug);
      if (g) {
        title = `${isZh ? g.titleZh : g.titleEn} | ${m.brand}`;
        description = isZh ? g.summaryZh : g.summaryEn;
      }
      hreflangLocales = BILINGUAL_ONLY_LOCALES;
    } else if (bare.startsWith("/tools/")) {
      const slug = bare.slice("/tools/".length);
      const label = slug
        .split("-")
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ");
      if (label) {
        title = `${label} — 2026 Pricing & Alternatives | ${m.brand}`;
        description = `Verified 2026 pricing, billing model, and recruiting alternatives for ${label}.`;
      }
    } else if (bare === "/pricing") {
      title = `${m.pricingTitle} | ${m.brand}`;
      description = m.pricingSubtitle;
    } else if (bare === "/export") {
      title = `${m.exportTitle} | ${m.brand}`;
      description = m.exportSubtitle;
    } else if (bare === "/submit") {
      title = `${m.submitTitle} | ${m.brand}`;
      description = m.submitSubtitle;
    } else if (bare === "/account") {
      title = `${m.accountTitle} | ${m.brand}`;
      description = m.accountSubtitle;
    }

    return {
      meta: [
        { title },
        { name: "description", content: description },
      ],
      links: buildMultilingualHeadLinks(ORIGIN, bare, loc, hreflangLocales),
    };
  },
  component: CatchAllPage,
});

function CatchAllPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const locale: Locale = data.locale;
  const barePath: string = data.barePath;
  const [m, setM] = useState<Messages>(data.messages);

  useEffect(() => {
    setM(data.messages);
  }, [data.messages]);

  let content: ReactNode;
  if (barePath === "/") {
    content = <DirectoryView locale={locale} m={m} />;
  } else if (barePath === "/compare") {
    content = <CompareHubView locale={locale} m={m} idsParam={search.ids} />;
  } else if (barePath.startsWith("/compare/")) {
    const slug = barePath.slice("/compare/".length);
    const pair = COMPARE_PAIRS.find((p) => p.slug === slug);
    content = pair ? <ComparePairView pair={pair} locale={locale} m={m} /> : <MissingView locale={locale} m={m} />;
  } else if (barePath === "/budget") {
    content = <BudgetHubView locale={locale} m={m} />;
  } else if (barePath.startsWith("/budget/")) {
    const slug = barePath.slice("/budget/".length);
    const sc = BUDGET_SCENARIOS.find((s) => s.slug === slug);
    content = sc ? <BudgetScenarioView scenario={sc} locale={locale} m={m} /> : <MissingView locale={locale} m={m} />;
  } else if (barePath === "/guides") {
    content = <GuidesHubView locale={locale} m={m} />;
  } else if (barePath.startsWith("/guides/")) {
    const slug = barePath.slice("/guides/".length);
    const guide = GUIDES.find((g) => g.slug === slug);
    content = guide ? <GuideDetailView slug={guide.slug} locale={locale} m={m} /> : <MissingView locale={locale} m={m} />;
  } else if (barePath.startsWith("/tools/")) {
    const slug = barePath.slice("/tools/".length);
    content = bySlug.has(slug) ? <ToolDetailView slug={slug} locale={locale} m={m} /> : <MissingView locale={locale} m={m} />;
  } else if (barePath === "/pricing") {
    content = <PricingView locale={locale} m={m} />;
  } else if (barePath === "/export") {
    content = <ExportView locale={locale} m={m} />;
  } else if (barePath === "/submit") {
    content = <SubmitView locale={locale} m={m} />;
  } else if (barePath === "/account") {
    content = <AccountView locale={locale} m={m} />;
  } else if (barePath === "/privacy" || barePath === "/terms" || barePath === "/refund" || barePath === "/media-credits") {
    content = <LegalView kind={barePath.slice(1) as "privacy" | "terms" | "refund" | "media-credits"} m={m} />;
  } else {
    content = <MissingView locale={locale} m={m} />;
  }

  return (
    <>
      <SiteHeader locale={locale} barePath={barePath} m={m} />
      {content}
      <SiteFooter locale={locale} barePath={barePath} m={m} />
    </>
  );
}
