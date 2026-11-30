import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSeo } from "@/hooks/useSeo";
import { api, errorMessage } from "@/lib/api";
import { site } from "@/lib/site";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().max(120),
  message: z.string().trim().min(10, "Write at least 10 characters").max(2000, "Keep it under 2000 characters"),
  hp_field: z.string().optional(), // honeypot
});
type Values = z.infer<typeof schema>;

export default function Contact() {
  useSeo({ title: "Contact", description: "Get in touch about projects, roles or questions.", path: "/contact" });
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", subject: "", message: "", hp_field: "" } });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    try {
      await api.post("/contact", values);
      reset();
      setSent(true);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  };

  return (
    <section className="container grid gap-12 py-16 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <h1 className="text-4xl font-extrabold sm:text-5xl">Let's talk</h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          Have a project, a role or a question? Send a message and I'll reply within a couple of days.
        </p>
        <ul className="mt-8 space-y-3 text-sm">
          <li className="flex items-center gap-2">
            <Mail className="size-4 text-muted-foreground" />
            <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
              {site.email}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            {site.location}
          </li>
        </ul>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer noopener" className="text-primary underline-offset-4 hover:underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border bg-card p-6 sm:p-8">
        {sent ? (
          <div role="status">
            <h2 className="text-2xl font-bold">Message sent</h2>
            <p className="mt-2 text-muted-foreground">Thanks for reaching out. I'll get back to you soon.</p>
            <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="relative space-y-5" noValidate>
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this field empty
                <input tabIndex={-1} autoComplete="off" {...register("hp_field")} />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" htmlFor="name" error={errors.name?.message}>
                <Input id="name" autoComplete="name" {...register("name")} />
              </Field>
              <Field label="Email" htmlFor="email" error={errors.email?.message}>
                <Input id="email" type="email" autoComplete="email" {...register("email")} />
              </Field>
            </div>
            <Field label="Subject (optional)" htmlFor="subject" error={errors.subject?.message}>
              <Input id="subject" {...register("subject")} />
            </Field>
            <Field label="Message" htmlFor="message" error={errors.message?.message}>
              <Textarea id="message" rows={6} {...register("message")} />
            </Field>
            {serverError && (
              <p role="alert" className="text-sm text-destructive">
                {serverError}
              </p>
            )}
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
