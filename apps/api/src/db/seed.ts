// Seeds the curated projects/publications from SAHIFALAR.md (sections 3.1
// and 5). Run with: bun run db:seed
import { getDb } from "./client";
import { portfolioItems, publications } from "./schema";

async function seed() {
  const db = getDb();

  await db
    .insert(portfolioItems)
    .values([
      {
        slug: "media-downloader-bot",
        title: "media-downloader-bot",
        description: "A Telegram bot that downloads videos from Instagram and TikTok.",
        category: "developer",
        techStack: ["Node.js", "Express", "MongoDB", "Telegraf"],
        githubUrl: "https://github.com/Saidmurodjon/media-downloader-bot",
        status: "published",
        sortOrder: 1,
      },
      {
        slug: "restaurant-business-analysis",
        title: "Restaurant business analysis",
        description: "Business analysis built by extracting, cleaning and merging data from a database.",
        category: "data-science",
        techStack: ["Python", "Pandas", "SQL"],
        status: "published",
        sortOrder: 2,
      },
      {
        slug: "energy-auditor",
        title: "Energy Auditor",
        description: "A system for digitising and managing energy-audit reports.",
        category: "energy-audit",
        techStack: ["TypeScript"],
        status: "published",
        sortOrder: 3,
      },
    ])
    .onConflictDoNothing({ target: portfolioItems.slug });

  await db
    .insert(publications)
    .values([
      {
        title: "Development of an algorithm for identifying asymmetric processes in electric distribution networks",
        authors: "D. Yusupov, A. Muminov, O. Kutbidinov, M. Anorboyev, S. Khamdamov",
        venue: "ICTEA: International Conference on Thermal Engineering",
        year: 2024,
        citationCount: 4,
        sortOrder: 1,
      },
      {
        title: "Modeling and predicting the thermal state of a transformer through an adaptive intelligent approach",
        authors: "M. Mukhammadjonov, Y. Dilmurod, O. Kutbidinov, K. Saidmurodjon, et al.",
        venue: "Vibroengineering Procedia",
        year: 2025,
        citationCount: 2,
        sortOrder: 2,
      },
      {
        title: "Simulation model for determining the voltage unbalance coefficient in distribution electrical networks",
        authors: "I. D. Turdalievich",
        venue: "Молодой учёный (Young Scientist)",
        year: 2025,
        citationCount: 0,
        sortOrder: 3,
      },
    ])
    .onConflictDoNothing();

  console.log("Seed complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
