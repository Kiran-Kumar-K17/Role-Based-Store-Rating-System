import { Router } from "express";
import {
  getDashboardStats,
  getAllUsers,
  getUserById,
  createUser,
  getAllStores,
  createStore,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";

const router = Router();

router.use(protect);
router.use(roleMiddleware("ADMIN"));

router.get("/dashboard/stats", getDashboardStats);
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.post("/users", createUser);
router.get("/stores", getAllStores);
router.post("/stores", createStore);

export default router;
