import { Response } from "express";
import { env, siteUrl } from "../config/env";
import { Post } from "../models/Post";
import { Project } from "../models/Project";
import { asyncHandler } from "../utils/asyncHandler";
import { renderOgPng } from "../utils/ogImage";

const host = (() => {
  try {
    return new URL(siteUrl).host;
  } catch {
    return undefined;
  }
})();

const tagline = process.env.SITE_TAGLINE || "Full-stack developer";
const base = { siteName: env.SITE_NAME, host };

function sendPng(res: Response, png: Buffer) {
  res.set({ "Content-Type": "image/png", "Cache-Control": "public, max-age=86400, s-maxage=86400" }).send(png);
}

const stamp = (d?: Date) => (d ? new Date(d).getTime() : 0);

export const ogDefault = asyncHandler(async (_req, res) => {
  sendPng(res, renderOgPng("default", { ...base, title: env.SITE_NAME, subtitle: tagline, tag: "Portfolio" }));
});

export const ogPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, published: true }).select("title excerpt readingTime updatedAt").lean();
  if (!post) return void res.status(404).end();

  const key = `post:${req.params.slug}:${stamp((post as { updatedAt?: Date }).updatedAt)}`;
  sendPng(res, renderOgPng(key, { ...base, title: post.title, subtitle: post.excerpt, tag: `Blog, ${post.readingTime} min read` }));
});

export const ogProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug, published: true }).select("title summary category updatedAt").lean();
  if (!project) return void res.status(404).end();

  const key = `project:${req.params.slug}:${stamp((project as { updatedAt?: Date }).updatedAt)}`;
  sendPng(res, renderOgPng(key, { ...base, title: project.title, subtitle: project.summary, tag: project.category || "Project" }));
});
