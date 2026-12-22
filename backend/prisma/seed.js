
import { prisma } from "../lib/prisma.js";

const providers = [
  {
    name: "Netflix",
    slug: "netflix",
    websiteUrl: "https://www.netflix.com/in/",
  },
  {
    name: "Amazon Prime Video",
    slug: "amazon-prime-video",
    websiteUrl: "https://www.primevideo.com/",
  },
  {
    name: "JioHotstar",
    slug: "jiohotstar",
    websiteUrl: "https://www.jiohotstar.com/",
  },
  {
    name: "Sony LIV",
    slug: "sony-liv",
    websiteUrl: "https://www.sonyliv.com/",
  },
  {
    name: "ZEE5",
    slug: "zee5",
    websiteUrl: "https://www.zee5.com/",
  },
  {
    name: "Sun NXT",
    slug: "sun-nxt",
    websiteUrl: "https://www.sunnxt.com/",
  },
  {
    name: "Aha",
    slug: "aha",
    websiteUrl: "https://www.aha.video/",
  },
  {
    name: "Hoichoi",
    slug: "hoichoi",
    websiteUrl: "https://www.hoichoi.tv/",
  },
  {
    name: "ETV Win",
    slug: "etv-win",
    websiteUrl: "https://www.etvwin.com/",
  },
  {
    name: "Apple TV+",
    slug: "apple-tv-plus",
    websiteUrl: "https://tv.apple.com/in",
  },
  {
    name: "Lionsgate Play",
    slug: "lionsgate-play",
    websiteUrl: "https://lionsgateplay.com/",
  },
  {
    name: "YuppTV",
    slug: "yupptv",
    websiteUrl: "https://www.yupptv.com/",
  },
];

async function main() {
  for (const provider of providers) {
    await prisma.oTTProvider.upsert({
      where: { slug: provider.slug },
      update: {
        name: provider.name,
        websiteUrl: provider.websiteUrl,
      },
      create: provider,
    });

    console.log(`Saved: ${provider.name}`);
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
