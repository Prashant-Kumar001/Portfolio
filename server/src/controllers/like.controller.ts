import { createHash } from "crypto";
import { Request } from "express";
import { env } from "../config/env";
import { Like } from "../models/Like";
import { Post } from "../models/Post";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

// Anonymous likes: one per visitor, tracked by a salted hash so no raw IPs are stored
const fingerprint = (req: Request) =>
  createHash("sha256").update(`${req.ip}|${req.get("user-agent") ?? ""}|${env.JWT_SECRET}`).digest("hex");

async function findPost(slug: string) {
  const post = await Post.findOne({ slug, published: true }).select("_id likes");
  if (!post) throw new ApiError(404, "Post not found");
  return post;
}

export const getLikeState = asyncHandler(async (req, res) => {
  const post = await findPost(req.params.slug);
  const liked = !!(await Like.exists({ post: post._id, fingerprint: fingerprint(req) }));
  res.json({ liked, likes: post.likes });
});

export const toggleLike = asyncHandler(async (req, res) => {
  const post = await findPost(req.params.slug);
  const fp = fingerprint(req);

  const removed = await Like.findOneAndDelete({ post: post._id, fingerprint: fp });
  let liked = false;

  if (!removed) {
    try {
      await Like.create({ post: post._id, fingerprint: fp });
      liked = true;
    } catch (err) {
      // Double click race: the unique index already has this like
      if ((err as { code?: number }).code !== 11000) throw err;
      liked = true;
    }
  }

  const delta = removed ? -1 : liked ? 1 : 0;
  const updated = await Post.findByIdAndUpdate(post._id, { $inc: { likes: delta } }, { new: true }).select("likes");
  res.json({ liked, likes: Math.max(0, updated?.likes ?? 0) });
});
