import { randomBytes } from "crypto";
import { Schema, model } from "mongoose";

const subscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    token: { type: String, required: true, unique: true, default: () => randomBytes(24).toString("hex") },
  },
  { timestamps: true }
);

export const Subscriber = model("Subscriber", subscriberSchema);
