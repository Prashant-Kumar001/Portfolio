import { NavLink, Outlet } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useAdminStats } from "@/lib/adminQueries";
import { cn } from "@/lib/utils";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { data: stats } = useAdminStats();

  const tabs = [
    { to: "/admin", label: "Overview", end: true, count: 0 },
    { to: "/admin/projects", label: "Projects", end: false, count: 0 },
    { to: "/admin/posts", label: "Posts", end: false, count: 0 },
    { to: "/admin/analytics", label: "Analytics", end: false, count: 0 },
    { to: "/admin/inbox", label: "Inbox", end: false, count: stats?.unreadMessages ?? 0 },
    { to: "/admin/comments", label: "Comments", end: false, count: stats?.pendingComments ?? 0 },
    { to: "/admin/subscribers", label: "Subscribers", end: false, count: 0 },
    { to: "/admin/testimonials", label: "Testimonials", end: false, count: 0 },
  ];

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <nav className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1" aria-label="Admin">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
                  isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              {t.label}
              {t.count > 0 && (
                <Badge className="h-5 min-w-5 justify-center px-1.5" aria-label={`${t.count} new`}>
                  {t.count}
                </Badge>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">{user?.email}</span>
          <Button variant="outline" size="sm" onClick={() => logout()}>
            Sign out
          </Button>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
