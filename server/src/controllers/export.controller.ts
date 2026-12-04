import { Response } from "express";
import { Comment } from "../models/Comment";
import { Message } from "../models/Message";
import { Post } from "../models/Post";
import { Project } from "../models/Project";
import { Setting } from "../models/Setting";
import { Subscriber } from "../models/Subscriber";
import { Testimonial } from "../models/Testimonial";
import { asyncHandler } from "../utils/asyncHandler";
import { toCsv } from "../utils/csv";

const created = (row: object) => (row as { createdAt?: Date }).createdAt;
const today = () => new Date().toISOString().slice(0, 10);

function sendCsv(res: Response, filename: string, csv: string) {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(csv);
}

export const exportMessages = asyncHandler(async (_req, res) => {
  const rows = await Message.find().sort({ createdAt: -1 }).lean();
  sendCsv(
    res,
    `messages-${today()}.csv`,
    toCsv(rows, [
      { header: "Date", value: created },
      { header: "Name", value: (r) => r.name },
      { header: "Email", value: (r) => r.email },
      { header: "Subject", value: (r) => r.subject },
      { header: "Message", value: (r) => r.message },
      { header: "Read", value: (r) => (r.read ? "yes" : "no") },
    ]),
  );
});

export const exportSubscribers = asyncHandler(async (_req, res) => {
  const rows = await Subscriber.find()
    .select("-token")
    .sort({ createdAt: -1 })
    .lean();
  sendCsv(
    res,
    `subscribers-${today()}.csv`,
    toCsv(rows, [
      { header: "Email", value: (r) => r.email },
      { header: "Joined", value: created },
    ]),
  );
});

export const exportComments = asyncHandler(async (_req, res) => {
  const rows = await Comment.find()
    .populate("post", "title")
    .sort({ createdAt: -1 })
    .lean();
  sendCsv(
    res,
    `comments-${today()}.csv`,
    toCsv(rows, [
      { header: "Date", value: created },
      {
        header: "Post",
        value: (r) =>
          (r.post as unknown as { title?: string } | null)?.title ?? "",
      },
      { header: "Name", value: (r) => r.name },
      { header: "Email", value: (r) => r.email },
      { header: "Comment", value: (r) => r.body },
      { header: "Status", value: (r) => r.status },
    ]),
  );
});

// Everything you wrote, as one JSON file. Handy before big changes. Passwords and analytics are not included.
export const exportBackup = asyncHandler(async (_req, res) => {
  const [projects, posts, testimonials, settings] = await Promise.all([
    Project.find().lean(),
    Post.find().lean(),
    Testimonial.find().lean(),
    Setting.findOne({ key: "main" }).lean(),
  ]);
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="portfolio-backup-${today()}.json"`,
  );
  res.json({
    exportedAt: new Date().toISOString(),
    projects,
    posts,
    testimonials,
    settings: settings?.data ?? null,
  });
});
