import { Resvg } from "@resvg/resvg-js";
import path from "path";
import { buildOgSvg, OG_WIDTH, OgOptions } from "./ogSvg";

// The fonts live in server/assets/fonts. This path works both from src (dev) and from dist (production).
const FONT_DIR = path.join(__dirname, "..", "..", "assets", "fonts");
const FONT_FILES = [
  "BricolageGrotesque-Bold.ttf",
  "InstrumentSans-Regular.ttf",
  "InstrumentSans-Bold.ttf",
].map((f) => path.join(FONT_DIR, f));

const MAX_CACHED = 200;
const cache = new Map<string, Buffer>();

/** Draws a 1200x630 share image. The same key returns the stored image, so each image is drawn once. */
export function renderOgPng(key: string, options: OgOptions): Buffer {
  const hit = cache.get(key);
  if (hit) return hit;

  const resvg = new Resvg(buildOgSvg(options), {
    fitTo: { mode: "width", value: OG_WIDTH },
    font: {
      fontFiles: FONT_FILES,
      loadSystemFonts: true,
      defaultFontFamily: "Instrument Sans",
    },
  });
  const png = resvg.render().asPng();

  if (cache.size >= MAX_CACHED)
    cache.delete(cache.keys().next().value as string); // drop the oldest
  cache.set(key, png);
  return png;
}
