import { useEffect, useRef, useState, type PointerEvent } from "react";

interface Point {
  date: string;
  views: number;
  visitors: number;
}

const PAD = { l: 34, r: 8, t: 12, b: 24 };

// Round up to a "nice" step (1, 2, 5, 10, 20, 50...) so the grid lines have friendly numbers
function niceStep(raw: number) {
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

// The chart is drawn at the real width of its box, so text stays readable on phones
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width));
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, width] as const;
}

export function TrafficChart({ data }: { data: Point[] }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);

  const n = data.length;
  const W = Math.max(width, 240);
  const H = W < 480 ? 200 : 260;
  const innerW = W - PAD.l - PAD.r;

  const max = Math.max(...data.map((d) => d.views), 1);
  const step = niceStep(max / 4);
  const top = step * 4;

  const x = (i: number) => PAD.l + (n <= 1 ? 0.5 : i / (n - 1)) * innerW;
  const y = (v: number) => PAD.t + (1 - v / top) * (H - PAD.t - PAD.b);
  const line = (key: "views" | "visitors") =>
    data
      .map(
        (d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`,
      )
      .join(" ");
  const area = `${line("views")} L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;

  // Fewer date labels on narrow screens so they never overlap
  const labelCount = Math.min(n, W < 420 ? 3 : W < 640 ? 4 : 5);
  const labelIdx = Array.from(
    new Set(
      Array.from({ length: labelCount }, (_, k) =>
        labelCount === 1 ? 0 : Math.round((k * (n - 1)) / (labelCount - 1)),
      ),
    ),
  );

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const idx = Math.round(
      ((e.clientX - rect.left - PAD.l) / innerW) * (n - 1),
    );
    setHover(Math.min(n - 1, Math.max(0, idx)));
  };

  const total = data.reduce((s, d) => s + d.views, 0);
  const active = hover !== null ? data[hover] : null;
  const tipLeft = hover !== null ? Math.min(W - 70, Math.max(70, x(hover))) : 0;

  return (
    <div ref={ref} className="relative w-full" style={{ minHeight: H }}>
      {width > 0 && (
        <svg
          width={W}
          height={H}
          className="block touch-pan-y select-none"
          role="img"
          aria-label={`Line chart of daily page views over ${n} days. ${total} views in total.`}
          onPointerDown={pick}
          onPointerMove={pick}
          // On touch screens the tooltip stays until the next tap. With a mouse it hides when you leave.
          onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
        >
          {[0, 1, 2, 3, 4].map((i) => {
            const v = step * i;
            return (
              <g key={i}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={y(v)}
                  y2={y(v)}
                  stroke="hsl(var(--border))"
                  strokeDasharray={i ? "3 4" : undefined}
                />
                <text
                  x={PAD.l - 6}
                  y={y(v) + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="hsl(var(--muted-foreground))"
                >
                  {v}
                </text>
              </g>
            );
          })}

          {n > 1 && <path d={area} fill="hsl(var(--primary))" opacity="0.12" />}
          {n > 1 ? (
            <>
              <path
                d={line("views")}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={line("visitors")}
                fill="none"
                stroke="hsl(var(--signal))"
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          ) : (
            data[0] && (
              <circle
                cx={x(0)}
                cy={y(data[0].views)}
                r="4"
                fill="hsl(var(--primary))"
              />
            )
          )}

          {labelIdx.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 6}
              textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
              fontSize="11"
              fill="hsl(var(--muted-foreground))"
            >
              {shortDate(data[i].date)}
            </text>
          ))}

          {hover !== null && active && (
            <g>
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={PAD.t}
                y2={H - PAD.b}
                stroke="hsl(var(--muted-foreground))"
                strokeOpacity="0.5"
              />
              <circle
                cx={x(hover)}
                cy={y(active.views)}
                r="4.5"
                fill="hsl(var(--primary))"
                stroke="hsl(var(--card))"
                strokeWidth="2"
              />
              <circle
                cx={x(hover)}
                cy={y(active.visitors)}
                r="4"
                fill="hsl(var(--signal))"
                stroke="hsl(var(--card))"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      )}

      {active && (
        <div
          className="pointer-events-none absolute top-0 z-10 w-32 -translate-x-1/2 rounded-md border bg-card px-3 py-2 text-xs shadow-lg"
          style={{ left: tipLeft }}
        >
          <p className="font-medium">{shortDate(active.date)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" />{" "}
            {active.views.toLocaleString()} views
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-signal" />{" "}
            {active.visitors.toLocaleString()} visitors
          </p>
        </div>
      )}

      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>Daily page views and visitors</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Views</th>
            <th>Visitors</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{d.date}</td>
              <td>{d.views}</td>
              <td>{d.visitors}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
