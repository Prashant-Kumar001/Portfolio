import { InferSchemaType, Schema, model } from "mongoose";

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, default: "" }, // Markdown case study
    coverImage: { type: String, default: "" },
    images: { type: [String], default: [] },
    techStack: { type: [String], default: [], index: true },
    category: { type: String, default: "Web", trim: true, index: true },
    role: { type: String, default: "", trim: true, maxlength: 80 },
    year: { type: String, default: "", trim: true, maxlength: 20 },
    client: { type: String, default: "", trim: true, maxlength: 80 },
    liveUrl: { type: String, default: "" },
    repoUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type IProject = InferSchemaType<typeof projectSchema>;
export const Project = model("Project", projectSchema);
