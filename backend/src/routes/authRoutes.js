import { Router } from "express";
import {
  getCsrfAndSession,
  getMe,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/csrf-token", getCsrfAndSession);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, getMe);

export default router;
