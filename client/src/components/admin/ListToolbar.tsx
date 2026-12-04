import { Search, X } from "lucide-react";

export interface SelectDef {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

interface Props {
  search: string;
  onSearch: (value: string) => void;
  placeholder?: string;
  selects?: SelectDef[];
  shown: number;
  total: number;
}

export function ListToolbar({
  search,
  onSearch,
  placeholder = "Search",
  selects = [],
  shown,
  total,
}: Props) {
  return (
    <div className="mb-4 space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-9 text-sm placeholder:text-muted-foreground"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex">
          {selects.map((s) => (
            <select
              key={s.label}
              value={s.value}
              onChange={(e) => s.onChange(e.target.value)}
              aria-label={s.label}
              className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm"
            >
              {s.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Showing {shown} of {total}
      </p>
    </div>
  );
}
