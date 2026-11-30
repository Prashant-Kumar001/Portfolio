import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Post, PostsPage, Project, ProjectSummary, PublicComment, Testimonial } from "./types";

export function useProjects(opts: { featured?: boolean; limit?: number } = {}) {
  const params = new URLSearchParams();
  if (opts.featured !== undefined) params.set("featured", String(opts.featured));
  if (opts.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();

  return useQuery({
    queryKey: ["projects", qs],
    queryFn: () => api.get<{ projects: ProjectSummary[] }>(`/projects${qs ? `?${qs}` : ""}`).then((d) => d.projects),
  });
}

export function useProject(slug?: string) {
  return useQuery({
    queryKey: ["project", slug],
    enabled: !!slug,
    queryFn: () => api.get<{ project: Project }>(`/projects/${slug}`).then((d) => d.project),
  });
}

export function usePosts(opts: { q?: string; tag?: string; page?: number; limit?: number } = {}) {
  const params = new URLSearchParams();
  if (opts.q) params.set("q", opts.q);
  if (opts.tag) params.set("tag", opts.tag);
  if (opts.page && opts.page > 1) params.set("page", String(opts.page));
  if (opts.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();

  return useQuery({
    queryKey: ["posts", qs],
    queryFn: () => api.get<PostsPage>(`/posts${qs ? `?${qs}` : ""}`),
    placeholderData: keepPreviousData,
  });
}

export function useTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: () => api.get<{ tags: { tag: string; count: number }[] }>("/posts/tags").then((d) => d.tags),
  });
}

export function usePost(slug?: string) {
  return useQuery({
    queryKey: ["post", slug],
    enabled: !!slug,
    staleTime: Infinity, // avoid inflating the view counter on every refocus
    queryFn: () => api.get<{ post: Post }>(`/posts/${slug}`).then((d) => d.post),
  });
}

export function useTestimonials() {
  return useQuery({
    queryKey: ["testimonials"],
    queryFn: () => api.get<{ testimonials: Testimonial[] }>("/testimonials").then((d) => d.testimonials),
  });
}

export function useComments(slug?: string) {
  return useQuery({
    queryKey: ["comments", slug],
    enabled: !!slug,
    queryFn: () => api.get<{ comments: PublicComment[] }>(`/posts/${slug}/comments`).then((d) => d.comments),
  });
}

interface LikeState {
  liked: boolean;
  likes: number;
}

export function useLike(slug?: string) {
  const qc = useQueryClient();
  const state = useQuery({
    queryKey: ["like", slug],
    enabled: !!slug,
    queryFn: () => api.get<LikeState>(`/posts/${slug}/like`),
  });
  const toggle = useMutation({
    mutationFn: () => api.post<LikeState>(`/posts/${slug}/like`),
    onSuccess: (data) => qc.setQueryData(["like", slug], data),
  });
  return { state, toggle };
}
