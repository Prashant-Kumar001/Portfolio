import { Schema, model } from "mongoose";

const commentSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, default: "", trim: true, lowercase: true }, // private, never sent to the public API
    body: { type: String, required: true, trim: true, maxlength: 1500 },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  },
  { timestamps: true }
);

export const Comment = model("Comment", commentSchema);
