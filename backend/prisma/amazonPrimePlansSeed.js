
import { prisma } from "../lib/prisma.js";

const amazonPlans = [
  {
    name: "Prime Monthly",
    price: 299,
    billingPeriod: "monthly",
    durationDays: 30,
    mobileOnly: false,
  },
  {
    name: "Prime Quarterly",
    price: 599,
    billingPeriod: "quarterly",
    durationDays: 90,
    mobileOnly: false,
  },
  {
    name: "Prime Annual",
    price: 1499,
    billingPeriod: "yearly",
    durationDays: 365,
    mobileOnly: false,
  },
  {
    name: "Prime Lite Annual",
    price: 799,
    billingPeriod: "yearly",
    durationDays: 365,
    videoQuality: "HD",
    mobileOnly: false,
    notes: "Prime Video access on one registered device; includes advertisements.",
  },
];

async function main() {
  const amazon = await prisma.oTTProvider.findUnique({
    where: { slug: "amazon-prime-video" },
  });

  if (!amazon) {
    throw new Error("Amazon Prime Video provider not found!");
  }

  for (const plan of amazonPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: amazon.id,
        name: plan.name,
      },
    });

    if (existingPlan) {
      await prisma.oTTPlan.update({
        where: { id: existingPlan.id },
        data: {
          ...plan,
          sourceUrl: "https://www.amazon.in/prime",
          lastVerifiedAt: new Date(),
        },
      });
    } else {
      await prisma.oTTPlan.create({
        data: {
          ...plan,
          providerId: amazon.id,
          sourceUrl: "https://www.amazon.in/prime",
          lastVerifiedAt: new Date(),
        },
      });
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
