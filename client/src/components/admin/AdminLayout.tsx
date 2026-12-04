import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useAdminStats } from "@/lib/adminQueries";
import { cn } from "@/lib/utils";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { data: stats } = useAdminStats();
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);

  // On phones the tab row scrolls sideways: keep the current tab in view
  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  const tabs = [
    { to: "/admin", label: "Overview", end: true, count: 0 },
    { to: "/admin/projects", label: "Projects", end: false, count: 0 },
    { to: "/admin/posts", label: "Posts", end: false, count: 0 },
    { to: "/admin/analytics", label: "Analytics", end: false, count: 0 },
    {
      to: "/admin/inbox",
      label: "Inbox",
      end: false,
      count: stats?.unreadMessages ?? 0,
    },
    {
      to: "/admin/comments",
      label: "Comments",
      end: false,
      count: stats?.pendingComments ?? 0,
    },
    { to: "/admin/subscribers", label: "Subscribers", end: false, count: 0 },
    { to: "/admin/testimonials", label: "Testimonials", end: false, count: 0 },
    { to: "/admin/settings", label: "Settings", end: false, count: 0 },
  ];

  return (
    <div className="container py-6 sm:py-10">
      <div className="mb-6 border-b sm:mb-8">
        <div className="flex items-center justify-between gap-3 pb-3">
          <p className="font-display text-lg font-bold">Admin</p>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden max-w-[16rem] truncate text-sm text-muted-foreground md:inline">
              {user?.email}
            </span>
            <Button asChild variant="ghost" size="sm">
              <Link to="/">View site</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => logout()}>
              Sign out
            </Button>
          </div>
        </div>

        <nav
          ref={navRef}
          aria-label="Admin"
          className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              {t.label}
              {t.count > 0 && (
                <Badge
                  className="h-5 min-w-5 justify-center px-1.5"
                  aria-label={`${t.count} new`}
                >
                  {t.count}
                </Badge>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
