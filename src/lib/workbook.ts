import {
  commercialItems,
  estimateMonthlyCost,
  ossItems,
  type HiringInputs,
  type ToolItem,
} from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export type WorkbookMode = "sample" | "pro";

function s(v: string | number, style = 0): Cell {
  return { v, s: style };
}

function f(formula: string, v: number | string, style = 0): Cell {
  return { f: formula, v, s: style };
}

function rateFormulaForRow(it: ToolItem, row: number, input: HiringInputs): { formula: string; cached: number } {
  const cached = estimateMonthlyCost(it, input) ?? 0;
  const r = it.rate!;
  const isAnnualExpr = `'Inputs & Summary'!$B$7="annual"`;
  const staffRef = `'Inputs & Summary'!$B$4`;
  const jobsRef = `'Inputs & Summary'!$B$5`;
  const seatsRef = `'Inputs & Summary'!$B$6`;
  const candRef = `'Inputs & Summary'!$B$8`;
  const annRef = `E${row}`;
  const monRef = `F${row}`;
  const incSeatsRef = `G${row}`;
  const extraSeatRef = `H${row}`;
  const incJobsRef = `I${row}`;
  const extraJobRef = `J${row}`;
  const unitRateRef = `K${row}`;

  const baseExpr = `IF(${isAnnualExpr},${annRef},${monRef})`;

  if (r.unit === "per_seat") {
    return { formula: `ROUND(${baseExpr}*${seatsRef},2)`, cached };
  }
  if (r.unit === "per_job_slot") {
    if (r.bands && r.bands.length > 0) {
      return { formula: buildBandIf(r.bands, jobsRef, isAnnualExpr), cached };
    }
    return { formula: `ROUND(${baseExpr}+MAX(0,${jobsRef}-${incJobsRef})*${extraJobRef},2)`, cached };
  }
  if (r.unit === "per_employee_band") {
    if (r.bands && r.bands.length > 0) {
      return { formula: buildBandIf(r.bands, staffRef, isAnnualExpr), cached };
    }
    return { formula: `ROUND(${baseExpr},2)`, cached };
  }
  if (r.unit === "per_candidate") {
    if (r.bands && r.bands.length > 0) {
      return { formula: buildBandIf(r.bands, candRef, isAnnualExpr), cached };
    }
    return { formula: `ROUND(${baseExpr}+MAX(0,${candRef}-${incJobsRef})*${unitRateRef},2)`, cached };
  }
  // flat_team
  return {
    formula: `ROUND(${baseExpr}+MAX(0,${seatsRef}-${incSeatsRef})*${extraSeatRef}+MAX(0,${jobsRef}-${incJobsRef})*${extraJobRef},2)`,
    cached,
  };
}

function buildBandIf(
  bands: Array<{ upTo: number; annualMonthly: number; monthlyRate: number }>,
  ref: string,
  isAnnualExpr: string,
): string {
  const last = bands[bands.length - 1];
  let expr = `IF(${isAnnualExpr},${last.annualMonthly},${last.monthlyRate})`;
  for (let i = bands.length - 2; i >= 0; i -= 1) {
    const b = bands[i];
    expr = `IF(${ref}<=${b.upTo},IF(${isAnnualExpr},${b.annualMonthly},${b.monthlyRate}),${expr})`;
  }
  return `ROUND(${expr},2)`;
}

