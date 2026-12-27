import express from "express";
import rateLimit from "express-rate-limit";
import { protectRoute } from "../middleware/auth.js";
import { getMessages, getUsersForSidebar, markMessageAsSeen, sendMessage, deleteMessage } from "../controllers/messageController.js";
import { createReminder, getReminders, deleteReminder } from "../controllers/reminderController.js";

// Limit is counted per logged-in user
const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  statusCode: 200,
  keyGenerator: (req) => req.user._id.toString(),
  message: { success: false, message: "You are sending messages too fast. Please wait." }
});

const messageRouter = express.Router();

messageRouter.get("/users", protectRoute, getUsersForSidebar);
messageRouter.get("/reminder", protectRoute, getReminders); // "/:id" se upar hona zaroori hai
messageRouter.get("/:id", protectRoute, getMessages);
messageRouter.put("/mark/:id", protectRoute, markMessageAsSeen);
messageRouter.post("/send/:id", protectRoute, messageLimiter, sendMessage);
messageRouter.delete("/reminder/:id", protectRoute, deleteReminder);
messageRouter.delete("/:id", protectRoute, deleteMessage);
messageRouter.post("/reminder", protectRoute, createReminder);

export default messageRouter;
