import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { UserProfile } from "../models/UserProfile.js";

export const profileRoutes = Router();

profileRoutes.use(requireAuth);

profileRoutes.get("/", async (req, res, next) => {
  try {
    const profile = await UserProfile.findOneAndUpdate(
      { user: req.userId },
      { $setOnInsert: { user: req.userId } },
      { new: true, upsert: true }
    );
    res.json(profile);
  } catch (error) {
    next(error);
  }
});

profileRoutes.put("/", async (req, res, next) => {
  try {
    const allowed = [
      "resumeText",
      "skills",
      "experienceSummary",
      "preferredRoles",
      "preferredLocations",
      "remotePreference",
      "salaryExpectations",
      "workAuthorization",
      "coverLetterTemplate",
      "forbiddenClaims",
      "sourceSettings"
    ];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const profile = await UserProfile.findOneAndUpdate({ user: req.userId }, updates, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    });
    res.json(profile);
  } catch (error) {
    next(error);
  }
});
