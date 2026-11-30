import { Link } from "react-router-dom";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {site.name}. Built with MongoDB, Express, React and Node. Anonymous, cookie-free page-view counts.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer noopener"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              to="/admin"
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Admin
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
