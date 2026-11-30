import { z } from "zod";

// "hp_field" is a honeypot: real visitors never see it, bots tend to fill it in.
// The name is deliberately odd: names like "website" or "email" get autofilled by browsers.
const honeypot = z.string().optional();

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().max(120).default(""),
  message: z.string().trim().min(10, "Write at least 10 characters").max(2000, "Keep it under 2000 characters"),
  hp_field: honeypot,
});

export const subscribeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  hp_field: honeypot,
});

export const unsubscribeSchema = z.object({ token: z.string().min(10).max(100) });

export const commentSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  email: z.string().trim().email("Enter a valid email address").or(z.literal("")).default(""),
  body: z.string().trim().min(2, "Write a comment").max(1500, "Keep it under 1500 characters"),
  hp_field: honeypot,
});

export const commentStatusSchema = z.object({ status: z.enum(["pending", "approved", "rejected"]) });

export const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().max(80).default(""),
  company: z.string().trim().max(80).default(""),
  quote: z.string().trim().min(10).max(500),
  avatar: z.string().url().or(z.literal("")).default(""),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});
export const testimonialUpdateSchema = testimonialSchema.partial();
