import { z } from "zod";

const s = (max: number) => z.string().trim().max(max);

// Only http(s) links are allowed, so nobody can save a "javascript:" link into the site
const httpUrl = z
  .string()
  .trim()
  .max(300)
  .url("Enter a full URL, for example https://github.com/you")
  .refine((v) => /^https?:\/\//i.test(v), "Link must start with http:// or https://");

const resume = s(300).refine((v) => /^(\/(?!\/)[^\s]*|https?:\/\/[^\s]+)$/i.test(v), "Use /resume.pdf or a full https:// link");

export const settingsSchema = z.object({
  site: z.object({
    name: s(80).min(1, "Name is required"),
    handle: s(40).min(1, "Handle is required"),
    role: s(100),
    description: s(300),
    email: z.string().trim().email("Enter a valid email address").max(120),
    location: s(100),
    availability: s(150),
    nowWorkingOn: s(200),
    resume,
  }),
  socials: z.array(z.object({ label: s(30).min(1), href: httpUrl })).max(10),
  profile: z.object({
    bio: z.array(s(1500)).max(8),
    skills: z.array(z.object({ group: s(40).min(1), items: z.array(s(40).min(1)).max(30) })).max(10),
    experience: z
      .array(z.object({ role: s(100), company: s(100), period: s(60), summary: s(500), highlights: z.array(s(250)).max(8) }))
      .max(10),
    education: z.array(z.object({ school: s(120), degree: s(120), period: s(60) })).max(6),
    now: z.object({
      updated: s(40),
      items: z.array(z.object({ title: s(40).min(1), body: s(500) })).max(10),
    }),
  }),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
