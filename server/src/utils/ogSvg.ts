import {
  BRICOLAGE_BOLD,
  FALLBACK_WIDTH,
  INSTRUMENT_BOLD,
  INSTRUMENT_REGULAR,
} from "./fontMetrics";
import { esc } from "./xml";

export interface OgOptions {
  title: string;
  subtitle?: string;
  tag?: string; // small label at the top right, for example "Blog post"
  siteName: string;
  host?: string; // shown bottom left, for example "yourname.vercel.app"
}

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const PAD = 80;
const TEXT_WIDTH = OG_WIDTH - PAD * 2;

// Same palette as the website
const BG = "#F6F8FB";
const INK = "#0F1629";
const MUTED = "#5B6475";
const PRIMARY = "#1F44F9";
const LINE = "#D9DFE9";

type Metrics = Record<string, number>;

function textWidth(metrics: Metrics, text: string, size: number) {
  let w = 0;
  for (const ch of text) w += (metrics[ch] ?? FALLBACK_WIDTH) * size;
  return w;
}

/** Breaks text into lines that fit `maxWidth`. Very long words are split. No limit on the number of lines. */
function wrap(
  text: string,
  metrics: Metrics,
  size: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)) {
    const attempt = line ? `${line} ${word}` : word;
    if (textWidth(metrics, attempt, size) <= maxWidth) {
      line = attempt;
      continue;
    }
    if (line) lines.push(line);
    line = "";

    if (textWidth(metrics, word, size) <= maxWidth) {
      line = word;
    } else {
      let chunk = "";
      for (const ch of word) {
        if (textWidth(metrics, chunk + ch, size) > maxWidth) {
          lines.push(chunk);
          chunk = ch;
        } else chunk += ch;
      }
      line = chunk;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Keeps at most `maxLines` lines and ends the last one with an ellipsis when text was cut. */
function clamp(
  lines: string[],
  metrics: Metrics,
  size: number,
  maxLines: number,
): string[] {
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && textWidth(metrics, `${last}…`, size) > TEXT_WIDTH)
    last = last.slice(0, -1).trimEnd();
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

/** Largest title size that fits: big sizes only for one or two lines, smaller ones up to three. Otherwise shortened with an ellipsis. */
function fitTitle(title: string) {
  const sizes = [108, 92, 80, 70, 60, 52];
  for (const size of sizes) {
    const lines = wrap(title, BRICOLAGE_BOLD, size, TEXT_WIDTH);
    if (lines.length <= (size >= 80 ? 2 : 3)) return { size, lines };
  }
  const size = sizes[sizes.length - 1];
  return {
    size,
    lines: clamp(
      wrap(title, BRICOLAGE_BOLD, size, TEXT_WIDTH),
      BRICOLAGE_BOLD,
      size,
      3,
    ),
  };
}

const text = (
  x: number,
  y: number,
  size: number,
  fill: string,
  family: string,
  weight: number,
  content: string,
  anchor = "start",
) =>
  `<text x="${x}" y="${Math.round(y)}" font-family="${family}" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(content)}</text>`;

export function buildOgSvg(o: OgOptions): string {
  const title = o.title.trim() || o.siteName;
  const { size: titleSize, lines: titleLines } = fitTitle(title);
  const titleLead = Math.round(titleSize * 1.08);

  const subSize = 30;
  const subLead = 42;
  const subLines = o.subtitle
    ? clamp(
        wrap(o.subtitle, INSTRUMENT_REGULAR, subSize, TEXT_WIDTH),
        INSTRUMENT_REGULAR,
        subSize,
        2,
      )
    : [];

  // Center the title and subtitle between the header and the footer
  const blockHeight =
    titleLines.length * titleLead +
    (subLines.length ? 30 + subLines.length * subLead : 0);
  const top = 170 + Math.max(0, (340 - blockHeight) / 2);

  const parts: string[] = [];
  parts.push(`<rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${BG}"/>`);

  // Header: logo mark, site name, tag
  const initial = (o.siteName.trim().charAt(0) || "P").toUpperCase();
  parts.push(
    `<rect x="${PAD}" y="66" width="48" height="48" rx="11" fill="${PRIMARY}"/>`,
  );
  parts.push(
    text(
      PAD + 24,
      102,
      30,
      "#FFFFFF",
      "Bricolage Grotesque",
      700,
      initial,
      "middle",
    ),
  );
  parts.push(text(PAD + 66, 100, 28, INK, "Instrument Sans", 700, o.siteName));

  if (o.tag) {
    const pillW = Math.round(textWidth(INSTRUMENT_BOLD, o.tag, 24) + 48);
    const x = OG_WIDTH - PAD - pillW;
    parts.push(
      `<rect x="${x}" y="68" width="${pillW}" height="44" rx="22" fill="none" stroke="${PRIMARY}" stroke-width="2"/>`,
    );
    parts.push(
      text(
        x + pillW / 2,
        98,
        24,
        PRIMARY,
        "Instrument Sans",
        700,
        o.tag,
        "middle",
      ),
    );
  }

  // Title and subtitle
  titleLines.forEach((line, i) =>
    parts.push(
      text(
        PAD,
        top + titleSize * 0.84 + i * titleLead,
        titleSize,
        INK,
        "Bricolage Grotesque",
        700,
        line,
      ),
    ),
  );
  subLines.forEach((line, i) =>
    parts.push(
      text(
        PAD,
        top + titleLines.length * titleLead + 30 + subSize * 0.84 + i * subLead,
        subSize,
        MUTED,
        "Instrument Sans",
        400,
        line,
      ),
    ),
  );

  // Footer
  parts.push(
    `<rect x="${PAD}" y="540" width="${TEXT_WIDTH}" height="2" fill="${LINE}"/>`,
  );
  if (o.host)
    parts.push(text(PAD, 584, 26, MUTED, "Instrument Sans", 400, o.host));
  parts.push(
    `<rect x="0" y="${OG_HEIGHT - 14}" width="${OG_WIDTH}" height="14" fill="${PRIMARY}"/>`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">${parts.join("")}</svg>`;
}
