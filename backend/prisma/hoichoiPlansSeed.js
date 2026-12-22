
import { prisma } from "../lib/prisma.js";

const hoichoiPlans = [
  {
    name: "Quarterly",
    price: 499,
    billingPeriod: "quarterly",
    durationDays: 90,
    videoQuality: "HD",
    maxScreens: 1,
    mobileOnly: false,
    notes: "Bengali movies and originals. Ad-free subscription with offline downloads. Verify simultaneous stream limit.",
  },
  {
    name: "Annual",
    price: 999,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "HD",
    maxScreens: 2,
    mobileOnly: false,
    notes: "Bengali movies and originals. Ad-free subscription with offline downloads. Verify simultaneous stream limit.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "hoichoi" },
  });

  if (!provider) {
    throw new Error("Hoichoi provider not found!");
  }

  for (const plan of hoichoiPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://hoichoi.tv/en/plans",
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
