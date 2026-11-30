import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { NewsletterForm } from "@/components/NewsletterForm";
import { PostCard } from "@/components/PostCard";
import { ProjectCard } from "@/components/ProjectCard";
import { ErrorState, LoadingGrid } from "@/components/QueryState";
import { Testimonials } from "@/components/Testimonials";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { usePosts, useProjects } from "@/lib/queries";
import { site } from "@/lib/site";

export default function Home() {
  useSeo({
    path: "/",
    jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url || undefined, description: site.description },
  });
  const projects = useProjects({ featured: true, limit: 3 });
  const posts = usePosts({ limit: 3 });

  return (
    <>
      <section className="container grid gap-12 py-16 md:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <p className="mb-5 text-sm text-muted-foreground">
            {site.role} based in {site.location}
          </p>
          <h1 className="text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
            I build web products from database to interface.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Hi, I'm {site.name}. I design APIs, ship React front ends and care about the details people
            only notice when they're missing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/projects">
                See my work <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Get in touch</Link>
            </Button>
          </div>
        </div>

        <aside className="rounded-lg border bg-card p-6" aria-label="Current status">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal" />
            </span>
            Available
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{site.availability}</p>
          <hr className="my-5" />
          <p className="text-sm font-medium">Right now</p>
          <p className="mt-1 text-sm text-muted-foreground">{site.nowWorkingOn}</p>
        </aside>
      </section>

      <section className="container py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Selected work</h2>
          <Link to="/projects" className="text-sm text-primary underline-offset-4 hover:underline">
            All projects
          </Link>
        </div>
        {projects.isLoading && <LoadingGrid />}
        {projects.isError && <ErrorState onRetry={() => projects.refetch()} />}
        {projects.data?.length === 0 && (
          <EmptyState title="No featured projects yet">Mark a project as featured and it will show here.</EmptyState>
        )}
        {!!projects.data?.length && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.data.map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        )}
      </section>

      <section className="container py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Latest writing</h2>
          <Link to="/blog" className="text-sm text-primary underline-offset-4 hover:underline">
            All posts
          </Link>
        </div>
        {posts.isLoading && <LoadingGrid />}
        {posts.isError && <ErrorState onRetry={() => posts.refetch()} />}
        {posts.data?.posts.length === 0 && (
          <EmptyState title="No posts yet">Your blog posts will appear here once you publish the first one.</EmptyState>
        )}
        {!!posts.data?.posts.length && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.data.posts.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        )}
      </section>

      <Testimonials />

      <section className="container py-12">
        <NewsletterForm />
      </section>
    </>
  );
}
