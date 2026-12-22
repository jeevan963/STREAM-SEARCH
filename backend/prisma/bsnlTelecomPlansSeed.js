
import { prisma } from "../lib/prisma.js";

async function main() {
  const operator = await prisma.telecomOperator.findUnique({
    where: { slug: "bsnl" },
  });

  if (!operator) {
    throw new Error("BSNL operator not found.");
  }

  const plans = [
    {
      name: "BSNL Fibre/AirFibre Max OTT",
      price: 999,
      validityDays: 30,
      circle: "Telangana",
      connectionType: "FTTH",
      dataAllowance:
        "Up to 200 Mbps; 5000 GB FUP; up to 10 Mbps thereafter; 10 OTT tokens",
      callingDetails: "Unlimited voice calls",
      smsDetails: null,
    },
    {
      name: "BSNL Fibre/AirFibre Super Max OTT",
      price: 1199,
      validityDays: 30,
      circle: "Telangana",
      connectionType: "FTTH",
      dataAllowance:
        "Up to 200 Mbps; 5000 GB FUP; up to 10 Mbps thereafter; 30 OTT tokens",
      callingDetails: "Unlimited voice calls",
      smsDetails: null,
    },
  ];

  for (const item of plans) {
    const existing = await prisma.telecomPlan.findFirst({
      where: {
        operatorId: operator.id,
        name: item.name,
        circle: item.circle,
      },
    });

    const data = {
      ...item,
      operatorId: operator.id,
      sourceUrl: "https://cinemaplus.bsnl.in/",
      lastVerifiedAt: new Date(),
    };

    if (existing) {
      await prisma.telecomPlan.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.telecomPlan.create({ data });
    }

    console.log(`Saved BSNL plan: ${item.name}`);
  }

  console.log("BSNL broadband plans saved successfully!");
}

main()
  .catch((error) => {
    console.error("BSNL seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
