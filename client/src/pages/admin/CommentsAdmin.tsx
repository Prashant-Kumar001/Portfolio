import { Check, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminComments, useDeleteComment, useSetCommentStatus } from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { CommentStatus } from "@/lib/types";

const filters: { label: string; value?: CommentStatus }[] = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "All" },
];

export default function CommentsAdmin() {
  useDocumentTitle("Comments");
  const [status, setStatus] = useState<CommentStatus | undefined>("pending");
  const { data, isLoading, isError, refetch } = useAdminComments(status);
  const setCommentStatus = useSetCommentStatus();
  const del = useDeleteComment();

  const moderate = (id: string, next: CommentStatus) =>
    setCommentStatus.mutate(
      { id, status: next },
      {
        onSuccess: () => toast.success(next === "approved" ? "Comment approved" : "Comment rejected"),
        onError: (e) => toast.error(errorMessage(e)),
      }
    );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Comment deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section>
      <h1 className="mb-6 text-3xl font-extrabold">Comments</h1>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {filters.map((f) => (
          <Button
            key={f.label}
            size="sm"
            variant={status === f.value ? "default" : "outline"}
            aria-pressed={status === f.value}
            onClick={() => setStatus(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <EmptyState title={status === "pending" ? "Nothing waiting for review" : "No comments here"}>
          New comments appear here before they go public.
        </EmptyState>
      )}

      {!!data?.length && (
        <ul className="space-y-3">
          {data.map((c) => (
            <li key={c._id} className="rounded-lg border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm">
                  <span className="font-medium">{c.name}</span>
                  {c.email && <span className="ml-2 text-muted-foreground">{c.email}</span>}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant={c.status === "approved" ? "default" : "outline"}>{c.status}</Badge>
                  {formatDate(c.createdAt)}
                </div>
              </div>
              {c.post && (
                <p className="mt-1 text-xs text-muted-foreground">
                  On{" "}
                  <Link to={`/blog/${c.post.slug}`} className="underline-offset-4 hover:underline">
                    {c.post.title}
                  </Link>
                </p>
              )}
              <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed">{c.body}</p>
              <div className="mt-4 flex flex-wrap gap-1">
                {c.status !== "approved" && (
                  <Button size="sm" disabled={setCommentStatus.isPending} onClick={() => moderate(c._id, "approved")}>
                    <Check /> Approve
                  </Button>
                )}
                {c.status !== "rejected" && (
                  <Button size="sm" variant="outline" disabled={setCommentStatus.isPending} onClick={() => moderate(c._id, "rejected")}>
                    <X /> Reject
                  </Button>
                )}
                <ConfirmDeleteButton disabled={del.isPending} onConfirm={() => remove(c._id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
