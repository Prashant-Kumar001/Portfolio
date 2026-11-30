import { Schema, model } from "mongoose";

const testimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, default: "", trim: true, maxlength: 80 },
    company: { type: String, default: "", trim: true, maxlength: 80 },
    quote: { type: String, required: true, trim: true, maxlength: 500 },
    avatar: { type: String, default: "" },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial = model("Testimonial", testimonialSchema);
