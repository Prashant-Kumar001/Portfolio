import { Comment } from "../models/Comment";
import { Message } from "../models/Message";
import { Subscriber } from "../models/Subscriber";
import { Testimonial } from "../models/Testimonial";
import { asyncHandler } from "../utils/asyncHandler";

export const getStats = asyncHandler(async (_req, res) => {
  const [unreadMessages, pendingComments, subscribers, testimonials] = await Promise.all([
    Message.countDocuments({ read: false }),
    Comment.countDocuments({ status: "pending" }),
    Subscriber.countDocuments(),
    Testimonial.countDocuments(),
  ]);
  res.json({ unreadMessages, pendingComments, subscribers, testimonials });
});
