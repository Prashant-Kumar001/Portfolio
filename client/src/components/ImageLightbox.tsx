import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { optimizeImage } from "@/lib/image";

interface Props {
  images: string[];
  index: number | null; // null means closed
  onChange: (index: number | null) => void;
  label?: string;
}

const iconButton = "absolute text-white hover:bg-white/15 hover:text-white";

/** Full-screen image viewer: arrow keys, swipe on touch screens, Esc or a click outside to close. */
export function ImageLightbox({ images, index, onChange, label = "Image viewer" }: Props) {
  const open = index !== null && images.length > 0;
  const touchStart = useRef<number | null>(null);

  const go = useCallback(
    (step: number) => {
      if (index === null) return;
      onChange((index + step + images.length) % images.length);
    },
    [index, images.length, onChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  const src = index !== null ? images[index] : undefined;

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/90" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 outline-none"
          onClick={(e) => e.target === e.currentTarget && onChange(null)}
          onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStart.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
        >
          <Dialog.Title className="sr-only">{label}</Dialog.Title>

          {src && <img src={optimizeImage(src, 1800)} alt="" className="max-h-[82vh] max-w-full rounded-md object-contain" />}
          {index !== null && (
            <p className="mt-3 text-sm text-white/80" aria-live="polite">
              {index + 1} of {images.length}
            </p>
          )}

          <Dialog.Close asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Close viewer" className={`${iconButton} right-3 top-3`}>
              <X />
            </Button>
          </Dialog.Close>

          {images.length > 1 && (
            <>
              <Button type="button" variant="ghost" size="icon" aria-label="Previous image" className={`${iconButton} left-2 top-1/2 -translate-y-1/2`} onClick={() => go(-1)}>
                <ChevronLeft />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Next image" className={`${iconButton} right-2 top-1/2 -translate-y-1/2`} onClick={() => go(1)}>
                <ChevronRight />
              </Button>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
