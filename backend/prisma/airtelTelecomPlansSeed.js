
import { prisma } from "../lib/prisma.js";

async function main() {
  const operator = await prisma.telecomOperator.findUnique({
    where: { slug: "airtel" },
  });

  if (!operator) {
    throw new Error("Airtel operator not found. Seed operators first.");
  }
  // Remove discontinued Airtel ₹549 plan and its OTT benefit links.
const removedPlan = await prisma.telecomPlan.deleteMany({
  where: {
    operatorId: operator.id,
    name: "Airtel JioHotstar 3 Months Recharge",
  },
});

console.log(
  `Removed discontinued Airtel ₹549 plan: ${removedPlan.count}`
);
const plans = [
  {
    name: "Airtel Netflix + OTT Data Pack",
    price: 279,
    validityDays: 30,
    connectionType: "MOBILE_ADD_ON",
    dataAllowance: "1 GB data",
    callingDetails: "No calling included. Requires an active Airtel base plan.",
    smsDetails: null,
    notes: "Content-only pack. OTT subscriptions valid for one month.",
    sourceUrl:
      "https://www.airtel.in/press-release/05-2025/airtel-introduces-indias-first-all-in-one-ott-entertainment-packs-for-prepaid-users",
    benefits: [
      { name: "Netflix", tier: "Basic", validityDays: 30 },
      { name: "JioHotstar", tier: "Super", validityDays: 30 },
      { name: "ZEE5", tier: "Premium", validityDays: 30 },
    ],
  },
  {
    name: "Airtel Netflix + OTT Recharge",
    price: 598,
    validityDays: 28,
    connectionType: "MOBILE",
    dataAllowance: "2 GB per day",
    callingDetails: "Unlimited voice calls",
    smsDetails: null,
    notes: "OTT subscriptions included with the prepaid recharge.",
    sourceUrl:
      "https://www.airtel.in/press-release/05-2025/airtel-introduces-indias-first-all-in-one-ott-entertainment-packs-for-prepaid-users",
    benefits: [
      { name: "Netflix", tier: "Basic", validityDays: 28 },
      { name: "JioHotstar", tier: "Super", validityDays: 28 },
      { name: "ZEE5", tier: "Premium", validityDays: 28 },
    ],
  },
  {
    name: "Airtel JioHotstar Recharge",
    price: 449,
    validityDays: 28,
    connectionType: "MOBILE",
    dataAllowance: "4 GB per day",
    callingDetails: "Unlimited voice calls",
    smsDetails: null,
    notes: "Also includes Apple Music promotional access; excluded from OTT benefits.",
    sourceUrl: "https://www.airtel.in/hotstar-subscription-pack",
    benefits: [
      { name: "JioHotstar", tier: "Mobile", validityDays: 28 },
    ],
  },

{
  name: "Airtel Amazon Prime Lite Recharge",
  price: 838,
  validityDays: 56,
  connectionType: "MOBILE",
  dataAllowance: "3 GB per day",
  callingDetails: "Unlimited local, STD and roaming calls",
  smsDetails: null,
  notes: "Amazon Prime Lite membership included for 56 days.",
  sourceUrl: "https://www.airtel.in/offers/amazon-prime-membership",
  benefits: [
    {
      name: "Amazon Prime Video",
      tier: "Lite",
      validityDays: 56,
    },
  ],
},

{
  name: "Airtel JioHotstar 3 Months 84 Days Recharge",
  price: 979,
  validityDays: 84,
  connectionType: "MOBILE",
  dataAllowance: "2 GB per day",
  callingDetails: "Unlimited local, STD and roaming calls",
  smsDetails: null,
  notes: "JioHotstar Mobile subscription lasts 90 days.",
  sourceUrl: "https://www.airtel.in/hotstar-subscription-pack",
  benefits: [
    {
      name: "JioHotstar",
      tier: "Mobile",
      validityDays: 90,
    },
  ],
},

{
  name: "Airtel Amazon Prime Lite 84 Days Recharge",
  price: 1199,
  validityDays: 84,
  connectionType: "MOBILE",
  dataAllowance: "2.5 GB per day + unlimited 5G",
  callingDetails: "Unlimited local, STD and roaming calls",
  smsDetails: null,
  notes: "Amazon Prime Lite membership included for 84 days. Xstream Play excluded.",
  sourceUrl: "https://www.airtel.in/recharge-online/",
  benefits: [
    {
      name: "Amazon Prime Video",
      tier: "Lite",
      validityDays: 84,
    },
  ],
},

{
  name: "Airtel Netflix + JioHotstar 84 Days Recharge",
  price: 1729,
  validityDays: 84,
  connectionType: "MOBILE",
  dataAllowance: "2 GB per day",
  callingDetails: "Unlimited local, STD and roaming calls",
  smsDetails: null,
  notes: "Netflix Basic and JioHotstar Super included. Xstream Play and its catalogue excluded.",
  sourceUrl: "https://www.airtel.in/recharge/prepaid",
  benefits: [
    {
      name: "Netflix",
      tier: "Basic",
      validityDays: 84,
    },
    {
      name: "JioHotstar",
      tier: "Super",
      validityDays: 84,
    },
  ],
},

{
  name: "Airtel Netflix Basic 84 Days Recharge",
  price: 1798,
  validityDays: 84,
  connectionType: "MOBILE",
  dataAllowance: "3 GB per day + unlimited 5G",
  callingDetails: "Unlimited local, STD and roaming calls",
  smsDetails: null,
  notes: "Netflix Basic subscription included for 84 days.",
  sourceUrl: "https://www.airtel.in/mobile/terms-conditions",
  benefits: [
    {
      name: "Netflix",
      tier: "Basic",
      validityDays: 84,
    },
  ],
},

];


  for (const item of plans) {
    const { benefits, ...planData } = item;

    let plan = await prisma.telecomPlan.findFirst({
      where: {
        operatorId: operator.id,
        name: item.name,
      },
    });

    if (plan) {
      plan = await prisma.telecomPlan.update({
        where: { id: plan.id },
        data: {
          ...planData,
          operatorId: operator.id,
          lastVerifiedAt: new Date(),
        },
      });
    } else {
      plan = await prisma.telecomPlan.create({
        data: {
          ...planData,
          operatorId: operator.id,
          lastVerifiedAt: new Date(),
        },
      });
    }

    console.log(`Saved Airtel plan: ${plan.name}`);

    for (const benefit of benefits) {
      const provider = await prisma.oTTProvider.findFirst({
        where: {
          name: {
            equals: benefit.name,
            mode: "insensitive",
          },
        },
      });

      if (!provider) {
        console.log(`Provider not found: ${benefit.name}`);
        continue;
      }

      await prisma.planOTTBenefit.upsert({
        where: {
          telecomPlanId_ottProviderId: {
            telecomPlanId: plan.id,
            ottProviderId: provider.id,
          },
        },
        update: {
          includedTier: benefit.tier,
          validityDays: benefit.validityDays,
          benefitDetails: `Airtel pack includes ${benefit.tier} subscription.`,
          mobileOnly: false,
        },
        create: {
          telecomPlanId: plan.id,
          ottProviderId: provider.id,
          includedTier: benefit.tier,
          validityDays: benefit.validityDays,
          benefitDetails: `Airtel pack includes ${benefit.tier} subscription.`,
          mobileOnly: false,
        },
      });

      console.log(`  Linked OTT: ${provider.name} (${benefit.tier})`);
    }
  }
}

main()
  .catch((error) => {
    console.error("Airtel seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
