import { isValidObjectId } from "mongoose";
import { Post } from "../models/Post";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { slugify, uniqueSlug } from "../utils/slug";
import { postListQuery, postSchema, postUpdateSchema } from "../validators/post";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function assertId(id: string) {
  if (!isValidObjectId(id)) throw new ApiError(400, "Invalid id");
}

// ---------- Public ----------
export const listPosts = asyncHandler(async (req, res) => {
  const { q, tag, page, limit } = postListQuery.parse(req.query);

  const filter: Record<string, unknown> = { published: true };
  if (tag) filter.tags = tag;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .select("-content")
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Post.countDocuments(filter),
  ]);

  res.json({ posts, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const listTags = asyncHandler(async (_req, res) => {
  const rows = await Post.aggregate<{ _id: string; count: number }>([
    { $match: { published: true } },
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
  ]);
  res.json({ tags: rows.map((r) => ({ tag: r._id, count: r.count })) });
});

export const getPostBySlug = asyncHandler(async (req, res) => {
  const post = await Post.findOneAndUpdate(
    { slug: req.params.slug, published: true },
    { $inc: { views: 1 } },
    { new: true }
  ).lean();
  if (!post) throw new ApiError(404, "Post not found");
  res.json({ post });
});

// ---------- Admin ----------
export const adminListPosts = asyncHandler(async (_req, res) => {
  res.json({ posts: await Post.find().select("-content").sort({ createdAt: -1 }).lean() });
});

export const adminGetPost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id).lean();
  if (!post) throw new ApiError(404, "Post not found");
  res.json({ post });
});

export const createPost = asyncHandler(async (req, res) => {
  const data = postSchema.parse(req.body);
  const slug = await uniqueSlug(Post, slugify(data.slug || data.title));
  const post = await Post.create({ ...data, slug });
  res.status(201).json({ post });
});

export const updatePost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const data = postUpdateSchema.parse(req.body);

  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, "Post not found");

  const { slug, ...rest } = data;
  Object.assign(post, rest);
  if (slug) post.slug = await uniqueSlug(Post, slugify(slug), post.id);

  await post.save(); // runs the hook that recalculates reading time and publishedAt
  res.json({ post });
});

export const deletePost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const deleted = await Post.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Post not found");
  res.json({ message: "Post deleted" });
});
