import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/types";

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="group relative flex flex-col gap-3 rounded-lg border bg-card p-5 transition-colors hover:border-primary">
      <p className="text-xs text-muted-foreground">
        {formatDate(post.publishedAt)} &nbsp;|&nbsp; {post.readingTime} min read
      </p>
      <h3 className="text-xl font-bold leading-snug group-hover:text-primary">
        <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0">
          {post.title}
        </Link>
      </h3>
      <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>
      <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
        {post.tags.map((t) => (
          <li key={t}>
            <Badge variant="outline">{t}</Badge>
          </li>
        ))}
      </ul>
    </article>
  );
}
