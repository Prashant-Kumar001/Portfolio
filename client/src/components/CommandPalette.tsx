import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import {
  Briefcase,
  Clock,
  CornerDownLeft,
  ExternalLink,
  FileText,
  Home,
  Mail,
  Moon,
  Search,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import { usePosts, useProjects } from "@/lib/queries";
import { site } from "@/lib/site";

const kbd = "rounded border bg-muted px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground";

function Group({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <Command.Group
      heading={heading}
      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
    >
      {children}
    </Command.Group>
  );
}

interface ItemProps {
  icon: LucideIcon;
  label: string;
  hint?: string;
  value?: string; // extra words the search should match
  onSelect: () => void;
}

function Item({ icon: Icon, label, hint, value, onSelect }: ItemProps) {
  return (
    <Command.Item
      value={value ?? label}
      onSelect={onSelect}
      className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm aria-selected:bg-primary/10"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-md border bg-background text-muted-foreground group-aria-selected:border-primary/40 group-aria-selected:text-primary">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
      {hint && <span className="shrink-0 text-xs text-muted-foreground">{hint}</span>}
      <CornerDownLeft className="size-3.5 shrink-0 text-muted-foreground opacity-0 group-aria-selected:opacity-100" />
    </Command.Item>
  );
}

// Mounted only while the palette is open, so its data requests don't run on every page load
function PaletteBody({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const projects = useProjects();
  const posts = usePosts({ limit: 30 });

  const run = useCallback(
    (fn: () => void) => {
      onOpenChange(false);
      fn();
    },
    [onOpenChange]
  );

  const go = (path: string) => run(() => navigate(path));

  const copyEmail = () =>
    run(async () => {
      try {
        await navigator.clipboard.writeText(site.email);
        toast.success("Email copied");
      } catch {
        toast.error("Couldn't copy. Email: " + site.email);
      }
    });

  return (
    <Command label="Command palette" loop className="flex flex-col">
      <div className="flex items-center gap-3 border-b px-4">
        <Search className="size-5 shrink-0 text-muted-foreground" />
        <Command.Input
          autoFocus
          placeholder="Search pages, projects and posts…"
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <button type="button" onClick={() => onOpenChange(false)} className={`${kbd} shrink-0 hover:text-foreground`} aria-label="Close search">
          Esc
        </button>
      </div>

      <Command.List className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain px-2 pb-2">
        <Command.Empty className="px-3 py-10 text-center text-sm text-muted-foreground">No results. Try a different word.</Command.Empty>

        <Group heading="Pages">
          <Item icon={Home} label="Home" hint="Page" value="home" onSelect={() => go("/")} />
          <Item icon={User} label="About" hint="Page" value="about skills experience resume" onSelect={() => go("/about")} />
          <Item icon={Briefcase} label="Projects" hint="Page" value="projects work portfolio" onSelect={() => go("/projects")} />
          <Item icon={FileText} label="Blog" hint="Page" value="blog articles writing" onSelect={() => go("/blog")} />
          <Item icon={Clock} label="Now" hint="Page" value="now currently" onSelect={() => go("/now")} />
          <Item icon={Mail} label="Contact" hint="Page" value="contact hire email message" onSelect={() => go("/contact")} />
        </Group>

        {!!projects.data?.length && (
          <Group heading="Projects">
            {projects.data.map((p) => (
              <Item
                key={p._id}
                icon={Briefcase}
                label={p.title}
                hint={p.category}
                value={`project ${p.title} ${p.category} ${p.techStack.join(" ")}`}
                onSelect={() => go(`/projects/${p.slug}`)}
              />
            ))}
          </Group>
        )}

        {!!posts.data?.posts.length && (
          <Group heading="Posts">
            {posts.data.posts.map((p) => (
              <Item
                key={p._id}
                icon={FileText}
                label={p.title}
                hint={`${p.readingTime} min read`}
                value={`post ${p.title} ${p.tags.join(" ")}`}
                onSelect={() => go(`/blog/${p.slug}`)}
              />
            ))}
          </Group>
        )}

        <Group heading="Actions">
          <Item
            icon={theme === "dark" ? Sun : Moon}
            label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            value="theme dark light mode toggle"
            onSelect={() => run(toggleTheme)}
          />
          <Item icon={Mail} label="Copy my email" value="copy email address" onSelect={copyEmail} />
          {site.socials.map((s) => (
            <Item
              key={s.label}
              icon={ExternalLink}
              label={`Open ${s.label}`}
              hint="New tab"
              value={`open ${s.label} social`}
              onSelect={() => run(() => window.open(s.href, "_blank", "noopener,noreferrer"))}
            />
          ))}
        </Group>
      </Command.List>

      <div className="hidden items-center justify-between border-t bg-muted/40 px-4 py-2 text-xs text-muted-foreground sm:flex">
        <span className="flex items-center gap-3">
          <span>
            <kbd className={kbd}>Up</kbd> <kbd className={kbd}>Down</kbd> move
          </span>
          <span>
            <kbd className={kbd}>Enter</kbd> open
          </span>
        </span>
        <span>
          <kbd className={kbd}>Esc</kbd> close
        </span>
      </div>
    </Command>
  );
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        {/* No enter animation on the box itself: it would override the centering transform */}
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[8%] z-50 w-[94vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border bg-card shadow-2xl ring-1 ring-black/5 focus-visible:ring-0 focus-visible:ring-offset-0 sm:top-[14%]"
        >
          <Dialog.Title className="sr-only">Search</Dialog.Title>
          <PaletteBody onOpenChange={onOpenChange} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Ctrl+K / Cmd+K toggles the palette from anywhere. */
export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return { open, setOpen };
}
