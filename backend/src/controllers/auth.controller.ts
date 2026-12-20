import { type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma";
import { error } from "node:console";
import { VerificationStatus } from "@prisma/client";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = "TRAVELLER",
      // Traveller fields
      ageRange,
      fitnessLevel,
      trekkingExperience,
      timeDurability,
      preferredDifficulty,
      travelInterests,

      // Guide fields
      guideType,
      citizenshipNumber,
      nidNumber,
      licenseNumber,
    } = req.body ?? {};

    if (!name || !email || !password) {
      res.status(400).json({ error: "Name, email, and password are required" });
      return;
    }

    if (role === "TRAVELLER") {
      if (
        !ageRange ||
        !fitnessLevel ||
        !trekkingExperience ||
        !timeDurability ||
        !preferredDifficulty ||
        !Array.isArray(travelInterests) ||
        travelInterests.length === 0
      ) {
        res.status(400).json({
          error:
            "Travellers must provide ageRange, fitnessLevel, trekkingExperience, timeDurability, preferredDifficulty, and travelInterests",
        });
        return;
      }
    } else if (role === "GUIDE") {
      if (!guideType || !["LOCAL", "LICENSED"].includes(guideType)) {
        res.status(400).json({
          error: "Guides must specify guideType as LOCAL or LICENSED",
        });
        return;
      }

      // Base KYC required for ALL guides (LOCAL and LICENSED)
      if (!citizenshipNumber || !nidNumber) {
        res.status(400).json({
          error: "All guides must provide citizenshipNumber and nidNumber",
        });
        return;
      }

      // Extra requirement for LICENSED guides
      if (guideType === "LICENSED" && !licenseNumber) {
        res.status(400).json({
          error: "Licensed guides must provide a licenseNumber",
        });
        return;
      }
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role,
        ...(role === "TRAVELLER" && {
          travellerProfile: {
            create: {
              ageRange,
              fitnessLevel,
              trekkingExperience,
              timeDurability,
              preferredDifficulty,
              travelInterests,
            },
          },
        }),
        ...(role === "GUIDE" && {
          guideProfile: {
            create: {
              guideType,
              citizenshipNumber,
              nidNumber,
              licenseNumber: guideType === "LICENSED" ? licenseNumber : null,
            },
          },
        }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        travellerProfile: true,
        guideProfile: true,
        createdAt: true,
      },
    });
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" },
    );
    res.status(201).json({ token, user });
  } catch (error: any) {
    if (error.code === "P2002") {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    console.error("Register error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginId = (identifier || email || phone)?.trim();

    //Validate inputs
    if (!loginId || !password) {
      res
        .status(400)
        .json({ error: "Email or phone number and password are required" });
      return;
    }

    //FInd user by EITHER email OR phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: loginId.toLowerCase() }, { phone: loginId }],
      },
      include: {
        travellerProfile: true,
        guideProfile: true,
      },
    });

    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    //compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    //prevents unverified guides from logging in

    if (user.role == "GUIDE" && !user.guideProfile?.isVerified) {
      res.status(403).json({
        error:
          user.guideProfile?.verificationStatus == "REJECTED"
            ? `Your verification was rejected : ${user.guideProfile.rejectionReason}`
            : "Your guide account is pending admin verification",
        VerificationStatus: user.guideProfile?.verificationStatus ?? "PENDING",
      });
      return;
    }

    //sign JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" },
    );

    // Return token and user info
    res.status(200).json({
      message: "Login sucessful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        travellerProfile: user.travellerProfile,
        guideProfile: user.guideProfile,
      },
    });
  } catch (error) {
    console.error("Login error: ", error);
    res.status(500).json({ error: "internal server error" });
  }
};
