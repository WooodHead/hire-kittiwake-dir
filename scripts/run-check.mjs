import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://hirekittiwake.windseed.app";

const opts =
  mode === "integration"
    ? [
        "--search-term", "Greenhouse",
        "--card-selector", "article.hk-tool-row",
        "--compare-btn", "Compare",
        "--compare-bar", "Open comparison",
        "--extra-route", "/tools/greenhouse",
        "--notfound-link", "Return to directory",
        "--playwright-path", pw,
      ]
    : [
        "--product-id", "hire-kittiwake-dir",
        "--brand", "HireKittiwake",
        "--routes", "/,/zh,/ja,/de,/compare,/compare/greenhouse-vs-lever,/budget,/budget/ats-50staff-8jobs-annual,/guides,/guides/ats-headcount-and-seat-pricing-cliffs-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/greenhouse,/tools/ashby,/tools/workable,/tools/loxo",
      ];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
