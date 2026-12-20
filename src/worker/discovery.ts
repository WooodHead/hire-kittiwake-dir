// Scheduled GitHub discovery for active open-source ATS, recruiting CRM, assessment, and interview tools.
export interface DiscoveredRepo {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
  status: string;
}

const SEARCH_QUERIES: Array<{ q: string; topic: string }> = [
  { q: "applicant tracking system archived:false stars:>15", topic: "core-ats" },
  { q: "open source recruiting ats archived:false stars:>15", topic: "oss-self-hosted" },
  { q: "coding assessment platform archived:false stars:>20", topic: "assessment-testing" },
  { q: "interview scheduling open source archived:false stars:>20", topic: "interview-ops" },
];

const BLOCKLIST = [
  "awesome-",
  "leetcode",
  "cheatsheet",
  "roadmap",
  "interview-questions",
  "resume-template",
  "cv-template",
  "auto-apply",
  "scraper",
  "phishing",
  "clone",
  "homework",
  "practice-platform",
];

function slugifyRepo(fullName: string): string {
  return fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function runDiscoverySync(db: D1Database): Promise<{ checked: number; upserted: number }> {
  const now = new Date().toISOString();
  let checked = 0;
  let upserted = 0;

  for (const item of SEARCH_QUERIES) {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(item.q)}&sort=stars&order=desc&per_page=10`;
    let res: Response;
    try {
      res = await fetch(url, {
        headers: {
          "User-Agent": "HireKittiwake-Directory-Bot/1.0 (+https://hirekittiwake.windseed.app)",
          Accept: "application/vnd.github+json",
        },
      });
    } catch {
      continue;
    }
    if (!res.ok) continue;
    const data = (await res.json()) as {
      items?: Array<{
        full_name?: string;
        name?: string;
        html_url?: string;
        homepage?: string | null;
        description?: string | null;
        stargazers_count?: number;
        pushed_at?: string;
        archived?: boolean;
        disabled?: boolean;
        license?: { spdx_id?: string | null } | null;
      }>;
    };
    for (const repo of data.items || []) {
      checked += 1;
      if (!repo.full_name || !repo.html_url || repo.archived || repo.disabled) continue;
      const text = `${repo.full_name} ${repo.description || ""}`.toLowerCase();
      if (BLOCKLIST.some((word) => text.includes(word))) continue;
      const license = repo.license?.spdx_id || "";
      if (!license || license === "NOASSERTION") continue;
      const slug = slugifyRepo(repo.full_name);
      const safeHome =
        repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage.trim() : repo.html_url;
      await db
        .prepare(
          `INSERT INTO discovered_hiring_tools
             (slug, name, website, github_url, description, topic, stars, license, source_updated_at, status, discovered_at, refreshed_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 'active', ?10, ?10)
           ON CONFLICT(slug) DO UPDATE SET
             stars = excluded.stars,
             description = excluded.description,
             license = excluded.license,
             source_updated_at = excluded.source_updated_at,
             refreshed_at = excluded.refreshed_at`,
        )
        .bind(
          slug,
          (repo.name || repo.full_name).slice(0, 80),
          safeHome.slice(0, 220),
          repo.html_url.slice(0, 220),
          (repo.description || "").slice(0, 220),
          item.topic,
          repo.stargazers_count || 0,
          license.slice(0, 40),
          (repo.pushed_at || "").slice(0, 10),
          now,
        )
        .run();
      upserted += 1;
    }
  }
  return { checked, upserted };
}

export async function listDiscoveredTools(db: D1Database, limit = 18): Promise<DiscoveredRepo[]> {
  const res = await db
    .prepare(
      `SELECT slug, name, website, topic, stars, source_updated_at AS sourceUpdatedAt, status
       FROM discovered_hiring_tools
       WHERE status = 'active'
       ORDER BY stars DESC
       LIMIT ?1`,
    )
    .bind(limit)
    .all<DiscoveredRepo>();
  return res.results || [];
}
