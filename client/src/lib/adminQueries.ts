import { keepPreviousData, QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { AdminComment, AnalyticsSummary, AdminStats, CommentStatus, ContactMessage, Post, PostSummary, Project, ProjectSummary, Subscriber, Testimonial } from "./types";

type Kind = "projects" | "posts";

// Refresh both admin lists and anything the public pages may have cached
function invalidateContent(qc: QueryClient) {
  for (const key of ["admin", "projects", "project", "posts", "post", "tags"]) {
    qc.invalidateQueries({ queryKey: [key] });
  }
}

export function useAdminProjects() {
  return useQuery({
    queryKey: ["admin", "projects"],
    queryFn: () => api.get<{ projects: ProjectSummary[] }>("/projects/admin/all").then((d) => d.projects),
  });
}

export function useAdminPosts() {
  return useQuery({
    queryKey: ["admin", "posts"],
    queryFn: () => api.get<{ posts: PostSummary[] }>("/posts/admin/all").then((d) => d.posts),
  });
}

export function useAdminProject(id?: string) {
  return useQuery({
    queryKey: ["admin", "project", id],
    enabled: !!id,
    staleTime: 0,
    queryFn: () => api.get<{ project: Project }>(`/projects/admin/${id}`).then((d) => d.project),
  });
}

export function useAdminPost(id?: string) {
  return useQuery({
    queryKey: ["admin", "post", id],
    enabled: !!id,
    staleTime: 0,
    queryFn: () => api.get<{ post: Post }>(`/posts/admin/${id}`).then((d) => d.post),
  });
}

export function useSaveContent(kind: Kind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: unknown }) =>
      id ? api.put(`/${kind}/${id}`, data) : api.post(`/${kind}`, data),
    onSuccess: () => invalidateContent(qc),
  });
}

export function useDeleteContent(kind: Kind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/${kind}/${id}`),
    onSuccess: () => invalidateContent(qc),
  });
}

// ---------- Engagement ----------
function useAdminMutation<V>(fn: (v: V) => Promise<unknown>, publicKeys: string[] = []) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin"] }); // lists and the badge counts
      for (const k of publicKeys) qc.invalidateQueries({ queryKey: [k] });
    },
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => api.get<AdminStats>("/stats"),
    refetchInterval: 60_000,
  });
}

export function useAdminMessages() {
  return useQuery({
    queryKey: ["admin", "messages"],
    queryFn: () => api.get<{ messages: ContactMessage[] }>("/contact/admin/all").then((d) => d.messages),
  });
}
export const useSetMessageRead = () =>
  useAdminMutation(({ id, read }: { id: string; read: boolean }) => api.put(`/contact/${id}/read`, { read }));
export const useDeleteMessage = () => useAdminMutation((id: string) => api.delete(`/contact/${id}`));

export function useAdminComments(status?: CommentStatus) {
  return useQuery({
    queryKey: ["admin", "comments", status ?? "all"],
    queryFn: () =>
      api.get<{ comments: AdminComment[] }>(`/comments/admin/all${status ? `?status=${status}` : ""}`).then((d) => d.comments),
  });
}
export const useSetCommentStatus = () =>
  useAdminMutation(({ id, status }: { id: string; status: CommentStatus }) => api.put(`/comments/${id}`, { status }), ["comments"]);
export const useDeleteComment = () => useAdminMutation((id: string) => api.delete(`/comments/${id}`), ["comments"]);

export function useAdminSubscribers() {
  return useQuery({
    queryKey: ["admin", "subscribers"],
    queryFn: () => api.get<{ subscribers: Subscriber[] }>("/newsletter/admin/all").then((d) => d.subscribers),
  });
}
export const useDeleteSubscriber = () => useAdminMutation((id: string) => api.delete(`/newsletter/${id}`));

export function useAdminTestimonials() {
  return useQuery({
    queryKey: ["admin", "testimonials"],
    queryFn: () => api.get<{ testimonials: Testimonial[] }>("/testimonials/admin/all").then((d) => d.testimonials),
  });
}
export const useSaveTestimonial = () =>
  useAdminMutation(
    ({ id, data }: { id?: string; data: unknown }) => (id ? api.put(`/testimonials/${id}`, data) : api.post("/testimonials", data)),
    ["testimonials"]
  );
export const useDeleteTestimonial = () => useAdminMutation((id: string) => api.delete(`/testimonials/${id}`), ["testimonials"]);

export function useAnalytics(range: 7 | 30 | 90) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return useQuery({
    queryKey: ["admin", "analytics", range, tz],
    queryFn: () => api.get<AnalyticsSummary>(`/analytics/summary?range=${range}&tz=${encodeURIComponent(tz)}`),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
}
