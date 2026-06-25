import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Application } from "../models/Application.js";
import { ApplicationEvent } from "../models/ApplicationEvent.js";
import { ApplicationReview } from "../models/ApplicationReview.js";

export const applicationReviewRoutes = Router();

applicationReviewRoutes.use(requireAuth);

applicationReviewRoutes.get("/:id", async (req, res, next) => {
  try {
    const review = await ApplicationReview.findOne({ _id: req.params.id, user: req.userId }).populate("application");
    if (!review) {
      res.status(404).json({ message: "Review not found." });
      return;
    }

    res.json(review);
  } catch (error) {
    next(error);
  }
});

applicationReviewRoutes.put("/:id", async (req, res, next) => {
  try {
    const review = await ApplicationReview.findOneAndUpdate(
      { _id: req.params.id, user: req.userId, status: "pending" },
      {
        coverLetter: req.body.coverLetter,
        reviewerNotes: req.body.reviewerNotes
      },
      { new: true }
    );

    if (!review) {
      res.status(404).json({ message: "Pending review not found." });
      return;
    }

    res.json(review);
  } catch (error) {
    next(error);
  }
});

applicationReviewRoutes.post("/:id/approve", async (req, res, next) => {
  try {
    const review = await ApplicationReview.findOne({ _id: req.params.id, user: req.userId });
    if (!review) {
      res.status(404).json({ message: "Review not found." });
      return;
    }

    review.status = "approved";
    review.approvedAt = new Date();
    await review.save();

    const application = await Application.findByIdAndUpdate(
      review.application,
      { status: "ready_to_submit", editedCoverLetter: review.coverLetter },
      { new: true }
    );

    await ApplicationEvent.create({
      user: req.userId,
      application: review.application,
      job: application?.job,
      type: "ready_to_submit",
      message: "User approved review. Application is ready for the user to submit manually."
    });

    res.json({ review, application });
  } catch (error) {
    next(error);
  }
});

applicationReviewRoutes.post("/:id/reject", async (req, res, next) => {
  try {
    const review = await ApplicationReview.findOne({ _id: req.params.id, user: req.userId });
    if (!review) {
      res.status(404).json({ message: "Review not found." });
      return;
    }

    review.status = "rejected";
    review.rejectedAt = new Date();
    review.reviewerNotes = req.body.reviewerNotes ?? review.reviewerNotes;
    await review.save();

    const application = await Application.findByIdAndUpdate(review.application, { status: "drafted" }, { new: true });

    await ApplicationEvent.create({
      user: req.userId,
      application: review.application,
      job: application?.job,
      type: "review_rejected",
      message: "Review rejected. Draft remains editable."
    });

    res.json({ review, application });
  } catch (error) {
    next(error);
  }
});
