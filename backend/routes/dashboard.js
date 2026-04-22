import express from "express";
import { getAdminDashboardStats } from "../controllers/dashboardController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// GET /api/dashboard/stats
// Protected route to get all stats for the admin dashboard
router.get("/stats", authenticate, getAdminDashboardStats);

export default router;