
import { prisma } from "../lib/prisma.js";

async function main() {
  const plans = await prisma.telecomPlan.findMany({
    include: {
      operator: {
        select: {
          name: true,
          slug: true,
        },
      },
      ottBenefits: {
        include: {
          ottProvider: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      operator: {
        name: "asc",
      },
    },
  });

  for (const plan of plans) {
    console.log("\n------------------------------");
    console.log("Operator:", plan.operator.name);
    console.log("Plan:", plan.name);
    console.log("Price:", plan.price.toString());
    console.log("Validity:", plan.validityDays);
    console.log("Circle:", plan.circle);
    console.log("Connection:", plan.connectionType);
    console.log(
      "OTT Benefits:",
      plan.ottBenefits.map((b) => b.ottProvider.name).join(", ") || "None"
    );
  }

  console.log("\nTotal telecom plans:", plans.length);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
