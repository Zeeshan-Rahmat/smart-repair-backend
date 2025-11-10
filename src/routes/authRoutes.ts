import express from "express";
import { signup, login, addShopInfo, getUser, checkEmail } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/check-email", checkEmail);
router.post("/login", login);
router.post("/shop-info", addShopInfo);
router.get("/user", protect, getUser);

export default router;
