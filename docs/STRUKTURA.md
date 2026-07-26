# Veb-sayt strukturasi — saidmurod.com

> Manba: [aim.md](./aim.md), [stack.md](./stack.md), [WEBURLS.md](./WEBURLS.md), sahifa mazmuni uchun [SAHIFALAR.md](./SAHIFALAR.md)
> **Holat: asosiy qismi qurilgan va ishlaydi** (lokal dev'da tekshirildi). Quyida — haqiqiy amalga oshirilgan struktura.

## 0. Loyiha qisqacha

`saidmurod.com` — Saidmurod Hamdamning shaxsiy **vizitka + portfolio** sayti (uz/en/ru). Blog qismi `blog.saidmurod.com` ga ko'chiriladi, bu yerdan faqat unga havola qoladi. Sayt 4 ta yo'nalishni taqdim etadi: **Full-stack dasturchi**, **Energo auditor**, **Ilmiy tadqiqotchi**, **Data science mutaxassisi**.

## 1. Stack (haqiqiy o'rnatilgan versiyalar)

| Qatlam | Texnologiya |
|---|---|
| Frontend | React 19 + Vite 8 + Tailwind CSS v4 (`@theme inline` orqali CSS o'zgaruvchilariga bog'langan) + react-router-dom v7 |
| Backend / API | Hono 4 |
| Runtime / dev | Bun 1.3 |
| Ma'lumotlar bazasi | Neon (serverless Postgres, `@neondatabase/serverless`) + Drizzle ORM |
| Email | Resend (`resend` npm paketi) — aloqa formasi bildirishnomasi va admin javoblari uchun |
| Deploy (rejalashtirilgan, hali qilinmagan) | Cloudflare Pages (web) / Workers (api) |
| Til | uz / en / ru, `/{locale}/...` path-prefiksli routing, standart **en** |
| Tema | Kun / tun, `data-theme` atributi + `prefers-color-scheme` |
| Admin autentifikatsiya | Email+parol (Bun'ning ichki `Bun.password` — argon2id) → JWT (`hono/jwt`) → httpOnly cookie |

## 2. Monorepo papka tuzilishi (haqiqiy)

```
saidmurod/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── main.tsx
│   │   │   ├── App.tsx                     # BrowserRouter + barcha route'lar
│   │   │   ├── routes/                       # Ommaviy sahifalar
│   │   │   │   ├── Home.tsx
│   │   │   │   ├── About.tsx
│   │   │   │   ├── ProfessionPage.tsx          # 4 ta professiya uchun BITTA umumiy komponent (professionKey prop)
│   │   │   │   ├── PortfolioPage.tsx           # Kategoriya filtri bilan to'liq portfolio
│   │   │   │   ├── ResearchPage.tsx            # Scholar/ORCID/Scopus/WoS + /api/publications
│   │   │   │   └── ContactPage.tsx             # Ishlaydigan forma → /api/contact
│   │   │   ├── admin/                        # Himoyalangan, i18n'siz, public nav'da yo'q
│   │   │   │   ├── AdminLogin.tsx              # /admin/login
│   │   │   │   ├── AdminLayout.tsx             # useAdminAuth orqali himoya + Portfolio/Messages nav
│   │   │   │   ├── AdminPortfolio.tsx          # /admin/portfolio — to'liq tahrirlash + publish/draft
│   │   │   │   ├── AdminMessages.tsx           # /admin/messages — xabarlarni ko'rish va javob yozish
│   │   │   │   └── useAdminAuth.ts             # /api/admin/auth/me orqali sessiya tekshiruvi
│   │   │   ├── components/
│   │   │   │   ├── Header.tsx, Footer.tsx, PageShell.tsx
│   │   │   │   ├── LocaleDropdown.tsx, ThemeToggle.tsx
│   │   │   │   ├── Hero.tsx, CodeTypewriter.tsx, StatusBar.tsx, StatTile.tsx
│   │   │   │   ├── Professions.tsx, Portfolio.tsx, ContactSection.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useParticleField.ts         # Hero'dagi signal-to'lqin canvas animatsiyasi
│   │   │   │   ├── useReveal.ts, useCountUp.ts
│   │   │   │   ├── usePortfolio.ts, usePublications.ts
│   │   │   ├── i18n/
│   │   │   │   ├── uz.json, en.json, ru.json     # Bir xil kalitlar to'plami
│   │   │   │   ├── LocaleContext.tsx, LocaleLayout.tsx, paths.ts
│   │   │   ├── theme/ThemeContext.tsx
│   │   │   ├── data/professions.ts               # Slug/kategoriya xaritasi (4 professiya uchun umumiy)
│   │   │   ├── styles/globals.css                # Rang tokenlari (kun/tun) + Tailwind @theme
│   │   │   └── config.ts                         # API_BASE_URL
│   │   ├── index.html, vite.config.ts, package.json
│   │
│   └── api/
│       ├── src/
│       │   ├── index.ts, app.ts
│       │   ├── routes/
│       │   │   ├── index.ts                      # /api/health, /portfolio, /contact, /publications, /admin
│       │   │   ├── portfolio.routes.ts             # GET — faqat published
│       │   │   ├── contact.routes.ts                # POST — validatsiya + DB + Resend bildirishnoma
│       │   │   ├── publications.routes.ts           # GET — barchasi
│       │   │   └── admin/
│       │   │       ├── auth.routes.ts                 # POST /login, POST /logout, GET /me
│       │   │       ├── portfolio.routes.ts            # GET (barchasi), PATCH /:id (to'liq tahrirlash)
│       │   │       └── contact.routes.ts              # GET (barchasi), POST /:id/reply
│       │   ├── controllers/ (+ admin/)
│       │   ├── services/ (+ admin/)
│       │   ├── db/
│       │   │   ├── client.ts                      # getDb() — LAZY ulanish (DATABASE_URL bo'lmasa ham server ishga tushadi)
│       │   │   ├── schema.ts
│       │   │   ├── seed.ts, seedAdmin.ts
│       │   ├── middlewares/
│       │   │   ├── errorHandler.ts, cors.ts
│       │   │   ├── requireAdminAuth.ts             # Cookie'dagi JWT'ni tekshiradi
│       │   │   └── rateLimit.ts                     # Login uchun (in-memory, Workers'da KV'ga almashtirilishi kerak)
│       │   └── utils/
│       │       ├── jwt.ts, password.ts
│       │       └── email.ts                        # Resend: sendContactNotification, sendContactReply
│       ├── drizzle/                              # Migratsiya fayllari (git'ga qo'shiladi)
│       ├── drizzle.config.ts, wrangler.toml
│
├── packages/shared/src/types.ts   # PortfolioItem, Publication, ContactMessage, ContactMessageRecord, Locale
│
├── .env / .env.example
├── package.json (Bun workspaces), tsconfig.json
├── CLAUDE.md
├── docs/  (aim.md, stack.md, WEBURLS.md, SAHIFALAR.md, DIZAYN.md, STRUKTURA.md — shu fayl, answers.md)
└── assets/  (diplom/sertifikat PDF'lari — saytga yuklanmaydi, faqat matn sifatida ishlatildi)
```

## 3. Qatlamlar orasidagi javobgarlik

| Qatlam | Vazifasi |
|---|---|
| **routes** (api) | URL'ni controller'ga bog'lash |
| **controllers** | `Context` orqali so'rov/javob, validatsiya natijasini o'qish |
| **services** | Biznes-logika, Drizzle so'rovlari |
| **db** | `getDb()` — lazy Neon ulanishi, sxema |
| **middlewares** | Auth, CORS, rate-limit, xatolik ushlash |
| **routes** (web) | Sahifa komponenti, `hooks/` orqali API bilan ishlaydi |

Qoida: **route → controller → service → db** (backend), **sahifa → hook → fetch** (frontend).

## 4. Sahifalar (haqiqiy amalga oshirilgan)

| Yo'l | Sahifa | Holat |
|---|---|---|
| `/` | → `/en`ga redirect | ✅ |
| `/{locale}/` | Bosh sahifa (Hero, statistika, 4 yo'nalish, tanlangan portfolio, aloqa teaser) | ✅ |
| `/{locale}/about` | Men haqimda (bio, ko'nikmalar, yo'l, ta'lim, sertifikatlar) | ✅ |
| `/{locale}/professions/{developer\|energy-audit\|researcher\|data-science}` | Har bir yo'nalish (umumiy komponent) | ✅ |
| `/{locale}/portfolio` | To'liq portfolio, kategoriya filtri | ✅ (real Neon ma'lumoti bilan) |
| `/{locale}/research` | Ilmiy profil havolalari + `/api/publications`dan nashrlar | ✅ |
| `/{locale}/contact` | Ishlaydigan forma → DB + Resend | ✅ |
| `/admin/login` | Admin kirish | ✅ |
| `/admin/portfolio` | Portfolio: publish/draft + to'liq tahrirlash formasi | ✅ |
| `/admin/messages` | Kelgan xabarlar ro'yxati + javob yozish (Resend orqali) | ✅ |

## 5. i18n

- `i18n/{locale}.json` — uz/en/ru, bir xil kalitlar. Standart til: **en**.
- `LocaleContext` — React context, `localStorage`ga yozadi; `LocaleLayout` URL'dagi `:locale` bilan sinxronlaydi (ikki tomonlama: dropdown ham URL'ni, ham contextni yangilaydi).
- Admin panel i18n'dan mustaqil (faqat inglizcha matn).

## 6. Tema

- `ThemeContext` — `data-theme="light"/"dark"` atributini `<html>`ga qo'yadi, `localStorage`da saqlaydi. Boshlang'ich holat — tizim sozlamasi (`prefers-color-scheme`).
- Rang tokenlari `styles/globals.css`da CSS custom property sifatida, Tailwind `@theme inline` orqali utility klasslarga (`bg-accent`, `text-ink` va h.k.) ulangan — komponentda xom hex yozilmaydi.

## 7. Ma'lumotlar bazasi (Neon + Drizzle) — haqiqiy sxema

| Jadval | Maydonlar | Izoh |
|---|---|---|
| `portfolio_items` | `id`, `slug`, `title`, `description`, `category`, `tech_stack[]`, `demo_url`, `github_url`, `image_url`, `status` (`draft`/`published`), `sort_order`, `created_at`, `updated_at` | Seed: 3 ta real loyiha (`media-downloader-bot`, restoran tahlili, Energy Auditor), barchasi `published` |
| `publications` | `id`, `title`, `authors`, `venue`, `year`, `url`, `citation_count`, `sort_order` | Seed: 3 ta real nashr (ORCID/Scholar'dan) |
| `contact_messages` | `id`, `name`, `email`, `subject`, `message`, `is_read`, **`reply_text`**, **`replied_at`**, `created_at` | `reply_text`/`replied_at` — admin javobi yuborilgach to'ldiriladi |
| `admin_users` | `id`, `email`, `password_hash`, `created_at` | 1 ta yozuv: `info@saidmurod.com` |

Migratsiyalar: `apps/api/drizzle/0000_...sql` (boshlang'ich sxema), `0001_...sql` (`reply_text`/`replied_at` qo'shildi). `bun run db:generate` / `db:migrate` / `db:seed`.

**Muhim arxitektura qarori**: `db/client.ts`dagi `getDb()` **lazy** — `DATABASE_URL` bo'lmasa ham server (va `/api/health`) ishga tushadi, DB faqat haqiqatan kerak bo'lgan so'rovda ulanadi. Bu birinchi versiyada butun serverni yiqitib qo'ygan xato edi, tuzatildi.

## 8. Admin autentifikatsiya oqimi (amalga oshirilgan)

1. `POST /api/admin/auth/login` — email+parol, `Bun.password.verify` (argon2id) bilan tekshiradi, `rateLimit` (15 daqiqada 10 urinish) ostida.
2. To'g'ri bo'lsa `hono/jwt` bilan imzolangan token (`HS256`, 7 kun) **httpOnly, SameSite=Lax cookie**ga yoziladi (`saidmurod_admin_session`).
3. `requireAdminAuth` middleware — barcha `/api/admin/*` (portfolio, contact) so'rovlarida cookie'dagi JWT'ni tekshiradi.
4. Frontend: `useAdminAuth` hook `/api/admin/auth/me`ni chaqiradi (`credentials:"include"`); `AdminLayout` sessiya yo'q bo'lsa `/admin/login`ga yo'naltiradi.
5. `POST /api/admin/auth/logout` — cookie'ni o'chiradi.

**CORS eslatma**: `localhost:5173` ↔ `localhost:8787` turli origin, lekin bitta "site" (localhost) — shuning uchun `SameSite=Lax` cookie fetch so'rovlarida ham ishlaydi. Productionda `saidmurod.com` va API subdomeni ham bir xil holatda bo'lishi kerak.

## 9. Admin panel imkoniyatlari

- **`/admin/portfolio`**: har bir yozuv uchun Publish/Unpublish tugmasi + "Edit" — sarlavha, tavsif, kategoriya, texnologiyalar, GitHub/Demo/Rasm URL'larini to'liq tahrirlash (`PATCH /api/admin/portfolio/:id`).
- **`/admin/messages`**: barcha kelgan xabarlar (`GET /api/admin/contact`), har biriga javob yozish maydoni — yuborilganda Resend orqali xabar yuboruvchiga real email boradi va yozuv `replied_at`/`reply_text` bilan belgilanadi (`POST /api/admin/contact/:id/reply`).

## 10. Email (Resend)

- `utils/email.ts`: `sendContactNotification` (yangi xabar kelganda `CONTACT_NOTIFY_EMAIL`ga, `Reply-To: xabar_yuboruvchi`, matnida sayt URL'i va admin dashboard havolasi bilan) va `sendContactReply` (admin javobini xabar yuboruvchiga, asl xabarni keltirib).
- **Muhim texnik nozik jihat**: Resend SDK xatoni exception sifatida tashlamaydi — `{ data, error }` obyekti qaytaradi. `assertSent()` helper shu `error`ni tekshirib, kerak bo'lsa qo'lda `throw` qiladi — aks holda email yuborilmasa ham so'rov "muvaffaqiyatli" ko'rinib qolar edi (bu xato aniqlanib, tuzatildi).
- `sendContactNotification` — best-effort (DB'ga yozilgandan keyin chaqiriladi, xato bo'lsa faqat log qilinadi, foydalanuvchiga xato ko'rsatilmaydi). `sendContactReply` — muvaffaqiyatsiz bo'lsa xato butun so'rovni to'xtatadi (`replied_at` yozilmaydi), chunki bu holda admin haqiqatan ham xabar ketmaganini bilishi kerak.
- Resend'da domen (`saidmurod.com`) tasdiqlangan, `from: noreply@saidmurod.com` ishlatiladi.

## 11. Muhit o'zgaruvchilari (`.env`)

| O'zgaruvchi | Vazifasi |
|---|---|
| `DATABASE_URL` | Neon Postgres ulanish satri |
| `JWT_SECRET` | Admin JWT imzosi uchun (tasodifiy generatsiya qilindi) |
| `RESEND_API_KEY` | Resend API kaliti |
| `CONTACT_NOTIFY_EMAIL` | Yangi xabar bildirishnomasi qayerga boradi (`info@saidmurod.com`) |
| `WEB_BASE_URL` | Frontend manzili — bildirishnoma email'idagi havolalar uchun (`http://localhost:5173`, productionda haqiqiy domen) |

`.env` — root'da va `apps/api/`da nusxa (Bun ikkalasidan birini avtomatik topa olmagani uchun); ikkalasi ham `.gitignore`da.

## 12. Deploy (hali qilinmagan — keyingi qadam)

- `apps/web` → Cloudflare Pages (build: Vite).
- `apps/api` → Cloudflare Workers (`wrangler deploy`).
- Maxfiy qiymatlar `wrangler secret put` orqali (`DATABASE_URL`, `JWT_SECRET`, `RESEND_API_KEY`).
- `rateLimit.ts` hozircha in-memory — Workers'ga o'tganda har bir isolate alohida xotira ishlatgani uchun KV yoki Durable Object'ga almashtirilishi kerak.
- `WEB_BASE_URL` va CORS'dagi ruxsat etilgan origin'lar haqiqiy domenlarga yangilanishi kerak.
