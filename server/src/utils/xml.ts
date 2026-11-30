const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapes text for use in XML and HTML (element content and attribute values). */
export const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => map[c]);
