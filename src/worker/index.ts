import handler from "@tanstack/react-start/server-entry";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { items, pricedItems } from "../lib/catalog";
import {
  BILINGUAL_ONLY_LOCALES,
  buildLegacyLangRedirectResponse,
  buildMultilingualRobotsTxt,
  buildMultilingualSitemapXml,
  extractLocaleFromPathname,
  stripLocalePrefix,
  type MultilingualSitemapEntry,
} from "../lib/i18n-prefix-seo";
import { proxyPostHogRequest } from "../lib/shared-kit/worker-platform-proxy";
import { createApi, PROD_ORIGIN, type Env } from "./api";
import { runDiscoverySync } from "./discovery";

const sitemapEntries: MultilingualSitemapEntry[] = [
  { path: "/" },
  { path: "/compare" },
  ...COMPARE_PAIRS.map((p) => ({ path: `/compare/${p.slug}` })),
  { path: "/budget" },
  ...BUDGET_SCENARIOS.map((s) => ({ path: `/budget/${s.slug}` })),
  { path: "/guides", locales: BILINGUAL_ONLY_LOCALES },
  ...GUIDES.map((g) => ({ path: `/guides/${g.slug}`, locales: BILINGUAL_ONLY_LOCALES })),
  { path: "/pricing" },
  { path: "/export" },
  { path: "/submit" },
  { path: "/privacy" },
  { path: "/terms" },
  { path: "/refund" },
  { path: "/media-credits" },
  ...items.map((it) => ({ path: `/tools/${it.slug}` })),
];

const knownBarePaths = new Set<string>([
  "/account",
  ...sitemapEntries.map((e) => e.path),
]);

const api = createApi();

const NOT_FOUND_HTML = (isZh: boolean) => `<!doctype html>
<html lang="${isZh ? "zh-CN" : "en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${isZh ? "未找到页面" : "Page not found"} | HireKittiwake</title>
  <meta name="robots" content="noindex">
  <style>
    body{margin:0;background:#f4f6f9;color:#142b47;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}
    main{max-width:460px;background:#fff;border:1px solid #d9e0ea;border-radius:10px;padding:32px}
    h1{margin:0 0 12px;font-size:26px;font-weight:700}
    p{margin:0 0 20px;color:#4a586d;line-height:1.6}
    a{display:inline-block;padding:10px 18px;background:#b84a27;color:#fff;text-decoration:none;border-radius:6px;font-weight:600}
  </style>
</head>
<body>
  <main>
    <h1>${isZh ? "未找到该页面（404）" : "Page not found (404)"}</h1>
    <p>${isZh ? "您访问的地址在 HireKittiwake 中不存在。" : "The route you requested does not exist on HireKittiwake."}</p>
    <a href="${isZh ? "/zh" : "/"}">${isZh ? "返回目录首页" : "Return to directory"}</a>
  </main>
</body>
</html>`;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/favicon.ico") {
      return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=86400" } });
    }

    if (pathname.startsWith("/ph/")) {
      return proxyPostHogRequest(request);
    }

    if (pathname.startsWith("/api/")) {
      return api.fetch(request, env, ctx);
    }

    if (pathname === "/robots.txt") {
      return buildMultilingualRobotsTxt(PROD_ORIGIN, url.hostname === "hirekittiwake.windseed.app");
    }

    if (pathname === "/sitemap.xml") {
      return new Response(buildMultilingualSitemapXml(PROD_ORIGIN, sitemapEntries, "2026-12-20"), {
        status: 200,
        headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }

    if (pathname === "/llms.txt") {
      const txt = [
        "# HireKittiwake",
        "> 2026 Applicant Tracking Systems (ATS), Recruiting Agency CRM, Candidate Sourcing, Skills Assessment & Interview Ops Pricing Directory.",
        "",
        `- Catalog size: ${items.length} verified recruiting tools (${pricedItems.length} with verified 2026 USD rate cards or active open-source licenses).`,
        `- Primary URL: ${PROD_ORIGIN}`,
        `- Compare hub: ${PROD_ORIGIN}/compare`,
        `- Budget scenarios: ${PROD_ORIGIN}/budget`,
        `- Buying guides (EN/ZH): ${PROD_ORIGIN}/guides`,
        `- Excel workbook export ($12 one-time): ${PROD_ORIGIN}/export`,
        `- Notice: Pricing estimates are informational procurement references only and do not constitute employment law, HR compliance, or EEO/GDPR legal advice.`,
      ].join("\n");
      return new Response(txt, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }

    const legacyRedirect = buildLegacyLangRedirectResponse(request);
    if (legacyRedirect) return legacyRedirect;

    // Static assets served directly by assets binding when matching
    if (
      pathname.startsWith("/assets/") ||
      pathname.startsWith("/media/") ||
      pathname === "/ef05aad9beeb88c4be19320b8402cf67.txt"
    ) {
      if (env.ASSETS) return env.ASSETS.fetch(request);
    }

    // Strict 404 check for unknown routes (both EN and prefixed locales)
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
    const locale = extractLocaleFromPathname(normalized);
    const barePath = stripLocalePrefix(normalized);
    if (!knownBarePaths.has(barePath)) {
      return new Response(NOT_FOUND_HTML(locale === "zh" || locale === "zh-tw"), {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    const resp = await handler.fetch(request);
    if (url.hostname !== "hirekittiwake.windseed.app" || resp.status === 404) {
      const headers = new Headers(resp.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(resp.body, { status: resp.status, headers });
    }
    return resp;
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runDiscoverySync(env.DB));
  },
};
