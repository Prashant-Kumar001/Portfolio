import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { CommentSection } from "@/components/CommentSection";
import { Cover } from "@/components/Cover";
import { LikeButton } from "@/components/LikeButton";
import { Markdown } from "@/components/Markdown";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { useSeo } from "@/hooks/useSeo";
import { ApiRequestError } from "@/lib/api";
// import { optimizeImage } from "@/lib/image";
import { formatDate } from "@/lib/format";
import { usePost } from "@/lib/queries";
import { site } from "@/lib/site";
import NotFound from "./NotFound";

export default function PostDetail() {
  const { slug } = useParams();
  const { data: post, isLoading, error, refetch } = usePost(slug);
  useSeo({
    title: post?.title,
    description: post?.excerpt,
    // image: optimizeImage(post?.coverImage, 1200),
    path: `/blog/${slug}`,
    type: "article",
    jsonLd: post
      ? {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          image: post.coverImage || undefined,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt ?? post.publishedAt,
          keywords: post.tags.join(", "),
          author: { "@type": "Person", name: site.name },
        }
      : undefined,
  });

  if (isLoading) return <div className="container py-16 text-muted-foreground">Loading…</div>;
  if (error instanceof ApiRequestError && error.status === 404) return <NotFound />;
  if (error || !post)
    return (
      <div className="container py-16">
        <ErrorState onRetry={() => refetch()} />
      </div>
    );

  return (
    <article className="container max-w-3xl py-12">
      <Link to="/blog" className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All posts
      </Link>

      <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        {formatDate(post.publishedAt)} &nbsp;|&nbsp; {post.readingTime} min read &nbsp;|&nbsp; {post.views.toLocaleString()} views
      </p>

      {post.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <li key={t}>
              <Link to={`/blog?tag=${encodeURIComponent(t)}`}>
                <Badge variant="outline">{t}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {post.coverImage && <Cover src={post.coverImage} title={post.title} maxWidth={1400} className="mt-8 rounded-lg border" />}

      <div className="mt-10">
        <Markdown>{post.content}</Markdown>
      </div>

      <div className="mt-10 flex items-center gap-3 border-t pt-6">
        <LikeButton slug={post.slug} />
        <span className="text-sm text-muted-foreground">Enjoyed this? A like helps others find it.</span>
      </div>

      <div className="mt-12">
        <NewsletterForm />
      </div>

      <CommentSection slug={post.slug} />
    </article>
  );
}
