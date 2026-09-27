// Seeds the curated projects/publications from SAHIFALAR.md (sections 3.1
// and 5). Run with: bun run db:seed
import { getScriptDb } from "./scriptClient";
import { portfolioItems, professions, publications, researchProfile, researchProfileLinks, educationStages } from "./schema";

async function seed() {
  const { db, dispose } = await getScriptDb();
  try {

    const devSkills = [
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
    ];

    await db
      .insert(professions)
      .values([
        {
          slug: "developer",
          icon: "code",
          titleUz: "Full-stack dasturchi",
          titleEn: "Full-stack developer",
          titleRu: "Full-stack разработчик",
          shortDescriptionUz: "Node.js, React, TypeScript va Python asosida veb-ilovalar, Telegram botlar va mobil yechimlar.",
          shortDescriptionEn: "Web apps, Telegram bots and mobile solutions built with Node.js, React, TypeScript and Python.",
          shortDescriptionRu: "Веб-приложения, Telegram-боты и мобильные решения на Node.js, React, TypeScript и Python.",
          detailIntroUz:
            "Veb-ilovalar, Telegram botlar va mobil yechimlar yarataman — video yuklovchi botdan tortib davlat xizmati backendlari va hackathon loyihalarigacha.",
          detailIntroEn:
            "I build web applications, Telegram bots and mobile solutions — from a video-downloading bot to government-service backends and hackathon projects.",
          detailIntroRu:
            "Создаю веб-приложения, Telegram-ботов и мобильные решения — от бота для скачивания видео до бэкендов госуслуг и хакатон-проектов.",
          skillsLabelUz: "Ko'nikmalar",
          skillsLabelEn: "Skills",
          skillsLabelRu: "Навыки",
          skillsUz: devSkills,
          skillsEn: devSkills,
          skillsRu: devSkills,
          status: "published",
          sortOrder: 1,
        },
        {
          slug: "energy-audit",
          icon: "bolt",
          titleUz: "Energiya auditori",
          titleEn: "Energy auditor",
          titleRu: "Энергоаудитор",
          shortDescriptionUz: "Bino va sanoat korxonalarida energetik tekshiruv, termografiya va energiya balansi hisob-kitobi.",
          shortDescriptionEn: "Energy inspections, thermography and energy-balance calculations for buildings and industrial plants.",
          shortDescriptionRu: "Энергетические обследования, термография и расчёт энергобаланса зданий и промышленных предприятий.",
          detailIntroUz:
            "Bino va sanoat korxonalari uchun to'liq tsiklli energo audit: tekshiruv hisobotlari, termografiya va sertifikatlangan metodologiyaga asoslangan energiya tejash tavsiyalari.",
          detailIntroEn:
            "Full-cycle energy audits for buildings and industrial plants: inspection reports, thermography, and energy-saving recommendations backed by a certified methodology.",
          detailIntroRu:
            "Полный цикл энергоаудита зданий и промышленных предприятий: отчёты обследования, термография и рекомендации по энергосбережению на основе сертифицированной методологии.",
          skillsLabelUz: "Xizmatlar",
          skillsLabelEn: "Services",
          skillsLabelRu: "Услуги",
          skillsUz: ["Energetik tekshiruv va audit hisoboti", "Energiya tejash bo'yicha tavsiyalar", "Termografiya", "Energiya balansi hisob-kitobi"],
          skillsEn: ["Energy inspection & audit report", "Energy-saving recommendations", "Thermography", "Energy-balance calculation"],
          skillsRu: ["Энергетическое обследование и отчёт", "Рекомендации по энергосбережению", "Термография", "Расчёт энергобаланса"],
          noteUz:
            "Audit qilingan obyektlarning aksariyati strategik ahamiyatga ega bo'lgani sababli ularning nomi va manzili maxfiy saqlanadi; namunaviy holatlar (case study) anonimlashtirilgan shaklda taqdim etiladi.",
          noteEn:
            "Most audited facilities are strategic sites, so names and locations are kept confidential; case studies are shown in anonymised form.",
          noteRu:
            "Большинство обследованных объектов имеют стратегическое значение, поэтому их названия и адреса не разглашаются; конкретные примеры представлены в обезличенном виде.",
          status: "published",
          sortOrder: 2,
        },
        {
          slug: "researcher",
          icon: "book",
          titleUz: "Ilmiy tadqiqotchi",
          titleEn: "Researcher",
          titleRu: "Исследователь",
          shortDescriptionUz: "Elektr tarmoqlarida kuchlanish nomutanosibligi va transformatorlarning issiqlik holati bo'yicha tadqiqot.",
          shortDescriptionEn: "Research on voltage unbalance and transformer thermal behaviour in electrical distribution networks.",
          shortDescriptionRu: "Исследования несимметрии напряжения и теплового состояния трансформаторов в электрических сетях.",
          detailIntroUz:
            "Ilmiy faoliyatim elektr energetikasi va amaliy sun'iy intellekt kesishmasida: elektr tarmoqlarida kuchlanish nomutanosibligini modellashtirish va transformatorlarning issiqlik holatini bashorat qilish.",
          detailIntroEn:
            "My research sits at the intersection of power engineering and applied AI: modelling voltage unbalance and predicting transformer thermal behaviour in electrical distribution networks.",
          detailIntroRu:
            "Мои исследования — на стыке электроэнергетики и прикладного ИИ: моделирование несимметрии напряжения и прогнозирование теплового состояния трансформаторов в распределительных сетях.",
          ctaLabelUz: "To'liq ilmiy profilni ko'rish",
          ctaLabelEn: "View full research profile",
          ctaLabelRu: "Смотреть полный научный профиль",
          ctaPath: "/research",
          status: "published",
          sortOrder: 3,
        },
        {
          slug: "data-science",
          icon: "chart",
          titleUz: "Data science mutaxassisi",
          titleEn: "Data scientist",
          titleRu: "Специалист по Data Science",
          shortDescriptionUz: "Python, Pandas va SQL yordamida ma'lumotlarni tozalash, tahlil qilish va vizualizatsiya qilish.",
          shortDescriptionEn: "Cleaning, analysing and visualising data with Python, Pandas and SQL.",
          shortDescriptionRu: "Очистка, анализ и визуализация данных с помощью Python, Pandas и SQL.",
          detailIntroUz:
            "Mohir Dev'ning Data Science va Sun'iy Intellekt dasturi orqali tayyorgarlik: Python asoslari, ma'lumotlarga ishlov berish, SQL/PostgreSQL, vizualizatsiya va machine learning.",
          detailIntroEn:
            "Trained through Mohir Dev's Data Science & AI programme: Python fundamentals, data wrangling, SQL/PostgreSQL, visualisation, and machine learning.",
          detailIntroRu:
            "Подготовка по программе Data Science и ИИ от Mohir Dev: основы Python, работа с данными, SQL/PostgreSQL, визуализация и машинное обучение.",
          skillsLabelUz: "Ko'nikmalar",
          skillsLabelEn: "Skills",
          skillsLabelRu: "Навыки",
          skillsUz: ["Python", "Ma'lumotlar tahlili", "SQL / PostgreSQL", "Vizualizatsiya", "Machine learning", "Deep learning asoslari"],
          skillsEn: ["Python", "Data analysis", "SQL / PostgreSQL", "Data visualisation", "Machine learning", "Deep learning basics"],
          skillsRu: ["Python", "Анализ данных", "SQL / PostgreSQL", "Визуализация", "Machine learning", "Основы Deep learning"],
          noteUz: "Dasturdagi 5 ta amaliy loyihadan 2 tasi tugallangan va quyida portfolioda ko'rsatilgan; qolganlari jarayonda.",
          noteEn: "2 of 5 practice projects from the programme are complete and shown in the portfolio below; the rest are in progress.",
          noteRu: "2 из 5 практических проектов программы завершены и показаны в портфолио ниже; остальные в процессе.",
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
          categories: ["developer"],
          techStack: ["Node.js", "Express", "MongoDB", "Telegraf"],
          githubUrl: "https://github.com/Saidmurodjon/media-downloader-bot",
          status: "published",
          sortOrder: 1,
        },
        {
          slug: "restaurant-business-analysis",
          title: "Restaurant business analysis",
          description: "Business analysis built by extracting, cleaning and merging data from a database.",
          categories: ["data-science"],
          techStack: ["Python", "Pandas", "SQL"],
          status: "published",
          sortOrder: 2,
        },
        {
          slug: "energy-auditor",
          title: "Energy Auditor",
          description: "A system for digitising and managing energy-audit reports.",
          categories: ["energy-audit"],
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
      .onConflictDoNothing({ target: publications.title });

    await db
      .insert(researchProfile)
      .values([
        {
          introUz: "Ilmiy faoliyatim elektr energetikasi va amaliy sun'iy intellekt kesishmasida bo'lib, tarmoqlar barqarorligiga qaratilgan.",
          introEn: "My research sits at the intersection of electrical power engineering and applied AI, focused on the reliability of distribution networks.",
          introRu: "Мои исследования — на стыке электроэнергетики и прикладного ИИ, сфокусированы на надёжности распределительных сетей.",
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(researchProfileLinks)
      .values([
        {
          label: "Google Scholar",
          mono: "GS",
          href: "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en",
          tone: "accent",
          status: "published",
          sortOrder: 1,
        },
        {
          label: "ORCID",
          mono: "OR",
          href: "https://orcid.org/0009-0001-5136-5830",
          tone: "pulse",
          sub: "0009-0001-5136-5830",
          status: "published",
          sortOrder: 2,
        },
        {
          label: "Scopus",
          mono: "SC",
          href: "https://www.scopus.com/authid/detail.uri?authorId=59227849800",
          tone: "accent",
          sub: "59227849800",
          status: "published",
          sortOrder: 3,
        },
        {
          label: "Web of Science",
          mono: "WS",
          href: "https://www.webofscience.com/wos/author/record/QQC-3251-2026",
          tone: "pulse",
          sub: "QQC-3251-2026",
          status: "published",
          sortOrder: 4,
        },
      ])
      .onConflictDoNothing({ target: researchProfileLinks.label });

    await db
      .insert(educationStages)
      .values([
        {
          slug: "bachelor",
          labelUz: "Bakalavr",
          labelEn: "Bachelor's",
          labelRu: "Бакалавриат",
          descriptionUz: "Bakalavr — Farg'ona politexnika instituti (hozirgi FDTU), «Energetika (gidroenergetika)», Muhandis-energetik, 2023-yil 1-iyul, Farg'ona",
          descriptionEn: "Bachelor's — Fergana Polytechnic Institute (now FDTU), “Power Engineering (hydro power engineering)”, Energy Engineer, 1 July 2023, Fergana",
          descriptionRu: "Бакалавр — Ферганский политехнический институт (ныне FDTU), «Энергетика (гидроэнергетика)», инженер-энергетик, 1 июля 2023, Фергана",
          year: "2023",
          ongoing: false,
          status: "published",
          sortOrder: 3,
        },
        {
          slug: "master",
          labelUz: "Magistr",
          labelEn: "Master's",
          labelRu: "Магистратура",
          descriptionUz:
            "Magistr — «TIIAME» Milliy tadqiqot universiteti, «Elektr ta'minoti (tarmoqlar bo'yicha)», Muhandis-energetik, 2025-yil 20-iyun, Toshkent",
          descriptionEn:
            "Master's — “TIIAME” National Research University, “Power supply (by networks)”, Power Engineer, 20 June 2025, Tashkent",
          descriptionRu:
            "Магистр — Национальный исследовательский университет «TIIAME», «Электроснабжение (по сетям)», инженер-энергетик, 20 июня 2025, Ташкент",
          year: "2025",
          ongoing: false,
          status: "published",
          sortOrder: 4,
        },
        {
          slug: "phd",
          labelUz: "PhD izlanuvchisi",
          labelEn: "PhD candidate",
          labelRu: "Соискатель PhD",
          descriptionUz: "PhD izlanuvchisi — 05.05.01 ixtisosligi bo'yicha (davom etmoqda)",
          descriptionEn: "PhD candidate — specialty 05.05.01 (in progress)",
          descriptionRu: "Соискатель PhD — специальность 05.05.01 (в процессе)",
          year: null,
          ongoing: true,
          status: "published",
          sortOrder: 5,
        },
      ])
      .onConflictDoNothing({ target: educationStages.slug });

    console.log("Seed complete.");
  } finally {
    await dispose();
  }
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
