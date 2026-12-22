
import { prisma } from "../lib/prisma.js";

async function main() {
  for (const slug of ["airtel", "vi"]) {
    const operator = await prisma.telecomOperator.findUnique({
      where: { slug },
    });

    if (!operator) {
      console.log(`Operator not found: ${slug}`);
      continue;
    }

    const plans = await prisma.telecomPlan.findMany({
      where: { operatorId: operator.id },
      include: {
        ottBenefits: {
          include: {
            ottProvider: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { price: "asc" },
    });

    console.log(`\n========== ${operator.name.toUpperCase()} AUDIT ==========\n`);

    let totalBenefits = 0;
    let plansWithoutBenefits = 0;

    for (const plan of plans) {
      totalBenefits += plan.ottBenefits.length;

      if (plan.ottBenefits.length === 0) {
        plansWithoutBenefits++;
      }

      const providers = plan.ottBenefits.map(
        (benefit) => benefit.ottProvider.name
      );

      console.log(
        `₹${plan.price} | ${plan.name} | OTT: ${
          providers.length ? providers.join(", ") : "NO OTT LINK"
        }`
      );

      for (const benefit of plan.ottBenefits) {
        console.log(
          `   Tier: ${benefit.includedTier ?? "Not specified"} | Validity: ${
            benefit.validityDays ?? "Not specified"
          } days`
        );
      }
    }

    console.log(`\n===== ${operator.name.toUpperCase()} SUMMARY =====`);
    console.log("Total telecom plans:", plans.length);
    console.log("Total OTT benefit links:", totalBenefits);
    console.log("Plans without OTT links:", plansWithoutBenefits);
  }

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("Audit failed:", error);
  await prisma.$disconnect();
  process.exitCode = 1;
});
