import express from "express";
import {
  register,
  login,
  getMe,
  updateShop,
} from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.patch("/shop", protect, updateShop);

export default router;
