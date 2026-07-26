// Seeds the curated projects/publications from SAHIFALAR.md (sections 3.1
// and 5). Run with: bun run db:seed
import { getDb } from "./client";
import { portfolioItems, professions, publications } from "./schema";

async function seed() {
  const db = getDb();

  await db
    .insert(professions)
    .values([
      {
        slug: "developer",
        title: "Full-stack developer",
        shortDescription: "Web apps, Telegram bots and mobile solutions built with Node.js, React, TypeScript and Python.",
        icon: "code",
        detailIntro:
          "I build web applications, Telegram bots and mobile solutions — from a video-downloading bot to government-service backends and hackathon projects.",
        skillsLabel: "Skills",
        skills: [
          "JavaScript/TypeScript",
          "Node.js",
          "Express",
          "React",
          "Tailwind CSS",
          "Bootstrap",
          "MongoDB",
          "MySQL",
          "REST API",
          "Python",
          "Dart/Flutter",
          "Telegraf",
        ],
        status: "published",
        sortOrder: 1,
      },
      {
        slug: "energy-audit",
        title: "Energy auditor",
        shortDescription: "Energy inspections, thermography and energy-balance calculations for buildings and industrial plants.",
        icon: "bolt",
        detailIntro:
          "Full-cycle energy audits for buildings and industrial plants: inspection reports, thermography, and energy-saving recommendations backed by a certified methodology.",
        skillsLabel: "Services",
        skills: ["Energy inspection & audit report", "Energy-saving recommendations", "Thermography", "Energy-balance calculation"],
        note:
          "Most audited facilities are strategic sites, so names and locations are kept confidential; case studies are shown in anonymised form.",
        status: "published",
        sortOrder: 2,
      },
      {
        slug: "researcher",
        title: "Researcher",
        shortDescription: "Research on voltage unbalance and transformer thermal behaviour in electrical distribution networks.",
        icon: "book",
        detailIntro:
          "My research sits at the intersection of power engineering and applied AI: modelling voltage unbalance and predicting transformer thermal behaviour in electrical distribution networks.",
        ctaLabel: "View full research profile",
        ctaPath: "/research",
        status: "published",
        sortOrder: 3,
      },
      {
        slug: "data-science",
        title: "Data scientist",
        shortDescription: "Cleaning, analysing and visualising data with Python, Pandas and SQL.",
        icon: "chart",
        detailIntro:
          "Trained through Mohir Dev's Data Science & AI programme: Python fundamentals, data wrangling, SQL/PostgreSQL, visualisation, and machine learning.",
        skillsLabel: "Skills",
        skills: ["Python", "Data analysis", "SQL / PostgreSQL", "Data visualisation", "Machine learning", "Deep learning basics"],
        note: "2 of 5 practice projects from the programme are complete and shown in the portfolio below; the rest are in progress.",
        status: "published",
        sortOrder: 4,
      },
    ])
    .onConflictDoNothing({ target: professions.slug });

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
