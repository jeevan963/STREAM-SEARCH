
import { prisma } from "../lib/prisma.js";

const operators = [
  {
    name: "Jio",
    slug: "jio",
    websiteUrl: "https://www.jio.com/",
  },
  {
    name: "Airtel",
    slug: "airtel",
    websiteUrl: "https://www.airtel.in/",
  },
  {
    name: "Vi",
    slug: "vi",
    websiteUrl: "https://www.myvi.in/",
  },
  {
    name: "BSNL",
    slug: "bsnl",
    websiteUrl: "https://www.bsnl.co.in/",
  },
];

async function main() {
  for (const operator of operators) {
    await prisma.telecomOperator.upsert({
      where: { slug: operator.slug },
      update: operator,
      create: operator,
    });

    console.log(`Saved operator: ${operator.name}`);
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
