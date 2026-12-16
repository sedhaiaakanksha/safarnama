/*
  Warnings:

  - Added the required column `citizenshipNumber` to the `GuideProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nidNumber` to the `GuideProfile` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "GuideProfile" ADD COLUMN     "citizenshipBackUrl" TEXT,
ADD COLUMN     "citizenshipFrontUrl" TEXT,
ADD COLUMN     "citizenshipNumber" TEXT NOT NULL,
ADD COLUMN     "licenseImageUrl" TEXT,
ADD COLUMN     "nidImageUrl" TEXT,
ADD COLUMN     "nidNumber" TEXT NOT NULL;
