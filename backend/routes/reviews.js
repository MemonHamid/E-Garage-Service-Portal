import express from "express";
import { createReview, getProviderReviews } from "../controllers/reviewController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Route to create a new review (logged in users/customers)
router.post("/:bookingId", authenticate, createReview);

// Route to get provider reviews (public access typically, but can be restricted if needed)
router.get("/provider/:providerId", getProviderReviews);

export default router;
