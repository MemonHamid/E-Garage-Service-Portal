import express from "express";
import {
  registerUser,
  loginUser,
  registerProvider,
  loginProvider,
  registerAdmin,
  loginAdmin,
  getCurrentUser
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Public Routes
router.post("/register-user", registerUser);
router.post("/login", loginUser);
router.post("/register-provider", registerProvider);
router.post("/login-provider", loginProvider);
router.post("/register-admin", registerAdmin);
router.post("/login-admin", loginAdmin);

// Protected Routes
router.get("/me", authenticate, getCurrentUser);

export default router;