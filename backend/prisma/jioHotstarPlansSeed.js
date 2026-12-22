
import { prisma } from "../lib/prisma.js";

const jioHotstarPlans = [
  { name: "Mobile Monthly", price: 79, billingPeriod: "monthly", durationDays: 30, maxScreens: 1, mobileOnly: true, notes: "Ad-supported. Hollywood content requires a separate add-on." },
  { name: "Mobile Quarterly", price: 149, billingPeriod: "quarterly", durationDays: 90, maxScreens: 1, mobileOnly: true, notes: "Ad-supported. Hollywood content requires a separate add-on." },
  { name: "Mobile Annual", price: 499, billingPeriod: "yearly", durationDays: 365, maxScreens: 1, mobileOnly: true, notes: "Ad-supported. Hollywood content requires a separate add-on." },

  { name: "Super Monthly", price: 149, billingPeriod: "monthly", durationDays: 30, maxScreens: 2, mobileOnly: false, notes: "Ad-supported. Hollywood content included." },
  { name: "Super Quarterly", price: 349, billingPeriod: "quarterly", durationDays: 90, maxScreens: 2, mobileOnly: false, notes: "Ad-supported. Hollywood content included." },
  { name: "Super Annual", price: 1099, billingPeriod: "yearly", durationDays: 365, maxScreens: 2, mobileOnly: false, notes: "Ad-supported. Hollywood content included." },

  { name: "Premium Monthly", price: 299, billingPeriod: "monthly", durationDays: 30, maxScreens: 4, mobileOnly: false, notes: "Ad-free entertainment except live sports and other live shows." },
  { name: "Premium Quarterly", price: 699, billingPeriod: "quarterly", durationDays: 90, maxScreens: 4, mobileOnly: false, notes: "Ad-free entertainment except live sports and other live shows." },
  { name: "Premium Annual", price: 2199, billingPeriod: "yearly", durationDays: 365, maxScreens: 4, mobileOnly: false, notes: "Ad-free entertainment except live sports and other live shows." },
];

async function main() {
  const provider = await prisma.oTTProvider.findUnique({
    where: { slug: "jiohotstar" },
  });

  if (!provider) {
    throw new Error("JioHotstar provider not found!");
  }

  for (const plan of jioHotstarPlans) {
    const existingPlan = await prisma.oTTPlan.findFirst({
      where: {
        providerId: provider.id,
        name: plan.name,
      },
    });

    const data = {
      ...plan,
      providerId: provider.id,
      sourceUrl: "https://www.jiostar.com/news/jiohotstar-introduces-monthly-plans-across-tiers-giving-viewers-more-choice-in-how-they-watch-their-favourite-entertainment/",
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
