import rawCatalog from "../data/catalog.json";
import type { CategorySlug } from "./labels";

export type PricingUnit =
  | "per_employee_band"
  | "per_seat"
  | "per_job_slot"
  | "flat_team"
  | "per_candidate"
  | "open_source"
  | "quote";

export interface RateBand {
  upTo: number;
  annualMonthly: number;
  monthlyRate: number;
}

export interface RateCard {
  unit: PricingUnit;
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  includedSeats?: number;
  extraSeatMonthly?: number;
  includedJobs?: number;
  extraJobMonthly?: number;
  includedUnits?: number;
  extraUnitRate?: number;
  bands?: RateBand[];
  freeTier?: boolean;
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface ToolItem {
  slug: string;
  name: string;
  url: string;
  pricingUrl: string;
  cat: Exclude<CategorySlug, "all">;
  desc: string;
  model: "commercial" | "freemium" | "oss" | "quote";
  license?: string;
  repo?: string;
  stars?: number;
  pushedAt?: string;
  rate?: RateCard;
  featured?: boolean;
  cliffNote?: string;
}

export interface HiringInputs {
  headcount: number;
  activeJobs: number;
  hiringSeats: number;
  cycle: "annual" | "monthly";
  monthlyCandidates?: number;
}

export interface CategoryMeta {
  slug: CategorySlug;
  count: number;
}

export const items: ToolItem[] = rawCatalog as ToolItem[];

export const bySlug: Map<string, ToolItem> = new Map(items.map((it) => [it.slug, it]));

export const commercialItems: ToolItem[] = items.filter(
  (it) => it.rate && it.rate.unit !== "open_source" && it.rate.unit !== "quote",
);

export const ossItems: ToolItem[] = items.filter((it) => it.model === "oss");

export const pricedItems: ToolItem[] = items.filter((it) => Boolean(it.rate));

export const categories: CategoryMeta[] = [
  { slug: "all", count: items.length },
  { slug: "core-ats", count: items.filter((it) => it.cat === "core-ats").length },
  { slug: "agency-crm", count: items.filter((it) => it.cat === "agency-crm").length },
  { slug: "sourcing-outreach", count: items.filter((it) => it.cat === "sourcing-outreach").length },
  { slug: "assessment-testing", count: items.filter((it) => it.cat === "assessment-testing").length },
  { slug: "interview-ops", count: items.filter((it) => it.cat === "interview-ops").length },
  { slug: "oss-self-hosted", count: items.filter((it) => it.cat === "oss-self-hosted").length },
];

export function estimateMonthlyCost(tool: ToolItem, input: HiringInputs): number | null {
  const r = tool.rate;
  if (!r || r.unit === "quote") return null;
  if (r.unit === "open_source") return 0;

  const staff = Math.max(1, Math.round(input.headcount));
  const jobs = Math.max(1, Math.round(input.activeJobs));
  const seats = Math.max(1, Math.round(input.hiringSeats));
  const candidates = Math.max(1, Math.round(input.monthlyCandidates ?? jobs * 6));
  const isAnnual = input.cycle === "annual";
  const base = isAnnual ? r.annualMonthly : r.monthlyRate;

  if (r.unit === "per_employee_band") {
    if (r.bands && r.bands.length > 0) {
      const matched = r.bands.find((b) => staff <= b.upTo) ?? r.bands[r.bands.length - 1];
      return round2(isAnnual ? matched.annualMonthly : matched.monthlyRate);
    }
    return round2(base);
  }

  if (r.unit === "per_seat") {
    return round2(base * seats);
  }

  if (r.unit === "per_job_slot") {
    if (r.bands && r.bands.length > 0) {
      const matched = r.bands.find((b) => jobs <= b.upTo) ?? r.bands[r.bands.length - 1];
      return round2(isAnnual ? matched.annualMonthly : matched.monthlyRate);
    }
    const incJobs = r.includedJobs ?? 1;
    const extraJobs = Math.max(0, jobs - incJobs);
    const extraRate = r.extraJobMonthly ?? base;
    return round2(base + extraJobs * extraRate);
  }

  if (r.unit === "per_candidate") {
    const incUnits = r.includedUnits ?? 0;
    const unitRate = r.extraUnitRate ?? base;
    if (incUnits > 0 && r.bands && r.bands.length > 0) {
      const matched = r.bands.find((b) => candidates <= b.upTo) ?? r.bands[r.bands.length - 1];
      return round2(isAnnual ? matched.annualMonthly : matched.monthlyRate);
    }
    if (incUnits > 0) {
      return round2(base + Math.max(0, candidates - incUnits) * unitRate);
    }
    return round2(candidates * unitRate);
  }

  // flat_team
  const extraSeats = r.includedSeats ? Math.max(0, seats - r.includedSeats) : 0;
  const seatAddon = extraSeats * (r.extraSeatMonthly ?? 0);
  const extraJobs = r.includedJobs ? Math.max(0, jobs - r.includedJobs) : 0;
  const jobAddon = extraJobs * (r.extraJobMonthly ?? 0);
  return round2(base + seatAddon + jobAddon);
}

export function computeMedianMonthly(list: ToolItem[], input: HiringInputs): number {
  const nums = list
    .filter((it) => it.rate && it.rate.unit !== "open_source" && it.rate.unit !== "quote")
    .map((it) => estimateMonthlyCost(it, input))
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v) && v > 0)
    .sort((a, b) => a - b);
  if (nums.length === 0) return 0;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 === 1 ? nums[mid] : round2((nums[mid - 1] + nums[mid]) / 2);
}

export function computeLowestCommercialMonthly(list: ToolItem[], input: HiringInputs): {
  tool: ToolItem | null;
  monthly: number;
} {
  let best: ToolItem | null = null;
  let bestVal = Infinity;
  for (const it of list) {
    if (!it.rate || it.rate.unit === "open_source" || it.rate.unit === "quote") continue;
    const cost = estimateMonthlyCost(it, input);
    if (typeof cost === "number" && cost > 0 && cost < bestVal) {
      bestVal = cost;
      best = it;
    }
  }
  return { tool: best, monthly: Number.isFinite(bestVal) ? bestVal : 0 };
}

export function safeExternalHref(raw: string): string {
  try {
    const u = new URL(raw);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch {
    // invalid URL
  }
  return "https://hirekittiwake.windseed.app";
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
