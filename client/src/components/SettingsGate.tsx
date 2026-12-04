import { useQuery } from "@tanstack/react-query";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import {
  applySettings,
  cacheSettings,
  type RemoteSettings,
} from "@/lib/settings";

/**
 * Loads the saved site settings in the background. The page renders straight away with the cached or default values,
 * and if the fresh values differ on the first load the content below is rendered once more.
 */
export function SettingsGate({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  const firstRun = useRef(true);

  const { data } = useQuery({
    queryKey: ["settings"],
    queryFn: () =>
      api
        .get<{ settings: RemoteSettings | null }>("/settings")
        .then((d) => d.settings),
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (data === undefined) return;
    const changed = applySettings(data);
    cacheSettings(data);
    if (firstRun.current) {
      firstRun.current = false;
      if (changed) setVersion((v) => v + 1);
    }
    // Later changes (like saving in the admin) are applied quietly, without remounting the page you're on
  }, [data]);

  return <Fragment key={version}>{children}</Fragment>;
}
