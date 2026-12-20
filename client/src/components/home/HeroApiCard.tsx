import { RefreshCw } from "lucide-react";
import { createElement, useCallback, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { ProjectSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

type State =
  | { phase: "loading" }
  | { phase: "error" }
  | { phase: "ok"; ms: number; projects: ProjectSummary[] };

const key = (s: string) =>
  createElement("span", { className: "text-muted-foreground" }, `"${s}"`);
const str = (s: string) => <span className="text-primary">{`"${s}"`}</span>;

function Line({
  indent = 0,
  children,
}: {
  indent?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="overflow-hidden text-ellipsis whitespace-nowrap"
      style={{ paddingLeft: `${indent * 2}ch` }}
    >
      {children}
    </div>
  );
}

/**
 * The one memorable thing on the home page: a real request to this site's own API, with the real response and timing.
 * It shows what a full-stack developer does, and it proves the backend is alive.
 */
export function HeroApiCard() {
  const [state, setState] = useState<State>({ phase: "loading" });
  const [slow, setSlow] = useState(false);

  const send = useCallback(async () => {
    setState({ phase: "loading" });
    setSlow(false);
    const started = performance.now();
    try {
      const data = await api.get<{ projects: ProjectSummary[] }>(
        "/projects?limit=3",
      );
      setState({
        phase: "ok",
        ms: Math.round(performance.now() - started),
        projects: data.projects,
      });
    } catch {
      setState({ phase: "error" });
    }
  }, []);

  useEffect(() => {
    send();
  }, [send]);

  // The free hosting plan puts the API to sleep, so the first request can take a while
  useEffect(() => {
    if (state.phase !== "loading") return;
    const id = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(id);
  }, [state.phase]);

  const loading = state.phase === "loading";

  return (
    <figure
      className="overflow-hidden rounded-xl border bg-card shadow-[6px_6px_0_0_hsl(var(--primary)/0.22)]"
      aria-label="Live request to this site's API"
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-primary">
            GET
          </span>
          <code className="truncate font-mono text-xs sm:text-sm">
            /api/projects?limit=3
          </code>
        </div>
        <p role="status" className="flex items-center gap-3 text-xs">
          {state.phase === "ok" && (
            <>
              <span className="font-semibold text-signal">200 OK</span>
              <span className="text-muted-foreground">{state.ms} ms</span>
            </>
          )}
          {loading && <span className="text-muted-foreground">Sending…</span>}
          {state.phase === "error" && (
            <span className="font-semibold text-destructive">No response</span>
          )}
        </p>
      </figcaption>

      <div className="min-h-[13.5rem] px-4 py-4 font-mono text-[13px] leading-6">
        {loading && (
          <div className="space-y-2" aria-hidden>
            {[40, 64, 52, 72, 36].map((w, i) => (
              <div
                key={i}
                className="h-3 animate-pulse rounded bg-muted motion-reduce:animate-none"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        )}

        {state.phase === "error" && (
          <p className="font-sans text-sm text-muted-foreground">
            The API didn't answer. Press "Send again" to retry.
          </p>
        )}

        {state.phase === "ok" && (
          <div>
            <Line>{"{"}</Line>
            <Line indent={1}>
              {key("count")}:{" "}
              <span className="text-foreground">{state.projects.length}</span>,
            </Line>
            <Line indent={1}>
              {key("projects")}: {"["}
            </Line>
            {state.projects.map((p, i) => (
              <Line key={p._id} indent={2}>
                {"{ "}
                {key("title")}: {str(p.title)}, {key("stack")}: {"["}
                {p.techStack.slice(0, 3).map((t, j) => (
                  <span key={t}>
                    {j > 0 && ", "}
                    {str(t)}
                  </span>
                ))}
                {"] }"}
                {i < state.projects.length - 1 && ","}
              </Line>
            ))}
            <Line indent={1}>{"]"}</Line>
            <Line>{"}"}</Line>
          </div>
        )}

        {loading && slow && (
          <p className="mt-4 font-sans text-xs text-muted-foreground">
            Waking up the server. This can take up to a minute the first time.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
        <p className="text-xs text-muted-foreground">
          A real request to this site's own API, trimmed to fit.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={send}
        >
          <RefreshCw
            className={cn(loading && "animate-spin motion-reduce:animate-none")}
          />
          Send again
        </Button>
      </div>
    </figure>
  );
}
