import express from "express";
import rateLimit from "express-rate-limit";
import { checkAuth, login, signup, updateProfile } from "../controllers/userController.js";
import { protectRoute } from "../middleware/auth.js";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes."
  }
});

const userRouter = express.Router();

userRouter.post("/login", loginLimiter, login);
userRouter.post("/signup", signup);
userRouter.post("/login", loginLimiter, login);
userRouter.put("/update-profile", protectRoute, updateProfile);
userRouter.get("/check", protectRoute, checkAuth);

export default userRouter;