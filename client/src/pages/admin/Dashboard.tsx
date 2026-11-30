import { FileText, FolderKanban } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminPosts, useAdminProjects, useAdminStats } from "@/lib/adminQueries";

function Stat({ title, icon: Icon, total, published, to, newTo, newLabel }: {
  title: string;
  icon: typeof FileText;
  total?: number;
  published?: number;
  to: string;
  newTo: string;
  newLabel: string;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">{title}</CardTitle>
        <Icon className="size-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="font-display text-4xl font-extrabold">{total ?? "–"}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {published ?? 0} published, {(total ?? 0) - (published ?? 0)} drafts
        </p>
        <div className="mt-5 flex gap-2">
          <Button asChild size="sm">
            <Link to={newTo}>{newLabel}</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to={to}>Manage</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  useDocumentTitle("Admin");
  const projects = useAdminProjects();
  const posts = useAdminPosts();
  const stats = useAdminStats();

  return (
    <section>
      <h1 className="mb-6 text-3xl font-extrabold">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Stat
          title="Projects"
          icon={FolderKanban}
          total={projects.data?.length}
          published={projects.data?.filter((p) => p.published).length}
          to="/admin/projects"
          newTo="/admin/projects/new"
          newLabel="New project"
        />
        <Stat
          title="Posts"
          icon={FileText}
          total={posts.data?.length}
          published={posts.data?.filter((p) => p.published).length}
          to="/admin/posts"
          newTo="/admin/posts/new"
          newLabel="New post"
        />
      </div>
      <h2 className="mb-4 mt-10 text-xl font-bold">Needs your attention</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Unread messages", value: stats.data?.unreadMessages, to: "/admin/inbox" },
          { label: "Comments to review", value: stats.data?.pendingComments, to: "/admin/comments" },
          { label: "Subscribers", value: stats.data?.subscribers, to: "/admin/subscribers" },
        ].map((s) => (
          <Link key={s.label} to={s.to} className="rounded-lg border bg-card p-5 transition-colors hover:border-primary">
            <p className="font-display text-3xl font-extrabold">{s.value ?? "–"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
