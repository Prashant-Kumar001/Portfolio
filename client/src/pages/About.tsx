import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import { ProfilePhoto } from "@/components/ProfilePhoto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { profile } from "@/lib/profile";
import { site } from "@/lib/site";

export default function About() {
  useSeo({
    title: "About",
    description: `About ${site.name}: skills, experience and what I'm like to work with.`,
    path: "/about",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Person",
      name: site.name,
      jobTitle: site.role,
      url: site.url || undefined,
      email: `mailto:${site.email}`,
      sameAs: site.socials.map((s) => s.href),
    },
  });

  return (
    <div className="container max-w-4xl py-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">About me</h1>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
        <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
          {profile.bio.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="order-first flex flex-col gap-3 md:order-none md:w-56">
          <ProfilePhoto alt={`Photo of ${site.name}`} className="aspect-square w-44 rounded-2xl md:w-full" />
          <Button asChild>
            <a href={site.resume} target="_blank" rel="noreferrer noopener" download>
              <Download /> Download resume
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to="/contact">Get in touch</Link>
          </Button>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="skills-heading">
        <h2 id="skills-heading" className="mb-6 text-3xl font-bold">
          Skills
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {profile.skills.map((g) => (
            <div key={g.group} className="rounded-lg border bg-card p-5">
              <h3 className="mb-3 text-base font-bold">{g.group}</h3>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((i) => (
                  <li key={i}>
                    <Badge variant="secondary">{i}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="experience-heading">
        <h2 id="experience-heading" className="mb-6 text-3xl font-bold">
          Experience
        </h2>
        <ol className="space-y-8 border-l pl-6">
          {profile.experience.map((job) => (
            <li key={`${job.company}-${job.period}`} className="relative">
              <span aria-hidden className="absolute -left-[31px] top-2 h-2.5 w-2.5 rounded-full bg-primary" />
              <p className="text-sm text-muted-foreground">{job.period}</p>
              <h3 className="text-xl font-bold">
                {job.role} <span className="font-normal text-muted-foreground">at {job.company}</span>
              </h3>
              <p className="mt-2 text-muted-foreground">{job.summary}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16" aria-labelledby="education-heading">
        <h2 id="education-heading" className="mb-6 text-3xl font-bold">
          Education
        </h2>
        <ul className="space-y-3">
          {profile.education.map((e) => (
            <li key={e.school} className="rounded-lg border bg-card p-5">
              <p className="font-medium">{e.degree}</p>
              <p className="text-sm text-muted-foreground">
                {e.school} &nbsp;|&nbsp; {e.period}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
