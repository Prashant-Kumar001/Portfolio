import {
  Eye,
  FileText,
  FolderKanban,
  Mail,
  MessageSquare,
  Plus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useAdminComments,
  useAdminMessages,
  useAdminPosts,
  useAdminProjects,
  useAdminStats,
  useAnalytics,
} from "@/lib/adminQueries";
import { formatDate } from "@/lib/format";

function StatLink({
  to,
  label,
  value,
  sub,
  icon: Icon,
}: {
  to: string;
  label: string;
  value?: number;
  sub?: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={to}
      className="rounded-lg border bg-card p-4 transition-colors hover:border-primary sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground sm:text-sm">
        <span className="truncate">{label}</span>
        <Icon className="size-4 shrink-0" />
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
        {value === undefined ? "–" : value.toLocaleString()}
      </p>
      {sub && (
        <p className="mt-1 truncate text-xs text-muted-foreground">{sub}</p>
      )}
    </Link>
  );
}

export default function Dashboard() {
  useDocumentTitle("Admin");
  const { user } = useAuth();
  const projects = useAdminProjects();
  const posts = useAdminPosts();
  const stats = useAdminStats();
  const traffic = useAnalytics(7);
  const messages = useAdminMessages();
  const pending = useAdminComments("pending");

  const unread = (messages.data ?? []).filter((m) => !m.read).slice(0, 4);
  const toReview = (pending.data ?? []).slice(0, 4);
  const published = (list?: { published: boolean }[]) =>
    list?.filter((x) => x.published).length ?? 0;
  const firstName = user?.name?.split(" ")[0];

  return (
    <section>
      <PageHeader
        title="Overview"
        description={
          firstName ? `Welcome back, ${firstName}.` : "Welcome back."
        }
        actions={
          <>
            <Button asChild>
              <Link to="/admin/posts/new">
                <Plus /> New post
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/projects/new">
                <Plus /> New project
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatLink
          to="/admin/analytics"
          label="Views, last 7 days"
          value={traffic.data?.totals.views}
          sub={
            traffic.data
              ? `${traffic.data.totals.visitors.toLocaleString()} visitors`
              : undefined
          }
          icon={Eye}
        />
        <StatLink
          to="/admin/posts"
          label="Posts"
          value={posts.data?.length}
          sub={posts.data ? `${published(posts.data)} published` : undefined}
          icon={FileText}
        />
        <StatLink
          to="/admin/projects"
          label="Projects"
          value={projects.data?.length}
          sub={
            projects.data ? `${published(projects.data)} published` : undefined
          }
          icon={FolderKanban}
        />
        <StatLink
          to="/admin/inbox"
          label="Unread messages"
          value={stats.data?.unreadMessages}
          icon={Mail}
        />
        <StatLink
          to="/admin/comments"
          label="Comments to review"
          value={stats.data?.pendingComments}
          icon={MessageSquare}
        />
        <StatLink
          to="/admin/subscribers"
          label="Subscribers"
          value={stats.data?.subscribers}
          icon={Users}
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 p-4 pb-3 sm:p-6 sm:pb-3">
            <CardTitle className="text-base">Unread messages</CardTitle>
            <Link
              to="/admin/inbox"
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              Open inbox
            </Link>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
            {unread.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                All caught up.
              </p>
            ) : (
              <ul className="divide-y">
                {unread.map((m) => (
                  <li key={m._id} className="py-3 first:pt-0">
                    <Link to="/admin/inbox" className="block">
                      <p className="flex justify-between gap-3 text-sm font-medium">
                        <span className="truncate">
                          {m.subject || "(no subject)"}
                        </span>
                        <span className="shrink-0 text-xs font-normal text-muted-foreground">
                          {formatDate(m.createdAt)}
                        </span>
                      </p>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {m.name}: {m.message}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 p-4 pb-3 sm:p-6 sm:pb-3">
            <CardTitle className="text-base">Comments to review</CardTitle>
            <Link
              to="/admin/comments"
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              Review
            </Link>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
            {toReview.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                Nothing waiting.
              </p>
            ) : (
              <ul className="divide-y">
                {toReview.map((c) => (
                  <li key={c._id} className="py-3 first:pt-0">
                    <Link to="/admin/comments" className="block">
                      <p className="flex justify-between gap-3 text-sm font-medium">
                        <span className="truncate">{c.name}</span>
                        <span className="shrink-0 text-xs font-normal text-muted-foreground">
                          {formatDate(c.createdAt)}
                        </span>
                      </p>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {c.body}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
