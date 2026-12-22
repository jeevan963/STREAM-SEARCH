-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('MOVIE', 'TV');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Favorite" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tmdbId" INTEGER NOT NULL,
    "mediaType" "MediaType" NOT NULL,
    "title" TEXT NOT NULL,
    "posterPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OTTProvider" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "logoUrl" TEXT,
    "websiteUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OTTProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OTTPlan" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "billingPeriod" TEXT NOT NULL,
    "durationDays" INTEGER,
    "videoQuality" TEXT,
    "maxScreens" INTEGER,
    "mobileOnly" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "sourceUrl" TEXT,
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OTTPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TelecomOperator" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TelecomOperator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TelecomPlan" (
    "id" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "validityDays" INTEGER,
    "dataAllowance" TEXT,
    "callingDetails" TEXT,
    "smsDetails" TEXT,
    "sourceUrl" TEXT,
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TelecomPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanOTTBenefit" (
    "id" TEXT NOT NULL,
    "telecomPlanId" TEXT NOT NULL,
    "ottProviderId" TEXT NOT NULL,
    "includedTier" TEXT,
    "benefitDetails" TEXT,
    "mobileOnly" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanOTTBenefit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Favorite_userId_idx" ON "Favorite"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorite_userId_tmdbId_mediaType_key" ON "Favorite"("userId", "tmdbId", "mediaType");

-- CreateIndex
CREATE UNIQUE INDEX "OTTProvider_slug_key" ON "OTTProvider"("slug");

-- CreateIndex
CREATE INDEX "OTTPlan_providerId_idx" ON "OTTPlan"("providerId");

-- CreateIndex
CREATE UNIQUE INDEX "TelecomOperator_slug_key" ON "TelecomOperator"("slug");

-- CreateIndex
CREATE INDEX "TelecomPlan_operatorId_idx" ON "TelecomPlan"("operatorId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanOTTBenefit_telecomPlanId_ottProviderId_key" ON "PlanOTTBenefit"("telecomPlanId", "ottProviderId");

-- AddForeignKey
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OTTPlan" ADD CONSTRAINT "OTTPlan_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "OTTProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TelecomPlan" ADD CONSTRAINT "TelecomPlan_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "TelecomOperator"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanOTTBenefit" ADD CONSTRAINT "PlanOTTBenefit_telecomPlanId_fkey" FOREIGN KEY ("telecomPlanId") REFERENCES "TelecomPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanOTTBenefit" ADD CONSTRAINT "PlanOTTBenefit_ottProviderId_fkey" FOREIGN KEY ("ottProviderId") REFERENCES "OTTProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;
