
import { prisma } from "../lib/prisma.js";

const appleTvPlans = [
  {
    name: "iCloud+ 50GB (Apple TV Included)",
    price: 75,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 6,
    mobileOnly: false,
    notes: "Includes Apple TV streaming, Apple Arcade and 50GB iCloud storage. Family Sharing supported.",
  },
  {
    name: "iCloud+ 200GB (Apple TV Included)",
    price: 219,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 6,
    mobileOnly: false,
    notes: "Includes Apple TV streaming, Apple Arcade and 200GB iCloud storage. Family Sharing supported.",
  },
  {
    name: "iCloud+ 2TB (Apple TV Included)",
    price: 749,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 6,
    mobileOnly: false,
    notes: "Includes Apple TV streaming, Apple Arcade and 2TB iCloud storage. Family Sharing supported.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "apple-tv-plus" },
  });

  if (!provider) {
    throw new Error("Apple TV provider not found!");
  }

  for (const plan of appleTvPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.apple.com/in/icloud/",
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
