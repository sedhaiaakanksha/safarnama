import { type Request, type Response } from "express";
import prisma from "../lib/prisma";

//POST /api/guides/kyc-documents
export const uploadKycDocuments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const guideProfile = await prisma.guideProfile.findUnique({
      where: { userId },
    });

    if (!guideProfile) {
      res.status(404).json({ error: "Guide profile not found" });
      return;
    }

    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const citizenshipFront = files?.citizenshipFront?.[0];
    const citizenshipBack = files?.citizenshipBack?.[0];
    const nidImage = files?.nidImage?.[0];
    const licenseImage = files?.licenseImage?.[0];

    //Base documents required for ALL guides (LOCAL and LICENSED)
    if (!citizenshipFront || !citizenshipBack || !nidImage) {
      res.status(400).json({
        error:
          "citizenshipFront, citizenshipBack, and nidImage files are required",
      });
      return;
    }

    //Extra document required ONLY for LICENSED guides

    if (guideProfile.guideType === "LICENSED" && !licenseImage) {
      res.status(400).json({
        error: "Licensed guides must also upload licenseImage",
      });
      return;
    }

    const updatedGuide = await prisma.guideProfile.update({
      where: { userId },
      data: {
        citizenshipFrontUrl: `/uploads/kyc/${citizenshipFront.filename}`,
        citizenshipBackUrl: `/uploads/kyc/${citizenshipBack.filename}`,
        nidImageUrl: `/uploads/kyc/${nidImage.filename}`,
        licenseImageUrl: licenseImage
          ? `/uploads/kyc/${licenseImage.filename}`
          : guideProfile.licenseImageUrl,
        verificationStatus: "PENDING",
        rejectionReason: null,
        isVerified: false,
      },
    });
    res.status(200).json({
      message: "KYC documents uploaded successfully and submitted for review",
      guideProfile: updatedGuide,
    });
  } catch (error) {
    console.error("Error uploading KYC documents:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
