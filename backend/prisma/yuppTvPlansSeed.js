
import { prisma } from "../lib/prisma.js";

const yuppTvPlans = [
  {
    name: "Weekly Pass",
    price: 99,
    billingPeriod: "weekly",
    durationDays: 7,
    maxScreens: 1,
    mobileOnly: false,
    notes: "YuppTV weekly subscription. Indian App Store listed price. Channel availability may vary by region.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "yupptv" },
  });

  if (!provider) {
    throw new Error("YuppTV provider not found!");
  }

  for (const plan of yuppTvPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.yupptv.com/",
      lastVerifiedAt: new Date(),
    };

    if (existingPlan) {
      await prisma.oTTPlan.update({
        where: { id: existingPlan.id },
        data,
      });
    } else {
      await prisma.oTTPlan.create({ data });
    }

    console.log(`Saved: ${plan.name}`);
  }
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
