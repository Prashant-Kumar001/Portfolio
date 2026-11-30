import { isValidObjectId } from "mongoose";
import { Comment } from "../models/Comment";
import { Post } from "../models/Post";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { notifyOwner } from "../utils/mailer";
import { commentSchema, commentStatusSchema } from "../validators/engagement";

async function publishedPost(slug: string) {
  const post = await Post.findOne({ slug, published: true }).select("_id title");
  if (!post) throw new ApiError(404, "Post not found");
  return post;
}

// ---------- Public ----------
export const listComments = asyncHandler(async (req, res) => {
  const post = await publishedPost(req.params.slug);
  const comments = await Comment.find({ post: post._id, status: "approved" })
    .select("name body createdAt") // email stays private
    .sort({ createdAt: 1 })
    .lean();
  res.json({ comments });
});

export const createComment = asyncHandler(async (req, res) => {
  const { hp_field, ...data } = commentSchema.parse(req.body);
  const post = await publishedPost(req.params.slug);
  const response = { message: "Thanks! Your comment will appear once it's approved." };

  if (hp_field) return res.status(201).json(response);

  await Comment.create({ ...data, post: post._id });
  void notifyOwner(`New comment on "${post.title}"`, `${data.name}:\n\n${data.body}\n\nApprove it in /admin/comments`);
  res.status(201).json(response);
});

// ---------- Admin ----------
export const adminListComments = asyncHandler(async (req, res) => {
  const status = req.query.status;
  const filter = status === "pending" || status === "approved" || status === "rejected" ? { status } : {};
  const comments = await Comment.find(filter).populate("post", "title slug").sort({ createdAt: -1 }).lean();
  res.json({ comments });
});

export const setCommentStatus = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const { status } = commentStatusSchema.parse(req.body);
  const comment = await Comment.findByIdAndUpdate(req.params.id, { status }, { new: true }).lean();
  if (!comment) throw new ApiError(404, "Comment not found");
  res.json({ comment });
});

export const deleteComment = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const deleted = await Comment.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Comment not found");
  res.json({ message: "Comment deleted" });
});
