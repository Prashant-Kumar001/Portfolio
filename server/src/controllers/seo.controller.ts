import { Request, Response } from "express";
import { env, siteUrl } from "../config/env";
import { Post } from "../models/Post";
import { Project } from "../models/Project";
import { asyncHandler } from "../utils/asyncHandler";
import { esc } from "../utils/xml";

const STATIC_PATHS = [
  "/",
  "/about",
  "/projects",
  "/blog",
  "/now",
  "/hire",
  "/contact",
];

const iso = (d?: Date | string) => (d ? new Date(d).toISOString() : undefined);

export const sitemap = asyncHandler(async (_req: Request, res: Response) => {
  const [posts, projects] = await Promise.all([
    Post.find({ published: true }).select("slug updatedAt").lean(),
    Project.find({ published: true }).select("slug updatedAt").lean(),
  ]);

  const urls = [
    ...STATIC_PATHS.map((p) => ({
      loc: `${siteUrl}${p === "/" ? "" : p}`,
      lastmod: undefined as string | undefined,
    })),
    ...posts.map((p) => ({
      loc: `${siteUrl}/blog/${p.slug}`,
      lastmod: iso((p as { updatedAt?: Date }).updatedAt),
    })),
    ...projects.map((p) => ({
      loc: `${siteUrl}/projects/${p.slug}`,
      lastmod: iso((p as { updatedAt?: Date }).updatedAt),
    })),
  ];

  const body = urls
    .map(
      (u) =>
        `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`,
    )
    .join("\n");

  res
    .type("application/xml")
    .set("Cache-Control", "public, max-age=900")
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`,
    );
});

export const rss = asyncHandler(async (_req: Request, res: Response) => {
  const posts = await Post.find({ published: true })
    .select("-content")
    .sort({ publishedAt: -1 })
    .limit(20)
    .lean();

  const items = posts
    .map((p) => {
      const link = `${siteUrl}/blog/${p.slug}`;
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${new Date(p.publishedAt ?? (p as { createdAt?: Date }).createdAt ?? Date.now()).toUTCString()}</pubDate>
      <description>${esc(p.excerpt)}</description>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  res.type("application/rss+xml").set("Cache-Control", "public, max-age=900")
    .send(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(env.SITE_NAME)}</title>
    <link>${esc(siteUrl)}</link>
    <description>${esc(`Writing from ${env.SITE_NAME}`)}</description>
    <atom:link href="${esc(siteUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`);
});

// Minimal HTML with Open Graph tags. Link-preview bots (WhatsApp, LinkedIn, Slack, X) don't run
// JavaScript, so the hosting layer routes those user agents here instead of the SPA.
function shareHtml(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type: string;
}) {
  const url = `${siteUrl}${opts.path}`;
  const image = opts.image ?? `${siteUrl}/api/og/default.png`;
  const title = `${opts.title} | ${env.SITE_NAME}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(opts.description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="${opts.type}">
<meta property="og:site_name" content="${esc(env.SITE_NAME)}">
<meta property="og:title" content="${esc(opts.title)}">
<meta property="og:description" content="${esc(opts.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(opts.title)}">
<meta name="twitter:description" content="${esc(opts.description)}">
<meta name="twitter:image" content="${esc(image)}">
</head>
<body>
<h1>${esc(opts.title)}</h1>
<p>${esc(opts.description)}</p>
<p><a href="${esc(url)}">Read on ${esc(env.SITE_NAME)}</a></p>
</body>
</html>`;
}

const notFoundHtml = (res: Response) =>
  res.status(404).type("html").send("<h1>Not found</h1>");

export const sharePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findOne({ slug: req.params.slug, published: true })
    .select("-content")
    .lean();
  if (!post) return notFoundHtml(res);
  res
    .set("Cache-Control", "public, max-age=300")
    .type("html")
    .send(
      shareHtml({
        title: post.title,
        description: post.excerpt,
        path: `/blog/${post.slug}`,
        image: `${siteUrl}/api/og/post/${encodeURIComponent(post.slug)}.png`,
        type: "article",
      }),
    );
});

export const shareProject = asyncHandler(
  async (req: Request, res: Response) => {
    const project = await Project.findOne({
      slug: req.params.slug,
      published: true,
    })
      .select("-description")
      .lean();
    if (!project) return notFoundHtml(res);
    res
      .set("Cache-Control", "public, max-age=300")
      .type("html")
      .send(
        shareHtml({
          title: project.title,
          description: project.summary,
          path: `/projects/${project.slug}`,
          image: `${siteUrl}/api/og/project/${encodeURIComponent(project.slug)}.png`,
          type: "website",
        }),
      );
  },
);
