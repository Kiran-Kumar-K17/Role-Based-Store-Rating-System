import { Router } from "express";
import {
  submitRating,
  getUserRating,
  getStoreRatings,
  updateRating,
} from "../controllers/ratingController.js";
import { protect } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";

const router = Router();

router.post("/stores/:storeId", protect, submitRating);
router.get("/stores/:storeId/my-rating", protect, getUserRating);
router.put("/stores/:storeId", protect, updateRating);
router.get(
  "/stores/:storeId/ratings",
  protect,
  roleMiddleware("STORE_OWNER", "ADMIN"),
  getStoreRatings,
);

export default router;
