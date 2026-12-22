
import { prisma } from "../lib/prisma.js";

//Netflix Plans details
const netflixPlans = [
  {
    name: "Mobile",
    price: 149,
    billingPeriod: "monthly",
    videoQuality: "480p",
    maxScreens: 1,
    mobileOnly: true,
  },
  {
    name: "Basic",
    price: 199,
    billingPeriod: "monthly",
    videoQuality: "720p",
    maxScreens: 1,
    mobileOnly: false,
  },
  {
    name: "Standard",
    price: 499,
    billingPeriod: "monthly",
    videoQuality: "1080p",
    maxScreens: 2,
    mobileOnly: false,
  },
  {
    name: "Premium",
    price: 649,
    billingPeriod: "monthly",
    videoQuality: "4K + HDR",
    maxScreens: 4,
    mobileOnly: false,
  },
];

async function main() {
  const netflix = await prisma.oTTProvider.findUnique({
    where: { slug: "netflix" },
  });

  if (!netflix) {
    throw new Error("Netflix provider not found!");
  }

  for (const plan of netflixPlans) {
    await prisma.oTTPlan.create({
      data: {
        ...plan,
        providerId: netflix.id,
        sourceUrl: "https://help.netflix.com/en/node/24926",
        lastVerifiedAt: new Date(),
      },
    });

    console.log(`Added Netflix plan: ${plan.name}`);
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
