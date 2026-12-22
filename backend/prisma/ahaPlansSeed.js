
import { prisma } from "../lib/prisma.js";

const ahaPlans = [
  {
    name: "Telugu Quarterly",
    price: 199,
    billingPeriod: "quarterly",
    durationDays: 90,
    videoQuality: "Full HD",
    maxScreens: 1,
    mobileOnly: false,
    notes: "Telugu content subscription. Ad-supported. App Store listed price; verify checkout price.",
  },
  {
    name: "Annual Plan",
    price: 399,
    billingPeriod: "yearly",
    durationDays: 365,
    maxScreens: 1,
    mobileOnly: false,
    notes: "Annual subscription. App Store listed price; verify language and device benefits at checkout.",
  },
  {
    name: "Annual Premium",
    price: 699,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "Full HD",
    maxScreens: 1,
    mobileOnly: false,
    notes: "Premium annual subscription. App Store listed price; verify current benefits at checkout.",
  },
  {
    name: "Quarterly Mobile",
    price: 149,
    billingPeriod: "quarterly",
    durationDays: 90,
    videoQuality: "HD",
    maxScreens: 1,
    mobileOnly: true,
    notes: "Mobile-only subscription. App Store listed price; verify current benefits at checkout.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "aha" },
  });

  if (!provider) {
    throw new Error("aha provider not found!");
  }

  for (const plan of ahaPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.aha.video/faq.html",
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
