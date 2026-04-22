import express from "express";
import {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getServicesByProvider
} from "../controllers/serviceController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// Get all services
router.get("/", getAllServices);

// Get service by ID
router.get("/:id", getServiceById);

// Get services by provider
router.get("/provider/:providerId", getServicesByProvider);

// Create service (Admin/Provider only)
router.post("/", authenticate, authorize("admin", "provider"), createService);

// Update service
router.put("/:id", authenticate, authorize("admin", "provider"), updateService);

// Delete service (Admin only)
router.delete("/:id", authenticate, authorize("admin"), deleteService);

export default router;
