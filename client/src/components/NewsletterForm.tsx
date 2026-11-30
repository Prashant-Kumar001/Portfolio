import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus("loading");
    try {
      await api.post("/newsletter/subscribe", { email, hp_field: hp });
      setStatus("done");
    } catch (err) {
      setStatus("idle");
      setError(errorMessage(err));
    }
  };

  return (
    <section className="rounded-lg border bg-card p-6 sm:p-8" aria-labelledby="newsletter-heading">
      <h2 id="newsletter-heading" className="text-2xl font-bold">
        Get new posts by email
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        One short email when I publish something new. No spam, and you can unsubscribe any time.
      </p>

      {status === "done" ? (
        <p role="status" className="mt-5 text-sm font-medium text-signal">
          You're subscribed. Thanks for following along.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="relative mt-5 flex max-w-md flex-col gap-3 sm:flex-row" noValidate>
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Leave this field empty
              <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} name="hp_field" />
            </label>
          </div>
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <Input
            id="newsletter-email"
            type="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Subscribing…" : "Subscribe"}
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
