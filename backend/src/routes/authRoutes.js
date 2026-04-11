import { Router } from "express";
import {
  login,
  register,
  updatePassword,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import {
  loginSchema,
  registerSchema,
  updatePasswordSchema,
} from "../utils/validationSchemas.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.put(
  "/update-password",
  protect,
  validate(updatePasswordSchema),
  updatePassword,
);
router.get("/me", protect, getMe);

export default router;
