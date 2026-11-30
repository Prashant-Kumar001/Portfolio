import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  onConfirm: () => void;
  disabled?: boolean;
  label?: string;
}

// Two-step delete: the first click arms the button, the second confirms
export function ConfirmDeleteButton({ onConfirm, disabled, label = "Delete" }: Props) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);

  return (
    <Button
      type="button"
      size="sm"
      variant={armed ? "destructive" : "ghost"}
      disabled={disabled}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
    >
      <Trash2 />
      {armed ? "Confirm delete" : label}
    </Button>
  );
}
