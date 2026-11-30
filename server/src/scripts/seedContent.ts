import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Post } from "../models/Post";
import { Project } from "../models/Project";
import { Testimonial } from "../models/Testimonial";

const projects = [
  {
    title: "TaskFlow",
    slug: "taskflow",
    summary: "A kanban-style task manager with real-time updates and team workspaces.",
    category: "Web App",
    techStack: ["React", "Node.js", "MongoDB", "Socket.IO"],
    featured: true,
    published: true,
    order: 1,
    repoUrl: "https://github.com/your-username/taskflow",
    liveUrl: "",
    description: `## The problem
Small teams were juggling spreadsheets and chat threads to track who was doing what.

## The solution
TaskFlow gives each team a shared board. Cards move between columns and every change shows up for everyone within a second.

## What I built
- A REST API with role-based access for owners and members
- Real-time updates over WebSockets
- Optimistic UI so dragging a card feels instant

\`\`\`ts
socket.on("card:moved", (card) => {
  queryClient.setQueryData(["board", card.boardId], (board) => moveCard(board, card));
});
\`\`\`

## What I learned
Optimistic updates need a clear rollback path. I added a small queue that replays failed moves.`,
  },
  {
    title: "ShopLite",
    slug: "shoplite",
    summary: "A lightweight storefront with cart, checkout and an admin panel for products.",
    category: "E-commerce",
    techStack: ["React", "Express", "MongoDB", "Stripe"],
    featured: true,
    published: true,
    order: 2,
    repoUrl: "https://github.com/your-username/shoplite",
    liveUrl: "",
    description: `## Overview
A small store that a single owner can run without touching code.

## Highlights
- Product CRUD with image uploads
- Stripe Checkout and webhook handling
- Order history and email receipts`,
  },
  {
    title: "Weather Compass",
    slug: "weather-compass",
    summary: "A clean forecast app that shows what to wear, not just the temperature.",
    category: "Frontend",
    techStack: ["React", "TypeScript", "Tailwind"],
    featured: false,
    published: true,
    order: 3,
    repoUrl: "https://github.com/your-username/weather-compass",
    liveUrl: "",
    description: `## Overview
Most weather apps list numbers. This one turns them into advice.

## Notes
Built as a weekend project to practice TypeScript generics and data caching.`,
  },
];

const posts = [
  {
    title: "How I structure a MERN project",
    slug: "how-i-structure-a-mern-project",
    excerpt: "A folder layout and a few rules that keep a growing MERN codebase easy to change.",
    tags: ["mern", "architecture", "node"],
    published: true,
    content: `Every MERN project starts tidy and slowly turns into a pile of files. Here is the layout I use to avoid that.

## Keep routes thin
Routes map URLs to controllers. Controllers validate input, call the database and return JSON. Nothing else.

## Validate at the edge
I parse every request body with Zod before it touches a model:

\`\`\`ts
const data = projectSchema.parse(req.body);
const project = await Project.create(data);
\`\`\`

## One place for errors
A single error handler turns thrown errors into consistent JSON responses, so controllers stay short.

| Layer | Responsibility |
|---|---|
| Routes | URL to controller |
| Controllers | Validate, call, respond |
| Models | Shape and rules of data |

That's the whole idea. Small pieces, each with one job.`,
  },
  {
    title: "Why httpOnly cookies beat localStorage for auth",
    slug: "httponly-cookies-vs-localstorage",
    excerpt: "Storing a JWT in localStorage exposes it to any script on the page. Cookies avoid that.",
    tags: ["security", "auth", "node"],
    published: true,
    content: `Any JavaScript running on your page can read \`localStorage\`. If one dependency is compromised, your users' tokens leave with it.

## The cookie approach
An **httpOnly** cookie can't be read by scripts at all. The browser attaches it to requests automatically.

## The catch
Automatic sending means you must protect against CSRF. I require a custom header on every write request and check the Origin header on the server.`,
  },
  {
    title: "Notes on learning TypeScript the practical way",
    slug: "learning-typescript-practically",
    excerpt: "Skip the theory marathon. Convert one small project and let the compiler teach you.",
    tags: ["typescript", "learning"],
    published: true,
    content: `The fastest way I learned TypeScript was converting a small JavaScript project, one file at a time.

1. Rename a file to \`.ts\`
2. Fix the errors the compiler shows
3. Repeat

You will learn more from real errors than from any tutorial.`,
  },
];

const testimonials = [
  {
    name: "Aarav Mehta",
    role: "Product Manager",
    company: "Northwind Labs",
    quote: "Delivered the dashboard two days early and the code was clean enough that our team picked it up without a handover call.",
    published: true,
    order: 1,
  },
  {
    name: "Sara Khan",
    role: "Founder",
    company: "Brightcart",
    quote: "Rare to find someone who cares about both the API design and how the page feels on a slow phone.",
    published: true,
    order: 2,
  },
];

async function run() {
  await connectDB();

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(projects);
    console.log(`Inserted ${projects.length} sample projects`);
  } else {
    console.log("Projects already exist, skipped");
  }

  if ((await Post.countDocuments()) === 0) {
    for (const p of posts) await Post.create(p); // create() runs the reading-time hook
    console.log(`Inserted ${posts.length} sample posts`);
  } else {
    console.log("Posts already exist, skipped");
  }

  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany(testimonials);
    console.log(`Inserted ${testimonials.length} sample testimonials (edit or delete them in /admin/testimonials)`);
  } else {
    console.log("Testimonials already exist, skipped");
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
