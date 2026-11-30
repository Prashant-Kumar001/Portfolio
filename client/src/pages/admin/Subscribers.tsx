import { Copy } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminSubscribers, useDeleteSubscriber } from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function Subscribers() {
  useDocumentTitle("Subscribers");
  const { data, isLoading, isError, refetch } = useAdminSubscribers();
  const del = useDeleteSubscriber();

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText((data ?? []).map((s) => s.email).join(", "));
      toast.success("Emails copied");
    } catch {
      toast.error("Couldn't copy. Your browser blocked clipboard access.");
    }
  };

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Subscriber removed"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Subscribers {data ? `(${data.length})` : ""}</h1>
        {!!data?.length && (
          <Button variant="outline" onClick={copyAll}>
            <Copy /> Copy all emails
          </Button>
        )}
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && <EmptyState title="No subscribers yet">People who sign up on your blog will appear here.</EmptyState>}

      {!!data?.length && (
        <ul className="divide-y rounded-lg border bg-card">
          {data.map((s) => (
            <li key={s._id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{s.email}</p>
                <p className="text-xs text-muted-foreground">Joined {formatDate(s.createdAt)}</p>
              </div>
              <ConfirmDeleteButton label="Remove" disabled={del.isPending} onConfirm={() => remove(s._id)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
