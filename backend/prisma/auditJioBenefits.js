
import { prisma } from "../lib/prisma.js";

async function main() {
  const benefits = await prisma.planOTTBenefit.findMany({
    where: {
      telecomPlan: {
        operator: {
          slug: "jio",
        },
      },
    },
    include: {
      telecomPlan: {
        select: {
          name: true,
          price: true,
        },
      },
      ottProvider: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      telecomPlan: {
        price: "asc",
      },
    },
  });

  console.log("\n===== JIO OTT BENEFIT AUDIT =====\n");

  for (const benefit of benefits) {
    console.log(
      `₹${benefit.telecomPlan.price} | ${benefit.telecomPlan.name} | ${benefit.ottProvider.name} | Tier: ${benefit.includedTier} | Validity: ${benefit.validityDays} days`
    );
  }

  console.log("\n===== AUDIT SUMMARY =====");
  console.log("Total Jio OTT benefit links:", benefits.length);

  const providers = [...new Set(
    benefits.map((b) => b.ottProvider.name)
  )];

  console.log("Independent OTT providers:", providers.join(", "));

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("Audit failed:", error);
  await prisma.$disconnect();
  process.exitCode = 1;
});
