import Reminder from "../models/Reminder.js";
import Message from "../models/Message.js";
import { io, userSocketMap } from "../server.js";

// Naya reminder banana
export const createReminder = async (req, res) => {
  try {
    const { messageId, remindAt } = req.body;
    const userId = req.user._id;
    const time = new Date(remindAt);

    if (!remindAt || isNaN(time) || time <= new Date()) {
      return res.json({ success: false, message: "Please select a future time." });
    }

    // Sirf received message pe reminder
    const message = await Message.findOne({ _id: messageId, receiverId: userId });
    if (!message) {
      return res.json({ success: false, message: "Message not found." });
    }

    await Reminder.create({ userId, messageId, remindAt: time });
    res.json({ success: true, message: "Reminder set successfully." });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Har 30 second mein check karna
export const startReminderChecker = () => {
  setInterval(async () => {
    try {
      const due = await Reminder.find({
        sent: false,
        remindAt: { $lte: new Date() },
      }).populate("messageId", "text image");

      for (const reminder of due) {
        const socketId = userSocketMap[reminder.userId.toString()];
        if (!socketId) continue; // user offline hai, baad mein bhejenge

        io.to(socketId).emit("reminder", {
          text: reminder.messageId?.text || "Photo message",
        });
        reminder.sent = true;
        await reminder.save();
      }
    } catch (error) {
      console.log(error.message);
    }
  }, 1000);
};

  // Pending reminders ki list
export const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user._id, sent: false })
      .sort({ remindAt: 1 })
      .populate("messageId", "text image");
    res.json({ success: true, reminders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Reminder cancel karna (sirf apna)
export const deleteReminder = async (req, res) => {
  try {
    const deleted = await Reminder.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({
      success: !!deleted,
      message: deleted ? "Reminder cancelled." : "Reminder not found.",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
