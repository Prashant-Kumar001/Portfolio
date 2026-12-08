import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { forwardRef, useState, type SelectHTMLAttributes } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSeo } from "@/hooks/useSeo";
import { api, errorMessage } from "@/lib/api";
import { hire } from "@/lib/hire";
import { site } from "@/lib/site";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  type: z.string().min(1, "Choose what you need"),
  budget: z.string().min(1, "Choose a budget range"),
  timeline: z.string().min(1, "Choose a timeline"),
  details: z
    .string()
    .trim()
    .min(30, "Tell me a little more (at least 30 characters)")
    .max(1200, "Keep it under 1200 characters"),
  link: z
    .string()
    .trim()
    .url("Enter a full link starting with https://")
    .or(z.literal("")),
  hp_field: z.string().optional(), // honeypot: real visitors never see this field
});
type Values = z.infer<typeof schema>;

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

// forwardRef lets the form library read the chosen value
const Select = forwardRef<
  HTMLSelectElement,
  {
    options: string[];
    invalid?: boolean;
  } & SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ options, invalid, ...rest }, ref) {
  return (
    <select ref={ref} aria-invalid={invalid} className={selectClass} {...rest}>
      <option value="">Choose…</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
});

export default function Hire() {
  useSeo({
    title: "Hire me",
    description: `Work with ${site.name}: websites, web apps and APIs. Send a project brief and get a clear plan, timeline and price.`,
    path: "/hire",
  });

  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      type: "",
      budget: "",
      timeline: "",
      details: "",
      link: "",
      hp_field: "",
    },
  });

  const onSubmit = async (v: Values) => {
    setServerError(null);
    try {
      // The brief arrives in the same Inbox as normal messages, with the details written out line by line
      const lines = [
        `Project type: ${v.type}`,
        `Budget: ${v.budget}`,
        `Timeline: ${v.timeline}`,
      ];
      if (v.link) lines.push(`Reference link: ${v.link}`);

      await api.post("/contact", {
        name: v.name,
        email: v.email,
        subject: `Project brief: ${v.type}`,
        message: `${lines.join("\n")}\n\n${v.details}`,
        hp_field: v.hp_field,
      });
      setSentTo(v.email);
      reset();
    } catch (err) {
      setServerError(errorMessage(err));
    }
  };

  return (
    <div className="container max-w-5xl py-14 sm:py-20">
      <header className="max-w-3xl">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2.5 rounded-full bg-signal" />
          </span>
          {site.availability}
        </p>
        <h1 className="mt-5 text-5xl font-extrabold leading-[1.03] sm:text-6xl">
          {hire.headline}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {hire.intro}
        </p>
      </header>

      <section className="mt-20" aria-labelledby="services-heading">
        <h2 id="services-heading" className="mb-6 text-3xl font-bold">
          What I can help with
        </h2>
        <dl className="divide-y border-y">
          {hire.services.map((s) => (
            <div
              key={s.title}
              className="grid gap-1 py-5 sm:grid-cols-[16rem_1fr] sm:gap-8"
            >
              <dt className="font-display text-lg font-bold">{s.title}</dt>
              <dd className="max-w-2xl text-muted-foreground">{s.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20" aria-labelledby="process-heading">
        <h2 id="process-heading" className="mb-6 text-3xl font-bold">
          How it works
        </h2>
        <ol className="space-y-6">
          {hire.process.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
              <span
                className="font-display text-3xl font-extrabold text-muted-foreground"
                aria-hidden
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-1 max-w-2xl text-muted-foreground">
                  {step.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14"
        aria-labelledby="brief-heading"
      >
        <div>
          <h2 id="brief-heading" className="text-3xl font-bold">
            Tell me about your project
          </h2>
          <p className="mt-4 text-muted-foreground">
            A few details help me reply with something useful, instead of a list
            of questions. I reply {hire.replyTime}.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Prefer email? Write to{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-foreground underline underline-offset-4"
            >
              {site.email}
            </a>
            .
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 sm:p-8">
          {sentTo ? (
            <div role="status">
              <h3 className="text-2xl font-bold">
                Thanks, I've got your brief
              </h3>
              <p className="mt-2 text-muted-foreground">
                I'll read it carefully and reply to {sentTo} {hire.replyTime}.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => setSentTo(null)}
              >
                Send another brief
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="relative space-y-5"
            >
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
              >
                <label>
                  Leave this field empty
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    {...register("hp_field")}
                  />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Your name"
                  htmlFor="h-name"
                  error={errors.name?.message}
                >
                  <Input
                    id="h-name"
                    autoComplete="name"
                    {...register("name")}
                  />
                </Field>
                <Field
                  label="Email"
                  htmlFor="h-email"
                  error={errors.email?.message}
                >
                  <Input
                    id="h-email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                  />
                </Field>
              </div>

              <Field
                label="What do you need?"
                htmlFor="h-type"
                error={errors.type?.message}
              >
                <Select
                  id="h-type"
                  options={hire.projectTypes}
                  invalid={!!errors.type}
                  {...register("type")}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Budget"
                  htmlFor="h-budget"
                  error={errors.budget?.message}
                >
                  <Select
                    id="h-budget"
                    options={hire.budgets}
                    invalid={!!errors.budget}
                    {...register("budget")}
                  />
                </Field>
                <Field
                  label="Timeline"
                  htmlFor="h-timeline"
                  error={errors.timeline?.message}
                >
                  <Select
                    id="h-timeline"
                    options={hire.timelines}
                    invalid={!!errors.timeline}
                    {...register("timeline")}
                  />
                </Field>
              </div>

              <Field
                label="About the project"
                htmlFor="h-details"
                error={errors.details?.message}
                hint="What it should do, who it's for, and anything you've already decided."
              >
                <Textarea id="h-details" rows={6} {...register("details")} />
              </Field>

              <Field
                label="Link to examples or an existing site (optional)"
                htmlFor="h-link"
                error={errors.link?.message}
              >
                <Input
                  id="h-link"
                  type="url"
                  placeholder="https://"
                  {...register("link")}
                />
              </Field>

              {serverError && (
                <p role="alert" className="text-sm text-destructive">
                  {serverError}
                </p>
              )}

              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Sending…" : "Send my brief"}
              </Button>
            </form>
          )}
        </div>
      </section>

      <section className="mt-20" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="mb-6 text-3xl font-bold">
          Questions people ask
        </h2>
        <div className="border-t">
          {hire.faqs.map((f) => (
            <details key={f.q} className="group border-b py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus
                  className="size-4 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none"
                  aria-hidden
                />
              </summary>
              <p className="mt-3 max-w-2xl text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
