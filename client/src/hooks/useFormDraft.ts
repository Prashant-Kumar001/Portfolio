import { useCallback, useEffect, useState } from "react";
import type { FieldValues, UseFormReset } from "react-hook-form";

interface Stored<T> {
  savedAt: number;
  values: T;
}

interface Options<T extends FieldValues> {
  key: string; // for example "post:new" or "post:64f..."
  values: T; // current form values (from watch())
  defaults: T; // values as last saved on the server
  isDirty: boolean;
  reset: UseFormReset<T>;
}

/**
 * Saves what you're typing in this browser while the form is unsaved, offers to bring it back if you leave
 * by accident, and warns before the tab is closed with unsaved changes.
 */
export function useFormDraft<T extends FieldValues>({
  key,
  values,
  defaults,
  isDirty,
  reset,
}: Options<T>) {
  const storageKey = `admin-draft:${key}`;
  const [pending, setPending] = useState<Stored<T> | null>(null);
  const [lastSaved, setLastSaved] = useState<number | null>(null);

  // On open: is there a draft that differs from what's on the server?
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const stored = JSON.parse(raw) as Stored<T>;
      if (JSON.stringify(stored.values) !== JSON.stringify(defaults))
        setPending(stored);
      else localStorage.removeItem(storageKey);
    } catch {
      /* ignore unreadable drafts */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // Autosave about a second after you stop typing (not while the restore question is still open)
  const snapshot = JSON.stringify(values);
  useEffect(() => {
    if (!isDirty || pending) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ savedAt: Date.now(), values } satisfies Stored<T>),
        );
        setLastSaved(Date.now());
      } catch {
        /* storage full or blocked */
      }
    }, 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot, isDirty, pending, storageKey]);

  // Warn before closing or reloading the tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const restore = useCallback(() => {
    if (!pending) return;
    reset(pending.values, { keepDefaultValues: true }); // still compared with the saved version, so it counts as unsaved
    setPending(null);
  }, [pending, reset]);

  const discard = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    setPending(null);
  }, [storageKey]);

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    setLastSaved(null);
  }, [storageKey]);

  return { pending, lastSaved, restore, discard, clear };
}
