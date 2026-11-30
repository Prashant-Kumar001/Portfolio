import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { CommandPalette, useCommandPalette } from "@/components/CommandPalette";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function Layout() {
  const { open, setOpen } = useCommandPalette();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar onOpenPalette={() => setOpen(true)} />
      <main id="main" className="flex-1">
        <Suspense fallback={<div className="container py-16 text-sm text-muted-foreground">Loading…</div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CommandPalette open={open} onOpenChange={setOpen} />
    </div>
  );
}
