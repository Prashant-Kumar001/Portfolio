import { Copy, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminSubscribers, useDeleteSubscriber } from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { downloadFile } from "@/lib/download";
import { formatDate } from "@/lib/format";
import { matchesQuery, newestFirst } from "@/lib/listUtils";

export default function Subscribers() {
  useDocumentTitle("Subscribers");
  const { data, isLoading, isError, refetch } = useAdminSubscribers();
  const del = useDeleteSubscriber();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const rows = useMemo(() => {
    const list = (data ?? []).filter((s) => matchesQuery(search, s.email));
    return [...list].sort((a, b) => {
      if (sort === "az") return a.email.localeCompare(b.email);
      return sort === "oldest"
        ? -newestFirst(a.createdAt, b.createdAt)
        : newestFirst(a.createdAt, b.createdAt);
    });
  }, [data, search, sort]);

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(rows.map((s) => s.email).join(", "));
      toast.success(
        `${rows.length} email${rows.length === 1 ? "" : "s"} copied`,
      );
    } catch {
      toast.error("Couldn't copy. Your browser blocked clipboard access.");
    }
  };

  const exportCsv = async () => {
    try {
      await downloadFile("/export/subscribers.csv", "subscribers.csv");
    } catch {
      toast.error("Couldn't download the file. Try again.");
    }
  };

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Subscriber removed"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section>
      <PageHeader
        title="Subscribers"
        description={data ? `${data.length} in total` : undefined}
        actions={
          !!data?.length && (
            <>
              <Button variant="outline" onClick={copyAll}>
                <Copy /> Copy emails
              </Button>
              <Button variant="outline" onClick={exportCsv}>
                <Download /> Export CSV
              </Button>
            </>
          )
        }
      />

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <EmptyState title="No subscribers yet">
          People who sign up on your blog will appear here.
        </EmptyState>
      )}

      {!!data?.length && (
        <>
          <ListToolbar
            search={search}
            onSearch={setSearch}
            placeholder="Search emails"
            shown={rows.length}
            total={data.length}
            selects={[
              {
                label: "Sort subscribers",
                value: sort,
                onChange: setSort,
                options: [
                  { value: "newest", label: "Newest" },
                  { value: "oldest", label: "Oldest" },
                  { value: "az", label: "Email A to Z" },
                ],
              },
            ]}
          />

          {rows.length === 0 ? (
            <EmptyState title="No subscribers match your search" />
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {rows.map((s) => (
                <li
                  key={s._id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium">{s.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {formatDate(s.createdAt)}
                    </p>
                  </div>
                  <ConfirmDeleteButton
                    label="Remove"
                    disabled={del.isPending}
                    onConfirm={() => remove(s._id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
