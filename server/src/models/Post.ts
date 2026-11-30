import { InferSchemaType, Schema, model } from "mongoose";

const postSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 300 },
    content: { type: String, default: "" }, // Markdown
    coverImage: { type: String, default: "" },
    tags: { type: [String], default: [], index: true },
    published: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date },
    readingTime: { type: Number, default: 1 }, // minutes
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.pre("save", function (next) {
  if (this.isModified("content")) {
    const words = this.content.trim().split(/\s+/).filter(Boolean).length;
    this.readingTime = Math.max(1, Math.ceil(words / 200));
  }
  if (this.published && !this.publishedAt) this.publishedAt = new Date();
  next();
});

export type IPost = InferSchemaType<typeof postSchema>;
export const Post = model("Post", postSchema);
