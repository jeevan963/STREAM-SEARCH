
import { prisma } from "../lib/prisma.js";

const etvWinPlans = [
  {
    name: "Premium Monthly",
    price: 99,
    billingPeriod: "monthly",
    durationDays: 30,
    mobileOnly: false,
    notes: "Premium Telugu entertainment subscription. App Store listed price. Verify device limits and benefits.",
  },
  {
    name: "Premium Yearly",
    price: 499,
    billingPeriod: "yearly",
    durationDays: 365,
    mobileOnly: false,
    notes: "Annual Premium subscription. App Store listed price. Verify device limits and benefits.",
  },
  {
    name: "Premium Plus Monthly",
    price: 199,
    billingPeriod: "monthly",
    durationDays: 30,
    mobileOnly: false,
    notes: "Premium Plus Telugu entertainment subscription. App Store listed price. Verify device limits and benefits.",
  },
  {
    name: "Premium Plus Yearly",
    price: 699,
    billingPeriod: "yearly",
    durationDays: 365,
    mobileOnly: false,
    notes: "Annual Premium Plus subscription. App Store listed price. Verify device limits and benefits.",
  },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "etv-win" },
  });

  if (!provider) {
    throw new Error("ETV Win provider not found!");
  }

  for (const plan of etvWinPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.etvwin.com/",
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
