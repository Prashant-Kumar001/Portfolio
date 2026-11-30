import { Schema, model } from "mongoose";

const likeSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    fingerprint: { type: String, required: true }, // salted hash of IP + user agent, not the raw IP
  },
  { timestamps: true }
);

likeSchema.index({ post: 1, fingerprint: 1 }, { unique: true });

export const Like = model("Like", likeSchema);
