import { Request } from "express";
import { z } from "zod";
import { env, siteUrl } from "../config/env";
import { PageView } from "../models/PageView";
import { Post } from "../models/Post";
import { Project } from "../models/Project";
import { asyncHandler } from "../utils/asyncHandler";
import { visitorKey } from "../utils/visitor";

const BOT_RE =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|axios|node-fetch|go-http/i;

const ownHosts = new Set(
  [...env.CLIENT_URL.split(","), siteUrl]
    .map((u) => {
      try {
        return new URL(u.trim()).hostname.replace(/^www\./, "");
      } catch {
        return "";
      }
    })
    .filter(Boolean),
);

function deviceOf(ua: string): "desktop" | "mobile" | "tablet" {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}

function browserOf(ua: string) {
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/safari/i.test(ua)) return "Safari";
  return "Other";
}

function referrerHost(raw?: string) {
  if (!raw) return "direct";
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "");
    return !host || ownHosts.has(host) ? "direct" : host;
  } catch {
    return "direct";
  }
}

// A new hash every day, so a person can't be followed across days
const visitorHash = (req: Request) =>
  visitorKey(req, new Date().toISOString().slice(0, 10));

const collectSchema = z.object({
  path: z.string().max(200),
  referrer: z.string().max(500).optional(),
});

