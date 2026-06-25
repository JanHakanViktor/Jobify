import { Router } from "express";
import { ApplicationReviewAgent } from "../agents/ApplicationReviewAgent.js";
import { requireAuth } from "../middleware/auth.js";
import { Application } from "../models/Application.js";
import { ApplicationEvent } from "../models/ApplicationEvent.js";
import { Job } from "../models/Job.js";
import { UserProfile } from "../models/UserProfile.js";

export const applicationRoutes = Router();

applicationRoutes.use(requireAuth);

applicationRoutes.get("/", async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.userId })
      .populate("job")
      .sort({ updatedAt: -1 });
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

applicationRoutes.get("/:id", async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.userId }).populate("job");
    if (!application) {
      res.status(404).json({ message: "Application not found." });
      return;
    }

    const events = await ApplicationEvent.find({ application: application._id }).sort({ createdAt: -1 });
    res.json({ application, events });
  } catch (error) {
    next(error);
  }
});

applicationRoutes.put("/:id", async (req, res, next) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      {
        editedCoverLetter: req.body.editedCoverLetter,
        notes: req.body.notes
      },
      { new: true }
    );

    if (!application) {
      res.status(404).json({ message: "Application not found." });
      return;
    }

    res.json(application);
  } catch (error) {
    next(error);
  }
});

applicationRoutes.post("/:id/request-review", async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.userId });
    if (!application) {
      res.status(404).json({ message: "Application not found." });
      return;
    }

    const [job, profile] = await Promise.all([Job.findById(application.job), UserProfile.findOne({ user: req.userId })]);
    if (!job || !profile) {
      res.status(404).json({ message: "Job or profile not found." });
      return;
    }

    const review = await new ApplicationReviewAgent().createReview(application, job, profile);
    application.status = "pending_review";
    await application.save();

    await ApplicationEvent.create({
      user: req.userId,
      application: application._id,
      job: job._id,
      type: "review_requested",
      message: "Application review created. Manual approval is required before submission readiness."
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
});
