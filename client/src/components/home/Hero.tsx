import { Link } from "react-router-dom";
import { ProfilePhoto } from "@/components/ProfilePhoto";
import { Button } from "@/components/ui/button";
import { profile } from "@/lib/profile";
import { site } from "@/lib/site";
import { HeroApiCard } from "./HeroApiCard";

export function Hero() {
  const stack = [...new Set(profile.skills.flatMap((g) => g.items))].slice(
    0,
    8,
  );

  return (
    <section className="container py-14 sm:py-20 lg:py-24">
      <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
        <div>
          <div className="flex items-center gap-4">
            <ProfilePhoto
              alt={`Photo of ${site.name}`}
              className="size-16 shrink-0 rounded-full sm:size-20"
            />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold sm:text-xl">
                {site.name}
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-sm text-muted-foreground">
                <span className="relative flex size-2.5 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-signal" />
                </span>
                {site.availability}
              </p>
            </div>
          </div>

          <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
            I build web products from the database to the interface.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            I'm {site.name}, a {site.role.toLowerCase()} based in{" "}
            {site.location}. I design APIs, build React interfaces, and care
            about the details people only notice when they're missing.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/projects">See my work</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Contact me</Link>
            </Button>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm">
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
              <a
                href={site.resume}
                target="_blank"
                rel="noreferrer noopener"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Resume
              </a>
            </li>
          </ul>
        </div>

        <HeroApiCard />
      </div>

      {stack.length > 0 && (
        <p className="mt-14 border-t pt-5 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Day to day I use</span>{" "}
          {stack.join(", ")}.
        </p>
      )}
    </section>
  );
}
