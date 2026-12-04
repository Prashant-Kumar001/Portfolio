interface Row {
  label: string;
  sub?: string;
  value: number;
}

export function BarList({
  rows,
  empty = "No data yet",
}: {
  rows: Row[];
  empty?: string;
}) {
  if (!rows.length)
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
    );
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <ul className="space-y-4">
      {rows.map((r, i) => (
        <li key={`${r.label}-${i}`}>
          <div className="flex items-start justify-between gap-3">
            <span
              className="line-clamp-2 min-w-0 break-words text-sm"
              title={r.label}
            >
              {r.label}
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {r.value.toLocaleString()}
            </span>
          </div>
          {r.sub && (
            <p className="mt-0.5 text-xs text-muted-foreground">{r.sub}</p>
          )}
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
            aria-hidden
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
