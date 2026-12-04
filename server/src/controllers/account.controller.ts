import { z } from "zod";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(10, "Use at least 10 characters").max(128),
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = passwordSchema.parse(req.body);

  const user = await User.findById(req.user!.id).select("+password");
  const ok = user ? await user.comparePassword(currentPassword) : false;
  if (!user || !ok)
    throw new ApiError(400, "Your current password is incorrect");
  if (currentPassword === newPassword)
    throw new ApiError(400, "Choose a password you haven't used just now");

  user.password = newPassword; // hashed by the model's save hook
  await user.save();
  res.json({ message: "Password updated" });
});
