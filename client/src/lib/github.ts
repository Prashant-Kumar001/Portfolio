import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export interface GithubRepo {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
}

export interface GithubData {
  profile: {
    login: string;
    name: string | null;
    avatar: string;
    bio: string | null;
    followers: number;
    publicRepos: number;
    url: string;
  };
  repos: GithubRepo[];
  contributions: { total: number; weeks: { d: string; c: number }[][] } | null;
  fetchedAt: string;
}

export function useGithub() {
  return useQuery({
    queryKey: ["github"],
    queryFn: () => api.get<GithubData>("/github"),
    staleTime: 30 * 60_000,
    retry: false, // if GitHub is down the section just stays hidden
  });
}
