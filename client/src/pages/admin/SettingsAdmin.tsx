import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DraftBanner } from "@/components/admin/DraftBanner";
import { Field } from "@/components/admin/Field";
import { FormHeader } from "@/components/admin/FormHeader";
import { PageHeader } from "@/components/admin/PageHeader";
import { TagInput } from "@/components/admin/TagInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useChangePassword, useSaveSettings } from "@/lib/adminSettings";
import { errorMessage } from "@/lib/api";
import { downloadFile } from "@/lib/download";
import { profile } from "@/lib/profile";
import type { RemoteSettings } from "@/lib/settings";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

// ---------- Form shape ----------
const httpUrl = z
  .string()
  .trim()
  .url("Enter a full link, for example https://github.com/you")
  .refine((v) => /^https?:\/\//i.test(v), "Link must start with http:// or https://");

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  handle: z.string().trim().min(1, "Enter a short handle").max(40),
  role: z.string().trim().max(100),
  description: z.string().trim().max(300, "Keep it under 300 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  location: z.string().trim().max(100),
  availability: z.string().trim().max(150),
  nowWorkingOn: z.string().trim().max(200),
  resume: z
    .string()
    .trim()
    .refine((v) => /^(\/(?!\/)[^\s]*|https?:\/\/[^\s]+)$/i.test(v), "Use /resume.pdf or a full https:// link"),
  socials: z.array(z.object({ label: z.string().trim().min(1, "Add a label").max(30), href: httpUrl })).max(10),
  bio: z.string().max(6000, "Keep the bio under 6000 characters"),
  skills: z.array(z.object({ group: z.string().trim().min(1, "Add a group name").max(40), items: z.array(z.string()) })).max(10),
  experience: z
    .array(
      z.object({
        role: z.string().trim().min(1, "Add a role").max(100),
        company: z.string().trim().max(100),
        period: z.string().trim().max(60),
        summary: z.string().trim().max(500),
        highlights: z.string(), // one per line
      })
    )
    .max(10),
  education: z.array(z.object({ school: z.string().trim().min(1, "Add a school").max(120), degree: z.string().trim().max(120), period: z.string().trim().max(60) })).max(6),
  nowUpdated: z.string().trim().max(40),
  nowItems: z.array(z.object({ title: z.string().trim().min(1, "Add a title").max(40), body: z.string().trim().max(500) })).max(10),
});
type Values = z.infer<typeof schema>;

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

function toDefaults(): Values {
  return {
    name: site.name,
    handle: site.handle,
    role: site.role,
    description: site.description,
    email: site.email,
    location: site.location,
    availability: site.availability,
    nowWorkingOn: site.nowWorkingOn,
    resume: site.resume,
    socials: site.socials.map((s) => ({ ...s })),
    bio: profile.bio.join("\n\n"),
    skills: profile.skills.map((g) => ({ group: g.group, items: [...g.items] })),
    experience: profile.experience.map((e) => ({ ...e, highlights: e.highlights.join("\n") })),
    education: profile.education.map((e) => ({ ...e })),
    nowUpdated: profile.now.updated,
    nowItems: profile.now.items.map((i) => ({ ...i })),
  };
}

function toPayload(v: Values): RemoteSettings {
  return {
    site: {
      name: v.name,
      handle: v.handle,
      role: v.role,
      description: v.description,
      email: v.email,
      location: v.location,
      availability: v.availability,
      nowWorkingOn: v.nowWorkingOn,
      resume: v.resume,
    },
    socials: v.socials,
    profile: {
      bio: v.bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
      skills: v.skills.map((g) => ({ group: g.group, items: g.items.map((i) => i.trim()).filter(Boolean) })),
      experience: v.experience.map((e) => ({ ...e, highlights: lines(e.highlights) })),
      education: v.education,
      now: { updated: v.nowUpdated, items: v.nowItems },
    },
  };
}

