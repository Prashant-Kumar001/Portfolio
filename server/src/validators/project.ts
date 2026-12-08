import { z } from "zod";

const optionalUrl = z.string().url().or(z.literal(""));

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(80).optional(),
  summary: z.string().trim().min(10).max(300),
  description: z.string().default(""),
  coverImage: optionalUrl.default(""),
  images: z.array(z.string().url()).default([]),
  techStack: z.array(z.string().trim().min(1)).default([]),
  category: z.string().trim().min(1).default("Web"),
  role: z.string().trim().max(80).default(""),
  year: z.string().trim().max(20).default(""),
  client: z.string().trim().max(80).default(""),
  liveUrl: optionalUrl.default(""),
  repoUrl: optionalUrl.default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  order: z.number().int().default(0),
});

export const projectUpdateSchema = projectSchema.partial();

export const projectListQuery = z.object({
  featured: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
