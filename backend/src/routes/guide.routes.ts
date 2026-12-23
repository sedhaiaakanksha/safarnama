import { Router } from "express";
import { protect, authorize } from "../middleware/auth.middleware";
import { upload } from "../middleware/upload.middleware";
import { uploadKycDocuments } from "../controllers/guide.controller";

const router = Router();

router.post(
  "/kyc-documents",
  protect,
  authorize("GUIDE"),
  upload.fields([
    { name: "citizenshipFront", maxCount: 1 },
    { name: "citizenshipBack", maxCount: 1 },
    { name: "nidImage", maxCount: 1 },
    { name: "licenseImage", maxCount: 1 },
  ]),
  uploadKycDocuments,
);

export default router;
