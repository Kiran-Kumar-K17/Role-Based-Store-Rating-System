import { Router } from "express";
import {
  getAllStores,
  getStoreById,
  createStore,
} from "../controllers/storeController.js";
import { protect } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", protect, getAllStores);
router.get("/:id", protect, getStoreById);
router.post("/", protect, roleMiddleware("ADMIN"), createStore);

export default router;
