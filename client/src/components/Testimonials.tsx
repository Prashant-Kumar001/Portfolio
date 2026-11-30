import { useTestimonials } from "@/lib/queries";

export function Testimonials() {
  const { data } = useTestimonials();
  if (!data?.length) return null; // no empty state on the public home page

  return (
    <section className="container py-12" aria-labelledby="testimonials-heading">
      <h2 id="testimonials-heading" className="mb-6 text-3xl font-bold">
        Kind words
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        {data.map((t) => (
          <figure key={t._id} className="flex flex-col justify-between gap-5 rounded-lg border bg-card p-6">
            <blockquote className="leading-relaxed">“{t.quote}”</blockquote>
            <figcaption className="flex items-center gap-3">
              {t.avatar ? (
                <img src={t.avatar} alt="" loading="lazy" className="size-10 rounded-full object-cover" />
              ) : (
                <span aria-hidden className="grid size-10 place-items-center rounded-full bg-secondary font-display font-bold">
                  {t.name.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="text-sm">
                <span className="block font-medium">{t.name}</span>
                <span className="text-muted-foreground">{[t.role, t.company].filter(Boolean).join(" at ")}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
