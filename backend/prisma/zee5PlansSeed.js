
import { prisma } from "../lib/prisma.js";

const zee5Plans = [
  // All Access
  {
    name: "All Access Monthly",
    price: 299,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 1,
    mobileOnly: false,
    notes: "All languages, Kids, international content and Live TV. With ads.",
  },
  {
    name: "All Access Quarterly",
    price: 599,
    billingPeriod: "quarterly",
    durationDays: 90,
    maxScreens: 2,
    mobileOnly: false,
    notes: "All languages, Kids, international content and Live TV. With ads.",
  },
  {
    name: "All Access Annual",
    price: 1499,
    billingPeriod: "yearly",
    durationDays: 365,
    maxScreens: 3,
    mobileOnly: false,
    notes: "All languages, Kids, international content and Live TV. Limited ads.",
  },

  // All Access + Sports
  {
    name: "All Access Sports Monthly",
    price: 399,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 1,
    mobileOnly: false,
    notes: "All Access plus sports. Verify current availability and billing at checkout.",
  },
  {
    name: "All Access Sports Quarterly",
    price: 799,
    billingPeriod: "quarterly",
    durationDays: 90,
    maxScreens: 2,
    mobileOnly: false,
    notes: "All Access plus sports.",
  },
  {
    name: "All Access Sports Annual",
    price: 1699,
    billingPeriod: "yearly",
    durationDays: 365,
    maxScreens: 3,
    mobileOnly: false,
    notes: "All Access plus sports. Limited ads.",
  },

  // Telugu Regional
  {
    name: "Telugu Regional Monthly",
    price: 129,
    billingPeriod: "monthly",
    durationDays: 30,
    maxScreens: 1,
    mobileOnly: false,
    notes: "Telugu language content and Live TV. Ads included.",
  },
  {
    name: "Telugu Regional Quarterly",
    price: 259,
    billingPeriod: "quarterly",
    durationDays: 90,
    maxScreens: 2,
    mobileOnly: false,
    notes: "Telugu language content and Live TV. Ads included.",
  },
  {
    name: "Telugu Regional Annual",
    price: 599,
    billingPeriod: "yearly",
    durationDays: 365,
    maxScreens: 3,
    mobileOnly: false,
    notes: "Telugu language content and Live TV. Ads included.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "zee5" },
  });

  if (!provider) {
    throw new Error("ZEE5 provider not found!");
  }

  for (const plan of zee5Plans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://helpcenter.zee5.com/portal/en/kb/articles/premium-subscription-plans-12-5-2023",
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
