import { Pencil, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminPosts, useDeleteContent, useSaveContent } from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function PostsList() {
  useDocumentTitle("Manage posts");
  const { data, isLoading, isError, refetch } = useAdminPosts();
  const save = useSaveContent("posts");
  const del = useDeleteContent("posts");

  const togglePublish = (id: string, published: boolean) =>
    save.mutate(
      { id, data: { published: !published } },
      {
        onSuccess: () => toast.success(published ? "Moved to drafts" : "Post published"),
        onError: (e) => toast.error(errorMessage(e)),
      }
    );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Post deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">Posts</h1>
        <Button asChild>
          <Link to="/admin/posts/new">
            <Plus /> New post
          </Link>
        </Button>
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && <EmptyState title="No posts yet">Write your first post. Drafts stay private until you publish.</EmptyState>}

      {!!data?.length && (
        <ul className="divide-y rounded-lg border bg-card">
          {data.map((p) => (
            <li key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Link to={`/admin/posts/${p._id}`} className="truncate font-medium hover:text-primary">
                    {p.title}
                  </Link>
                  <Badge variant={p.published ? "default" : "outline"}>{p.published ? "Published" : "Draft"}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.readingTime} min read &nbsp;|&nbsp; {p.views.toLocaleString()} views &nbsp;|&nbsp; Updated{" "}
                  {formatDate(p.updatedAt ?? p.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <Button size="sm" variant="outline" disabled={save.isPending} onClick={() => togglePublish(p._id, p.published)}>
                  {p.published ? "Unpublish" : "Publish"}
                </Button>
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/admin/posts/${p._id}`}>
                    <Pencil /> Edit
                  </Link>
                </Button>
                <ConfirmDeleteButton disabled={del.isPending} onConfirm={() => remove(p._id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
