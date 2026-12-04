import { Check, Download, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useAdminComments,
  useDeleteComment,
  useSetCommentStatus,
} from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { downloadFile } from "@/lib/download";
import { formatDate } from "@/lib/format";
import { matchesQuery, newestFirst } from "@/lib/listUtils";
import type { CommentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const tabs: { label: string; value?: CommentStatus }[] = [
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

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const rows = useMemo(() => {
    const list = (data ?? []).filter((c) =>
      matchesQuery(search, c.name, c.email, c.body, c.post?.title),
    );
    return [...list].sort((a, b) =>
      sort === "oldest"
        ? -newestFirst(a.createdAt, b.createdAt)
        : newestFirst(a.createdAt, b.createdAt),
    );
  }, [data, search, sort]);

  const moderate = (id: string, next: CommentStatus) =>
    setCommentStatus.mutate(
      { id, status: next },
      {
        onSuccess: () =>
          toast.success(
            next === "approved" ? "Comment approved" : "Comment rejected",
          ),
        onError: (e) => toast.error(errorMessage(e)),
      },
    );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Comment deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  const exportCsv = async () => {
    try {
      await downloadFile("/export/comments.csv", "comments.csv");
    } catch {
      toast.error("Couldn't download the file. Try again.");
    }
  };

  return (
    <section>
      <PageHeader
        title="Comments"
        description="New comments wait here until you approve them."
        actions={
          <Button variant="outline" onClick={exportCsv}>
            <Download /> Export CSV
          </Button>
        }
      />

      <div
        className="-mx-5 mb-4 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter by status"
      >
        {tabs.map((t) => (
          <button
            key={t.label}
            type="button"
            aria-pressed={status === t.value}
            onClick={() => setStatus(t.value)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              status === t.value
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {data && (
        <>
          {data.length > 0 && (
            <ListToolbar
              search={search}
              onSearch={setSearch}
              placeholder="Search name, comment or post"
              shown={rows.length}
              total={data.length}
              selects={[
                {
                  label: "Sort comments",
                  value: sort,
                  onChange: setSort,
                  options: [
                    { value: "newest", label: "Newest" },
                    { value: "oldest", label: "Oldest" },
                  ],
                },
              ]}
            />
          )}

          {data.length === 0 && (
            <EmptyState
              title={
                status === "pending"
                  ? "Nothing waiting for review"
                  : "No comments here"
              }
            >
              New comments appear here before they go public.
            </EmptyState>
          )}
          {data.length > 0 && rows.length === 0 && (
            <EmptyState title="No comments match your search" />
          )}

          {rows.length > 0 && (
            <ul className="space-y-3">
              {rows.map((c) => (
                <li key={c._id} className="rounded-lg border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="min-w-0 text-sm">
                      <span className="font-medium">{c.name}</span>
                      {c.email && (
                        <span className="ml-2 break-all text-muted-foreground">
                          {c.email}
                        </span>
                      )}
                    </p>
                    <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      <Badge
                        variant={
                          c.status === "approved" ? "default" : "outline"
                        }
                      >
                        {c.status}
                      </Badge>
                      {formatDate(c.createdAt)}
                    </div>
                  </div>
                  {c.post && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      On{" "}
                      <Link
                        to={`/blog/${c.post.slug}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {c.post.title}
                      </Link>
                    </p>
                  )}
                  <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed">
                    {c.body}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-1 border-t pt-3">
                    {c.status !== "approved" && (
                      <Button
                        size="sm"
                        disabled={setCommentStatus.isPending}
                        onClick={() => moderate(c._id, "approved")}
                      >
                        <Check /> Approve
                      </Button>
                    )}
                    {c.status !== "rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={setCommentStatus.isPending}
                        onClick={() => moderate(c._id, "rejected")}
                      >
                        <X /> Reject
                      </Button>
                    )}
                    <div className="ml-auto">
                      <ConfirmDeleteButton
                        disabled={del.isPending}
                        onConfirm={() => remove(c._id)}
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