export function buildHiringWorkbook(
  mode: WorkbookMode = "pro",
  input: HiringInputs = { headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "annual", monthlyCandidates: 48 },
): Uint8Array {
  const chosenCommercial = mode === "sample" ? commercialItems.slice(0, 10) : commercialItems;
  const monthlyCandidates = input.monthlyCandidates ?? input.activeJobs * 6;
  const normalizedInput: HiringInputs = { ...input, monthlyCandidates };

  const lastPlanRow = 2 + chosenCommercial.length - 1;
  const commercialCosts = chosenCommercial.map((it) => estimateMonthlyCost(it, normalizedInput) ?? 0);
  const totalMonthly = commercialCosts.reduce((a, b) => a + b, 0);
  const avgMonthly = commercialCosts.length ? totalMonthly / commercialCosts.length : 0;
  const minMonthly = commercialCosts.length ? Math.min(...commercialCosts) : 0;
  const maxMonthly = commercialCosts.length ? Math.max(...commercialCosts) : 0;
  const sorted = [...commercialCosts].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMonthly = sorted.length
    ? sorted.length % 2 === 1
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2
    : 0;

  // Sheet 1: Inputs & Summary
  const summaryRows: Cell[][] = [
    [s("HireKittiwake 2026 ATS & Recruiting Software Cost Workbook", 1), s("", 1), s("", 1), s("", 1)],
    [s(mode === "sample" ? "Edition: Free Sample (10 commercial plans)" : "Edition: Full Pro Edition (all verified commercial & OSS plans)", 0), s("Generated: 2026-12-20", 0)],
    [s("Parameter", 2), s("Value", 2), s("Unit", 2), s("Notes", 2)],
    [s("Company Headcount", 0), s(normalizedInput.headcount, 3), s("employees", 0), s("Drives headcount-band ATS plans such as Workable & Ashby", 0)],
    [s("Active Open Jobs", 0), s(normalizedInput.activeJobs, 3), s("open roles", 0), s("Drives job-slot plans such as Betterteam, Polymer & JobScore", 0)],
    [s("Hiring / Recruiter Seats", 0), s(normalizedInput.hiringSeats, 3), s("paid seats", 0), s("Drives per-seat agency CRM & sourcing tools", 0)],
    [s("Billing Cycle", 0), s(normalizedInput.cycle, 3), s("annual / monthly", 0), s("Change between annual and monthly to compare savings", 0)],
    [s("Monthly Assessed Candidates", 0), s(monthlyCandidates, 3), s("candidates/mo", 0), s("Used by pay-per-candidate testing and background checks", 0)],
    [],
    [s("Summary Metric", 2), s("Formula Result (USD)", 2), s("Scope", 2), s("Annualized Equivalent", 2)],
    [
      s("Commercial Plans Evaluated", 0),
      f(`COUNTA('All Priced Plans'!A2:A${lastPlanRow})`, chosenCommercial.length, 3),
      s("Verified 2026 USD", 0),
      f(`COUNTIF('Open Source & Licenses'!A2:A${1 + ossItems.length},"<>")`, ossItems.length, 3),
    ],
    [
      s("Median Monthly Estimate", 0),
      f(`ROUND(MEDIAN('All Priced Plans'!L2:L${lastPlanRow}),2)`, Math.round(medianMonthly * 100) / 100, 4),
      s("per month", 0),
      f(`ROUND(B12*12,2)`, Math.round(medianMonthly * 12 * 100) / 100, 4),
    ],
    [
      s("Lowest Monthly Estimate", 0),
      f(`ROUND(MIN('All Priced Plans'!L2:L${lastPlanRow}),2)`, Math.round(minMonthly * 100) / 100, 4),
      s("per month", 0),
      f(`ROUND(B13*12,2)`, Math.round(minMonthly * 12 * 100) / 100, 4),
    ],
    [
      s("Highest Monthly Estimate", 0),
      f(`ROUND(MAX('All Priced Plans'!L2:L${lastPlanRow}),2)`, Math.round(maxMonthly * 100) / 100, 4),
      s("per month", 0),
      f(`ROUND(B14*12,2)`, Math.round(maxMonthly * 12 * 100) / 100, 4),
    ],
    [
      s("Average Monthly Estimate", 0),
      f(`ROUND(AVERAGE('All Priced Plans'!L2:L${lastPlanRow}),2)`, Math.round(avgMonthly * 100) / 100, 4),
      s("per month", 0),
      f(`ROUND(B15*12,2)`, Math.round(avgMonthly * 12 * 100) / 100, 4),
    ],
    [],
    [s("Important Notice", 2), s("Pricing estimates are informational procurement references only and do not constitute employment law, HR compliance, or EEO/GDPR legal advice.", 0)],
  ];

  // Sheet 2: All Priced Plans
  const planRows: Cell[][] = [
    [
      s("Tool", 2),
      s("Category", 2),
      s("Plan Name", 2),
      s("Billing Unit", 2),
      s("Annual Monthly Base ($)", 2),
      s("Monthly Base ($)", 2),
      s("Included Seats", 2),
      s("Extra Seat ($)", 2),
      s("Included Jobs/Units", 2),
      s("Extra Job ($)", 2),
      s("Unit Rate ($)", 2),
      s("Est. Monthly ($)", 2),
      s("Est. Annual ($)", 2),
      s("Verified Source URL", 2),
      s("Verified Date", 2),
    ],
  ];

  chosenCommercial.forEach((it, idx) => {
    const r = it.rate!;
    const rowNum = idx + 2;
    const est = rateFormulaForRow(it, rowNum, normalizedInput);
    const incUnits = r.unit === "per_candidate" ? (r.includedUnits ?? 0) : (r.includedJobs ?? 0);
    const unitRate = r.unit === "per_candidate" ? (r.extraUnitRate ?? r.annualMonthly) : 0;
    planRows.push([
      s(it.name, 0),
      s(it.cat, 0),
      s(r.planName, 0),
      s(r.unit, 0),
      s(r.annualMonthly, 4),
      s(r.monthlyRate, 4),
      s(r.includedSeats ?? 0, 3),
      s(r.extraSeatMonthly ?? 0, 4),
      s(incUnits, 3),
      s(r.extraJobMonthly ?? 0, 4),
      s(unitRate, 4),
      f(est.formula, est.cached, 4),
      f(`ROUND(L${rowNum}*12,2)`, Math.round(est.cached * 12 * 100) / 100, 4),
      s(r.sourceUrl, 0),
      s(r.verifiedDate, 0),
    ]);
  });

  // Sheet 3: Headcount Cliffs
  const scenarios: Array<{ label: string; staff: number; jobs: number; seats: number; cands: number }> = [
    { label: "Seed Startup (10 staff, 2 jobs, 2 seats)", staff: 10, jobs: 2, seats: 2, cands: 12 },
    { label: "Early Team (25 staff, 4 jobs, 3 seats)", staff: 25, jobs: 4, seats: 3, cands: 24 },
    { label: "Growth SMB (50 staff, 8 jobs, 5 seats)", staff: 50, jobs: 8, seats: 5, cands: 48 },
    { label: "Scaling Org (100 staff, 15 jobs, 8 seats)", staff: 100, jobs: 15, seats: 8, cands: 90 },
    { label: "Mid-Market (250 staff, 25 jobs, 15 seats)", staff: 250, jobs: 25, seats: 15, cands: 150 },
    { label: "Large Team (500 staff, 40 jobs, 25 seats)", staff: 500, jobs: 40, seats: 25, cands: 240 },
  ];
  const cliffRows: Cell[][] = [
    [
      s("Tool", 2),
      s("Billing Unit", 2),
      ...scenarios.map((sc) => s(sc.label, 2)),
      s("10 -> 500 Multiplier", 2),
    ],
  ];
  chosenCommercial.forEach((it, idx) => {
    const rNum = idx + 2;
    const vals = scenarios.map((sc) =>
      estimateMonthlyCost(it, {
        headcount: sc.staff,
        activeJobs: sc.jobs,
        hiringSeats: sc.seats,
        cycle: normalizedInput.cycle,
        monthlyCandidates: sc.cands,
      }) ?? 0,
    );
    const ratio = vals[0] > 0 ? Math.round((vals[5] / vals[0]) * 100) / 100 : 1;
    cliffRows.push([
      s(it.name, 0),
      s(it.rate!.unit, 0),
      ...vals.map((v) => s(v, 4)),
      f(`IF(C${rNum}>0,ROUND(H${rNum}/C${rNum},2),1)`, ratio, 3),
    ]);
  });

  // Sheet 4: Open Source & Licenses
  const ossRows: Cell[][] = [
    [
      s("Project", 2),
      s("Category", 2),
      s("GitHub Repo", 2),
      s("Verified License", 2),
      s("Stars", 2),
      s("Last Push", 2),
      s("Est. Software Fee ($/mo)", 2),
      s("Official URL", 2),
    ],
  ];
  ossItems.forEach((it) => {
    ossRows.push([
      s(it.name, 0),
      s(it.cat, 0),
      s(it.repo || "", 0),
      s(it.license || "Check repo", 0),
      s(it.stars ?? 0, 3),
      s(it.pushedAt || "", 0),
      s(0, 4),
      s(it.url, 0),
    ]);
  });

  // Sheet 5: Methodology & Notes
  const noteRows: Cell[][] = [
    [s("Section", 2), s("Details", 2)],
    [s("Verification Date", 0), s("All commercial USD rates and open-source licenses were verified directly on 2026-12-20.", 0)],
    [s("Currency Policy", 0), s("Only verbatim published USD rates are included in numeric formulas. GBP/EUR-only or quote-only platforms are excluded from median calculations.", 0)],
    [s("Billing Models", 0), s("per_employee_band uses published employee bands; per_seat multiplies by hiring seats; per_job_slot maps active open jobs; flat_team includes team caps plus add-ons; per_candidate scales by monthly assessed candidates.", 0)],
    [s("Open-Source Licenses", 0), s("Copyleft licenses (GPL, AGPL, LGPL, MPL-2.0) were read from raw repository license files rather than relying solely on automated badges. Confirm legal compliance before modifying or distributing.", 0)],
    [s("Disclaimer", 0), s("Pricing estimates are informational procurement references only and do not constitute employment law, HR compliance, or EEO/GDPR legal advice.", 0)],
    [s("Updates & Support", 0), s("Visit https://hirekittiwake.windseed.app/export to download updated editions with your one-time Pro account.", 0)],
  ];

  const sheets: Sheet[] = [
    { name: "Inputs & Summary", rows: summaryRows, widths: [34, 24, 20, 48] },
    { name: "All Priced Plans", rows: planRows, widths: [22, 18, 22, 18, 16, 15, 13, 13, 14, 13, 13, 15, 15, 40, 14] },
    { name: "Headcount Cliffs", rows: cliffRows, widths: [22, 18, 18, 18, 18, 18, 18, 18, 16] },
    { name: "Open Source & Licenses", rows: ossRows, widths: [22, 18, 30, 22, 12, 14, 18, 40] },
    { name: "Methodology & Notes", rows: noteRows, widths: [26, 86] },
  ];

  return buildXlsxBytes(sheets);
}
