import { ExternalLink, Pencil, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { PageHeader } from "@/components/admin/PageHeader";
import { Thumb } from "@/components/admin/Thumb";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useAdminProjects,
  useDeleteContent,
  useSaveContent,
} from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { matchesQuery, newestFirst } from "@/lib/listUtils";

export default function ProjectsList() {
  useDocumentTitle("Manage projects");
  const { data, isLoading, isError, refetch } = useAdminProjects();
  const save = useSaveContent("projects");
  const del = useDeleteContent("projects");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("updated");

  const rows = useMemo(() => {
    const list = (data ?? []).filter(
      (p) =>
        matchesQuery(search, p.title, p.category, p.techStack, p.summary) &&
        (status === "all" ||
          (status === "published" && p.published) ||
          (status === "draft" && !p.published) ||
          (status === "featured" && p.featured)),
    );
    return [...list].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "order")
        return a.order - b.order || a.title.localeCompare(b.title);
      return newestFirst(
        a.updatedAt ?? a.createdAt,
        b.updatedAt ?? b.createdAt,
      );
    });
  }, [data, search, status, sort]);

  const togglePublish = (id: string, published: boolean) =>
    save.mutate(
      { id, data: { published: !published } },
      {
        onSuccess: () =>
          toast.success(published ? "Moved to drafts" : "Project published"),
        onError: (e) => toast.error(errorMessage(e)),
      },
    );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Project deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
  };

  return (
    <section>
      <PageHeader
        title="Projects"
        description="Case studies shown on your Projects page."
        actions={
          <Button asChild>
            <Link to="/admin/projects/new">
              <Plus /> New project
            </Link>
          </Button>
        }
      />

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && (
        <EmptyState title="No projects yet">
          Add your first project to show it on the public site.
        </EmptyState>
      )}

      {!!data?.length && (
        <>
          <ListToolbar
            search={search}
            onSearch={setSearch}
            placeholder="Search by title, category or tech"
            shown={rows.length}
            total={data.length}
            selects={[
              {
                label: "Filter by status",
                value: status,
                onChange: setStatus,
                options: [
                  { value: "all", label: "All projects" },
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Drafts" },
                  { value: "featured", label: "Featured" },
                ],
              },
              {
                label: "Sort by",
                value: sort,
                onChange: setSort,
                options: [
                  { value: "updated", label: "Recently updated" },
                  { value: "title", label: "Title A to Z" },
                  { value: "order", label: "Sort order" },
                ],
              },
            ]}
          />

          {rows.length === 0 ? (
            <EmptyState title="No projects match">
              <button className="text-primary underline" onClick={clearFilters}>
                Clear search and filters
              </button>
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {rows.map((p) => (
                <li key={p._id} className="rounded-lg border bg-card p-4">
                  <div className="flex gap-3">
                    <Thumb src={p.coverImage} title={p.title} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Link
                          to={`/admin/projects/${p._id}`}
                          className="font-medium hover:text-primary"
                        >
                          {p.title}
                        </Link>
                        <Badge variant={p.published ? "default" : "outline"}>
                          {p.published ? "Published" : "Draft"}
                        </Badge>
                        {p.featured && (
                          <Badge variant="secondary">Featured</Badge>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {p.summary}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {p.category} &nbsp;|&nbsp; Updated{" "}
                        {formatDate(p.updatedAt ?? p.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1 border-t pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={save.isPending}
                      onClick={() => togglePublish(p._id, p.published)}
                    >
                      {p.published ? "Unpublish" : "Publish"}
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/admin/projects/${p._id}`}>
                        <Pencil /> Edit
                      </Link>
                    </Button>
                    {p.published && (
                      <Button asChild size="sm" variant="ghost">
                        <a
                          href={`/projects/${p.slug}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink /> View
                        </a>
                      </Button>
                    )}
                    <div className="ml-auto">
                      <ConfirmDeleteButton
                        disabled={del.isPending}
                        onConfirm={() => remove(p._id)}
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
