import { Mail, MailOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminMessages, useDeleteMessage, useSetMessageRead } from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ContactMessage } from "@/lib/types";

export default function Inbox() {
  useDocumentTitle("Inbox");
  const { data, isLoading, isError, refetch } = useAdminMessages();
  const setRead = useSetMessageRead();
  const del = useDeleteMessage();
  const [openId, setOpenId] = useState<string | null>(null);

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

  return (
    <section>
      <h1 className="mb-6 text-3xl font-extrabold">Inbox</h1>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && <EmptyState title="No messages yet">Messages from your contact form will show up here.</EmptyState>}

      {!!data?.length && (
        <ul className="divide-y rounded-lg border bg-card">
          {data.map((m) => {
            const isOpen = openId === m._id;
            return (
              <li key={m._id} className="p-4">
                <button
                  type="button"
                  onClick={() => open(m)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 text-left"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      {m.read ? <MailOpen className="size-4 text-muted-foreground" /> : <Mail className="size-4 text-primary" />}
                      <span className={m.read ? "truncate" : "truncate font-semibold"}>{m.subject || "(no subject)"}</span>
                      {!m.read && <Badge>New</Badge>}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {m.name} &nbsp;|&nbsp; {m.email}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(m.createdAt)}</span>
                </button>

                {isOpen && (
                  <div className="mt-4 space-y-4 border-t pt-4">
                    <p className="whitespace-pre-line break-words text-sm leading-relaxed">{m.message}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm">
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "your message"}`)}`}>Reply by email</a>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setRead.mutate({ id: m._id, read: !m.read })}>
                        Mark as {m.read ? "unread" : "read"}
                      </Button>
                      <ConfirmDeleteButton disabled={del.isPending} onConfirm={() => remove(m._id)} />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
