import { History } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  savedAt: number;
  onRestore: () => void;
  onDiscard: () => void;
}

export function DraftBanner({ savedAt, onRestore, onDiscard }: Props) {
  const when = new Date(savedAt).toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      role="status"
      className="mb-6 flex flex-col gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex items-start gap-2 text-sm">
        <History className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          You have an unsaved draft from <strong>{when}</strong> on this device.
          Do you want to continue from it?
        </span>
      </p>
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={onRestore}>
          Restore draft
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDiscard}>
          Discard
        </Button>
      </div>
    </div>
  );
}
