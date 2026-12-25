import express from "express";
import { protectRoute } from "../middleware/auth.js";
import { getMessages, getUsersForSidebar, markMessageAsSeen, sendMessage, deleteMessage } from "../controllers/messageController.js";
import { createReminder, getReminders, deleteReminder } from "../controllers/reminderController.js";

const messageRouter = express.Router();

messageRouter.get("/users", protectRoute, getUsersForSidebar);
messageRouter.get("/reminder", protectRoute, getReminders); // "/:id" se upar hona zaroori hai
messageRouter.get("/:id", protectRoute, getMessages);
messageRouter.put("/mark/:id", protectRoute, markMessageAsSeen);
messageRouter.post("/send/:id", protectRoute, sendMessage);
messageRouter.delete("/reminder/:id", protectRoute, deleteReminder);
messageRouter.delete("/:id", protectRoute, deleteMessage);
messageRouter.post("/reminder", protectRoute, createReminder);

export default messageRouter;
