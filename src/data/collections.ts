export interface ComparePair {
  slug: string;
  left: string;
  right: string;
  titleEn: string;
  titleZh: string;
}

export interface BudgetScenario {
  slug: string;
  headcount: number;
  activeJobs: number;
  hiringSeats: number;
  cycle: "annual" | "monthly";
  focusCat: "all" | "core-ats" | "agency-crm" | "sourcing-outreach" | "assessment-testing" | "interview-ops";
  titleEn: string;
  titleZh: string;
}

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  publishedDate: string;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "greenhouse-vs-lever", left: "greenhouse", right: "lever", titleEn: "Greenhouse vs Lever", titleZh: "Greenhouse 对比 Lever" },
  { slug: "ashby-vs-greenhouse", left: "ashby", right: "greenhouse", titleEn: "Ashby vs Greenhouse", titleZh: "Ashby 对比 Greenhouse" },
  { slug: "ashby-vs-workable", left: "ashby", right: "workable", titleEn: "Ashby vs Workable", titleZh: "Ashby 对比 Workable" },
  { slug: "workable-vs-jazzhr", left: "workable", right: "jazzhr", titleEn: "Workable vs JazzHR", titleZh: "Workable 对比 JazzHR" },
  { slug: "polymer-vs-jobscore", left: "polymer", right: "jobscore", titleEn: "Polymer vs JobScore", titleZh: "Polymer 对比 JobScore" },
  { slug: "jazzhr-vs-jobscore", left: "jazzhr", right: "jobscore", titleEn: "JazzHR vs JobScore", titleZh: "JazzHR 对比 JobScore" },
  { slug: "jazzhr-vs-betterteam", left: "jazzhr", right: "betterteam", titleEn: "JazzHR vs Betterteam", titleZh: "JazzHR 对比 Betterteam" },
  { slug: "polymer-vs-vivahr", left: "polymer", right: "vivahr", titleEn: "Polymer vs VIVAHR", titleZh: "Polymer 对比 VIVAHR" },
  { slug: "applicantstack-vs-betterteam", left: "applicantstack", right: "betterteam", titleEn: "ApplicantStack vs Betterteam", titleZh: "ApplicantStack 对比 Betterteam" },
  { slug: "loxo-vs-recruit-crm", left: "loxo", right: "recruit-crm", titleEn: "Loxo vs Recruit CRM", titleZh: "Loxo 对比 Recruit CRM" },
  { slug: "manatal-vs-zoho-recruit", left: "manatal", right: "zoho-recruit", titleEn: "Manatal vs Zoho Recruit", titleZh: "Manatal 对比 Zoho Recruit" },
  { slug: "crelate-vs-loxo", left: "crelate", right: "loxo", titleEn: "Crelate vs Loxo", titleZh: "Crelate 对比 Loxo" },
  { slug: "tracker-rms-vs-catseye-cats", left: "tracker-rms", right: "catseye-cats", titleEn: "Tracker vs CATS", titleZh: "Tracker 对比 CATS" },
  { slug: "recruiterflow-vs-recruit-crm", left: "recruiterflow", right: "recruit-crm", titleEn: "Recruiterflow vs Recruit CRM", titleZh: "Recruiterflow 对比 Recruit CRM" },
  { slug: "top-echelon-vs-crelate", left: "top-echelon", right: "crelate", titleEn: "Top Echelon vs Crelate", titleZh: "Top Echelon 对比 Crelate" },
  { slug: "recruitly-vs-manatal", left: "recruitly", right: "manatal", titleEn: "Recruitly vs Manatal", titleZh: "Recruitly 对比 Manatal" },
  { slug: "juicebox-vs-hireez", left: "juicebox", right: "hireez", titleEn: "Juicebox vs hireEZ", titleZh: "Juicebox 对比 hireEZ" },
  { slug: "contactout-vs-rocketreach", left: "contactout", right: "rocketreach", titleEn: "ContactOut vs RocketReach", titleZh: "ContactOut 对比 RocketReach" },
  { slug: "testgorilla-vs-testdome", left: "testgorilla", right: "testdome", titleEn: "TestGorilla vs TestDome", titleZh: "TestGorilla 对比 TestDome" },
  { slug: "hackerrank-vs-coderpad", left: "hackerrank", right: "coderpad", titleEn: "HackerRank vs CoderPad", titleZh: "HackerRank 对比 CoderPad" },
  { slug: "codesignal-vs-codility", left: "codesignal", right: "codility", titleEn: "CodeSignal vs Codility", titleZh: "CodeSignal 对比 Codility" },
  { slug: "hackerrank-vs-codesignal", left: "hackerrank", right: "codesignal", titleEn: "HackerRank vs CodeSignal", titleZh: "HackerRank 对比 CodeSignal" },
  { slug: "adaface-vs-equip", left: "adaface", right: "equip", titleEn: "Adaface vs Equip", titleZh: "Adaface 对比 Equip" },
  { slug: "canditech-vs-byte-byte-coders", left: "canditech", right: "byte-byte-coders", titleEn: "Canditech vs CodeSubmit", titleZh: "Canditech 对比 CodeSubmit" },
  { slug: "skillrobo-vs-utopia-test", left: "skillrobo", right: "utopia-test", titleEn: "SkillRobo vs TestTrick", titleZh: "SkillRobo 对比 TestTrick" },
  { slug: "willo-vs-hireflix", left: "willo", right: "hireflix", titleEn: "Willo vs Hireflix", titleZh: "Willo 对比 Hireflix" },
  { slug: "checkr-vs-goodhire", left: "checkr", right: "goodhire", titleEn: "Checkr vs GoodHire", titleZh: "Checkr 对比 GoodHire" },
  { slug: "honeit-vs-chilipiper-hiring", left: "honeit", right: "chilipiper-hiring", titleEn: "Honeit vs SavvyCal", titleZh: "Honeit 对比 SavvyCal" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "ats-10staff-2jobs-annual", headcount: 10, activeJobs: 2, hiringSeats: 2, cycle: "annual", focusCat: "core-ats", titleEn: "Seed team · 10 staff · 2 jobs (Annual)", titleZh: "种子团队 · 10 人 · 2 职位（年付）" },
  { slug: "ats-10staff-2jobs-monthly", headcount: 10, activeJobs: 2, hiringSeats: 2, cycle: "monthly", focusCat: "core-ats", titleEn: "Seed team · 10 staff · 2 jobs (Monthly)", titleZh: "种子团队 · 10 人 · 2 职位（月付）" },
  { slug: "ats-25staff-4jobs-annual", headcount: 25, activeJobs: 4, hiringSeats: 3, cycle: "annual", focusCat: "core-ats", titleEn: "Early startup · 25 staff · 4 jobs (Annual)", titleZh: "初创团队 · 25 人 · 4 职位（年付）" },
  { slug: "ats-25staff-4jobs-monthly", headcount: 25, activeJobs: 4, hiringSeats: 3, cycle: "monthly", focusCat: "core-ats", titleEn: "Early startup · 25 staff · 4 jobs (Monthly)", titleZh: "初创团队 · 25 人 · 4 职位（月付）" },
  { slug: "ats-50staff-8jobs-annual", headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "annual", focusCat: "core-ats", titleEn: "Growth SMB · 50 staff · 8 jobs (Annual)", titleZh: "成长企业 · 50 人 · 8 职位（年付）" },
  { slug: "ats-50staff-8jobs-monthly", headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "monthly", focusCat: "core-ats", titleEn: "Growth SMB · 50 staff · 8 jobs (Monthly)", titleZh: "成长企业 · 50 人 · 8 职位（月付）" },
  { slug: "ats-100staff-15jobs-annual", headcount: 100, activeJobs: 15, hiringSeats: 8, cycle: "annual", focusCat: "core-ats", titleEn: "Scaling org · 100 staff · 15 jobs (Annual)", titleZh: "扩张企业 · 100 人 · 15 职位（年付）" },
  { slug: "ats-100staff-15jobs-monthly", headcount: 100, activeJobs: 15, hiringSeats: 8, cycle: "monthly", focusCat: "core-ats", titleEn: "Scaling org · 100 staff · 15 jobs (Monthly)", titleZh: "扩张企业 · 100 人 · 15 职位（月付）" },
  { slug: "ats-250staff-25jobs-annual", headcount: 250, activeJobs: 25, hiringSeats: 15, cycle: "annual", focusCat: "core-ats", titleEn: "Mid-market · 250 staff · 25 jobs (Annual)", titleZh: "中型公司 · 250 人 · 25 职位（年付）" },
  { slug: "ats-500staff-40jobs-annual", headcount: 500, activeJobs: 40, hiringSeats: 25, cycle: "annual", focusCat: "core-ats", titleEn: "Large org · 500 staff · 40 jobs (Annual)", titleZh: "大型团队 · 500 人 · 40 职位（年付）" },
  { slug: "agency-2seats-annual", headcount: 10, activeJobs: 6, hiringSeats: 2, cycle: "annual", focusCat: "agency-crm", titleEn: "Boutique agency · 2 recruiter seats (Annual)", titleZh: "小型猎头 · 2 个席位（年付）" },
  { slug: "agency-5seats-annual", headcount: 25, activeJobs: 12, hiringSeats: 5, cycle: "annual", focusCat: "agency-crm", titleEn: "Search firm · 5 recruiter seats (Annual)", titleZh: "猎头机构 · 5 个席位（年付）" },
  { slug: "agency-5seats-monthly", headcount: 25, activeJobs: 12, hiringSeats: 5, cycle: "monthly", focusCat: "agency-crm", titleEn: "Search firm · 5 recruiter seats (Monthly)", titleZh: "猎头机构 · 5 个席位（月付）" },
  { slug: "agency-12seats-annual", headcount: 50, activeJobs: 25, hiringSeats: 12, cycle: "annual", focusCat: "agency-crm", titleEn: "Staffing agency · 12 recruiter seats (Annual)", titleZh: "外包招聘 · 12 个席位（年付）" },
  { slug: "agency-25seats-annual", headcount: 100, activeJobs: 50, hiringSeats: 25, cycle: "annual", focusCat: "agency-crm", titleEn: "Multi-desk agency · 25 recruiter seats (Annual)", titleZh: "多团队猎头 · 25 个席位（年付）" },
  { slug: "sourcing-1seat-annual", headcount: 15, activeJobs: 3, hiringSeats: 1, cycle: "annual", focusCat: "sourcing-outreach", titleEn: "Solo sourcer · 1 seat (Annual)", titleZh: "单人寻访 · 1 个席位（年付）" },
  { slug: "sourcing-4seats-annual", headcount: 60, activeJobs: 10, hiringSeats: 4, cycle: "annual", focusCat: "sourcing-outreach", titleEn: "Talent sourcing pod · 4 seats (Annual)", titleZh: "寻访小组 · 4 个席位（年付）" },
  { slug: "sourcing-10seats-annual", headcount: 200, activeJobs: 25, hiringSeats: 10, cycle: "annual", focusCat: "sourcing-outreach", titleEn: "Outbound team · 10 seats (Annual)", titleZh: "主动寻访团队 · 10 个席位（年付）" },
  { slug: "assess-3roles-annual", headcount: 30, activeJobs: 3, hiringSeats: 3, cycle: "annual", focusCat: "assessment-testing", titleEn: "Lean tech screen · 3 roles (Annual)", titleZh: "轻量技术笔试 · 3 职位（年付）" },
  { slug: "assess-10roles-annual", headcount: 100, activeJobs: 10, hiringSeats: 6, cycle: "annual", focusCat: "assessment-testing", titleEn: "Engineering loop · 10 roles (Annual)", titleZh: "研发招聘评估 · 10 职位（年付）" },
  { slug: "assess-25roles-monthly", headcount: 250, activeJobs: 25, hiringSeats: 12, cycle: "monthly", focusCat: "assessment-testing", titleEn: "Peak hiring sprint · 25 roles (Monthly)", titleZh: "集中校招冲刺 · 25 职位（月付）" },
  { slug: "ops-5seats-annual", headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "annual", focusCat: "interview-ops", titleEn: "Interview ops · 5 coordinators (Annual)", titleZh: "面试协作 · 5 名协调员（年付）" },
  { slug: "ops-15seats-annual", headcount: 200, activeJobs: 20, hiringSeats: 15, cycle: "annual", focusCat: "interview-ops", titleEn: "High-volume screening · 15 seats (Annual)", titleZh: "批量视频初筛 · 15 席位（年付）" },
  { slug: "full-stack-50staff-annual", headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "annual", focusCat: "all", titleEn: "Full recruiting stack · 50 staff (Annual)", titleZh: "全套招聘组合 · 50 人团队（年付）" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "ats-headcount-and-seat-pricing-cliffs-2026",
    titleEn: "2026 ATS Pricing Cliffs: Headcount Bands vs Job Slots vs Flat Team Rates",
    titleZh: "2026 ATS 收费分档详解：员工人数、在招职位与固定月费对比",
    summaryEn: "Compare how Workable, Ashby, JazzHR, Polymer, Betterteam, VIVAHR, and JobScore jump in cost from 10 to 500 employees.",
    summaryZh: "对比 Workable、Ashby、JazzHR、Polymer、Betterteam、VIVAHR 与 JobScore 从 10 人扩至 500 人的月费变化。",
    publishedDate: "2026-12-20",
  },
  {
    slug: "agency-recruiting-crm-and-sourcing-tco-2026",
    titleEn: "Agency Recruiting CRM & Candidate Sourcing TCO Guide (2026)",
    titleZh: "2026 猎头机构 CRM 与候选人寻访软件总成本指南",
    summaryEn: "Verified per-seat economics for Loxo, Recruit CRM, Manatal, Zoho Recruit, Crelate, Tracker, CATS, Recruiterflow, Juicebox, and ContactOut.",
    summaryZh: "核验 Loxo、Recruit CRM、Manatal、Zoho Recruit、Crelate、Tracker、CATS、Recruiterflow、Juicebox 与 ContactOut 按席位真实账单。",
    publishedDate: "2026-12-20",
  },
  {
    slug: "skills-assessment-and-interview-ops-budget-2026",
    titleEn: "Skills Assessment, Video Screening & Background Check Budgeting (2026)",
    titleZh: "2026 技能测评、视频初筛与背景调查预算指南",
    summaryEn: "Flat subscriptions vs pay-per-candidate credits across TestGorilla, HackerRank, CoderPad, CodeSignal, Codility, TestDome, Adaface, Willo, and Checkr.",
    summaryZh: "拆解 TestGorilla、HackerRank、CoderPad、CodeSignal、Codility、TestDome、Adaface、Willo 与 Checkr 的包月与按人计费差异。",
    publishedDate: "2026-12-20",
  },
  {
    slug: "open-source-ats-and-self-hosted-hiring-guide-2026",
    titleEn: "Open-Source ATS & Self-Hosted Recruiting Stack Guide (2026)",
    titleZh: "2026 开源 ATS 与自托管招聘系统选型指南",
    summaryEn: "Active repository health, verified copyleft vs permissive licenses, and hosting effort across Frappe HR, Horilla HR, OpenCATS, OrangeHRM, and more.",
    summaryZh: "核查 Frappe HR、Horilla HR、OpenCATS、OrangeHRM 等全部活跃开源招聘仓库的原始许可与自托管成本。",
    publishedDate: "2026-12-20",
  },
];
