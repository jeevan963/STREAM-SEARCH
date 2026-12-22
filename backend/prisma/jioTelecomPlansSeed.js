
import { prisma } from "../lib/prisma.js";

const JIO_CATALOGUE =
  "https://www.jio.com/selfcare/plans/mobility/prepaid-plans-list/";

const JIO_OTT_FAQ =
  "https://www.jio.com/help/faq/mobile/ott-subscriptions/";

const plans = [
  {
    name: "Jio OTT Pass",
    price: 200,
    validityDays: 28,
    connectionType: "MOBILE_ADD_ON",
    dataAllowance: "30 GB high-speed data",
    callingDetails: "No voice calling. Requires an active base plan.",
    smsDetails: "SMS benefits not included.",
    sourceUrl: JIO_OTT_FAQ,
    notes: "Monthly OTT Pass. Includes access to 15 premium OTT services.",
    benefits: [
  ["JioHotstar", "Mobile + Hollywood", "Independent JioHotstar subscription.", true, 28],
  ["Amazon Prime Video", "Mobile Edition", "Independent Prime Video Mobile Edition subscription.", true, 28],
],
  },
  {
    name: "Jio ₹149 JioHotstar Data Pack",
    price: 149,
    validityDays: 30,
    connectionType: "MOBILE_ADD_ON",
    dataAllowance: "10 GB",
    sourceUrl: JIO_CATALOGUE,
    notes: "MyJio app confirms JioHotstar Mobile access for 90 days. Recharge validity and OTT validity are separate.",
    benefits: [
      ["JioHotstar", "Mobile", "90-day JioHotstar Mobile benefit confirmed in MyJio app.", true, 90],
    ],
  },
  {
    name: "Jio ₹399 Entertainment Upgrade",
    price: 399,
    validityDays: 28,
    dataAllowance: "2.5 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio's published offer terms describe JioHotstar Mobile + Hollywood, FanCode through JioTV and JioGames Mobile. The Hotstar offer page currently says closed for new subscriptions; confirm eligibility in MyJio.",
    benefits: [
      ["JioHotstar", "Mobile + Hollywood", "Three-month JioHotstar offer, subject to eligibility and offer terms.", true, 90],
    ],
  },
  {
    name: "Jio ₹445 10 OTT Plan",
    price: 445,
    validityDays: 28,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio catalogue advertises 9 additional OTT benefits. Exact provider names need verification.",
    benefits: [
  ["JioHotstar", "Mobile", "Independent subscription; aggregator benefits excluded.", true, 28],
],
  },
  {
    name: "Jio ₹450 Entertainment Plan",
    price: 450,
    validityDays: 36,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio catalogue advertises JioHotstar, Canva Pro Lite and 2 additional OTT benefits. Verify exact entitlements.",
    benefits: [
  ["JioHotstar", "Mobile", "Independent subscription; aggregator benefits excluded.", true, 90],]
  },
  {
    name: "Jio ₹500 Mega Content Plan",
    price: 500,
    validityDays: 28,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Includes YouTube Premium, Amazon Prime Video Mobile Edition, JioHotstar Mobile + Hollywood and JioGames Mobile. Additional OTT content is accessible through JioTV.",
    benefits: [
  ["Amazon Prime Video", "Mobile Edition", "Independent Prime Video Mobile Edition subscription.", true, 28],
  ["JioHotstar", "Mobile + Hollywood", "Independent JioHotstar Mobile subscription with Hollywood content.", true, 28],
],
  },
  {
    name: "Jio Quarterly OTT Pass",
    price: 550,
    validityDays: 84,
    connectionType: "MOBILE_ADD_ON",
    dataAllowance: "90 GB",
    callingDetails: "No voice calling. Requires an eligible active base plan.",
    sourceUrl: JIO_OTT_FAQ,
    notes: "Quarterly OTT Pass. Requires an active 3-month or annual base plan, excluding voice-only plans.",
    benefits: [
  ["JioHotstar", "Mobile + Hollywood", "Independent JioHotstar Mobile subscription with Hollywood content.", true, 84],
  ["Amazon Prime Video", "Prime Lite", "Independent Amazon Prime Lite subscription.", false, 84],
],
  },
  {
    name: "Jio ₹899 JioHotstar Plan",
    price: 899,
    validityDays: 90,
    dataAllowance: "2 GB/day + 20 GB additional data + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio catalogue advertises JioHotstar, Canva Pro Lite and 2 additional OTT benefits. Verify exact OTT entitlements.",
    benefits: [
  ["JioHotstar", "Mobile", "Independent subscription; aggregator benefits excluded.", true, 90],
],
  },
  {
    name: "Jio ₹949 JioHotstar Plan",
    price: 949,
    validityDays: 84,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio catalogue labels this plan JioHotstar Mobile Included. Verify the exact subscription terms.",
    benefits: [
      ["JioHotstar", "Mobile", "JioHotstar Mobile benefit advertised in Jio catalogue.", true, 84],
    ],
  },
  {
    name: "Jio ₹999 JioHotstar Plan",
    price: 999,
    validityDays: 98,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio catalogue advertises JioHotstar, Canva Pro Lite and 2 additional OTT benefits. Verify exact OTT entitlements.",
    benefits: [
  ["JioHotstar", "Mobile", "Independent subscription; aggregator benefits excluded.", true, 90],
],
  },
  {
    name: "Jio ₹1029 Amazon Prime Plan",
    price: 1029,
    validityDays: 84,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Amazon Prime included with 2 additional OTT benefits. Confirm the exact Prime membership tier.",
    benefits: [
  ["JioHotstar", "Mobile", "Independent subscription; aggregator benefits excluded.", true, 84],
  ["Amazon Prime Video", "Lite", "Independent Prime Video Lite subscription.", false, 84],
],
  },
  {
    name: "Jio ₹1049 Entertainment Plan",
    price: 1049,
    validityDays: 84,
    dataAllowance: "2 GB/day + unlimited 5G where eligible",
    callingDetails: "Unlimited voice calls",
    smsDetails: "100 SMS/day",
    sourceUrl: JIO_CATALOGUE,
    notes: "Jio catalogue advertises 2 additional OTT benefits. SonyLIV and ZEE5 mapping needs confirmation before linking.",
    benefits: [
  ["JioHotstar", "Mobile", "Independent subscription; aggregator benefits excluded.", true, 84],
],
  },
  {
    name: "Jio Annual OTT Pass",
    price: 2000,
    validityDays: 365,
    connectionType: "MOBILE_ADD_ON",
    dataAllowance: "365 GB",
    callingDetails: "No voice calling. Requires an eligible active annual base plan.",
    sourceUrl: JIO_OTT_FAQ,
    notes: "Annual OTT Pass. Requires an active annual base plan, excluding voice-only plans.",
    benefits: [
  ["JioHotstar", "Mobile + Hollywood", "Independent JioHotstar Mobile subscription with Hollywood content.", true, 365],
  ["Amazon Prime Video", "Prime Lite", "Independent Amazon Prime Lite subscription.", false, 365],
],
  },
];

