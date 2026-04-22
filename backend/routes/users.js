import express from "express";
import { getAllUsers } from "../controllers/userController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// GET /api/users - Get all users (Protected: Admin only)
router.get("/", authenticate, authorize("admin"), getAllUsers);

export default router;