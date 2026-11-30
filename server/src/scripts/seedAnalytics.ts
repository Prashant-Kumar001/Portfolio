import "dotenv/config";
import { randomBytes } from "crypto";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { PageView } from "../models/PageView";
import { Post } from "../models/Post";
import { Project } from "../models/Project";

// Fake traffic so you can preview the dashboard.
//   npm run seed:analytics            adds about 30 days of sample visits
//   npm run seed:analytics -- clear   deletes ALL analytics data
const pick = <T,>(items: T[], weights?: number[]): T => {
  if (!weights) return items[Math.floor(Math.random() * items.length)];
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
};

async function run() {
  await connectDB();

  if (process.argv.includes("clear")) {
    const { deletedCount } = await PageView.deleteMany({});
    console.log(`Deleted ${deletedCount} page views`);
    return mongoose.disconnect();
  }

  const [posts, projects] = await Promise.all([Post.find({ published: true }).select("slug").lean(), Project.find({ published: true }).select("slug").lean()]);
  const paths = ["/", "/about", "/projects", "/blog", "/now", "/contact", ...posts.map((p) => `/blog/${p.slug}`), ...projects.map((p) => `/projects/${p.slug}`)];
  const weights = paths.map((p) => (p === "/" ? 10 : p.startsWith("/blog/") ? 5 : p.startsWith("/projects/") ? 4 : 2));

  const rows = [];
  for (let day = 29; day >= 0; day--) {
    const visits = 15 + Math.floor(Math.random() * 40) + (29 - day); // gently growing
    for (let i = 0; i < visits; i++) {
      const created = new Date(Date.now() - day * 86400000 - Math.floor(Math.random() * 86400000));
      rows.push({
        path: pick(paths, weights),
        referrer: pick(["direct", "google.com", "linkedin.com", "github.com", "x.com", "duckduckgo.com"], [40, 30, 14, 10, 4, 2]),
        device: pick(["desktop", "mobile", "tablet"] as const, [55, 40, 5]),
        browser: pick(["Chrome", "Safari", "Firefox", "Edge"], [60, 22, 10, 8]),
        visitor: randomBytes(8).toString("hex"),
        createdAt: created,
      });
    }
  }
  await PageView.insertMany(rows);
  console.log(`Inserted ${rows.length} sample page views. Remove them any time with: npm run seed:analytics -- clear`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
