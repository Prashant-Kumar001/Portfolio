import { Model } from "mongoose";

export function slugify(input: string) {
  return (
    input
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "untitled"
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function uniqueSlug(model: Model<any>, base: string, excludeId?: string) {
  let slug = base;
  let i = 1;
  while (await model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${base}-${++i}`;
  }
  return slug;
}
