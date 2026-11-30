import { ArrowDownRight, ArrowUpRight, Eye, Radio, Users } from "lucide-react";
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

function Stat({ label, value, icon: Icon, children }: { label: string; value: string; icon: typeof Eye; children?: ReactNode }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          {label}
          <Icon className="size-4" />
        </div>
        <p className="mt-2 font-display text-3xl font-extrabold tabular-nums">{value}</p>
        <div className="mt-1 min-h-5 text-xs text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const pretty = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Analytics() {
  useDocumentTitle("Analytics");
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const { data, isLoading, isError, refetch, isPlaceholderData } = useAnalytics(range);

  const change = data?.totals.changePct;

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">Anonymous page views. No cookies, and your own visits aren't counted while you're signed in.</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Time range">
          {ranges.map((r) => (
            <Button key={r} size="sm" variant={range === r ? "default" : "outline"} aria-pressed={range === r} onClick={() => setRange(r)}>
              {r} days
            </Button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {data && (
        <div className={cn("space-y-6", isPlaceholderData && "opacity-60")}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Page views" value={data.totals.views.toLocaleString()} icon={Eye}>
              {change === null || change === undefined ? (
                "No earlier period to compare"
              ) : (
                <span className={cn("inline-flex items-center gap-1 font-medium", change >= 0 ? "text-signal" : "text-destructive")}>
                  {change >= 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                  {Math.abs(change)}% vs previous {data.range} days
                </span>
              )}
            </Stat>
            <Stat label="Visitors" value={data.totals.visitors.toLocaleString()} icon={Users}>
              Counted once per day each
            </Stat>
            <Stat label="Last 24 hours" value={data.live.viewsLast24h.toLocaleString()} icon={Eye}>
              page views
            </Stat>
            <Stat label="Right now" value={data.live.visitors.toLocaleString()} icon={Radio}>
              active in the last 5 minutes
            </Stat>
          </div>

          {data.totals.views === 0 ? (
            <EmptyState title="No visits recorded yet">
              Open your public site in a private window (or while signed out) and click around. Views show up here within seconds. To preview the dashboard with fake data, run: npm run seed:analytics
            </EmptyState>
          ) : (
            <>
              <Card>
                <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-base">Traffic</CardTitle>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-primary" /> Views
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-signal" /> Visitors
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <TrafficChart data={data.series} />
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                <Panel title="Top pages">
                  <BarList rows={data.topPages.map((p) => ({ label: p.path, sub: `${p.visitors} visitors`, value: p.views }))} />
                </Panel>
                <Panel title="Where visitors come from">
                  <BarList rows={data.referrers.map((r) => ({ label: r.name === "direct" ? "Direct or unknown" : r.name, value: r.views }))} />
                </Panel>
                <Panel title="Top blog posts">
                  <BarList empty="No post views yet" rows={data.topPosts.map((p) => ({ label: p.title, sub: `${p.visitors} visitors`, value: p.views }))} />
                </Panel>
                <Panel title="Top projects">
                  <BarList empty="No project views yet" rows={data.topProjects.map((p) => ({ label: p.title, sub: `${p.visitors} visitors`, value: p.views }))} />
                </Panel>
                <Panel title="Devices">
                  <BarList rows={data.devices.map((d) => ({ label: pretty(d.name), value: d.views }))} />
                </Panel>
                <Panel title="Browsers">
                  <BarList rows={data.browsers.map((b) => ({ label: b.name, value: b.views }))} />
                </Panel>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
