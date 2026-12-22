import { prisma } from "./lib/prisma.js";

try {
  const result = await prisma.$queryRaw`
    SELECT
      p.id,
      p.name,
      p.slug,
      (SELECT COUNT(*)::int FROM "OTTPlan" WHERE "providerId" = p.id) AS "ottPlans",
      (SELECT COUNT(*)::int FROM "PlanOTTBenefit" WHERE "ottProviderId" = p.id) AS "telecomBenefits",
      (SELECT COUNT(*)::int FROM "UserOTTSubscription" WHERE "providerId" = p.id) AS "userSubscriptions",
      (SELECT COUNT(*)::int FROM "SharingRequest" WHERE "providerId" = p.id) AS "sharingRequests"
    FROM "OTTProvider" p
    WHERE p.slug = 'netflix';
  `;

  console.log(result);
} finally {
  await prisma.$disconnect();
}