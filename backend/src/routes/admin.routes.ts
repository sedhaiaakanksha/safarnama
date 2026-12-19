import { Router } from "express";
import { protect, authorize } from "../middleware/auth.middleware";
import {
  getPendingGuides,
  reviewGuideVerification,
} from "../controllers/admin.controller";

const router = Router();

router.get("/guide/pending", protect, authorize("ADMIN"), getPendingGuides);
router.patch(
  "/guide/:id/review",
  protect,
  authorize("ADMIN"),
  reviewGuideVerification,
);

export default router;
