import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Cover } from "@/components/Cover";
import { Markdown } from "@/components/Markdown";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { ApiRequestError } from "@/lib/api";
import { optimizeImage } from "@/lib/image";
import { useProject } from "@/lib/queries";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, isLoading, error, refetch } = useProject(slug);
  useSeo({
    title: project?.title,
    description: project?.summary,
    image: optimizeImage(project?.coverImage, 1200),
    path: `/projects/${slug}`,
    jsonLd: project
      ? {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          keywords: project.techStack.join(", "),
          url: project.liveUrl || undefined,
        }
      : undefined,
  });

  if (isLoading) return <div className="container py-16 text-muted-foreground">Loading…</div>;
  if (error instanceof ApiRequestError && error.status === 404) return <NotFound />;
  if (error || !project)
    return (
      <div className="container py-16">
        <ErrorState onRetry={() => refetch()} />
      </div>
    );

  return (
    <article className="container max-w-3xl py-12">
      <Link to="/projects" className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All projects
      </Link>

      <p className="text-sm text-muted-foreground">{project.category}</p>
      <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{project.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{project.summary}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        {project.liveUrl && (
          <Button asChild>
            <a href={project.liveUrl} target="_blank" rel="noreferrer noopener">
              <ExternalLink /> Live site
            </a>
          </Button>
        )}
        {project.repoUrl && (
          <Button asChild variant="outline">
            <a href={project.repoUrl} target="_blank" rel="noreferrer noopener">
              <Github /> Source code
            </a>
          </Button>
        )}
      </div>

      <Cover src={project.coverImage} title={project.title} maxWidth={1400} className="mt-10 rounded-lg border" />

      <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tech stack">
        {project.techStack.map((t) => (
          <li key={t}>
            <Badge variant="secondary">{t}</Badge>
          </li>
        ))}
      </ul>

      {project.description && (
        <div className="mt-10">
          <Markdown>{project.description}</Markdown>
        </div>
      )}

      {project.images.length > 0 && (
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {project.images.map((src) => (
            <img key={src} src={src} alt="" loading="lazy" className="w-full rounded-lg border" />
          ))}
        </div>
      )}
    </article>
  );
}
