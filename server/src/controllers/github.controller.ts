import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

interface GhUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  followers: number;
  public_repos: number;
  html_url: string;
}

interface GhRepo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
}

interface Contributions {
  total: number;
  weeks: { d: string; c: number }[][];
}

interface GithubData {
  profile: {
    login: string;
    name: string | null;
    avatar: string;
    bio: string | null;
    followers: number;
    publicRepos: number;
    url: string;
  };
  repos: {
    name: string;
    description: string | null;
    url: string;
    language: string | null;
    stars: number;
    forks: number;
    pushedAt: string;
  }[];
  contributions: Contributions | null;
  fetchedAt: string;
}

const TTL = 30 * 60 * 1000; // refresh from GitHub at most every 30 minutes
const token = env.GITHUB_TOKEN || undefined;

let cache: { at: number; data: GithubData } | null = null;
let inflight: Promise<GithubData> | null = null;

const headers = (extra: Record<string, string> = {}) => ({
  "User-Agent": "portfolio-site",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...extra,
});

async function ghFetch<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: headers({ Accept: "application/vnd.github+json" }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
  return (await res.json()) as T;
}

// The contribution graph needs GitHub's GraphQL API, which requires a token. Without one it is simply left out.
async function fetchContributions(
  login: string,
): Promise<Contributions | null> {
  if (!token) return null;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: headers({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      query: `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`,
      variables: { login },
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;

  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions: number;
            weeks: {
              contributionDays: { date: string; contributionCount: number }[];
            }[];
          };
        };
      };
    };
  };
  const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) return null;

  return {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) =>
      w.contributionDays.map((d) => ({ d: d.date, c: d.contributionCount })),
    ),
  };
}

async function build(): Promise<GithubData> {
  const login = env.GITHUB_USERNAME;
  const safe = encodeURIComponent(login);

  const [user, repos, contributions] = await Promise.all([
    ghFetch<GhUser>(`/users/${safe}`),
    ghFetch<GhRepo[]>(
      `/users/${safe}/repos?per_page=100&sort=pushed&type=owner`,
    ),
    fetchContributions(login).catch(() => null), // a missing graph must never break the section
  ]);

  const shown = repos
    .filter(
      (r) =>
        !r.fork && !r.archived && r.name.toLowerCase() !== login.toLowerCase(),
    ) // skips forks and the profile README repo
    .sort(
      (a, b) =>
        new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
    )
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      pushedAt: r.pushed_at,
    }));

  return {
    profile: {
      login: user.login,
      name: user.name,
      avatar: user.avatar_url,
      bio: user.bio,
      followers: user.followers,
      publicRepos: user.public_repos,
      url: user.html_url,
    },
    repos: shown,
    contributions,
    fetchedAt: new Date().toISOString(),
  };
}

export const getGithub = asyncHandler(async (_req, res) => {
  const fresh = cache && Date.now() - cache.at < TTL;

  if (!fresh) {
    // One refresh at a time, even if many visitors arrive together
    inflight ??= build()
      .then((data) => {
        cache = { at: Date.now(), data };
        return data;
      })
      .finally(() => {
        inflight = null;
      });

    try {
      await inflight;
    } catch (err) {
      if (!cache) throw new ApiError(502, "GitHub isn't reachable right now");
      console.error("GitHub refresh failed, serving older data:", err); // better to show slightly old data than nothing
    }
  }

  res.set("Cache-Control", "public, max-age=300").json(cache!.data);
});
