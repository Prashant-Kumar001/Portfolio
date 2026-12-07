import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(5000),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  // How many proxies sit in front of the API. 1 on Render alone, 2 when Vercel forwards /api to Render.
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(1),
  // Optional: image uploads are disabled until all three are set
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  // Public URL of the website (used in sitemap, RSS and share previews). Defaults to the first CLIENT_URL.
  SITE_URL: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().url().optional(),
  ),
  SITE_NAME: z.string().default("Portfolio"),
  // Public GitHub profile shown on the home page. A token is optional: it raises GitHub's rate limit and unlocks the contribution graph.
  GITHUB_USERNAME: z.string().trim().min(1).default("Prashant-Kumar001"),
  GITHUB_TOKEN: z.string().optional(),
  // Optional: email notifications through Resend (resend.com)
  RESEND_API_KEY: z.string().optional(),
  NOTIFY_EMAIL: z.string().optional(),
  FROM_EMAIL: z.string().default("Portfolio <onboarding@resend.dev>"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";

export const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME &&
  env.CLOUDINARY_API_KEY &&
  env.CLOUDINARY_API_SECRET,
);

export const siteUrl = (
  env.SITE_URL ?? env.CLIENT_URL.split(",")[0].trim()
).replace(/\/$/, "");
