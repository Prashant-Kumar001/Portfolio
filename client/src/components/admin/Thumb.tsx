import { optimizeImage } from "@/lib/image";

export function Thumb({ src, title }: { src?: string; title: string }) {
  if (src) {
    return (
      <img
        src={optimizeImage(src, 160)}
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-md border object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="grid size-14 shrink-0 place-items-center rounded-md border bg-secondary font-display text-xl font-bold text-muted-foreground"
    >
      {title.charAt(0).toUpperCase()}
    </span>
  );
}
