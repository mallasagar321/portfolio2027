import { useEffect, useState } from "react";
import { profile } from "../portfolio";
import Icon from "./Icon";

type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
};

const CACHE_MINUTES = 10;

// The GitHub username comes from the GitHub link in portfolio.ts
function getUsername(): string {
  const github = profile.socials.find((social) => social.name === "GitHub");
  return github ? (new URL(github.url).pathname.split("/").filter(Boolean)[0] ?? "") : "";
}

// Loads the latest public repositories straight from GitHub's public API (no key needed).
// GitHub allows 60 requests per hour per visitor, so the answer is cached for a few
// minutes in sessionStorage. If anything fails, the section simply does not appear.
async function loadRepos(username: string): Promise<Repo[]> {
  const cacheKey = `github-repos:${username}`;
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) ?? "null");
    if (cached && Date.now() - cached.time < CACHE_MINUTES * 60_000) return cached.repos;
  } catch {
    // storage unavailable or corrupted cache: just load again
  }

  const response = await fetch(
    `https://api.github.com/users/${username}/repos?sort=pushed&per_page=30`,
    { headers: { Accept: "application/vnd.github+json" } },
  );
  if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);

  const all: Repo[] = await response.json();
  const repos = all
    .filter((repo) => !repo.fork)
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, 6);

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), repos }));
  } catch {
    // ignore: caching is only an optimisation
  }
  return repos;
}

export default function GithubActivity() {
  const username = getUsername();
  const [repos, setRepos] = useState<Repo[]>([]);

  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    loadRepos(username)
      .then((list) => !cancelled && setRepos(list))
      .catch(() => !cancelled && setRepos([]));
    return () => {
      cancelled = true;
    };
  }, [username]);

  if (repos.length === 0) return null;

  return (
    <div className="github-activity">
      <div className="github-heading">
        <div>
          <p className="eyebrow">
            <span>//</span> LIVE FROM GITHUB
          </p>
          <h3>Latest repositories</h3>
        </div>
        <a
          className="text-link"
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View all on GitHub <Icon name="diagonal" size={15} />
        </a>
      </div>
      <ul className="repo-grid">
        {repos.map((repo) => (
          <li key={repo.id}>
            <a
              className="panel repo-card"
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="repo-name">
                <Icon name="github" size={16} /> {repo.name}
              </span>
              <span className="repo-description">{repo.description ?? "No description provided."}</span>
              <span className="repo-meta">
                {repo.language && <span>{repo.language}</span>}
                <span aria-label={`${repo.stargazers_count} stars`}>
                  <Icon name="star" size={13} /> {repo.stargazers_count}
                </span>
                <span>
                  Updated{" "}
                  {new Date(repo.pushed_at).toLocaleDateString("en", { month: "short", year: "numeric" })}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
