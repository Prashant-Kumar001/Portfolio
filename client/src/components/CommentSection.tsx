import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useComments } from "@/lib/queries";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  email: z.string().trim().email("Enter a valid email address").or(z.literal("")),
  body: z.string().trim().min(2, "Write a comment").max(1500, "Keep it under 1500 characters"),
  hp_field: z.string().optional(), // honeypot
});
type Values = z.infer<typeof schema>;

export function CommentSection({ slug }: { slug: string }) {
  const { data: comments, isLoading } = useComments(slug);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", body: "", hp_field: "" } });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    try {
      await api.post(`/posts/${slug}/comments`, values);
      reset();
      setSent(true);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  };

  return (
    <section aria-labelledby="comments-heading" className="mt-16 border-t pt-10">
      <h2 id="comments-heading" className="text-2xl font-bold">
        Comments {comments ? `(${comments.length})` : ""}
      </h2>

      <div className="mt-6 space-y-6">
        {isLoading && <p className="text-sm text-muted-foreground">Loading comments…</p>}
        {comments?.length === 0 && <p className="text-sm text-muted-foreground">No comments yet. Be the first to share a thought.</p>}
        {comments?.map((c) => (
          <article key={c._id}>
            <p className="text-sm">
              <span className="font-medium">{c.name}</span>
              <span className="ml-2 text-muted-foreground">{formatDate(c.createdAt)}</span>
            </p>
            <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">{c.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-lg border bg-card p-5 sm:p-6">
        <h3 className="text-lg font-bold">Leave a comment</h3>
        {sent ? (
          <div role="status" className="mt-3 text-sm">
            <p>Thanks! Your comment will appear once I've approved it.</p>
            <Button variant="link" className="h-auto p-0" onClick={() => setSent(false)}>
              Write another
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="relative mt-4 space-y-4" noValidate>
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this field empty
                <input tabIndex={-1} autoComplete="off" {...register("hp_field")} />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="c-name" error={errors.name?.message}>
                <Input id="c-name" autoComplete="name" {...register("name")} />
              </Field>
              <Field label="Email (optional)" htmlFor="c-email" error={errors.email?.message} hint="Never shown publicly.">
                <Input id="c-email" type="email" autoComplete="email" {...register("email")} />
              </Field>
            </div>
            <Field label="Comment" htmlFor="c-body" error={errors.body?.message}>
              <Textarea id="c-body" rows={4} {...register("body")} />
            </Field>
            {serverError && (
              <p role="alert" className="text-sm text-destructive">
                {serverError}
              </p>
            )}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Post comment"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
