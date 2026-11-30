import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

/**
 * Counts page views for the dashboard. No cookies, no IP storage.
 * Skipped for: the signed-in owner, admin pages and visitors with Do Not Track turned on.
 */
export function AnalyticsTracker() {
  const { pathname } = useLocation();
  const { user, loading } = useAuth();
  const lastPath = useRef<string | null>(null);
  const isFirst = useRef(true);

  useEffect(() => {
    if (loading || user) return; // wait until we know it's not the owner
    if (pathname.startsWith("/admin")) return;
    if (navigator.doNotTrack === "1") return;
    if (lastPath.current === pathname) return; // avoids the double run in dev StrictMode
    lastPath.current = pathname;

    // The browser's referrer only describes the first page load; later pages are in-site navigation
    const referrer = isFirst.current ? document.referrer : "";
    isFirst.current = false;

    api.post("/analytics/collect", { path: pathname, referrer }).catch(() => {
      /* analytics must never break the site */
    });
  }, [pathname, user, loading]);

  return null;
}
