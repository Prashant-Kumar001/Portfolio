import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Home from "@/pages/Home";

// Public pages that pull in the Markdown renderer, and the whole admin area, load on demand
const About = lazy(() => import("@/pages/About"));
const Blog = lazy(() => import("@/pages/Blog"));
const Contact = lazy(() => import("@/pages/Contact"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Now = lazy(() => import("@/pages/Now"));
const PostDetail = lazy(() => import("@/pages/PostDetail"));
const ProjectDetail = lazy(() => import("@/pages/ProjectDetail"));
const Projects = lazy(() => import("@/pages/Projects"));
const Hire = lazy(() => import("@/pages/Hire"));
const Unsubscribe = lazy(() => import("@/pages/Unsubscribe"));

const AdminLayout = lazy(() =>
  import("@/components/admin/AdminLayout").then((m) => ({
    default: m.AdminLayout,
  })),
);
const Analytics = lazy(() => import("@/pages/admin/Analytics"));
const CommentsAdmin = lazy(() => import("@/pages/admin/CommentsAdmin"));
const Dashboard = lazy(() => import("@/pages/admin/Dashboard"));
const Inbox = lazy(() => import("@/pages/admin/Inbox"));
const Login = lazy(() => import("@/pages/admin/Login"));
const PostForm = lazy(() => import("@/pages/admin/PostForm"));
const PostsList = lazy(() => import("@/pages/admin/PostsList"));
const ProjectForm = lazy(() => import("@/pages/admin/ProjectForm"));
const ProjectsList = lazy(() => import("@/pages/admin/ProjectsList"));
const SettingsAdmin = lazy(() => import("@/pages/admin/SettingsAdmin"));
const Subscribers = lazy(() => import("@/pages/admin/Subscribers"));
const TestimonialsAdmin = lazy(() => import("@/pages/admin/TestimonialsAdmin"));

const fallback = (
  <div className="container py-16 text-sm text-muted-foreground">Loading…</div>
);

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="projects" element={<Projects />} />
        <Route path="hire" element={<Hire />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<PostDetail />} />
        <Route path="now" element={<Now />} />
        <Route path="contact" element={<Contact />} />
        <Route path="unsubscribe" element={<Unsubscribe />} />

        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<ProtectedRoute />}>
          <Route
            element={
              <Suspense fallback={fallback}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="projects" element={<ProjectsList />} />
            <Route path="projects/new" element={<ProjectForm />} />
            <Route path="projects/:id" element={<ProjectForm />} />
            <Route path="posts" element={<PostsList />} />
            <Route path="posts/new" element={<PostForm />} />
            <Route path="posts/:id" element={<PostForm />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="inbox" element={<Inbox />} />
            <Route path="comments" element={<CommentsAdmin />} />
            <Route path="subscribers" element={<Subscribers />} />
            <Route path="testimonials" element={<TestimonialsAdmin />} />
            <Route path="settings" element={<SettingsAdmin />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
