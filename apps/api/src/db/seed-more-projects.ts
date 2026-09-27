// Adds the projects the user selected from their GitHub account (see
// SAHIFALAR.md "Amalga oshirish tarixi") after cloning each repo and
// reading real source/README content (not just the shallow repo-list
// description). All inserted as status: "draft" — the user decides what
// to publish from /admin/portfolio.
import { eq } from "drizzle-orm";
import { getScriptDb } from "./scriptClient";
import { portfolioItems } from "./schema";

async function seedMore() {
  const { db, dispose } = await getScriptDb();
  try {

    await db
      .update(portfolioItems)
      .set({
        description:
          "A Telegram bot that downloads video and audio from YouTube, Instagram and TikTok, with a full admin toolkit: usage stats, broadcast messaging, multi-channel forced-subscription gating, and dynamic admin roles. Hybrid webhook/long-polling connectivity with automatic ngrok-tunnel failover, a Postgres-backed job queue (pg-boss) for downloads, and winston logging for production reliability.",
        techStack: ["Node.js", "Telegraf", "Neon Postgres", "pg-boss", "yt-dlp", "ffmpeg", "winston", "Docker"],
      })
      .where(eq(portfolioItems.slug, "media-downloader-bot"));

    await db
      .insert(portfolioItems)
      .values([
        {
          slug: "yres",
          title: "YRES — Yagona Raqamli Energiya Samaradorligi Tizimi",
          description:
            "A SaaS platform that turns building energy audits — until now done in a large manual Excel workbook — into a modern web application: an EN ISO 13790-based calculation engine, building/audit management, systems modelling (lighting, HVAC, PV, EMS), energy-saving measures with full CRUD, and PDF financial-analysis reports.",
          categories: ["energy-audit"],
          techStack: ["React 19", "TypeScript", "TanStack Router/Query", "Tailwind v4", "Hono", "Neon", "Drizzle", "Cloudflare Workers", "Better Auth", "Turborepo"],
          githubUrl: "https://github.com/Saidmurodjon/yres",
          status: "draft",
          sortOrder: 10,
        },
        {
          slug: "smart-monitoring",
          title: "Smart Monitoring — HPP Equipment Monitoring",
          description:
            "A real-time monitoring system for hydropower plant (HPP) equipment — hydro turbines, generators and transformers — that calculates efficiency indicators and raises safety alerts when readings go abnormal, with live charts and a geographic facility map.",
          categories: ["energy-audit"],
          techStack: ["React", "Redux Toolkit", "Tailwind", "DaisyUI", "Chart.js", "Socket.io", "Express", "Prisma", "PostgreSQL", "Passport"],
          githubUrl: "https://github.com/Saidmurodjon/smart-monitoring",
          status: "draft",
          sortOrder: 11,
        },
        {
          slug: "hisobkit",
          title: "HisobKit",
          description:
            "A 100% offline personal finance app: encrypted local database (SQLCipher AES-256), biometric lock, multi-currency accounts, budgets with alerts, debt tracking, PDF/Excel reports, 3 languages and Material You theming. No network access, no analytics, no telemetry.",
          categories: ["developer"],
          techStack: ["Flutter", "Dart", "Drift", "Riverpod", "GoRouter", "SQLCipher"],
          githubUrl: "https://github.com/Saidmurodjon/HisobKit",
          status: "draft",
          sortOrder: 12,
        },
        {
          slug: "local-agent",
          title: "Local Agent V11",
          description:
            "A local, fully offline AI coding agent running on a consumer laptop via Ollama: generates and auto-fixes code with retries, scaffolds Flask/HTML projects, installs missing Python packages automatically, and can push finished work straight to GitHub — all from a real-time local web UI.",
          categories: ["developer"],
          techStack: ["Python", "Flask", "Ollama", "qwen2.5-coder"],
          githubUrl: "https://github.com/Saidmurodjon/local-agent",
          status: "draft",
          sortOrder: 13,
        },
        {
          slug: "callrecorder",
          title: "CallRecorder",
          description:
            "An Android app that automatically records incoming and outgoing calls to local WAV files — recordings list with duration/size, in-app playback, and auto-restart on device reboot. Built MVVM + Repository, with a foreground service driving call-state detection and audio capture.",
          categories: ["developer"],
          techStack: ["Kotlin", "Jetpack Compose", "Material 3", "Room", "DataStore", "Coroutines/Flow"],
          githubUrl: "https://github.com/Saidmurodjon/CallRecorder",
          status: "draft",
          sortOrder: 14,
        },
        {
          slug: "blog-platform",
          title: "blog.saidmurod.com",
          description:
            "The full-stack platform behind blog.saidmurod.com: a Hono API on Cloudflare Workers backed by Neon Postgres with rate-limiting, and a React/Vite frontend with Radix-based UI components, Redux Toolkit, Firebase, and code syntax highlighting for posts.",
          categories: ["developer"],
          techStack: ["Hono", "Cloudflare Workers", "Neon", "React", "Vite", "Radix UI", "Firebase", "Redux Toolkit"],
          githubUrl: "https://github.com/Saidmurodjon/blog",
          status: "draft",
          sortOrder: 15,
        },
        {
          slug: "energetika-institute-uz",
          title: "Energetika muammolari instituti — rasmiy veb-sayt",
          description:
            "The official website of the Institute of Energy Problems of the Academy of Sciences of the Republic of Uzbekistan — the author's own research institution. Trilingual (uz/en/ru) public site with an admin backend for content management.",
          categories: ["developer"],
          techStack: ["React 18", "Vite", "Tailwind", "TypeScript", "Bun", "Hono", "Neon", "Prisma", "Cloudflare"],
          githubUrl: "https://github.com/Saidmurodjon/energetika-institute-uz",
          status: "draft",
          sortOrder: 16,
        },
        {
          slug: "hokimiyat-service-system",
          title: "Hokimiyat texnik xizmat boshqaruv tizimi",
          description:
            "A touchscreen kiosk system for a local government (hokimiyat) office to log and track equipment service requests across departments and organisations: client intake, executor/technician assignment, device/equipment registry, official completion acts (dalolatnoma) with QR codes, and Telegram-bot notifications.",
          categories: ["developer"],
          techStack: ["React", "Bootstrap", "Node.js", "Express", "MongoDB", "JWT", "Telegraf", "QR Code"],
          githubUrl: "https://github.com/Saidmurodjon/touchId-ui",
          status: "draft",
          sortOrder: 17,
        },
        {
          slug: "edu-platform",
          title: "Edu — ta'lim boshqaruv platformasi",
          description:
            "An education-management admin platform for tracking courses, students (pupils), teachers, and fee/billing — built on a customised admin-dashboard template with its own Express/MongoDB API.",
          categories: ["developer"],
          techStack: ["React", "Redux Toolkit", "Tailwind", "DaisyUI", "Chart.js", "Express", "MongoDB", "JWT"],
          githubUrl: "https://github.com/Saidmurodjon/edu",
          status: "draft",
          sortOrder: 18,
        },
        {
          slug: "domain-registration",
          title: "Domen ro'yxatga olish va hosting xizmati",
          description:
            "A domain-registration and hosting service website: order management, WHOIS lookup, hosting plans, and mail (pochta) services, with an interactive map and JWT-authenticated client accounts.",
          categories: ["developer"],
          techStack: ["React", "Bootstrap", "google-map-react", "JWT", "Node.js", "Express"],
          githubUrl: "https://github.com/Saidmurodjon/domain-registration-frontend",
          status: "draft",
          sortOrder: 19,
        },
        {
          slug: "hackathon-tibbiyot",
          title: "Tibbiyot sohasini tizimlashtirish (hackathon, 1-o'rin)",
          description:
            "A patient-management system built in a health-tech hackathon — separate doctor and admin views, new-patient registration and records — placed 1st.",
          categories: ["developer"],
          techStack: ["React", "Tailwind CSS", "React Router", "Axios"],
          githubUrl: "https://github.com/Saidmurodjon/hackathon-front",
          status: "draft",
          sortOrder: 20,
        },
      ])
      .onConflictDoNothing({ target: portfolioItems.slug });

    console.log("Additional projects seeded (as draft).");
  } finally {
    await dispose();
  }
}

seedMore()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
