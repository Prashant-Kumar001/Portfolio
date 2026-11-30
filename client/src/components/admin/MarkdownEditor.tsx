import { Bold, Code, Heading2, ImagePlus, Italic, Link2, List, Quote } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

type Mode = "write" | "preview" | "split";

interface Props {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}

export function MarkdownEditor({ id, value, onChange, rows = 18 }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>("write");

  const apply = (next: string, selStart: number, selEnd: number) => {
    onChange(next);
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(selStart, selEnd);
    });
  };

  const wrap = (before: string, after = before, placeholder = "text") => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const selected = value.slice(s, e) || placeholder;
    apply(value.slice(0, s) + before + selected + after + value.slice(e), s + before.length, s + before.length + selected.length);
  };

  const prefixLine = (prefix: string) => {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    apply(value.slice(0, lineStart) + prefix + value.slice(lineStart), s + prefix.length, s + prefix.length);
  };

  const insertAtCursor = (text: string) => {
    const el = ref.current;
    const s = el?.selectionStart ?? value.length;
    const e = el?.selectionEnd ?? value.length;
    apply(value.slice(0, s) + text + value.slice(e), s + text.length, s + text.length);
  };

  const onImage = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const toastId = toast.loading("Uploading image…");
    try {
      const url = await uploadImage(file);
      insertAtCursor(`\n![${file.name.replace(/\.[^.]+$/, "")}](${url})\n`);
      toast.success("Image added", { id: toastId });
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"), { id: toastId });
    }
  };

  const tools = [
    { label: "Bold", icon: Bold, run: () => wrap("**") },
    { label: "Italic", icon: Italic, run: () => wrap("*") },
    { label: "Heading", icon: Heading2, run: () => prefixLine("## ") },
    { label: "Link", icon: Link2, run: () => wrap("[", "](https://)", "link text") },
    { label: "Code", icon: Code, run: () => wrap("`") },
    { label: "Quote", icon: Quote, run: () => prefixLine("> ") },
    { label: "List", icon: List, run: () => prefixLine("- ") },
  ];

  const showWrite = mode !== "preview";
  const showPreview = mode !== "write";

  return (
    <div className="rounded-md border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 p-1.5">
        <div className="flex flex-wrap gap-0.5" role="toolbar" aria-label="Formatting">
          {tools.map(({ label, icon: Icon, run }) => (
            <Button key={label} type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label={label} title={label} onClick={run}>
              <Icon />
            </Button>
          ))}
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Insert image" title="Insert image" onClick={() => fileInput.current?.click()}>
            <ImagePlus />
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              onImage(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        <div className="flex gap-0.5" role="group" aria-label="View">
          {(["write", "preview", "split"] as Mode[]).map((m) => (
            <Button
              key={m}
              type="button"
              size="sm"
              variant={mode === m ? "secondary" : "ghost"}
              aria-pressed={mode === m}
              className={cn("h-8 capitalize", m === "split" && "hidden lg:inline-flex")}
              onClick={() => setMode(m)}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>

      <div className={cn("grid", mode === "split" && "lg:grid-cols-2 lg:divide-x")}>
        {showWrite && (
          <Textarea
            id={id}
            ref={ref}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Write in Markdown. Use the toolbar or type the syntax yourself."
            className="min-h-[320px] resize-y rounded-none border-0 font-mono text-sm focus-visible:ring-offset-0"
          />
        )}
        {showPreview && (
          <div className="min-h-[320px] overflow-auto p-5" aria-label="Preview">
            {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
