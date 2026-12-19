import { type Request, type Response } from "express";
import prisma from "../lib/prisma";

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
    });

    if (!existingGuide) {
      res.status(404).json({ error: "Guide profile not found" });
      return;
    }

    const isApproved = action === "APPROVE";

    const updatedGuide = await prisma.guideProfile.update({
      where: { id },
      data: {
        verificationStatus: isApproved ? "APPROVED" : "REJECTED",
        isVerified: isApproved,
        rejectionReason: isApproved ? null : rejectionReason.trim(),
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
      message: isApproved
        ? "Guide approved successfully"
        : "Guide application rejected",
      guide: updatedGuide,
    });
  } catch (error) {
    console.error("Error reviewing guide verification", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
