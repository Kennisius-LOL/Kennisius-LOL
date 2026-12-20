// Zero-dependency GitHub stats fetcher for Kennisius-LOL profile
// Reads GITHUB_TOKEN if provided (for higher rate limits in GitHub Actions)

import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const USER = "Kennisius-LOL";
const TOKEN = process.env.GITHUB_TOKEN || "";

const headers = {
  "User-Agent": "massie-profile-updater",
  Accept: "application/vnd.github+json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function gh(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} on ${url}`);
  return res.json();
}

async function main() {
  const user = await gh(`https://api.github.com/users/${USER}`);
  const repos = await gh(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`);
  const publicRepos = repos.filter((r) => !r.private && !r.fork);

  const totalStars = publicRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

  // Aggregate language bytes across public non-fork repos
  const langBytes = {};
  for (const r of publicRepos) {
    try {
      const langs = await gh(r.languages_url);
      for (const [k, v] of Object.entries(langs)) {
        langBytes[k] = (langBytes[k] || 0) + v;
      }
    } catch {
      // Skip individual repo language failures gracefully
    }
  }

  const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const topLanguages = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      pct: Math.max(1, Math.round((bytes / totalBytes) * 100)),
    }));

  const stats = {
    updatedAt: new Date().toISOString().slice(0, 10),
    publicRepos: user.public_repos ?? publicRepos.length,
    followers: user.followers ?? 0,
    stars: totalStars,
    languages: topLanguages,
  };

  writeFileSync(join(__dirname, "stats.json"), JSON.stringify(stats, null, 2) + "\n", "utf8");
  console.log("Updated profile/stats.json:", stats);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
