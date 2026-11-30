import { optimizeImage } from "@/lib/image";
import { cn } from "@/lib/utils";

interface Props {
  src?: string;
  title: string;
  className?: string;
  maxWidth?: number;
}

// Shows the cover image, or the title's first letter when none is set
export function Cover({ src, title, className, maxWidth = 800 }: Props) {
  if (src) {
    return <img src={optimizeImage(src, maxWidth)} alt="" loading="lazy" className={cn("aspect-[16/9] w-full object-cover", className)} />;
  }
  return (
    <div
      aria-hidden
      className={cn("grid aspect-[16/9] w-full place-items-center bg-secondary font-display text-6xl font-extrabold text-muted-foreground/60", className)}
    >
      {title.charAt(0).toUpperCase()}
    </div>
  );
}
