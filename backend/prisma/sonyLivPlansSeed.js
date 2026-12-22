
import { prisma } from "../lib/prisma.js";

const sonyLivPlans = [
  {
    name: "Mobile Only Annual",
    price: 699,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "Up to 720p",
    maxScreens: 1,
    mobileOnly: true,
    notes: "Mobile-only access. Ads may appear in certain content categories.",
  },
  {
    name: "LIV Premium Monthly",
    price: 399,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 1,
    mobileOnly: false,
    notes: "Premium access. Ads may appear in certain content categories.",
  },
  {
    name: "LIV Premium Annual",
    price: 1499,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "Up to 4K",
    maxScreens: 2,
    mobileOnly: false,
    notes: "Premium access. Ads may appear in certain content categories.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "sony-liv" },
  });

  if (!provider) {
    throw new Error("Sony LIV provider not found!");
  }

  for (const plan of sonyLivPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.sonyliv.com/",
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
