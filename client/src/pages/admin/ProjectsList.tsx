import { Pencil, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAdminProjects, useDeleteContent, useSaveContent } from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function ProjectsList() {
  useDocumentTitle("Manage projects");
  const { data, isLoading, isError, refetch } = useAdminProjects();
  const save = useSaveContent("projects");
  const del = useDeleteContent("projects");

  const togglePublish = (id: string, published: boolean) =>
    save.mutate(
      { id, data: { published: !published } },
      {
        onSuccess: () => toast.success(published ? "Moved to drafts" : "Project published"),
        onError: (e) => toast.error(errorMessage(e)),
      }
    );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Project deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">Projects</h1>
        <Button asChild>
          <Link to="/admin/projects/new">
            <Plus /> New project
          </Link>
        </Button>
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <EmptyState title="No projects yet">Add your first project to show it on the public site.</EmptyState>
      )}

      {!!data?.length && (
        <ul className="divide-y rounded-lg border bg-card">
          {data.map((p) => (
            <li key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Link to={`/admin/projects/${p._id}`} className="truncate font-medium hover:text-primary">
                    {p.title}
                  </Link>
                  <Badge variant={p.published ? "default" : "outline"}>{p.published ? "Published" : "Draft"}</Badge>
                  {p.featured && <Badge variant="secondary">Featured</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.category} &nbsp;|&nbsp; Updated {formatDate(p.updatedAt ?? p.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <Button size="sm" variant="outline" disabled={save.isPending} onClick={() => togglePublish(p._id, p.published)}>
                  {p.published ? "Unpublish" : "Publish"}
                </Button>
                <Button asChild size="sm" variant="ghost">
                  <Link to={`/admin/projects/${p._id}`}>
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
