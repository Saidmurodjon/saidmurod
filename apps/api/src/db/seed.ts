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
          shortDescriptionUz: "Node.js, React, TypeScript va Python'da veb-ilovalar, Telegram botlar va mobil ilovalar.",
          shortDescriptionEn: "Web apps, Telegram bots and mobile apps in Node.js, React, TypeScript and Python.",
          shortDescriptionRu: "Веб-приложения, Telegram-боты и мобильные приложения на Node.js, React, TypeScript и Python.",
          detailIntroUz:
            "Veb-ilovalar, Telegram botlar va mobil ilovalar yozaman. Qilgan ishlarim orasida video yuklovchi bot, davlat xizmatlari uchun backend va hackathon loyihalari bor.",
          detailIntroEn:
            "I write web apps, Telegram bots and mobile apps. My work includes a video-downloading bot, backends for government services and hackathon projects.",
          detailIntroRu:
            "Пишу веб-приложения, Telegram-ботов и мобильные приложения. Среди моих работ бот для скачивания видео, бэкенды для госуслуг и проекты с хакатонов.",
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
            "Bino va sanoat korxonalarida energo audit o'tkazaman: obyektni ko'rikdan o'tkazaman, termografiya qilaman, energiya balansini hisoblayman va tejash choralari yozilgan hisobot topshiraman.",
          detailIntroEn:
            "I audit buildings and industrial plants: I inspect the site, do the thermography, calculate the energy balance and deliver a report with energy-saving measures.",
          detailIntroRu:
            "Провожу энергоаудит зданий и промышленных предприятий: обследую объект, делаю термографию, считаю энергобаланс и сдаю отчёт с мерами по экономии энергии.",
          skillsLabelUz: "Xizmatlar",
          skillsLabelEn: "Services",
          skillsLabelRu: "Услуги",
          skillsUz: ["Energetik tekshiruv va audit hisoboti", "Energiya tejash bo'yicha tavsiyalar", "Termografiya", "Energiya balansi hisob-kitobi"],
          skillsEn: ["Energy inspection & audit report", "Energy-saving recommendations", "Thermography", "Energy-balance calculation"],
          skillsRu: ["Энергетическое обследование и отчёт", "Рекомендации по энергосбережению", "Термография", "Расчёт энергобаланса"],
          noteUz:
            "Audit qilingan obyektlarning ko'pi strategik ahamiyatga ega, shuning uchun nomi va manzilini oshkor qilmayman.",
          noteEn:
            "Most of the sites I have audited are strategic, so I don't disclose their names or locations.",
          noteRu:
            "Большинство обследованных объектов стратегические, поэтому их названия и адреса я не разглашаю.",
          status: "published",
          sortOrder: 2,
        },
        {
          slug: "researcher",
          icon: "book",
          titleUz: "Ilmiy tadqiqotchi",
          titleEn: "Researcher",
          titleRu: "Исследователь",
          shortDescriptionUz: "Elektr ta'minoti ishonchliligi, qayta tiklanuvchi energiya manbalari va elektr tarmoqlari xavfsizligi bo'yicha tadqiqotlar.",
          shortDescriptionEn: "Research on power supply reliability, renewable energy and the security of electrical grids.",
          shortDescriptionRu: "Исследования надёжности электроснабжения, возобновляемых источников энергии и безопасности электросетей.",
          detailIntroUz:
            "Elektr ta'minoti ishonchliligi, qayta tiklanuvchi energiya manbalari va elektr tarmoqlari xavfsizligini tadqiq qilaman. Nashrlarim kuchlanish nomutanosibligi va transformatorlarning issiqlik holati haqida.",
          detailIntroEn:
            "I research power supply reliability, renewable energy and the security of electrical grids. My publications cover voltage unbalance and transformer heating.",
          detailIntroRu:
            "Исследую надёжность электроснабжения, возобновляемые источники энергии и безопасность электросетей. Мои публикации посвящены несимметрии напряжения и нагреву трансформаторов.",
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
            "Mohir Dev'ning Data Science va sun'iy intellekt dasturida o'qiganman: Python, ma'lumotlarga ishlov berish, SQL va PostgreSQL, vizualizatsiya, machine learning.",
          detailIntroEn:
            "I trained in Mohir Dev's Data Science and AI programme: Python, data wrangling, SQL and PostgreSQL, visualisation and machine learning.",
          detailIntroRu:
            "Учился по программе Mohir Dev «Data Science и ИИ»: Python, обработка данных, SQL и PostgreSQL, визуализация, машинное обучение.",
          skillsLabelUz: "Ko'nikmalar",
          skillsLabelEn: "Skills",
          skillsLabelRu: "Навыки",
          skillsUz: ["Python", "Ma'lumotlar tahlili", "SQL / PostgreSQL", "Vizualizatsiya", "Machine learning", "Deep learning asoslari"],
          skillsEn: ["Python", "Data analysis", "SQL / PostgreSQL", "Data visualisation", "Machine learning", "Deep learning basics"],
          skillsRu: ["Python", "Анализ данных", "SQL / PostgreSQL", "Визуализация", "Machine learning", "Основы Deep learning"],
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
          introUz: "Elektr ta'minoti ishonchliligi, qayta tiklanuvchi energiya manbalarining tarmoqqa ulanishi, elektr tarmoqlari xavfsizligi va energiya samaradorligini o'rganaman.",
          introEn: "I study power supply reliability, the grid integration of renewable energy, the security of electrical grids and energy efficiency.",
          introRu: "Изучаю надёжность электроснабжения, подключение возобновляемых источников энергии к сети, безопасность электросетей и энергоэффективность.",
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
          descriptionUz: "Bakalavr. Farg'ona politexnika instituti (hozirgi FDTU), «Energetika (gidroenergetika)», muhandis-energetik, 2023-yil 1-iyul, Farg'ona",
          descriptionEn: "Bachelor's degree. Fergana Polytechnic Institute (now FDTU), “Power Engineering (hydro power engineering)”, Energy Engineer, 1 July 2023, Fergana",
          descriptionRu: "Бакалавр. Ферганский политехнический институт (ныне FDTU), «Энергетика (гидроэнергетика)», инженер-энергетик, 1 июля 2023, Фергана",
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
            "Magistr. «TIIAME» Milliy tadqiqot universiteti, «Elektr ta'minoti (tarmoqlar bo'yicha)», muhandis-energetik, 2025-yil 20-iyun, Toshkent",
          descriptionEn:
            "Master's degree. “TIIAME” National Research University, “Power supply (by networks)”, Power Engineer, 20 June 2025, Tashkent",
          descriptionRu:
            "Магистр. Национальный исследовательский университет «TIIAME», «Электроснабжение (по сетям)», инженер-энергетик, 20 июня 2025, Ташкент",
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
          descriptionUz: "PhD izlanuvchisi, 05.05.01 ixtisosligi (davom etmoqda)",
          descriptionEn: "PhD candidate, specialty 05.05.01 (in progress)",
          descriptionRu: "Соискатель PhD, специальность 05.05.01 (в процессе)",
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
