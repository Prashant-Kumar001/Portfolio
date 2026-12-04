import { ExternalLink, Pencil, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { PageHeader } from "@/components/admin/PageHeader";
import { Thumb } from "@/components/admin/Thumb";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useAdminPosts,
  useDeleteContent,
  useSaveContent,
} from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { matchesQuery, newestFirst } from "@/lib/listUtils";

export default function PostsList() {
  useDocumentTitle("Manage posts");
  const { data, isLoading, isError, refetch } = useAdminPosts();
  const save = useSaveContent("posts");
  const del = useDeleteContent("posts");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");

  const rows = useMemo(() => {
    const list = (data ?? []).filter(
      (p) =>
        matchesQuery(search, p.title, p.excerpt, p.tags) &&
        (status === "all" ||
          (status === "published" && p.published) ||
          (status === "draft" && !p.published)),
    );
    return [...list].sort((a, b) => {
      if (sort === "oldest") return -newestFirst(a.createdAt, b.createdAt);
      if (sort === "views") return b.views - a.views;
      if (sort === "likes") return (b.likes ?? 0) - (a.likes ?? 0);
      if (sort === "title") return a.title.localeCompare(b.title);
      return newestFirst(a.createdAt, b.createdAt);
    });
  }, [data, search, status, sort]);

  const togglePublish = (id: string, published: boolean) =>
    save.mutate(
      { id, data: { published: !published } },
      {
        onSuccess: () =>
          toast.success(published ? "Moved to drafts" : "Post published"),
        onError: (e) => toast.error(errorMessage(e)),
      },
    );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Post deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section>
      <PageHeader
        title="Posts"
        description="Blog posts. Drafts stay private until you publish."
        actions={
          <Button asChild>
            <Link to="/admin/posts/new">
              <Plus /> New post
            </Link>
          </Button>
        }
      />

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <EmptyState title="No posts yet">
          Write your first post. Drafts stay private until you publish.
        </EmptyState>
      )}

      {!!data?.length && (
        <>
          <ListToolbar
            search={search}
            onSearch={setSearch}
            placeholder="Search by title, excerpt or tag"
            shown={rows.length}
            total={data.length}
            selects={[
              {
                label: "Filter by status",
                value: status,
                onChange: setStatus,
                options: [
                  { value: "all", label: "All posts" },
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Drafts" },
                ],
              },
              {
                label: "Sort by",
                value: sort,
                onChange: setSort,
                options: [
                  { value: "newest", label: "Newest" },
                  { value: "oldest", label: "Oldest" },
                  { value: "views", label: "Most viewed" },
                  { value: "likes", label: "Most liked" },
                  { value: "title", label: "Title A to Z" },
                ],
              },
            ]}
          />

          {rows.length === 0 ? (
            <EmptyState title="No posts match">
              <button
                className="text-primary underline"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                }}
              >
                Clear search and filters
              </button>
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {rows.map((p) => (
                <li key={p._id} className="rounded-lg border bg-card p-4">
                  <div className="flex gap-3">
                    <Thumb src={p.coverImage} title={p.title} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Link
                          to={`/admin/posts/${p._id}`}
                          className="font-medium hover:text-primary"
                        >
                          {p.title}
                        </Link>
                        <Badge variant={p.published ? "default" : "outline"}>
                          {p.published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {p.excerpt}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {p.readingTime} min read &nbsp;|&nbsp;{" "}
                        {p.views.toLocaleString()} views &nbsp;|&nbsp;{" "}
                        {(p.likes ?? 0).toLocaleString()} likes &nbsp;|&nbsp;
                        Updated {formatDate(p.updatedAt ?? p.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1 border-t pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={save.isPending}
                      onClick={() => togglePublish(p._id, p.published)}
                    >
                      {p.published ? "Unpublish" : "Publish"}
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/posts/${p._id}`}>
                        <Pencil /> Edit
                      </Link>
                    </Button>
                    {p.published && (
                      <Button asChild size="sm" variant="ghost">
                        <a
                          href={`/blog/${p.slug}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink /> View
                        </a>
                      </Button>
                    )}
                    <div className="ml-auto">
                      <ConfirmDeleteButton
                        disabled={del.isPending}
                        onConfirm={() => remove(p._id)}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
