import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { PostCard } from "@/components/PostCard";
import { ErrorState, LoadingGrid } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSeo } from "@/hooks/useSeo";
import { usePosts, useTags } from "@/lib/queries";

export default function Blog() {
  useSeo({ title: "Blog", description: "Notes on building for the web, what broke, and what I learned fixing it.", path: "/blog" });
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const tag = params.get("tag") ?? "";
  const page = Number(params.get("page")) || 1;

  const [text, setText] = useState(q);
  const { data, isLoading, isError, refetch, isPlaceholderData } = usePosts({ q, tag, page });
  const { data: tags } = useTags();

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  // Debounce the search box so we don't hit the API on every keystroke
  useEffect(() => {
    if (text === q) return;
    const id = setTimeout(() => update({ q: text.trim() || null, page: null }), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const hasFilters = !!(q || tag);

  return (
    <section className="container py-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Blog</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Notes on building for the web, what broke, and what I learned fixing it.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search posts"
            aria-label="Search posts"
            className="pl-9"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
            <Button size="sm" variant={!tag ? "default" : "outline"} onClick={() => update({ tag: null, page: null })}>
              All
            </Button>
            {tags.map(({ tag: t, count }) => (
              <Button
                key={t}
                size="sm"
                variant={tag === t ? "default" : "outline"}
                aria-pressed={tag === t}
                onClick={() => update({ tag: tag === t ? null : t, page: null })}
              >
                {t} ({count})
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-10">
        {isLoading && <LoadingGrid />}
        {isError && <ErrorState onRetry={() => refetch()} />}

        {data && data.posts.length === 0 && (
          <EmptyState title={hasFilters ? "No posts match your search" : "No posts yet"}>
            {hasFilters ? (
              <button
                className="text-primary underline"
                onClick={() => {
                  setText("");
                  setParams({}, { replace: true });
                }}
              >
                Clear search and filters
              </button>
            ) : (
              "Check back soon."
            )}
          </EmptyState>
        )}

        {data && data.posts.length > 0 && (
          <>
            <div
              className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${isPlaceholderData ? "opacity-60" : ""}`}
              aria-live="polite"
            >
              {data.posts.map((p) => (
                <PostCard key={p._id} post={p} />
              ))}
            </div>

            {data.pages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Pagination">
                <Button variant="outline" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {data.page} of {data.pages}
                </span>
                <Button variant="outline" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>
                  Next
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}
