import express from "express";
import {
  createRepairJob,
  getRepairJobs,
  getRepairJobById,
  updateRepairJob,
  updateRepairJobStatus,
  getRepairJobStatusHistory,
} from "../controllers/repairJobController.js";
import {
  addPayment,
  getPaymentsForJob,
} from "../controllers/paymentController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createRepairJob);
router.get("/", getRepairJobs);
router.get("/:id", getRepairJobById);
router.patch("/:id", updateRepairJob);
router.patch("/:id/status", updateRepairJobStatus);
router.get("/:id/status-history", getRepairJobStatusHistory);

// Payment routes
router.post("/:id/payments", addPayment);
router.get("/:id/payments", getPaymentsForJob);

export default router;
