import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { upload } from "../middleware/upload.middleware";
import { updateProfilePicture } from "../controllers/user.controller";

const router = Router();

router.patch(
  "/profile-picture",
  protect,
  upload.single("profilePicture"),
  updateProfilePicture,
);

export default router;
