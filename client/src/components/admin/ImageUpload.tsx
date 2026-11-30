import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { uploadImage } from "@/lib/upload";

function useUploader(onDone: (url: string) => void) {
  const [uploading, setUploading] = useState(false);

  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) onDone(await uploadImage(file));
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed. Try a smaller image."));
    } finally {
      setUploading(false);
    }
  };

  return { uploading, handle };
}

export function ImageUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const { uploading, handle } = useUploader(onChange);

  return (
    <div className="space-y-3">
      {value ? (
        <img src={value} alt="Cover preview" className="aspect-[16/9] w-full rounded-md border object-cover" />
      ) : (
        <div className="grid aspect-[16/9] w-full place-items-center rounded-md border border-dashed text-sm text-muted-foreground">
          No image yet
        </div>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => input.current?.click()}>
          {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
          {value ? "Replace" : "Upload"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function GalleryUpload({ value, onChange }: { value: string[]; onChange: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    try {
      for (const file of Array.from(files)) urls.push(await uploadImage(file));
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed. Try a smaller image."));
    } finally {
      setUploading(false);
      if (urls.length) onChange([...value, ...urls]); // keep whatever uploaded before an error
    }
  };

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {value.map((src) => (
            <li key={src} className="relative">
              <img src={src} alt="" className="aspect-[16/9] w-full rounded-md border object-cover" />
              <button
                type="button"
                aria-label="Remove screenshot"
                onClick={() => onChange(value.filter((v) => v !== src))}
                className="absolute right-1.5 top-1.5 rounded-md bg-background/90 p-1.5 shadow"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => input.current?.click()}>
        {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
        Add screenshots
      </Button>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
