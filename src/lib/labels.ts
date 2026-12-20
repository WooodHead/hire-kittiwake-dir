// Localized scale & category helper labels for UI display.
export type CategorySlug =
  | "all"
  | "core-ats"
  | "agency-crm"
  | "sourcing-outreach"
  | "assessment-testing"
  | "interview-ops"
  | "oss-self-hosted";

export const CATEGORY_ORDER: CategorySlug[] = [
  "all",
  "core-ats",
  "agency-crm",
  "sourcing-outreach",
  "assessment-testing",
  "interview-ops",
  "oss-self-hosted",
];

export const HEADCOUNT_PRESETS = [10, 25, 50, 100, 250, 500] as const;

export function formatScaleSummary(
  locale: string,
  headcount: number,
  activeJobs: number,
  hiringSeats: number,
): string {
  if (locale === "zh") {
    return `${headcount} 名员工 · ${activeJobs} 个在招职位 · ${hiringSeats} 个招聘席位`;
  }
  if (locale === "zh-tw") {
    return `${headcount} 名員工 · ${activeJobs} 個在招職缺 · ${hiringSeats} 個招募席位`;
  }
  return `${headcount} staff · ${activeJobs} active jobs · ${hiringSeats} hiring seats`;
}

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return "$0";
  const rounded = Math.round(value);
  return `$${rounded.toLocaleString("en-US")}`;
}

export function formatUnitLabel(unit: string, locale: string): string {
  const isZh = locale === "zh";
  const isTw = locale === "zh-tw";
  switch (unit) {
    case "per_employee_band":
      return isZh ? "按员工人数分档" : isTw ? "按員工規模分檔" : "Headcount band";
    case "per_seat":
      return isZh ? "按席位计费" : isTw ? "按席位計費" : "Per seat";
    case "per_job_slot":
      return isZh ? "按在招职位计费" : isTw ? "按在招職缺計費" : "Per active job";
    case "flat_team":
      return isZh ? "团队固定月费" : isTw ? "團隊固定月費" : "Flat team rate";
    case "per_candidate":
      return isZh ? "按候选人计费" : isTw ? "按候選人計費" : "Per candidate";
    case "open_source":
      return isZh ? "开源自托管" : isTw ? "開源自架" : "Open source";
    case "quote":
    default:
      return isZh ? "联系报价" : isTw ? "聯繫報價" : "Custom quote";
  }
}
