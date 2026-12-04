import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Field } from "@/components/admin/Field";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { ListToolbar } from "@/components/admin/ListToolbar";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/QueryState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useAdminTestimonials,
  useDeleteTestimonial,
  useSaveTestimonial,
} from "@/lib/adminQueries";
import { errorMessage } from "@/lib/api";
import { matchesQuery } from "@/lib/listUtils";
import type { Testimonial } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  role: z.string().trim().max(80),
  company: z.string().trim().max(80),
  quote: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(500, "Keep it under 500 characters"),
  avatar: z.string(),
  published: z.boolean(),
  order: z
    .number({ invalid_type_error: "Enter a whole number" })
    .int("Enter a whole number"),
});
type Values = z.infer<typeof schema>;

function TestimonialForm({
  initial,
  onDone,
}: {
  initial?: Testimonial;
  onDone: () => void;
}) {
  const save = useSaveTestimonial();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? "",
      role: initial?.role ?? "",
      company: initial?.company ?? "",
      quote: initial?.quote ?? "",
      avatar: initial?.avatar ?? "",
      published: initial?.published ?? true,
      order: initial?.order ?? 0,
    },
  });

  const onSubmit = async (values: Values) => {
    try {
      await save.mutateAsync({ id: initial?._id, data: values });
      toast.success(initial ? "Testimonial saved" : "Testimonial added");
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {initial ? "Edit testimonial" : "New testimonial"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <Field label="Quote" htmlFor="t-quote" error={errors.quote?.message}>
            <Textarea id="t-quote" rows={4} {...register("quote")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Name" htmlFor="t-name" error={errors.name?.message}>
              <Input id="t-name" {...register("name")} />
            </Field>
            <Field label="Role" htmlFor="t-role">
              <Input id="t-role" {...register("role")} />
            </Field>
            <Field label="Company" htmlFor="t-company">
              <Input id="t-company" {...register("company")} />
            </Field>
          </div>
          <Field label="Photo (optional)">
            <Controller
              control={control}
              name="avatar"
              render={({ field }) => (
                <ImageUpload value={field.value} onChange={field.onChange} />
              )}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <label htmlFor="t-published" className="text-sm">
                Published
              </label>
              <Controller
                control={control}
                name="published"
                render={({ field }) => (
                  <Switch
                    id="t-published"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
            <div className="w-28">
              <Field
                label="Sort order"
                htmlFor="t-order"
                error={errors.order?.message}
              >
                <Input
                  id="t-order"
                  type="number"
                  {...register("order", { valueAsNumber: true })}
                />
              </Field>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save"}
            </Button>
            <Button type="button" variant="ghost" onClick={onDone}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function TestimonialsAdmin() {
  useDocumentTitle("Testimonials");
  const { data, isLoading, isError, refetch } = useAdminTestimonials();
  const del = useDeleteTestimonial();
  const [editing, setEditing] = useState<Testimonial | "new" | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const rows = useMemo(
    () =>
      (data ?? []).filter(
        (t) =>
          matchesQuery(search, t.name, t.role, t.company, t.quote) &&
          (filter === "all" ||
            (filter === "published" ? t.published : !t.published)),
      ),
    [data, search, filter],
  );

  const remove = (id: string) =>
    del.mutate(id, {
      onSuccess: () => toast.success("Testimonial deleted"),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Testimonials"
        description="Quotes shown in the Kind words section of your home page."
        actions={
          !editing && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> New testimonial
            </Button>
          )
        }
      />

      {editing && (
        <TestimonialForm
          key={editing === "new" ? "new" : editing._id}
          initial={editing === "new" ? undefined : editing}
          onDone={() => setEditing(null)}
        />
      )}

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {data?.length === 0 && !editing && (
        <EmptyState title="No testimonials yet">
          Add a quote from a client or colleague to show it on the home page.
        </EmptyState>
      )}

      {!!data?.length && (
        <>
          <ListToolbar
            search={search}
            onSearch={setSearch}
            placeholder="Search name, company or quote"
            shown={rows.length}
            total={data.length}
            selects={[
              {
                label: "Filter testimonials",
                value: filter,
                onChange: setFilter,
                options: [
                  { value: "all", label: "All" },
                  { value: "published", label: "Published" },
                  { value: "hidden", label: "Hidden" },
                ],
              },
            ]}
          />
          {rows.length === 0 ? (
            <EmptyState title="No testimonials match" />
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {rows.map((t) => (
                <li
                  key={t._id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 max-w-xl">
                    <p className="text-sm leading-relaxed">“{t.quote}”</p>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {t.name}
                      {(t.role || t.company) && (
                        <span>
                          ({[t.role, t.company].filter(Boolean).join(" at ")})
                        </span>
                      )}
                      <Badge variant={t.published ? "default" : "outline"}>
                        {t.published ? "Published" : "Hidden"}
                      </Badge>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditing(t)}
                    >
                      <Pencil /> Edit
                    </Button>
                    <ConfirmDeleteButton
                      disabled={del.isPending}
                      onConfirm={() => remove(t._id)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
