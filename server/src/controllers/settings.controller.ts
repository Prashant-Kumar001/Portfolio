import { Setting } from "../models/Setting";
import { asyncHandler } from "../utils/asyncHandler";
import { settingsSchema } from "../validators/settings";

// Public: the website reads this on load. Null means "nothing saved yet, use the built-in defaults".
export const getSettings = asyncHandler(async (_req, res) => {
  const doc = await Setting.findOne({ key: "main" }).lean();
  res
    .set("Cache-Control", "public, max-age=60")
    .json({ settings: doc?.data ?? null });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const data = settingsSchema.parse(req.body);
  await Setting.findOneAndUpdate(
    { key: "main" },
    { key: "main", data },
    { upsert: true, new: true },
  );
  res.json({ settings: data });
});
