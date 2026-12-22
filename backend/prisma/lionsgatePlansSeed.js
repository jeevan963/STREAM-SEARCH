
import { prisma } from "../lib/prisma.js";

const lionsgatePlans = [
  {
    name: "Monthly",
    price: 149,
    billingPeriod: "monthly",
    durationDays: 30,
    mobileOnly: false,
    notes: "Lionsgate Play subscription. App Store listed price; verify current checkout price.",
  },
  {
    name: "Quarterly",
    price: 449,
    billingPeriod: "quarterly",
    durationDays: 90,
    mobileOnly: false,
    notes: "Lionsgate Play subscription. Reported India price; verify current checkout price.",
  },
  {
    name: "Annual",
    price: 999,
    billingPeriod: "yearly",
    durationDays: 365,
    mobileOnly: false,
    notes: "Lionsgate Play subscription. Reported India price; verify current checkout price.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "lionsgate-play" },
  });

  if (!provider) {
    throw new Error("Lionsgate Play provider not found!");
  }

  for (const plan of lionsgatePlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://lionsgateplay.com/",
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
