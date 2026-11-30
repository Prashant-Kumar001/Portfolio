import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { ProjectCard } from "@/components/ProjectCard";
import { ErrorState, LoadingGrid } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { useProjects } from "@/lib/queries";

export default function Projects() {
  useSeo({ title: "Projects", description: "Case studies and projects I have designed and built.", path: "/projects" });
  const { data, isLoading, isError, refetch } = useProjects();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const tech = params.get("tech") ?? "";

  const categories = useMemo(() => [...new Set((data ?? []).map((p) => p.category))].sort(), [data]);
  const techs = useMemo(() => [...new Set((data ?? []).flatMap((p) => p.techStack))].sort(), [data]);

  const filtered = useMemo(
    () =>
      (data ?? []).filter(
        (p) => (!category || p.category === category) && (!tech || p.techStack.includes(tech))
      ),
    [data, category, tech]
  );

  const setFilter = (key: "category" | "tech", value: string) => {
    const next = new URLSearchParams(params);
    if (!value || params.get(key) === value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  return (
    <section className="container py-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Projects</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Things I've designed and built. Open one to read the problem, the approach and what I learned.
      </p>

      {data && data.length > 0 && (
        <div className="mt-8 space-y-3" aria-label="Filters">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
            <Button size="sm" variant={!category ? "default" : "outline"} onClick={() => setFilter("category", "")}>
              All
            </Button>
            {categories.map((c) => (
              <Button
                key={c}
                size="sm"
                variant={category === c ? "default" : "outline"}
                aria-pressed={category === c}
                onClick={() => setFilter("category", c)}
              >
                {c}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Technology">
            {techs.map((t) => (
              <Button
                key={t}
                size="sm"
                variant={tech === t ? "secondary" : "ghost"}
                className={tech === t ? "ring-1 ring-primary" : ""}
                aria-pressed={tech === t}
                onClick={() => setFilter("tech", t)}
              >
                {t}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        {isLoading && <LoadingGrid />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {data && data.length === 0 && (
          <EmptyState title="No projects published yet">Add one from the admin API, or run the content seed script.</EmptyState>
        )}
        {data && data.length > 0 && filtered.length === 0 && (
          <EmptyState title="Nothing matches these filters">
            <button className="text-primary underline" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          </EmptyState>
        )}
        {filtered.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
