import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";

// Add a review for a completed booking
export const createReview = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id || req.user.id;

    // Verify booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    if (booking.user.toString() !== userId.toString()) {
      return res.status(403).json({ error: "Only the user who booked can review" });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({ error: "Can only review completed services" });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ booking: bookingId, user: userId });
    if (existingReview) {
      return res.status(400).json({ error: "You have already reviewed this booking" });
    }

    const review = await Review.create({
      booking: bookingId,
      user: userId,
      provider: booking.provider,
      rating,
      comment
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    if (error.code === 11000) {
       return res.status(400).json({ error: "Review already exists for this booking" });
    }
    res.status(500).json({ error: error.message });
  }
};

// Get all reviews for a specific provider
export const getProviderReviews = async (req, res, next) => {
  try {
    const { providerId } = req.params;

    const reviews = await Review.find({ provider: providerId })
      .populate("user", "name profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