type Tab = "site" | "about" | "now" | "security" | "data";
const tabs: { id: Tab; label: string }[] = [
  { id: "site", label: "Site details" },
  { id: "about", label: "About page" },
  { id: "now", label: "Now page" },
  { id: "security", label: "Security" },
  { id: "data", label: "Export" },
];

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">{children}</CardContent>
    </Card>
  );
}

// ---------- Site, About and Now (one form, one Save button) ----------
function ContentForm({ tab }: { tab: Tab }) {
  const save = useSaveSettings();
  const defaults = useMemo(() => toDefaults(), []);
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults });

  const draft = useFormDraft<Values>({ key: "settings", values: watch(), defaults, isDirty, reset });

  const socials = useFieldArray({ control, name: "socials" });
  const skills = useFieldArray({ control, name: "skills" });
  const experience = useFieldArray({ control, name: "experience" });
  const education = useFieldArray({ control, name: "education" });
  const nowItems = useFieldArray({ control, name: "nowItems" });

  const onSubmit = async (values: Values) => {
    try {
      await save.mutateAsync(toPayload(values));
      draft.clear();
      reset(values);
      toast.success("Saved. Visitors see the new content within about a minute.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const onInvalid = () => toast.error("Some fields need attention. Check the tabs for red messages.");
  const show = (t: Tab) => (tab === t ? "space-y-6" : "hidden");
  const remove = (fn: () => void) => (
    <Button type="button" variant="ghost" size="sm" onClick={fn} aria-label="Remove this item">
      <Trash2 /> Remove
    </Button>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className={cn(["site", "about", "now"].includes(tab) ? "" : "hidden")}>
      <FormHeader
        title="Settings"
        cancelTo="/admin"
        dirty={isDirty}
        saving={isSubmitting}
        status={draft.lastSaved ? `Draft kept on this device at ${new Date(draft.lastSaved).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : undefined}
      />
      {draft.pending && <DraftBanner savedAt={draft.pending.savedAt} onRestore={draft.restore} onDiscard={draft.discard} />}

      {/* ----- Site details ----- */}
      <div className={show("site")}>
        <Section title="You" hint="Shown in the navbar, footer, home page and search results.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="s-name" error={errors.name?.message}>
              <Input id="s-name" {...register("name")} />
            </Field>
            <Field label="Handle" htmlFor="s-handle" error={errors.handle?.message} hint="Short name in the top left corner.">
              <Input id="s-handle" {...register("handle")} />
            </Field>
            <Field label="Job title" htmlFor="s-role" error={errors.role?.message}>
              <Input id="s-role" {...register("role")} />
            </Field>
            <Field label="Location" htmlFor="s-location" error={errors.location?.message}>
              <Input id="s-location" {...register("location")} />
            </Field>
            <Field label="Public email" htmlFor="s-email" error={errors.email?.message}>
              <Input id="s-email" type="email" {...register("email")} />
            </Field>
            <Field label="Resume link" htmlFor="s-resume" error={errors.resume?.message} hint="/resume.pdf, or a full https:// link.">
              <Input id="s-resume" {...register("resume")} />
            </Field>
          </div>
          <Field label="Short description" htmlFor="s-desc" error={errors.description?.message} hint="Used by Google and link previews.">
            <Textarea id="s-desc" rows={3} {...register("description")} />
          </Field>
        </Section>

        <Section title="Home page status" hint="The little card next to your headline.">
          <Field label="Availability" htmlFor="s-avail" error={errors.availability?.message}>
            <Input id="s-avail" {...register("availability")} />
          </Field>
          <Field label="Right now" htmlFor="s-now" error={errors.nowWorkingOn?.message}>
            <Input id="s-now" {...register("nowWorkingOn")} />
          </Field>
        </Section>

        <Section title="Social links">
          {socials.fields.map((f, i) => (
            <div key={f.id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[10rem_1fr_auto] sm:items-start">
              <Field label="Label" htmlFor={`soc-l-${i}`} error={errors.socials?.[i]?.label?.message}>
                <Input id={`soc-l-${i}`} {...register(`socials.${i}.label`)} />
              </Field>
              <Field label="Link" htmlFor={`soc-h-${i}`} error={errors.socials?.[i]?.href?.message}>
                <Input id={`soc-h-${i}`} type="url" placeholder="https://" {...register(`socials.${i}.href`)} />
              </Field>
              <div className="sm:pt-7">{remove(() => socials.remove(i))}</div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => socials.append({ label: "", href: "" })} disabled={socials.fields.length >= 10}>
            <Plus /> Add link
          </Button>
        </Section>
      </div>

      {/* ----- About page ----- */}
      <div className={show("about")}>
        <Section title="Bio" hint="Leave a blank line between paragraphs.">
          <Field label="About you" htmlFor="a-bio" error={errors.bio?.message}>
            <Textarea id="a-bio" rows={8} {...register("bio")} />
          </Field>
        </Section>

        <Section title="Skills" hint="Group them, for example Frontend or Backend. Press Enter after each skill.">
          {skills.fields.map((f, i) => (
            <div key={f.id} className="space-y-3 rounded-md border p-3">
              <Field label="Group name" htmlFor={`sk-g-${i}`} error={errors.skills?.[i]?.group?.message}>
                <Input id={`sk-g-${i}`} {...register(`skills.${i}.group`)} />
              </Field>
              <Field label="Skills" htmlFor={`sk-i-${i}`}>
                <Controller control={control} name={`skills.${i}.items`} render={({ field }) => <TagInput id={`sk-i-${i}`} value={field.value} onChange={field.onChange} placeholder="React, Node.js…" />} />
              </Field>
              {remove(() => skills.remove(i))}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => skills.append({ group: "", items: [] })} disabled={skills.fields.length >= 10}>
            <Plus /> Add skill group
          </Button>
        </Section>

        <Section title="Experience">
          {experience.fields.map((f, i) => (
            <div key={f.id} className="space-y-3 rounded-md border p-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Role" htmlFor={`ex-r-${i}`} error={errors.experience?.[i]?.role?.message}>
                  <Input id={`ex-r-${i}`} {...register(`experience.${i}.role`)} />
                </Field>
                <Field label="Company" htmlFor={`ex-c-${i}`}>
                  <Input id={`ex-c-${i}`} {...register(`experience.${i}.company`)} />
                </Field>
                <Field label="Period" htmlFor={`ex-p-${i}`}>
                  <Input id={`ex-p-${i}`} placeholder="2024 to present" {...register(`experience.${i}.period`)} />
                </Field>
              </div>
              <Field label="Summary" htmlFor={`ex-s-${i}`} error={errors.experience?.[i]?.summary?.message}>
                <Textarea id={`ex-s-${i}`} rows={2} {...register(`experience.${i}.summary`)} />
              </Field>
              <Field label="Highlights" htmlFor={`ex-h-${i}`} hint="One per line.">
                <Textarea id={`ex-h-${i}`} rows={3} {...register(`experience.${i}.highlights`)} />
              </Field>
              {remove(() => experience.remove(i))}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => experience.append({ role: "", company: "", period: "", summary: "", highlights: "" })} disabled={experience.fields.length >= 10}>
            <Plus /> Add job
          </Button>
        </Section>

        <Section title="Education">
          {education.fields.map((f, i) => (
            <div key={f.id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-3">
              <Field label="School" htmlFor={`ed-s-${i}`} error={errors.education?.[i]?.school?.message}>
                <Input id={`ed-s-${i}`} {...register(`education.${i}.school`)} />
              </Field>
              <Field label="Degree" htmlFor={`ed-d-${i}`}>
                <Input id={`ed-d-${i}`} {...register(`education.${i}.degree`)} />
              </Field>
              <Field label="Period" htmlFor={`ed-p-${i}`}>
                <Input id={`ed-p-${i}`} {...register(`education.${i}.period`)} />
              </Field>
              <div className="sm:col-span-3">{remove(() => education.remove(i))}</div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => education.append({ school: "", degree: "", period: "" })} disabled={education.fields.length >= 6}>
            <Plus /> Add school
          </Button>
        </Section>
      </div>

      {/* ----- Now page ----- */}
      <div className={show("now")}>
        <Section title="Now page" hint="What you're focused on at the moment.">
          <Field label="Last updated" htmlFor="n-up" error={errors.nowUpdated?.message} hint="For example: December 2026.">
            <Input id="n-up" {...register("nowUpdated")} />
          </Field>
          {nowItems.fields.map((f, i) => (
            <div key={f.id} className="space-y-3 rounded-md border p-3">
              <Field label="Title" htmlFor={`n-t-${i}`} error={errors.nowItems?.[i]?.title?.message}>
                <Input id={`n-t-${i}`} placeholder="Building, Learning, Reading…" {...register(`nowItems.${i}.title`)} />
              </Field>
              <Field label="Text" htmlFor={`n-b-${i}`} error={errors.nowItems?.[i]?.body?.message}>
                <Textarea id={`n-b-${i}`} rows={2} {...register(`nowItems.${i}.body`)} />
              </Field>
              {remove(() => nowItems.remove(i))}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => nowItems.append({ title: "", body: "" })} disabled={nowItems.fields.length >= 10}>
            <Plus /> Add item
          </Button>
        </Section>
      </div>
    </form>
  );
}

// ---------- Security ----------
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(10, "Use at least 10 characters").max(128),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "The two new passwords don't match" });
type PasswordValues = z.infer<typeof passwordSchema>;

function SecurityForm() {
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) });

  const onSubmit = async (v: PasswordValues) => {
    try {
      await change.mutateAsync({ currentPassword: v.currentPassword, newPassword: v.newPassword });
      reset();
      toast.success("Password updated");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Section title="Change password" hint="Use at least 10 characters. Other devices stay signed in until their session ends.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-4">
        <Field label="Current password" htmlFor="p-cur" error={errors.currentPassword?.message}>
          <Input id="p-cur" type="password" autoComplete="current-password" {...register("currentPassword")} />
        </Field>
        <Field label="New password" htmlFor="p-new" error={errors.newPassword?.message}>
          <Input id="p-new" type="password" autoComplete="new-password" {...register("newPassword")} />
        </Field>
        <Field label="Repeat new password" htmlFor="p-conf" error={errors.confirm?.message}>
          <Input id="p-conf" type="password" autoComplete="new-password" {...register("confirm")} />
        </Field>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating…" : "Update password"}
        </Button>
      </form>
    </Section>
  );
}

// ---------- Export ----------
function ExportPanel() {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (path: string, filename: string) => {
    setBusy(filename);
    try {
      await downloadFile(path, filename);
    } catch {
      toast.error("Couldn't download the file. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const items = [
    { path: "/export/messages.csv", file: "messages.csv", title: "Messages", text: "Everything sent through the contact form." },
    { path: "/export/subscribers.csv", file: "subscribers.csv", title: "Subscribers", text: "Newsletter email addresses and join dates." },
    { path: "/export/comments.csv", file: "comments.csv", title: "Comments", text: "All comments with their status." },
    { path: "/export/backup.json", file: "portfolio-backup.json", title: "Full backup", text: "Projects, posts, testimonials and these settings as one file. Keep it somewhere safe." },
  ];

  return (
    <Section title="Export your data" hint="Downloads open in Excel, Google Sheets or any text editor.">
      <ul className="divide-y rounded-md border">
        {items.map((it) => (
          <li key={it.file} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{it.title}</p>
              <p className="text-sm text-muted-foreground">{it.text}</p>
            </div>
            <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => run(it.path, it.file)}>
              <Download /> {busy === it.file ? "Preparing…" : "Download"}
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default function SettingsAdmin() {
  useDocumentTitle("Settings");
  const [tab, setTab] = useState<Tab>("site");

  return (
    <section>
      <PageHeader title="Settings" description="Edit your site content without touching code." />

      <div className="-mx-5 mb-6 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Settings sections">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              tab === t.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Stays mounted while you switch tabs, so nothing you typed is lost */}
      <ContentForm tab={tab} />
      {tab === "security" && <SecurityForm />}
      {tab === "data" && <ExportPanel />}
    </section>
  );
}
