import { useState, type PointerEvent } from "react";

interface Point {
  date: string;
  views: number;
  visitors: number;
}

const W = 800;
const H = 260;
const P = { l: 40, r: 12, t: 14, b: 28 };

// Round up to a "nice" step (1, 2, 5, 10, 20, 50...) so the grid lines have friendly numbers
function niceStep(raw: number) {
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function TrafficChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = data.length;
  const max = Math.max(...data.map((d) => d.views), 1);
  const step = niceStep(max / 4);
  const top = step * 4;

  const x = (i: number) => P.l + (n <= 1 ? 0.5 : i / (n - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - v / top) * (H - P.t - P.b);
  const line = (key: "views" | "visitors") => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");
  const area = `${line("views")} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  const labelIdx = n <= 1 ? [0] : [0, Math.round((n - 1) * 0.25), Math.round((n - 1) * 0.5), Math.round((n - 1) * 0.75), n - 1];

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.round(((px - P.l) / (W - P.l - P.r)) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, idx)));
  };

  const total = data.reduce((s, d) => s + d.views, 0);
  const active = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-pan-y"
        role="img"
        aria-label={`Line chart of daily page views over ${n} days. ${total} views in total.`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const v = step * i;
          return (
            <g key={i}>
              <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="hsl(var(--border))" strokeDasharray={i ? "3 4" : undefined} />
              <text x={P.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="hsl(var(--muted-foreground))">
                {v}
              </text>
            </g>
          );
        })}

        <path d={area} fill="hsl(var(--primary))" opacity="0.12" />
        <path d={line("views")} fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d={line("visitors")} fill="none" stroke="hsl(var(--signal))" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round" />

        {labelIdx.map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="11" fill="hsl(var(--muted-foreground))">
            {shortDate(data[i].date)}
          </text>
        ))}

        {hover !== null && active && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="hsl(var(--muted-foreground))" strokeOpacity="0.5" />
            <circle cx={x(hover)} cy={y(active.views)} r="4.5" fill="hsl(var(--primary))" stroke="hsl(var(--card))" strokeWidth="2" />
            <circle cx={x(hover)} cy={y(active.visitors)} r="4" fill="hsl(var(--signal))" stroke="hsl(var(--card))" strokeWidth="2" />
          </g>
        )}
      </svg>

      {active && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-md border bg-card px-3 py-2 text-xs shadow-lg"
          style={{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%` }}
        >
          <p className="font-medium">{shortDate(active.date)}</p>
          <p className="mt-1 text-muted-foreground">
            <span className="mr-1 inline-block size-2 rounded-full bg-primary" /> {active.views} views
          </p>
          <p className="text-muted-foreground">
            <span className="mr-1 inline-block size-2 rounded-full bg-signal" /> {active.visitors} visitors
          </p>
        </div>
      )}
    </div>
  );
}
