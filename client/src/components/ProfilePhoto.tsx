import { useState } from "react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

// Put your photo at client/public/profile.jpg and it shows up by itself.
// For a different file name, add  photo: "/my-photo.png"  to the site object in lib/site.ts.
const SRC = (site as unknown as { photo?: string }).photo || "/profile.jpg";

/** Your photo. If the file doesn't exist, nothing is shown, so the page never has a broken picture. */
export function ProfilePhoto({ alt, className }: { alt: string; className?: string }) {
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  if (state === "failed") return null;

  return (
    <img
      src={SRC}
      alt={alt}
      onLoad={() => setState("ok")}
      onError={() => setState("failed")}
      className={cn("border object-cover transition-opacity duration-300 motion-reduce:transition-none", state === "ok" ? "opacity-100" : "opacity-0", className)}
    />
  );
}
