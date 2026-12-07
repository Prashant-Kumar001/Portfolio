import { Link } from "react-router-dom";
import { Cover } from "@/components/Cover";
import { EmptyState } from "@/components/EmptyState";
import { GithubSection } from "@/components/home/GithubSection";
import { Hero } from "@/components/home/Hero";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ErrorState } from "@/components/QueryState";
import { Testimonials } from "@/components/Testimonials";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { formatDate } from "@/lib/format";
import { profile } from "@/lib/profile";
import { usePosts, useProjects } from "@/lib/queries";
import { site } from "@/lib/site";
import type { PostSummary, ProjectSummary } from "@/lib/types";

function SectionHeader({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      {href && (
        <Link
          to={href}
          className="shrink-0 text-sm text-primary underline-offset-4 hover:underline"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

// ---------- Work ----------
function FeaturedProject({ project }: { project: ProjectSummary }) {
  return (
    <Link to={`/projects/${project.slug}`} className="group block">
      <Cover
        src={project.coverImage}
        title={project.title}
        maxWidth={1100}
        className="rounded-xl border"
      />
      <p className="mt-4 text-sm text-muted-foreground">{project.category}</p>
      <h3 className="mt-1 text-2xl font-bold underline-offset-4 group-hover:underline sm:text-3xl">
        {project.title}
      </h3>
      <p className="mt-2 max-w-xl text-muted-foreground">{project.summary}</p>
      <p className="mt-3 text-sm text-muted-foreground">
        {project.techStack.slice(0, 5).join(", ")}
      </p>
    </Link>
  );
}

function ProjectRow({ project }: { project: ProjectSummary }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex gap-4 py-5 first:pt-0 last:pb-0"
    >
      <Cover
        src={project.coverImage}
        title={project.title}
        maxWidth={400}
        className="aspect-[4/3] w-28 shrink-0 rounded-md border sm:w-36"
      />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{project.category}</p>
        <h3 className="text-lg font-bold underline-offset-4 group-hover:underline">
          {project.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {project.summary}
        </p>
        <p className="mt-2 truncate text-xs text-muted-foreground">
          {project.techStack.slice(0, 4).join(", ")}
        </p>
      </div>
    </Link>
  );
}

function SelectedWork() {
  const { data, isLoading, isError, refetch } = useProjects();
  const all = data ?? [];
  // Show the featured ones; if none are marked, show the first few so the section is never empty
  const picked = (
    all.some((p) => p.featured) ? all.filter((p) => p.featured) : all
  ).slice(0, 3);
  const [first, ...rest] = picked;

  return (
    <section className="container py-12 sm:py-16">
      <SectionHeader
        title="Selected work"
        href="/projects"
        linkLabel="All projects"
      />

      {isLoading && (
        <div
          className="h-80 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
          aria-busy="true"
          aria-label="Loading projects"
        />
      )}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data && picked.length === 0 && (
        <EmptyState title="No projects yet">
          Published projects will show up here.
        </EmptyState>
      )}

      {first && (
        <div
          className={
            rest.length
              ? "grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14"
              : "max-w-3xl"
          }
        >
          <FeaturedProject project={first} />
          {rest.length > 0 && (
            <div className="divide-y lg:self-center">
              {rest.map((p) => (
                <ProjectRow key={p._id} project={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ---------- Skills ----------
function Skills() {
  if (!profile.skills.length) return null;
  return (
    <section className="container py-12 sm:py-16">
      <SectionHeader
        title="What I work with"
        href="/about"
        linkLabel="More about me"
      />
      <dl className="divide-y border-y">
        {profile.skills.map((g) => (
          <div
            key={g.group}
            className="grid gap-1 py-5 sm:grid-cols-[13rem_1fr] sm:gap-8"
          >
            <dt className="font-display text-lg font-bold">{g.group}</dt>
            <dd className="max-w-2xl text-muted-foreground">
              {g.items.join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// ---------- Writing ----------
function PostRow({ post }: { post: PostSummary }) {
  return (
    <li>
      <Link
        to={`/blog/${post.slug}`}
        className="group grid gap-1 py-5 sm:grid-cols-[8.5rem_1fr_auto] sm:items-baseline sm:gap-8"
      >
        <time
          dateTime={post.publishedAt}
          className="text-sm text-muted-foreground"
        >
          {formatDate(post.publishedAt)}
        </time>
        <div className="min-w-0">
          <h3 className="text-lg font-bold underline-offset-4 group-hover:underline">
            {post.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {post.excerpt}
          </p>
        </div>
        <span className="text-sm text-muted-foreground">
          {post.readingTime} min read
        </span>
      </Link>
    </li>
  );
}

function Writing() {
  const { data, isLoading, isError, refetch } = usePosts({ limit: 3 });

  return (
    <section className="container py-12 sm:py-16">
      <SectionHeader
        title="Latest writing"
        href="/blog"
        linkLabel="All posts"
      />

      {isLoading && (
        <div
          className="h-48 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
          aria-busy="true"
          aria-label="Loading posts"
        />
      )}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.posts.length === 0 && (
        <EmptyState title="No posts yet">
          Your first published post will appear here.
        </EmptyState>
      )}
      {!!data?.posts.length && (
        <ul className="divide-y border-y">
          {data.posts.map((p) => (
            <PostRow key={p._id} post={p} />
          ))}
        </ul>
      )}
    </section>
  );
}

// ---------- Closing ----------
function ClosingBlock() {
  return (
    <section className="container py-12 sm:py-16">
      <div className="rounded-2xl bg-foreground px-6 py-12 text-background sm:px-12 sm:py-16">
        <h2 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
          Have a project or a role in mind? Tell me about it.
        </h2>
        <p className="mt-4 max-w-xl text-lg text-background/70">
          I read every message and reply within a couple of days.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button
            asChild
            size="lg"
            className="bg-background text-foreground hover:bg-background/90"
          >
            <Link to="/contact">Send a message</Link>
          </Button>
          <a
            href={`mailto:${site.email}`}
            className="break-all text-lg underline underline-offset-4 hover:text-background/80"
          >
            {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useSeo({
    path: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      url: site.url || undefined,
      description: site.description,
    },
  });

  return (
    <>
      <Hero />
      <SelectedWork />
      {/* <GithubSection /> */}
      <Skills />
      <Writing />
      <Testimonials />
      <ClosingBlock />
      <section className="container pb-16">
        <NewsletterForm />
      </section>
    </>
  );
}