export const collect = asyncHandler(async (req, res) => {
  const parsed = collectSchema.safeParse(req.body);
  const ua = req.get("user-agent") ?? "";

  if (parsed.success && !BOT_RE.test(ua)) {
    let path = parsed.data.path.split(/[?#]/)[0];
    if (path.length > 1) path = path.replace(/\/+$/, "");

    if (path.startsWith("/") && !path.startsWith("/admin")) {
      await PageView.create({
        path,
        referrer: referrerHost(parsed.data.referrer),
        device: deviceOf(ua),
        browser: browserOf(ua),
        visitor: visitorHash(req),
      });
    }
  }
  res.status(204).end(); // always the same answer, so nothing can be probed
});

// ---------- Admin summary ----------
const summaryQuery = z.object({
  range: z.coerce
    .number()
    .refine((n) => [7, 30, 90].includes(n), "range must be 7, 30 or 90")
    .default(30),
  tz: z.string().max(60).optional(),
});

function validTimeZone(tz?: string) {
  if (!tz) return "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

const DAY = 24 * 60 * 60 * 1000;

// The exact moment a calendar day (YYYY-MM-DD) starts in a time zone, so the first day of the chart is never cut in half
function startOfLocalDay(dateStr: string, tz: string): Date {
  const guess = Date.parse(`${dateStr}T00:00:00Z`);
  const offsetAt = (t: number) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
        .formatToParts(new Date(t))
        .map((p) => [p.type, p.value]),
    );
    return (
      Date.UTC(
        +parts.year,
        +parts.month - 1,
        +parts.day,
        +parts.hour,
        +parts.minute,
        +parts.second,
      ) - t
    );
  };
  const first = guess - offsetAt(guess);
  return new Date(guess - offsetAt(first));
}

export const summary = asyncHandler(async (req, res) => {
  const { range: days, tz: rawTz } = summaryQuery.parse(req.query);
  const tz = validTimeZone(rawTz);
  const now = Date.now();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const since = startOfLocalDay(
    fmt.format(new Date(now - (days - 1) * DAY)),
    tz,
  );
  // Compare with a period of exactly the same length right before it
  const prevSince = new Date(since.getTime() - (now - since.getTime()));
  const match = { createdAt: { $gte: since } };

  type Row = { _id: string; views: number; visitors: number };

  const [
    daily,
    totals,
    prevViews,
    topPagesRaw,
    referrers,
    devices,
    browsers,
    liveVisitors,
    last24h,
  ] = await Promise.all([
    PageView.aggregate<Row>([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: tz,
            },
          },
          views: { $sum: 1 },
          visitors: { $addToSet: "$visitor" },
        },
      },
      { $project: { views: 1, visitors: { $size: "$visitors" } } },
      { $sort: { _id: 1 } },
    ]),
    PageView.aggregate<{ views: number; visitors: string[] }>([
      { $match: match },
      {
        $group: {
          _id: null,
          views: { $sum: 1 },
          visitors: { $addToSet: "$visitor" },
        },
      },
    ]),
    PageView.countDocuments({ createdAt: { $gte: prevSince, $lt: since } }),
    PageView.aggregate<Row>([
      { $match: match },
      {
        $group: {
          _id: "$path",
          views: { $sum: 1 },
          visitors: { $addToSet: "$visitor" },
        },
      },
      { $project: { views: 1, visitors: { $size: "$visitors" } } },
      { $sort: { views: -1 } },
      { $limit: 60 },
    ]),
    PageView.aggregate<{ _id: string; views: number }>([
      { $match: match },
      { $group: { _id: "$referrer", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 8 },
    ]),
    PageView.aggregate<{ _id: string; views: number }>([
      { $match: match },
      { $group: { _id: "$device", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
    ]),
    PageView.aggregate<{ _id: string; views: number }>([
      { $match: match },
      { $group: { _id: "$browser", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 6 },
    ]),
    PageView.distinct("visitor", {
      createdAt: { $gte: new Date(now - 5 * 60 * 1000) },
    }),
    PageView.countDocuments({ createdAt: { $gte: new Date(now - DAY) } }),
  ]);

  // One point per day, including days with no traffic
  const byDate = new Map(daily.map((d) => [d._id, d]));
  const seen = new Set<string>();
  const series: { date: string; views: number; visitors: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = fmt.format(new Date(now - i * DAY));
    if (seen.has(date)) continue;
    seen.add(date);
    const row = byDate.get(date);
    series.push({ date, views: row?.views ?? 0, visitors: row?.visitors ?? 0 });
  }

  const views = totals[0]?.views ?? 0;
  const changePct =
    prevViews === 0
      ? null
      : Math.round(((views - prevViews) / prevViews) * 100);

  const topPages = topPagesRaw.map((p) => ({
    path: p._id,
    views: p.views,
    visitors: p.visitors,
  }));

  // Add real titles to the top posts and projects
  const slugOf = (prefix: string) =>
    topPages
      .filter(
        (p) => p.path.startsWith(prefix) && p.path.split("/").length === 3,
      )
      .map((p) => ({ ...p, slug: p.path.slice(prefix.length) }));
  const postRows = slugOf("/blog/").slice(0, 5);
  const projectRows = slugOf("/projects/").slice(0, 5);

  const [posts, projects] = await Promise.all([
    Post.find({ slug: { $in: postRows.map((r) => r.slug) } })
      .select("slug title")
      .lean(),
    Project.find({ slug: { $in: projectRows.map((r) => r.slug) } })
      .select("slug title")
      .lean(),
  ]);
  const titleOf = (list: { slug: string; title: string }[], slug: string) =>
    list.find((x) => x.slug === slug)?.title ?? slug;

  res.json({
    range: days,
    timezone: tz,
    totals: {
      views,
      visitors: totals[0]?.visitors.length ?? 0,
      previousViews: prevViews,
      changePct,
    },
    live: { visitors: liveVisitors.length, viewsLast24h: last24h },
    series,
    topPages: topPages.slice(0, 10),
    topPosts: postRows.map((r) => ({
      path: r.path,
      title: titleOf(posts, r.slug),
      views: r.views,
      visitors: r.visitors,
    })),
    topProjects: projectRows.map((r) => ({
      path: r.path,
      title: titleOf(projects, r.slug),
      views: r.views,
      visitors: r.visitors,
    })),
    referrers: referrers.map((r) => ({ name: r._id, views: r.views })),
    devices: devices.map((r) => ({ name: r._id, views: r.views })),
    browsers: browsers.map((r) => ({ name: r._id, views: r.views })),
  });
});
