import { InferSchemaType, Schema, model } from "mongoose";

const messageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, default: "", trim: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 2000 },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export type IMessage = InferSchemaType<typeof messageSchema>;
export const Message = model("Message", messageSchema);
