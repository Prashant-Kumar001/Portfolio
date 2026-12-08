import { useEffect } from "react";
import { site } from "@/lib/site";

interface SeoOptions {
  title?: string;
  description?: string;
  image?: string;
  path?: string; // e.g. "/blog/my-post"
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

function setMeta(attr: "name" | "property", key: string, content?: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href?: string) {
  let el = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

// Pages without their own image use the generated share card from the API
function autoImage(path?: string) {
  if (!site.url) return undefined;
  const post = path?.match(/^\/blog\/([^/]+)$/);
  if (post) return `${site.url}/api/og/post/${post[1]}.png`;
  const project = path?.match(/^\/projects\/([^/]+)$/);
  if (project) return `${site.url}/api/og/project/${project[1]}.png`;
  return `${site.url}/api/og/default.png`;
}

/** Sets the title, description, Open Graph, Twitter and canonical tags for the current page. */
export function useSeo({
  title,
  description,
  image,
  path,
  type = "website",
  noindex,
  jsonLd,
}: SeoOptions) {
  const jsonKey = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${site.name}`
      : `${site.name} | ${site.role}`;
    const desc = description ?? site.description;
    const ogImage = image ?? autoImage(path);
    const url =
      path !== undefined && site.url
        ? `${site.url}${path === "/" ? "" : path}`
        : undefined;

    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : undefined);
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", site.name);
    setMeta("property", "og:title", title ?? `${site.name} | ${site.role}`);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", ogImage);
    setMeta(
      "name",
      "twitter:card",
      ogImage ? "summary_large_image" : "summary",
    );
    setMeta("name", "twitter:title", title ?? site.name);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "twitter:image", ogImage);
    setCanonical(url);

    let script: HTMLScriptElement | null = null;
    if (jsonKey) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = jsonKey;
      document.head.appendChild(script);
    }
    return () => {
      script?.remove();
    };
  }, [title, description, image, path, type, noindex, jsonKey]);
}
