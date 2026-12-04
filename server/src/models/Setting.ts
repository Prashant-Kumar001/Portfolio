import { Schema, model } from "mongoose";

// One document (key "main") that holds the editable site details, About and Now content
const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true },
);

export const Setting = model("Setting", settingSchema);
