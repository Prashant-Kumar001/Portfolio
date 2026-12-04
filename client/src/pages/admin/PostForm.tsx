import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { DraftBanner } from "@/components/admin/DraftBanner";
import { Field } from "@/components/admin/Field";
import { FormHeader } from "@/components/admin/FormHeader";
import { ImageUpload } from "@/components/admin/ImageUpload";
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
import { useAdminPost, useSaveContent } from "@/lib/adminQueries";
import type { Post } from "@/lib/types";

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Add a title (2 characters or more)")
    .max(160, "Keep the title under 160 characters"),
  slug: z.string().trim().max(80),
  excerpt: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(300, "Keep the excerpt under 300 characters"),
  content: z.string(),
  coverImage: z.string(),
  tags: z.array(z.string()),
  published: z.boolean(),
});
type Values = z.infer<typeof schema>;

function toDefaults(p?: Post): Values {
  return {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    excerpt: p?.excerpt ?? "",
    content: p?.content ?? "",
    coverImage: p?.coverImage ?? "",
    tags: p?.tags ?? [],
    published: p?.published ?? false,
  };
}

function PostFormInner({ post }: { post?: Post }) {
  const navigate = useNavigate();
  const save = useSaveContent("posts");
  const isEdit = !!post;

  const defaults = useMemo(() => toDefaults(post), [post]);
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
    key: post ? `post:${post._id}` : "post:new",
    values: watch(),
    defaults,
    isDirty,
    reset,
  });

  const onSubmit = async (values: Values) => {
    try {
      await save.mutateAsync({ id: post?._id, data: values });
      draft.clear();
      reset(values); // nothing left unsaved
      toast.success(isEdit ? "Post saved" : "Post created");
      navigate("/admin/posts");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormHeader
        title={isEdit ? "Edit post" : "New post"}
        cancelTo="/admin/posts"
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
            label="Excerpt"
            htmlFor="excerpt"
            error={errors.excerpt?.message}
            hint="Shown on post cards and in search results."
          >
            <Textarea id="excerpt" rows={3} {...register("excerpt")} />
          </Field>

          <Field label="Content" htmlFor="content">
            <Controller
              control={control}
              name="content"
              render={({ field }) => (
                <MarkdownEditor
                  id="content"
                  value={field.value}
                  onChange={field.onChange}
                  rows={24}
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
            <CardContent className="space-y-2">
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
              <p className="text-xs text-muted-foreground">
                Drafts are visible only to you. The publish date is set the
                first time you publish.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Tags"
                htmlFor="tags"
                hint="Press Enter after each tag."
              >
                <Controller
                  control={control}
                  name="tags"
                  render={({ field }) => (
                    <TagInput
                      id="tags"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="node, security…"
                    />
                  )}
                />
              </Field>
              <Field
                label="URL slug"
                htmlFor="slug"
                hint="Leave empty to create it from the title."
              >
                <Input id="slug" {...register("slug")} />
              </Field>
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
            </CardContent>
          </Card>
        </aside>
      </div>
    </form>
  );
}

export default function PostForm() {
  const { id } = useParams();
  const { data, isLoading, isError, refetch } = useAdminPost(id);
  useDocumentTitle(id ? "Edit post" : "New post");

  if (id && isLoading)
    return <p className="text-muted-foreground">Loading post…</p>;
  if (id && (isError || !data))
    return (
      <ErrorState
        message="This post couldn't be loaded."
        onRetry={() => refetch()}
      />
    );

  return <PostFormInner key={id ?? "new"} post={data} />;
}
