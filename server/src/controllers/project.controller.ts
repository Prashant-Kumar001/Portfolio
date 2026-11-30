import { isValidObjectId } from "mongoose";
import { Project } from "../models/Project";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { slugify, uniqueSlug } from "../utils/slug";
import { projectListQuery, projectSchema, projectUpdateSchema } from "../validators/project";

const sortOrder = { featured: -1, order: 1, createdAt: -1 } as const;

function assertId(id: string) {
  if (!isValidObjectId(id)) throw new ApiError(400, "Invalid id");
}

// ---------- Public ----------
export const listProjects = asyncHandler(async (req, res) => {
  const { featured, limit } = projectListQuery.parse(req.query);
  const filter: Record<string, unknown> = { published: true };
  if (featured) filter.featured = featured === "true";

  let query = Project.find(filter).select("-description").sort(sortOrder);
  if (limit) query = query.limit(limit);

  res.json({ projects: await query.lean() });
});

export const getProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug, published: true }).lean();
  if (!project) throw new ApiError(404, "Project not found");
  res.json({ project });
});

// ---------- Admin ----------
export const adminListProjects = asyncHandler(async (_req, res) => {
  res.json({ projects: await Project.find().select("-description").sort(sortOrder).lean() });
});

export const adminGetProject = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const project = await Project.findById(req.params.id).lean();
  if (!project) throw new ApiError(404, "Project not found");
  res.json({ project });
});

export const createProject = asyncHandler(async (req, res) => {
  const data = projectSchema.parse(req.body);
  const slug = await uniqueSlug(Project, slugify(data.slug || data.title));
  const project = await Project.create({ ...data, slug });
  res.status(201).json({ project });
});

export const updateProject = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const data = projectUpdateSchema.parse(req.body);

  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");

  const { slug, ...rest } = data;
  Object.assign(project, rest);
  if (slug) project.slug = await uniqueSlug(Project, slugify(slug), project.id);

  await project.save();
  res.json({ project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const deleted = await Project.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Project not found");
  res.json({ message: "Project deleted" });
});
