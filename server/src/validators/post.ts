import { z } from "zod";

const tags = z
  .array(z.string())
  .transform((arr) => [...new Set(arr.map((t) => t.trim().toLowerCase()).filter(Boolean))]);

export const postSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(80).optional(),
  excerpt: z.string().trim().min(10).max(300),
  content: z.string().default(""),
  coverImage: z.string().url().or(z.literal("")).default(""),
  tags: tags.default([]),
  published: z.boolean().default(false),
});

export const postUpdateSchema = postSchema.partial();

export const postListQuery = z.object({
  q: z.string().trim().max(100).optional(),
  tag: z.string().trim().toLowerCase().max(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(30).default(9),
});
