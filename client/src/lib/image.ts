/**
 * Serves smaller, modern-format images when the file is hosted on Cloudinary
 * (automatic format and quality, capped width). Other URLs are returned unchanged.
 */
export function optimizeImage(url: string | undefined, width = 800) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}
