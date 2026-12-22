
import { prisma } from "../lib/prisma.js";

const sunNxtPlans = [
  {
    name: "Lite",
    price: 299,
    billingPeriod: "quarterly",
    durationDays: 90,
    videoQuality: "1080p",
    maxScreens: 1,
    mobileOnly: false,
    notes: "Reported 2026 price. Ads included. No downloads. Verify current checkout.",
  },
  {
    name: "Saver",
    price: 599,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "720p",
    maxScreens: 1,
    mobileOnly: true,
    notes: "Reported 2026 price. Ad-supported mobile plan. Verify current checkout.",
  },
  {
    name: "Premium",
    price: 899,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "4K + Dolby Vision",
    maxScreens: 4,
    mobileOnly: false,
    notes: "Reported promotional price; regular price reported as ₹1499. Ad-free, downloads included. Verify current checkout.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "sun-nxt" },
  });

  if (!provider) {
    throw new Error("Sun NXT provider not found!");
  }

  for (const plan of sunNxtPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.sunnxt.com/",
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
