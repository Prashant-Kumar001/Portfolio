import {
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Eye,
  Radio,
  RefreshCw,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { BarList } from "@/components/admin/BarList";
import { TrafficChart } from "@/components/admin/TrafficChart";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAnalytics } from "@/lib/adminQueries";
import { cn } from "@/lib/utils";

const ranges = [7, 30, 90] as const;

function Stat({
  label,
  value,
  icon: Icon,
  children,
}: {
  label: string;
  value: string;
  icon: typeof Eye;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground sm:text-sm">
          <span className="truncate">{label}</span>
          <Icon className="size-4 shrink-0" />
        </div>
        <p className="mt-2 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
          {value}
        </p>
        <div className="mt-1 min-h-4 text-xs text-muted-foreground">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">{children}</CardContent>
    </Card>
  );
}

const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse rounded-lg bg-muted", className)} />
);

const pretty = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Analytics() {
  useDocumentTitle("Analytics");
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    isPlaceholderData,
    dataUpdatedAt,
  } = useAnalytics(range);

  const change = data?.totals.changePct;
  const updated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <section>
      <div className="mb-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold sm:text-3xl">Analytics</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Anonymous page views, no cookies. Your own visits aren't counted
              while you're signed in.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0"
            aria-label="Refresh numbers"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            <RefreshCw className={cn(isFetching && "animate-spin")} />
          </Button>
        </div>

        <div
          className="grid w-full grid-cols-3 gap-1 rounded-lg border bg-muted p-1 sm:w-fit"
          role="group"
          aria-label="Time range"
        >
          {ranges.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={cn(
                "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
                range === r
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {r} days
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div
          className="space-y-6"
          aria-busy="true"
          aria-label="Loading analytics"
        >
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-72" />
        </div>
      )}

      {isError && !data && (
        <ErrorState
          message="Couldn't load the analytics. Check that the API is running."
          onRetry={() => refetch()}
        />
      )}

      {data && (
        <div
          className={cn(
            "space-y-6 transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
        >
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat
              label="Page views"
              value={data.totals.views.toLocaleString()}
              icon={Eye}
            >
              {change === null || change === undefined ? (
                "No earlier data yet"
              ) : (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-medium",
                    change >= 0 ? "text-signal" : "text-destructive",
                  )}
                >
                  {change >= 0 ? (
                    <ArrowUpRight className="size-3.5" />
                  ) : (
                    <ArrowDownRight className="size-3.5" />
                  )}
                  {Math.abs(change)}% vs before
                </span>
              )}
            </Stat>
            <Stat
              label="Visitors"
              value={data.totals.visitors.toLocaleString()}
              icon={Users}
            >
              Once per day each
            </Stat>
            <Stat
              label="Last 24 hours"
              value={data.live.viewsLast24h.toLocaleString()}
              icon={Clock}
            >
              page views
            </Stat>
            <Stat
              label="Right now"
              value={data.live.visitors.toLocaleString()}
              icon={Radio}
            >
              in the last 5 min
            </Stat>
          </div>

          {data.totals.views === 0 ? (
            <EmptyState title="No visits recorded yet">
              Open your public site in a private window (or while signed out)
              and click around. Views show up here within seconds.
            </EmptyState>
          ) : (
            <>
              <Card>
                <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 p-4 pb-2 sm:p-6 sm:pb-2">
                  <CardTitle className="text-base">Traffic</CardTitle>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-primary" />{" "}
                      Views
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-signal" />{" "}
                      Visitors
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-2 sm:p-6 sm:pt-2">
                  <TrafficChart data={data.series} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Touch or hover the chart to see a day. Times use your time
                    zone ({data.timezone}).
                  </p>
                </CardContent>
              </Card>

              <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
                <Panel title="Top pages">
                  <BarList
                    rows={data.topPages.map((p) => ({
                      label: p.path,
                      sub: `${p.visitors.toLocaleString()} visitors`,
                      value: p.views,
                    }))}
                  />
                </Panel>
                <Panel title="Where visitors come from">
                  <BarList
                    rows={data.referrers.map((r) => ({
                      label: r.name === "direct" ? "Direct or unknown" : r.name,
                      value: r.views,
                    }))}
                  />
                </Panel>
                <Panel title="Top blog posts">
                  <BarList
                    empty="No post views yet"
                    rows={data.topPosts.map((p) => ({
                      label: p.title,
                      sub: `${p.visitors.toLocaleString()} visitors`,
                      value: p.views,
                    }))}
                  />
                </Panel>
                <Panel title="Top projects">
                  <BarList
                    empty="No project views yet"
                    rows={data.topProjects.map((p) => ({
                      label: p.title,
                      sub: `${p.visitors.toLocaleString()} visitors`,
                      value: p.views,
                    }))}
                  />
                </Panel>
                <Panel title="Devices">
                  <BarList
                    rows={data.devices.map((d) => ({
                      label: pretty(d.name),
                      value: d.views,
                    }))}
                  />
                </Panel>
                <Panel title="Browsers">
                  <BarList
                    rows={data.browsers.map((b) => ({
                      label: b.name,
                      value: b.views,
                    }))}
                  />
                </Panel>
              </div>
            </>
          )}

          {updated && (
            <p className="text-center text-xs text-muted-foreground">
              Updated at {updated}. Refreshes by itself every minute.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
