import { type Request, type Response } from "express";
import prisma from "../lib/prisma";
import path from "path";
import fs from "fs/promises";

// Helper to delete uploaded files from disk when a guide is rejected
const deleteUploadedFile = async (relativeUrl?: string | null) => {
  if (!relativeUrl) return;
  try {
    const filePath = path.join(process.cwd(), relativeUrl.replace(/^\/+/, ""));
    await fs.unlink(filePath);
  } catch {
    // Ignore if file does not exist or was already removed
  }
};

// GET /api/admin/guides/pending
export const getPendingGuides = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const pendingGuides = await prisma.guideProfile.findMany({
      where: { verificationStatus: "PENDING" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            profilePicture: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const formattedGuides = pendingGuides.map((guide) => ({
      id: guide.id,
      userId: guide.userId,
      guideType: guide.guideType,
      citizenshipNumber: guide.citizenshipNumber,
      nidNumber: guide.nidNumber,
      licenseNumber: guide.licenseNumber,
      licenseValidUntil: guide.licenseValidUntil,
      yearsExperience: guide.yearsExperience,
      bio: guide.bio,
      serviceRegions: guide.serviceRegions,
      languagesSpoken: guide.languagesSpoken,
      documents: {
        citizenshipFrontUrl: guide.citizenshipFrontUrl
          ? `${baseUrl}${guide.citizenshipFrontUrl}`
          : null,
        citizenshipBackUrl: guide.citizenshipBackUrl
          ? `${baseUrl}${guide.citizenshipBackUrl}`
          : null,
        nidImageUrl: guide.nidImageUrl
          ? `${baseUrl}${guide.nidImageUrl}`
          : null,
        licenseImageUrl: guide.licenseImageUrl
          ? `${baseUrl}${guide.licenseImageUrl}`
          : null,
      },
      verificationStatus: guide.verificationStatus,
      rejectionReason: guide.rejectionReason,
      isVerified: guide.isVerified,
      submittedAt: guide.createdAt,
      updatedAt: guide.updatedAt,
      user: {
        ...guide.user,
        profilePicture: guide.user.profilePicture
          ? `${baseUrl}${guide.user.profilePicture}`
          : null,
      },
    }));

    res.status(200).json({
      count: formattedGuides.length,
      guides: formattedGuides,
    });
  } catch (error) {
    console.error("Error fetching pending guides: ", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
//PATCH /api/admin/guide/:id/review

export const reviewGuideVerification = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { action, rejectionReason } = req.body;

    if (!id) {
      res.status(400).json({ error: "Guide profile ID is required" });
      return;
    }

    if (action !== "APPROVE" && action !== "REJECT") {
      res
        .status(400)
        .json({ error: "Action should be either approve or reject" });

      return;
    }

    if (action === "REJECT" && !rejectionReason?.trim()) {
      res
        .status(400)
        .json({ error: "Rejection reason is required when rejecting " });
      return;
    }

    const existingGuide = await prisma.guideProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            profilePicture: true,
          },
        },
      },
    });

    if (!existingGuide) {
      res.status(404).json({ error: "Guide profile not found" });
      return;
    }

    if (action === "APPROVE") {
      const updatedGuide = await prisma.guideProfile.update({
        where: { id },
        data: {
          verificationStatus: "APPROVED",
          isVerified: true,
          rejectionReason: null,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      res.status(200).json({
        message: "Guide approved successfully",
        guide: updatedGuide,
      });
      return;
    }
    await Promise.all([
      deleteUploadedFile(existingGuide.user.profilePicture),
      deleteUploadedFile(existingGuide.citizenshipFrontUrl),
      deleteUploadedFile(existingGuide.citizenshipBackUrl),
      deleteUploadedFile(existingGuide.nidImageUrl),
      deleteUploadedFile(existingGuide.licenseImageUrl),
    ]);

    await prisma.user.delete({
      where: { id: existingGuide.userId },
    });

    res.status(200).json({
      message:
        "Guide application rejected and the user account removed so they can re-register",
      deletedUserId: existingGuide.userId,
      rejectionReason: rejectionReason.trim(),
    });
  } catch (error) {
    console.error("Error reviewing guide verification", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
