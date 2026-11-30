import { Schema, model } from "mongoose";

// One row per page view. No IP addresses, no cookies: "visitor" is a salted hash that changes every day.
const pageViewSchema = new Schema(
  {
    path: { type: String, required: true },
    referrer: { type: String, default: "direct" }, // host name only, e.g. "google.com"
    device: { type: String, enum: ["desktop", "mobile", "tablet"], default: "desktop" },
    browser: { type: String, default: "Other" },
    visitor: { type: String, required: true },
    // Rows delete themselves after about 13 months
    createdAt: { type: Date, default: Date.now, index: { expires: 60 * 60 * 24 * 400 } },
  },
  { timestamps: false }
);

pageViewSchema.index({ path: 1, createdAt: -1 });

export const PageView = model("PageView", pageViewSchema);
