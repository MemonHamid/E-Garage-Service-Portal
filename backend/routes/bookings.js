import express from "express";
import {
  getUserBookings,
  getProviderBookings,
  getAllBookings,
  createBooking,
  updateBookingStatus,
  cancelBooking,
  deleteBooking
} from "../controllers/bookingController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// Get user bookings
router.get("/user", authenticate, getUserBookings);

// Get provider bookings
router.get("/provider", authenticate, authorize("provider"), getProviderBookings);

// Get all bookings (Admin)
router.get("/all", authenticate, authorize("admin"), getAllBookings);

// Create booking
router.post("/", authenticate, createBooking);

// Update booking status
router.put("/status/:id", authenticate, updateBookingStatus);

// Cancel booking
router.put("/cancel/:id", authenticate, cancelBooking);

// Delete booking (Admin only)
router.delete("/:id", authenticate, authorize("admin"), deleteBooking);

export default router;
