
import { prisma } from "./lib/prisma.js";

try {
  const operators = await prisma.telecomOperator.findMany({
    orderBy: { name: "asc" },
    include: {
      plans: {
        orderBy: { price: "asc" },
        include: {
          ottBenefits: {
            include: {
              ottProvider: {
                select: { name: true },
              },
            },
          },
        },
      },
    },
  });

  let totalPlans = 0;
  let totalBenefits = 0;
  const plansWithoutBenefits = [];

  for (const operator of operators) {
    console.log(`\n===== ${operator.name} =====`);

    for (const plan of operator.plans) {
      totalPlans++;
      totalBenefits += plan.ottBenefits.length;

      const apps = plan.ottBenefits.map(
        benefit => benefit.ottProvider.name
      );

      console.log(
        `${plan.name} | ₹${plan.price} | OTT: ${
          apps.length ? apps.join(", ") : "NO OTT LINK"
        }`
      );

      if (apps.length === 0) {
        plansWithoutBenefits.push(
          `${operator.name} - ${plan.name}`
        );
      }
    }
  }

  console.log("\n===== AUDIT SUMMARY =====");
  console.log("Total telecom plans:", totalPlans);
  console.log("Total OTT benefit links:", totalBenefits);
  console.log("Plans without OTT links:", plansWithoutBenefits.length);

  console.log(plansWithoutBenefits);
} catch (error) {
  console.error(error);
} finally {
  await prisma.$disconnect();
}
