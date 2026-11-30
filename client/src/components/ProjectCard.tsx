import { Link } from "react-router-dom";
import { Cover } from "@/components/Cover";
import { Badge } from "@/components/ui/badge";
import type { ProjectSummary } from "@/lib/types";

export function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary"
    >
      <Cover src={project.coverImage} title={project.title} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-xs text-muted-foreground">{project.category}</p>
          <h3 className="mt-1 text-xl font-bold group-hover:text-primary">{project.title}</h3>
        </div>
        <p className="line-clamp-3 text-sm text-muted-foreground">{project.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {project.techStack.slice(0, 4).map((t) => (
            <li key={t}>
              <Badge variant="secondary">{t}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
