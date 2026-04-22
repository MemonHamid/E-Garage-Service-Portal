import express from "express";
import { createOrder, verifyPayment, getPayment, createCodOrder } from "../controllers/paymentController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Create payment order (Razorpay)
router.post("/create-order", authenticate, createOrder);

// Create COD order tracking
router.post("/cod", authenticate, createCodOrder);

// Verify payment
router.post("/verify", authenticate, verifyPayment);

// Get payment details
router.get("/:id", authenticate, getPayment);

export default router;