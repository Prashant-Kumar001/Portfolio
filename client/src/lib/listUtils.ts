/** True when every word typed in the search box appears somewhere in the given fields. */
export function matchesQuery(
  query: string,
  ...fields: Array<string | string[] | undefined | null>
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = fields.flat().filter(Boolean).join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

/** Newest first. */
export const newestFirst = (a?: string, b?: string) =>
  new Date(b ?? 0).getTime() - new Date(a ?? 0).getTime();
