import { isValidObjectId } from "mongoose";
import { Message } from "../models/Message";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { notifyOwner } from "../utils/mailer";
import { contactSchema } from "../validators/engagement";

export const submitMessage = asyncHandler(async (req, res) => {
  const { hp_field, ...data } = contactSchema.parse(req.body);

  // Honeypot filled: pretend it worked so bots don't adapt
  if (hp_field) return res.status(201).json({ message: "Message sent" });

  await Message.create(data);
  void notifyOwner(
    `New message from ${data.name}`,
    `${data.name} <${data.email}>\nSubject: ${data.subject || "(none)"}\n\n${data.message}`
  );
  res.status(201).json({ message: "Message sent" });
});

export const adminListMessages = asyncHandler(async (_req, res) => {
  res.json({ messages: await Message.find().sort({ createdAt: -1 }).lean() });
});

export const setMessageRead = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const read = req.body?.read !== false;
  const message = await Message.findByIdAndUpdate(req.params.id, { read }, { new: true }).lean();
  if (!message) throw new ApiError(404, "Message not found");
  res.json({ message });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const deleted = await Message.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Message not found");
  res.json({ message: "Message deleted" });
});
