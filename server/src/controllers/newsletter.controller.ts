import { randomBytes } from "crypto";
import { isValidObjectId } from "mongoose";
import { Subscriber } from "../models/Subscriber";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { notifyOwner } from "../utils/mailer";
import { subscribeSchema, unsubscribeSchema } from "../validators/engagement";

export const subscribe = asyncHandler(async (req, res) => {
  const { email, hp_field } = subscribeSchema.parse(req.body);
  const ok = { message: "You're subscribed" };
  if (hp_field) return res.status(201).json(ok);

  // Same response whether or not the address already existed, so nobody can probe the list
  const result = await Subscriber.updateOne(
    { email: email.toLowerCase() },
    { $setOnInsert: { email: email.toLowerCase(), token: randomBytes(24).toString("hex") } },
    { upsert: true }
  );
  if (result.upsertedCount) void notifyOwner("New newsletter subscriber", email);

  res.status(201).json(ok);
});

export const unsubscribe = asyncHandler(async (req, res) => {
  const { token } = unsubscribeSchema.parse(req.body);
  const result = await Subscriber.deleteOne({ token });
  if (!result.deletedCount) throw new ApiError(404, "This link is invalid or you're already unsubscribed");
  res.json({ message: "You've been unsubscribed" });
});

export const adminListSubscribers = asyncHandler(async (_req, res) => {
  res.json({ subscribers: await Subscriber.find().select("-token").sort({ createdAt: -1 }).lean() });
});

export const deleteSubscriber = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid id");
  const deleted = await Subscriber.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Subscriber not found");
  res.json({ message: "Subscriber removed" });
});
