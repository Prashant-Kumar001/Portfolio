// Cells starting with = + - @ can run as formulas when opened in Excel, so they get a leading apostrophe
const DANGEROUS = /^[=+\-@\t\r]/;

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => unknown;
}

function cell(v: unknown) {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (DANGEROUS.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]) {
  const lines = [columns.map((c) => cell(c.header)).join(",")];
  for (const row of rows) lines.push(columns.map((c) => cell(c.value(row))).join(","));
  return "\uFEFF" + lines.join("\r\n"); // BOM so Excel reads UTF-8 correctly
}