async function main() {
  const operator = await prisma.telecomOperator.findUnique({
    where: { slug: "jio" },
  });

  if (!operator) {
    throw new Error("Jio operator not found. Seed operators first.");
  }

  const providers = await prisma.oTTProvider.findMany();

  const providerMap = new Map(
    providers.map((provider) => [
      provider.name.toLowerCase(),
      provider,
    ])
  );

  for (const item of plans) {
    const {
      benefits,
      notes,
      ...planFields
    } = item;

    const existing = await prisma.telecomPlan.findFirst({
      where: {
        operatorId: operator.id,
        name: item.name,
      },
    });

    const plan = existing
      ? await prisma.telecomPlan.update({
          where: { id: existing.id },
          data: {
            ...planFields,
            notes,
          },
        })
      : await prisma.telecomPlan.create({
          data: {
            ...planFields,
            operatorId: operator.id,
            notes,
          },
        });

    // Replace only this plan's benefit links.
    await prisma.planOTTBenefit.deleteMany({
      where: { telecomPlanId: plan.id },
    });

    for (const [
      providerName,
      tier,
      details,
      mobileOnly,
      ottValidity,
    ] of benefits) {
      const provider = providerMap.get(providerName.toLowerCase());

      if (!provider) {
        console.warn(`Provider not found: ${providerName}`);
        continue;
      }

      await prisma.planOTTBenefit.create({
        data: {
          telecomPlanId: plan.id,
          ottProviderId: provider.id,
          includedTier: tier,
          benefitDetails: details,
          mobileOnly,
          validityDays: ottValidity,
          notes: "Check provider activation and access method before launch.",
        },
      });

      console.log(`  Linked ${provider.name} to ₹${plan.price}`);
    }

    console.log(`Saved Jio plan: ₹${plan.price} - ${plan.name}`);
  }

  console.log(`\nSuccessfully processed ${plans.length} Jio plans.`);
}

main()
  .catch((error) => {
    console.error("Jio telecom seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
