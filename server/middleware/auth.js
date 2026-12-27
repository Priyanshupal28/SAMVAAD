import User from "../models/User.js";
import jwt from "jsonwebtoken";

// Middleware to protect routes
export const protectRoute = async (req, res, next)=>{
    try {
        const token = req.headers.token;

        const decoded = jwt.verify(token, process.env.JWT_SECRET, {maxAge: "7d"})

        const user = await User.findById(decoded.userId).select("-password");

        if(!user) return res.json({ success: false, message: "User not found" });

        req.user = user;
        next();
    } catch (error) {
        console.log(error.message);
        const message = error.name === "TokenExpiredError"
  ? "Your session has expired. Please log in again."
  : error.message;
res.json({ success: false, message });
    }
}