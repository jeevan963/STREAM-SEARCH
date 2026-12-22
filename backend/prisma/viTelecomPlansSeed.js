
import { prisma } from "../lib/prisma.js";

async function main() {
  const operator = await prisma.telecomOperator.findUnique({
    where: { slug: "vi" },
  });

  if (!operator) {
    throw new Error("Vi operator not found. Seed operators first.");
  }

  const sourceUrl =
    "https://www.myvi.in/prepaid/online-mobile-recharge";

  const plans = [
    {
      name: "Vi Sony LIV Mobile Data Pack",
      price: 95,
      connectionType: "MOBILE_ADD_ON",
      validityDays: 14,
      dataAllowance: "4 GB total",
      benefits: [
        { provider: "Sony LIV", tier: "Mobile", days: 28 },
      ],
    },
    {
      name: "Vi OTT Add-on",
      price: 248,
      connectionType: "MOBILE_ADD_ON",
      validityDays: 30,
      dataAllowance: "6 GB total",
      callingDetails: "No calling included. Add-on pack.",
      benefits: [
        { provider: "JioHotstar", days: null },
        { provider: "ZEE5", days: null },
        { provider: "Sony LIV", days: null },
        { provider: "Lionsgate Play", days: null },
      ],
      notes: "Independent OTT app subscriptions.",
    },
    {
      name: "Vi JioHotstar Cricket Add-on",
      price: 101,
      connectionType: "MOBILE_ADD_ON",
      validityDays: 30,
      dataAllowance: "5 GB total",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 28 },
      ],
    },
    {
      name: "Vi JioHotstar Recharge",
      price: 419,
      connectionType: "MOBILE",
      validityDays: 28,
      dataAllowance: "Unlimited data",
      smsDetails: "100 SMS per day",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 28 },
      ],
    },
    {
      name: "Vi Amazon Prime Lite Annual Recharge",
      price: 4999,
      connectionType: "MOBILE",
      validityDays: 365,
      dataAllowance: "2 GB/day",
      benefits: [
        {
          provider: "Amazon Prime Video",
          tier: "Prime Lite",
          days: 365,
          notes: "Prime Video on TV and mobile, up to 720p.",
        },
      ],
    },
    {
      name: "Vi JioHotstar Annual Recharge",
      price: 3699,
      connectionType: "MOBILE",
      validityDays: 365,
      dataAllowance: "2 GB/day",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 365 },
      ],
    },
    {
      name: "Vi JioHotstar and Prime Lite Annual Recharge",
      price: 3999,
      connectionType: "MOBILE",
      validityDays: 365,
      dataAllowance: "2 GB/day",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 365 },
        {
          provider: "Amazon Prime Video",
          tier: "Prime Lite",
          days: 365,
          notes: "Prime Video on TV and mobile, up to 720p.",
        },
      ],
    },
    {
      name: "Vi Netflix Basic 84 Days Recharge",
      price: 1599,
      connectionType: "MOBILE",
      validityDays: 84,
      dataAllowance: "Unlimited data",
      benefits: [
        {
          provider: "Netflix",
          tier: "Basic (TV + Mobile)",
          days: 84,
        },
      ],
    },
    {
      name: "Vi Netflix Basic 70 Days Recharge",
      price: 1198,
      connectionType: "MOBILE",
      validityDays: 70,
      dataAllowance: "2 GB/day",
      benefits: [
        {
          provider: "Netflix",
          tier: "Basic (TV + Mobile)",
          days: 70,
        },
      ],
    },
    {
      name: "Vi Amazon Prime Lite 84 Days Recharge",
      price: 996,
      connectionType: "MOBILE",
      validityDays: 84,
      dataAllowance: "2 GB/day",
      benefits: [
        {
          provider: "Amazon Prime Video",
          tier: "Prime Lite",
          days: 84,
          notes: "Prime Video on TV and mobile, up to 720p.",
        },
      ],
    },
    {
      name: "Vi JioHotstar 84 Days Recharge",
      price: 994,
      connectionType: "MOBILE",
      validityDays: 84,
      dataAllowance: "2 GB/day",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 84 },
      ],
    },
    {
      name: "Vi Amazon Prime Lite 56 Days Recharge",
      price: 696,
      connectionType: "MOBILE",
      validityDays: 56,
      dataAllowance: "2 GB/day",
      benefits: [
        {
          provider: "Amazon Prime Video",
          tier: "Prime Lite",
          days: 56,
          notes: "Prime Video on TV and mobile, up to 720p.",
        },
      ],
    },
    {
      name: "Vi Sony LIV ZEE5 Lionsgate Data Pack",
      price: 154,
      connectionType: "MOBILE_ADD_ON",
      validityDays: 30,
      dataAllowance: "2 GB total",
      benefits: [
        { provider: "Sony LIV", days: 30 },
        { provider: "ZEE5", days: 30 },
        { provider: "Lionsgate Play", days: 30 },
      ],
    },
    {
      name: "Vi Sony LIV Mobile 28 Days Recharge",
      price: 408,
      connectionType: "MOBILE",
      validityDays: 28,
      dataAllowance: "Unlimited data",
      benefits: [
        { provider: "Sony LIV", tier: "Mobile", days: 28 },
      ],
    },
    {
      name: "Vi JioHotstar 28 Days Recharge",
      price: 239,
      connectionType: "MOBILE",
      validityDays: 28,
      dataAllowance: "2 GB/day",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 28 },
      ],
    },
    {
      name: "Vi JioHotstar Data Add-on",
      price: 169,
      connectionType: "MOBILE_ADD_ON",
      validityDays: 90,
      dataAllowance: "8 GB total",
      benefits: [
        { provider: "JioHotstar", tier: "Mobile", days: 84 },
      ],
    },
    {
      name: "Vi Sony LIV Mobile 84 Days Recharge",
      price: 998,
      connectionType: "MOBILE",
      validityDays: 84,
      dataAllowance: "2 GB/day",
      benefits: [
        { provider: "Sony LIV", tier: "Mobile", days: 84 },
      ],
    },
    {
  name: "Vi JioHotstar and Spotify Recharge",
  price: 435,
  connectionType: "MOBILE",
  validityDays: 28,
  dataAllowance: "Unlimited data",
  callingDetails: "Unlimited calls",
  smsDetails: "100 SMS per day",
  benefits: [
    {
      provider: "JioHotstar",
      tier: "Mobile",
      days: 28,
    },
  ],
},
    {
      name: "Vi OTT Data Add-on",
      price: 230,
      connectionType: "MOBILE_ADD_ON",
      validityDays: 28,
      dataAllowance: "30 GB total",
      smsDetails: "No outgoing SMS included.",
      benefits: [
        {
          provider: "JioHotstar",
          days: 28,
          notes: "OTT validity assumed to match pack validity; not explicitly specified by Vi.",
        },
        {
          provider: "ZEE5",
          days: 28,
          notes: "OTT validity assumed to match pack validity; not explicitly specified by Vi.",
        },
        {
          provider: "Sony LIV",
          days: 28,
          notes: "OTT validity assumed to match pack validity; not explicitly specified by Vi.",
        },
      ],
      notes: "Data add-on. No service validity included.",
    },
  ];

  for (const item of plans) {
    const { benefits, ...planData } = item;

    // Match existing plans by name or price to avoid duplicates.
    let plan = await prisma.telecomPlan.findFirst({
      where: {
        operatorId: operator.id,
        OR: [
          { name: item.name },
          { price: item.price },
        ],
      },
    });

    const data = {
      ...planData,
      operatorId: operator.id,
      circle: null,
      sourceUrl,
      lastVerifiedAt: new Date(),
    };

    if (plan) {
      plan = await prisma.telecomPlan.update({
        where: { id: plan.id },
        data,
      });
    } else {
      plan = await prisma.telecomPlan.create({
        data,
      });
    }

    console.log(`Saved Vi plan: ₹${item.price}`);

    const linkedProviderIds = [];

    for (const benefit of benefits) {
      const provider = await prisma.oTTProvider.findFirst({
        where: {
          name: {
            equals: benefit.provider,
            mode: "insensitive",
          },
        },
      });

      if (!provider) {
        throw new Error(
          `OTT provider not found: ${benefit.provider}. Seed OTT providers first.`
        );
      }

      linkedProviderIds.push(provider.id);

      await prisma.planOTTBenefit.upsert({
        where: {
          telecomPlanId_ottProviderId: {
            telecomPlanId: plan.id,
            ottProviderId: provider.id,
          },
        },
        update: {
          includedTier: benefit.tier ?? null,
          validityDays: benefit.days,
          benefitDetails:
            "Independent OTT app subscription included with Vi plan.",
          notes: benefit.notes ?? null,
        },
        create: {
          telecomPlanId: plan.id,
          ottProviderId: provider.id,
          includedTier: benefit.tier ?? null,
          validityDays: benefit.days,
          benefitDetails:
            "Independent OTT app subscription included with Vi plan.",
          notes: benefit.notes ?? null,
        },
      });

      console.log(`  Linked OTT: ${benefit.provider}`);
    }

    // Remove outdated OTT links from an updated plan.
    await prisma.planOTTBenefit.deleteMany({
      where: {
        telecomPlanId: plan.id,
        ottProviderId: {
          notIn: linkedProviderIds,
        },
      },
    });
  }

  console.log("\nAll 18 Vi plans saved successfully!");
}

main()
  .catch((error) => {
    console.error("Vi seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
