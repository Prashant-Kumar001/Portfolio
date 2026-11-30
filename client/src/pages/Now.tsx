import { Link } from "react-router-dom";
import { useSeo } from "@/hooks/useSeo";
import { profile } from "@/lib/profile";
import { site } from "@/lib/site";

export default function Now() {
  useSeo({ title: "Now", description: `What ${site.name} is focused on at the moment.`, path: "/now" });

  return (
    <section className="container max-w-3xl py-16">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Now</h1>
      <p className="mt-3 text-muted-foreground">What I'm focused on at the moment. Last updated {profile.now.updated}.</p>

      <dl className="mt-10 divide-y rounded-lg border bg-card">
        {profile.now.items.map((item) => (
          <div key={item.title} className="grid gap-1 p-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
            <dt className="font-display font-bold">{item.title}</dt>
            <dd className="text-muted-foreground">{item.body}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-8 text-sm text-muted-foreground">
        Want to work together?{" "}
        <Link to="/contact" className="text-primary underline-offset-4 hover:underline">
          Send me a message
        </Link>
        .
      </p>
    </section>
  );
}
