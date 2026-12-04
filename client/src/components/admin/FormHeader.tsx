import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  status?: string;
  cancelTo: string;
  dirty: boolean;
  saving: boolean;
}

// Stays under the site navbar while you scroll, so Save is always within reach (also on phones)
export function FormHeader({ title, status, cancelTo, dirty, saving }: Props) {
  const navigate = useNavigate();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);

  const cancel = () => {
    if (dirty && !armed) return setArmed(true); // first click only asks
    navigate(cancelTo);
  };

  return (
    <div className="sticky top-16 z-30 -mx-5 mb-6 border-b bg-background/90 px-5 py-3 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold sm:text-2xl">
            {title}
          </h1>
          <p className="truncate text-xs text-muted-foreground">
            {status ?? (dirty ? "Unsaved changes" : "All changes saved")}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant={armed ? "destructive" : "ghost"}
            onClick={cancel}
          >
            {armed ? "Discard changes?" : "Cancel"}
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
