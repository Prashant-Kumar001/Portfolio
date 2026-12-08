import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Cover } from "@/components/Cover";
import { ImageLightbox } from "@/components/ImageLightbox";
import { Markdown } from "@/components/Markdown";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { ApiRequestError } from "@/lib/api";
import { optimizeImage } from "@/lib/image";
import { useProject, useProjects } from "@/lib/queries";
import NotFound from "./NotFound";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, isLoading, error, refetch } = useProject(slug);
  const all = useProjects();
  const [viewer, setViewer] = useState<number | null>(null);

  useSeo({
    title: project?.title,
    description: project?.summary,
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

  if (isLoading)
    return (
      <div className="container py-16 text-muted-foreground">Loading…</div>
    );
  if (error instanceof ApiRequestError && error.status === 404)
    return <NotFound />;
  if (error || !project)
    return (
      <div className="container py-16">
        <ErrorState onRetry={() => refetch()} />
      </div>
    );

  // Every image the viewer can show: the cover first, then the screenshots
  const slides = [project.coverImage, ...project.images].filter(
    (s): s is string => !!s,
  );
  const galleryOffset = project.coverImage ? 1 : 0;

  // Next and previous project, in the same order as the Projects page
  const list = all.data ?? [];
  const at = list.findIndex((p) => p.slug === project.slug);
  const next = at >= 0 && list.length > 1 ? list[(at + 1) % list.length] : null;
  const prev =
    at >= 0 && list.length > 2
      ? list[(at - 1 + list.length) % list.length]
      : null;

  return (
    <article className="container py-10 sm:py-14">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All projects
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="text-sm text-muted-foreground">{project.category}</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
          {project.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{project.summary}</p>
      </header>

      {project.coverImage ? (
        <button
          type="button"
          onClick={() => setViewer(0)}
          aria-label="View the cover image larger"
          className="mt-10 block w-full cursor-zoom-in overflow-hidden rounded-xl border"
        >
          <Cover
            src={project.coverImage}
            title={project.title}
            maxWidth={1600}
          />
        </button>
      ) : (
        <Cover
          src={undefined}
          title={project.title}
          className="mt-10 rounded-xl border"
        />
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <div className="min-w-0">
          {project.description && <Markdown>{project.description}</Markdown>}

          {project.images.length > 0 && (
            <section
              className={project.description ? "mt-14" : ""}
              aria-labelledby="shots-heading"
            >
              <h2 id="shots-heading" className="mb-5 text-2xl font-bold">
                Screenshots
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {project.images.map((src, i) => (
                  <li key={src}>
                    <button
                      type="button"
                      onClick={() => setViewer(i + galleryOffset)}
                      aria-label={`View screenshot ${i + 1} larger`}
                      className="block w-full cursor-zoom-in overflow-hidden rounded-lg border"
                    >
                      <img
                        src={optimizeImage(src, 800)}
                        alt=""
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition-opacity hover:opacity-90"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border bg-card p-5">
            <h2 className="font-display text-lg font-bold">Project details</h2>
            <dl className="mt-4 space-y-4">
              {project.role && <Fact label="My role">{project.role}</Fact>}
              {project.client && <Fact label="Client">{project.client}</Fact>}
              {project.year && <Fact label="Year">{project.year}</Fact>}
              <Fact label="Category">{project.category}</Fact>
              {project.techStack.length > 0 && (
                <div>
                  <dt className="text-sm text-muted-foreground">Built with</dt>
                  <dd className="mt-2">
                    <ul className="flex flex-wrap gap-1.5">
                      {project.techStack.map((t) => (
                        <li key={t}>
                          <Badge variant="secondary">{t}</Badge>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>

            {(project.liveUrl || project.repoUrl) && (
              <div className="mt-5 flex flex-col gap-2 border-t pt-5">
                {project.liveUrl && (
                  <Button asChild>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      <ExternalLink /> Live site
                    </a>
                  </Button>
                )}
                {project.repoUrl && (
                  <Button asChild variant="outline">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      <Github /> Source code
                    </a>
                  </Button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {next && (
        <nav className="mt-20 border-t pt-10" aria-label="More projects">
          <p className="text-sm text-muted-foreground">Next project</p>
          <Link
            to={`/projects/${next.slug}`}
            className="group mt-4 grid gap-6 sm:grid-cols-[1fr_16rem] sm:items-center"
          >
            <div>
              <h2 className="text-3xl font-bold underline-offset-4 group-hover:underline sm:text-4xl">
                {next.title}
              </h2>
              <p className="mt-2 max-w-xl text-muted-foreground">
                {next.summary}
              </p>
            </div>
            <Cover
              src={next.coverImage}
              title={next.title}
              maxWidth={600}
              className="rounded-lg border"
            />
          </Link>
          {prev && (
            <p className="mt-8 text-sm">
              <span className="text-muted-foreground">Previous: </span>
              <Link
                to={`/projects/${prev.slug}`}
                className="underline underline-offset-4 hover:text-primary"
              >
                {prev.title}
              </Link>
            </p>
          )}
        </nav>
      )}

      <ImageLightbox
        images={slides}
        index={viewer}
        onChange={setViewer}
        label={`${project.title} images`}
      />
    </article>
  );
}
