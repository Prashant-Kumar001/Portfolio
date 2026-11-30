import { isValidObjectId } from "mongoose";
import { Testimonial } from "../models/Testimonial";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { testimonialSchema, testimonialUpdateSchema } from "../validators/engagement";

const sort = { order: 1, createdAt: -1 } as const;

export const listTestimonials = asyncHandler(async (_req, res) => {
  res.json({ testimonials: await Testimonial.find({ published: true }).sort(sort).lean() });
});

export const adminListTestimonials = asyncHandler(async (_req, res) => {
  res.json({ testimonials: await Testimonial.find().sort(sort).lean() });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.create(testimonialSchema.parse(req.body));
  res.status(201).json({ testimonial });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const data = testimonialUpdateSchema.parse(req.body);
  const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).lean();
  if (!testimonial) throw new ApiError(404, "Testimonial not found");
  res.json({ testimonial });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const deleted = await Testimonial.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Testimonial not found");
  res.json({ message: "Testimonial deleted" });
});
