const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

/** Downloads a file from the API (needs the admin cookie) and saves it with the given name. */
export async function downloadFile(path: string, filename: string) {
  const res = await fetch(`${BASE_URL}${path}`, { credentials: "include" });
  if (!res.ok) throw new Error("Download failed");

  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
