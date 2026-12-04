import { Download, Mail, MailOpen } from "lucide-react";
import { useMemo, useState } from "react";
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
  useAdminMessages,
  useDeleteMessage,
  useSetMessageRead,
} from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { downloadFile } from "@/lib/download";
import { formatDate } from "@/lib/format";
import { matchesQuery, newestFirst } from "@/lib/listUtils";
import type { ContactMessage } from "@/lib/types";

export default function Inbox() {
  useDocumentTitle("Inbox");
  const { data, isLoading, isError, refetch } = useAdminMessages();
  const setRead = useSetMessageRead();
  const del = useDeleteMessage();

  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  const rows = useMemo(() => {
    const list = (data ?? []).filter(
      (m) =>
        matchesQuery(search, m.name, m.email, m.subject, m.message) &&
        (filter === "all" || (filter === "unread" ? !m.read : m.read)),
    );
    return [...list].sort((a, b) =>
      sort === "oldest"
        ? -newestFirst(a.createdAt, b.createdAt)
        : newestFirst(a.createdAt, b.createdAt),
    );
  }, [data, search, filter, sort]);

  const open = (m: ContactMessage) => {
    const closing = openId === m._id;
    setOpenId(closing ? null : m._id);
    if (!closing && !m.read) setRead.mutate({ id: m._id, read: true });
  };

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Message deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  const exportCsv = async () => {
    try {
      await downloadFile("/export/messages.csv", "messages.csv");
    } catch {
      toast.error("Couldn't download the file. Try again.");
    }
  };

  const unread = data?.filter((m) => !m.read).length ?? 0;

  return (
    <section>
      <PageHeader
        title="Inbox"
        description={
          unread ? `${unread} unread` : "Messages from your contact form."
        }
        actions={
          !!data?.length && (
            <Button variant="outline" onClick={exportCsv}>
              <Download /> Export CSV
            </Button>
          )
        }
      />

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <EmptyState title="No messages yet">
          Messages from your contact form will show up here.
        </EmptyState>
      )}

      {!!data?.length && (
        <>
          <ListToolbar
            search={search}
            onSearch={setSearch}
            placeholder="Search name, email or message"
            shown={rows.length}
            total={data.length}
            selects={[
              {
                label: "Filter messages",
                value: filter,
                onChange: setFilter,
                options: [
                  { value: "all", label: "All" },
                  { value: "unread", label: "Unread" },
                  { value: "read", label: "Read" },
                ],
              },
              {
                label: "Sort messages",
                value: sort,
                onChange: setSort,
                options: [
                  { value: "newest", label: "Newest" },
                  { value: "oldest", label: "Oldest" },
                ],
              },
            ]}
          />

          {rows.length === 0 ? (
            <EmptyState title="No messages match" />
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {rows.map((m) => {
                const isOpen = openId === m._id;
                return (
                  <li key={m._id} className="p-4">
                    <button
                      type="button"
                      onClick={() => open(m)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-3 text-left"
                    >
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {m.read ? (
                            <MailOpen className="size-4 shrink-0 text-muted-foreground" />
                          ) : (
                            <Mail className="size-4 shrink-0 text-primary" />
                          )}
                          <span className={m.read ? "" : "font-semibold"}>
                            {m.subject || "(no subject)"}
                          </span>
                          {!m.read && <Badge>New</Badge>}
                        </span>
                        <span className="mt-1 block break-all text-sm text-muted-foreground">
                          {m.name} &nbsp;|&nbsp; {m.email}
                        </span>
                        {!isOpen && (
                          <span className="mt-1 line-clamp-1 block text-sm text-muted-foreground">
                            {m.message}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(m.createdAt)}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mt-4 space-y-4 border-t pt-4">
                        <p className="whitespace-pre-line break-words text-sm leading-relaxed">
                          {m.message}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button asChild size="sm">
                            <a
                              href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "your message"}`)}`}
                            >
                              Reply by email
                            </a>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setRead.mutate({ id: m._id, read: !m.read })
                            }
                          >
                            Mark as {m.read ? "unread" : "read"}
                          </Button>
                          <ConfirmDeleteButton
                            disabled={del.isPending}
                            onConfirm={() => remove(m._id)}
                          />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
