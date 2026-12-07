import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useGithub, type GithubData } from "@/lib/github";

// Colours GitHub uses for the most common languages
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Python: "#3572a5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00add8",
  PHP: "#4f5d95",
  Shell: "#89e051",
  Dart: "#00b4ab",
  Kotlin: "#a97bff",
  Swift: "#f05138",
  Rust: "#dea584",
};

function timeAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years > 1 ? "s" : ""} ago`;
}

// ---------- Contribution graph (only appears when the server has a GitHub token) ----------
const FILLS = [
  "hsl(var(--muted))",
  "hsl(var(--primary) / 0.3)",
  "hsl(var(--primary) / 0.5)",
  "hsl(var(--primary) / 0.75)",
  "hsl(var(--primary))",
];

function ContributionGraph({
  data,
}: {
  data: NonNullable<GithubData["contributions"]>;
}) {
  const weeks = data.weeks.slice(-26); // about the last six months
  const max = Math.max(...weeks.flat().map((d) => d.c), 1);
  const cell = 11;
  const gap = 3;
  const step = cell + gap;
  const width = weeks.length * step - gap;
  const height = 7 * step - gap;
  const total = weeks.flat().reduce((s, d) => s + d.c, 0);

  return (
    <div className="mt-8">
      <p className="mb-3 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          {total.toLocaleString()} contributions
        </span>{" "}
        in the last six months
      </p>
      <div className="overflow-x-auto pb-1">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Contribution graph: ${total} contributions in the last six months`}
        >
          {weeks.map((week, wi) =>
            week.map((day) => {
              const level =
                day.c === 0 ? 0 : Math.min(4, Math.ceil((day.c / max) * 4));
              const row = new Date(`${day.d}T00:00:00Z`).getUTCDay(); // keeps partial weeks lined up
              return (
                <rect
                  key={day.d}
                  x={wi * step}
                  y={row * step}
                  width={cell}
                  height={cell}
                  rx={2}
                  fill={FILLS[level]}
                >
                  <title>{`${day.c} contribution${day.c === 1 ? "" : "s"} on ${day.d}`}</title>
                </rect>
              );
            }),
          )}
        </svg>
      </div>
    </div>
  );
}

// ---------- Section ----------
export function GithubSection() {
  const { data, isLoading, isError } = useGithub();

  if (isError) return null; // visitors never see an error for an optional section

  if (isLoading) {
    return (
      <section
        className="container py-12 sm:py-16"
        aria-busy="true"
        aria-label="Loading GitHub activity"
      >
        <div className="h-64 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      </section>
    );
  }

  if (!data) return null;
  const { profile, repos, contributions } = data;

  return (
    <section
      className="container py-12 sm:py-16"
      aria-labelledby="github-heading"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 id="github-heading" className="text-3xl font-bold sm:text-4xl">
          On GitHub
        </h2>
        <Button asChild variant="outline">
          <a href={profile.url} target="_blank" rel="noreferrer noopener">
            View profile
          </a>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <img
          src={profile.avatar}
          alt=""
          width={56}
          height={56}
          loading="lazy"
          className="size-14 shrink-0 rounded-full border"
        />
        <div className="min-w-0">
          <p className="font-display text-lg font-bold">
            {profile.name ?? profile.login}{" "}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              @{profile.login}
            </span>
          </p>
          <p className="text-sm text-muted-foreground">
            {profile.publicRepos} public repositories, {profile.followers}{" "}
            follower{profile.followers === 1 ? "" : "s"}
          </p>
        </div>
      </div>
      {profile.bio && (
        <p className="mt-4 max-w-2xl text-muted-foreground">{profile.bio}</p>
      )}

      {contributions && <ContributionGraph data={contributions} />}

      {repos.length > 0 && (
        <ul className="mt-8 divide-y border-y">
          {repos.map((r) => (
            <li key={r.name}>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:gap-8"
              >
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-bold underline-offset-4 group-hover:underline">
                    {r.name}
                  </h3>
                  {r.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {r.description}
                    </p>
                  )}
                </div>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground sm:justify-end">
                  {r.language && (
                    <span className="flex items-center gap-1.5">
                      <span
                        aria-hidden
                        className="size-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            LANGUAGE_COLORS[r.language] ??
                            "hsl(var(--muted-foreground))",
                        }}
                      />
                      {r.language}
                    </span>
                  )}
                  {r.stars > 0 && (
                    <span className="flex items-center gap-1">
                      <Star className="size-3.5" aria-hidden />
                      {r.stars}
                    </span>
                  )}
                  <span>Updated {timeAgo(r.pushedAt)}</span>
                </p>
              </a>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Live from GitHub, refreshed every 30 minutes. See more on the{" "}
        <Link to="/projects" className="underline underline-offset-4">
          projects page
        </Link>
        .
      </p>
    </section>
  );
}
