import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
import { Server } from "socket.io";
import jwt from "jsonwebtoken"
import User from "./models/User.js";
import { startReminderChecker } from "./controllers/reminderController.js";

// Create Express app and HTTP server
const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app)

// Initialize socket.io server
export const io = new Server(server, {
    cors: {origin: "*"}
})

// Store online users
export const userSocketMap = {}; // { userId: socketId }
io.use((socket, next) => {
  try {
    const decoded = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET, {maxAge: "7d"});
    socket.userId = decoded.userId;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});
// Socket.io connection handler
io.on("connection", (socket)=>{
    const userId = socket.userId;
    console.log("User Connected", userId);

    if(userId) userSocketMap[userId] = socket.id;

    // Emit online users to all connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
    socket.on("typing", ({ to } = {}) => {
    const socketId = userSocketMap[to];
    if (socketId) io.to(socketId).emit("typing", { from: userId });
});

        socket.on("disconnect", async () => {
        console.log("User Disconnected", userId);
        if (userSocketMap[userId] !== socket.id) return;
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
        try {
            const lastSeen = new Date();
            await User.findByIdAndUpdate(userId, { lastSeen });
            io.emit("lastSeen", { userId, lastSeen });
        } catch (error) {
            console.log(error.message);
        }
    });
})

// Middleware setup
app.use(express.json({limit: "4mb"}));
app.use(cors());

// Routes setup
app.use("/api/status", (req, res)=> res.send("Server is live"));
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter)

// Connect to MongoDB
await connectDB();
startReminderChecker();

const PORT = process.env.PORT || 5000;
server.listen(PORT, ()=> console.log("Server is running on PORT: "
+ PORT));