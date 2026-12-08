import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { DraftBanner } from "@/components/admin/DraftBanner";
import { Field } from "@/components/admin/Field";
import { FormHeader } from "@/components/admin/FormHeader";
import { GalleryUpload, ImageUpload } from "@/components/admin/ImageUpload";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { TagInput } from "@/components/admin/TagInput";
import { ErrorState } from "@/components/QueryState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFormDraft } from "@/hooks/useFormDraft";
import { errorMessage } from "@/lib/api";
import { useAdminProject, useSaveContent } from "@/lib/adminQueries";
import type { Project } from "@/lib/types";

const url = z
  .string()
  .url("Enter a full URL, for example https://example.com")
  .or(z.literal(""));

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Add a title (2 characters or more)")
    .max(120, "Keep the title under 120 characters"),
  slug: z.string().trim().max(80),
  summary: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(300, "Keep the summary under 300 characters"),
  description: z.string(),
  coverImage: z.string(),
  images: z.array(z.string()),
  techStack: z.array(z.string()),
  category: z.string().trim().min(1, "Add a category"),
  role: z.string().trim().max(80),
  year: z.string().trim().max(20),
  client: z.string().trim().max(80),
  liveUrl: url,
  repoUrl: url,
  featured: z.boolean(),
  published: z.boolean(),
  order: z
    .number({ invalid_type_error: "Enter a whole number" })
    .int("Enter a whole number"),
});
type Values = z.infer<typeof schema>;

function toDefaults(p?: Project): Values {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    summary: p?.summary ?? "",
    description: p?.description ?? "",
    coverImage: p?.coverImage ?? "",
    images: p?.images ?? [],
    techStack: p?.techStack ?? [],
    category: p?.category ?? "Web",
    role: p?.role ?? "",
    year: p?.year ?? "",
    client: p?.client ?? "",
    liveUrl: p?.liveUrl ?? "",
    repoUrl: p?.repoUrl ?? "",
    featured: p?.featured ?? false,
    published: p?.published ?? false,
    order: p?.order ?? 0,
  };
}

function ProjectFormInner({ project }: { project?: Project }) {
  const navigate = useNavigate();
  const save = useSaveContent("projects");
  const isEdit = !!project;

  const defaults = useMemo(() => toDefaults(project), [project]);
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  // Keeps what you type on this device and brings it back if you leave by accident
  const draft = useFormDraft<Values>({
    key: project ? `project:${project._id}` : "project:new",
    values: watch(),
    defaults,
    isDirty,
    reset,
  });

  const onSubmit = async (values: Values) => {
    try {
      await save.mutateAsync({ id: project?._id, data: values });
      draft.clear();
      reset(values); // nothing left unsaved
      toast.success(isEdit ? "Project saved" : "Project created");
      navigate("/admin/projects");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormHeader
        title={isEdit ? "Edit project" : "New project"}
        cancelTo="/admin/projects"
        dirty={isDirty}
        saving={isSubmitting}
        status={
          draft.lastSaved
            ? `Draft kept on this device at ${new Date(draft.lastSaved).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
            : undefined
        }
      />

      {draft.pending && (
        <DraftBanner
          savedAt={draft.pending.savedAt}
          onRestore={draft.restore}
          onDiscard={draft.discard}
        />
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Field label="Title" htmlFor="title" error={errors.title?.message}>
            <Input id="title" {...register("title")} />
          </Field>

          <Field
            label="Summary"
            htmlFor="summary"
            error={errors.summary?.message}
            hint="Shown on project cards. One or two sentences."
          >
            <Textarea id="summary" rows={3} {...register("summary")} />
          </Field>

          <Field
            label="Case study"
            htmlFor="description"
            hint="Describe the problem, your solution and what you learned."
          >
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <MarkdownEditor
                  id="description"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </Field>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Visibility</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="published" className="text-sm">
                  Published
                </label>
                <Controller
                  control={control}
                  name="published"
                  render={({ field }) => (
                    <Switch
                      id="published"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="featured" className="text-sm">
                  Show on home page
                </label>
                <Controller
                  control={control}
                  name="featured"
                  render={({ field }) => (
                    <Switch
                      id="featured"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
              <Field
                label="Sort order"
                htmlFor="order"
                error={errors.order?.message}
                hint="Lower numbers come first."
              >
                <Input
                  id="order"
                  type="number"
                  {...register("order", { valueAsNumber: true })}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Category"
                htmlFor="category"
                error={errors.category?.message}
              >
                <Input id="category" {...register("category")} />
              </Field>
              <Field
                label="My role"
                htmlFor="role"
                hint="For example: Full-stack developer."
              >
                <Input id="role" {...register("role")} />
              </Field>
              <Field label="Year" htmlFor="year" hint="For example: 2026.">
                <Input id="year" {...register("year")} />
              </Field>
              <Field label="Client (optional)" htmlFor="client">
                <Input id="client" {...register("client")} />
              </Field>
              <Field label="Tech stack" htmlFor="techStack">
                <Controller
                  control={control}
                  name="techStack"
                  render={({ field }) => (
                    <TagInput
                      id="techStack"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="React, Node.js…"
                    />
                  )}
                />
              </Field>
              <Field
                label="Live URL"
                htmlFor="liveUrl"
                error={errors.liveUrl?.message}
              >
                <Input
                  id="liveUrl"
                  type="url"
                  placeholder="https://"
                  {...register("liveUrl")}
                />
              </Field>
              <Field
                label="Source code URL"
                htmlFor="repoUrl"
                error={errors.repoUrl?.message}
              >
                <Input
                  id="repoUrl"
                  type="url"
                  placeholder="https://github.com/…"
                  {...register("repoUrl")}
                />
              </Field>
              <Field
                label="URL slug"
                htmlFor="slug"
                hint="Leave empty to create it from the title."
              >
                <Input id="slug" {...register("slug")} />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Field label="Cover image">
                <Controller
                  control={control}
                  name="coverImage"
                  render={({ field }) => (
                    <ImageUpload
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>
              <Field label="Screenshots">
                <Controller
                  control={control}
                  name="images"
                  render={({ field }) => (
                    <GalleryUpload
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Field>
            </CardContent>
          </Card>
        </aside>
      </div>
    </form>
  );
}

export default function ProjectForm() {
  const { id } = useParams();
  const { data, isLoading, isError, refetch } = useAdminProject(id);
  useDocumentTitle(id ? "Edit project" : "New project");

  if (id && isLoading)
    return <p className="text-muted-foreground">Loading project…</p>;
  if (id && (isError || !data))
    return (
      <ErrorState
        message="This project couldn't be loaded."
        onRetry={() => refetch()}
      />
    );

  return <ProjectFormInner key={id ?? "new"} project={data} />;
}
