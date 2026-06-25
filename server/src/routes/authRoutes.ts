import bcrypt from "bcryptjs";
import { Router } from "express";
import { User } from "../models/User.js";
import { UserProfile } from "../models/UserProfile.js";
import { requireAuth } from "../middleware/auth.js";
import { signToken } from "../utils/auth.js";

export const authRoutes = Router();

authRoutes.post("/register", async (req, res, next) => {
  try {
    const { email, name, password } = req.body as { email?: string; name?: string; password?: string };
    if (!email || !name || !password) {
      res.status(400).json({ message: "Email, name, and password are required." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, name, passwordHash });
    await UserProfile.create({ user: user._id });

    res.status(201).json({
      token: signToken(user._id),
      user: { id: user._id, email: user.email, name: user.name }
    });
  } catch (error) {
    next(error);
  }
});

authRoutes.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !password || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    res.json({
      token: signToken(user._id),
      user: { id: user._id, email: user.email, name: user.name }
    });
  } catch (error) {
    next(error);
  }
});

authRoutes.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404).json({ message: "User not found." });
      return;
    }

    res.json({ id: user._id, email: user.email, name: user.name });
  } catch (error) {
    next(error);
  }
});
