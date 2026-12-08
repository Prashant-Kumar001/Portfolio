export interface Project {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage?: string;
  images: string[];
  techStack: string[];
  category: string;
  role?: string;
  year?: string;
  client?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt?: string;
}
export type ProjectSummary = Omit<Project, "description">;

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  tags: string[];
  published: boolean;
  publishedAt?: string;
  readingTime: number;
  views: number;
  likes: number;
  createdAt: string;
  updatedAt?: string;
}
export type PostSummary = Omit<Post, "content">;

export interface PostsPage {
  posts: PostSummary[];
  total: number;
  page: number;
  pages: number;
}

export interface Testimonial {
  _id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  avatar?: string;
  published: boolean;
  order: number;
}

export interface PublicComment {
  _id: string;
  name: string;
  body: string;
  createdAt: string;
}

export type CommentStatus = "pending" | "approved" | "rejected";

export interface AdminComment extends PublicComment {
  email: string;
  status: CommentStatus;
  post: { _id: string; title: string; slug: string } | null;
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Subscriber {
  _id: string;
  email: string;
  createdAt: string;
}

export interface AdminStats {
  unreadMessages: number;
  pendingComments: number;
  subscribers: number;
  testimonials: number;
}

export interface AnalyticsSummary {
  range: number;
  timezone: string;
  totals: {
    views: number;
    visitors: number;
    previousViews: number;
    changePct: number | null;
  };
  live: { visitors: number; viewsLast24h: number };
  series: { date: string; views: number; visitors: number }[];
  topPages: { path: string; views: number; visitors: number }[];
  topPosts: { path: string; title: string; views: number; visitors: number }[];
  topProjects: {
    path: string;
    title: string;
    views: number;
    visitors: number;
  }[];
  referrers: { name: string; views: number }[];
  devices: { name: string; views: number }[];
  browsers: { name: string; views: number }[];
}
