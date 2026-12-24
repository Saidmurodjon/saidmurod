# Veb-sayt strukturasi — saidmurod.com

> Manba: [aim.md](./aim.md), [stack.md](./stack.md), [WEBURLS.md](./WEBURLS.md), sahifa mazmuni uchun [SAHIFALAR.md](./SAHIFALAR.md)
> **Holat: asosiy qismi qurilgan va ishlaydi** (lokal dev'da tekshirildi). Quyida — haqiqiy amalga oshirilgan struktura.

## 0. Loyiha qisqacha

`saidmurod.com` — Saidmurod Hamdamning shaxsiy **vizitka** sayti (uz/en/ru). Blog (faqat o'zbekcha) shu saytda, `/blog` manzilida (ko'chirish: [BLOG_KOCHIRISH.md](./BLOG_KOCHIRISH.md)). Sayt bir nechta "yo'nalish/professiya" (masalan **Full-stack dasturchi**, **Energo auditor**, **Ilmiy tadqiqotchi**, **Data science mutaxassisi**) taqdim etadi — bular endi kodga qattiq yozilmagan, `professions` jadvali orqali `/admin/professions`dan to'liq boshqariladi (qo'shish/tahrirlash/o'chirish, jumladan batafsil sahifa matni).

## 1. Stack (haqiqiy o'rnatilgan versiyalar)

| Qatlam | Texnologiya |
|---|---|
| Frontend | React 19 + Vite 8 + Tailwind CSS v4 (`@theme inline` orqali CSS o'zgaruvchilariga bog'langan) + react-router-dom v7 |
| Backend / API | Hono 4 |
| Runtime / dev | Bun 1.3 |
| Ma'lumotlar bazasi | Cloudflare D1 (SQLite, Worker'ga `DB` binding orqali ulanadi) + Drizzle ORM (`drizzle-orm/d1`) |
| Email | Resend (`resend` npm paketi) — aloqa formasi bildirishnomasi va admin javoblari uchun |
| Deploy (rejalashtirilgan, hali qilinmagan) | Cloudflare Pages (web) / Workers (api) |
| Til | uz / en / ru, `/{locale}/...` path-prefiksli routing, standart **en** |
| Tema | Kun / tun, `data-theme` atributi + `prefers-color-scheme` |
| Admin autentifikatsiya | Email+parol (Web Crypto PBKDF2-SHA256, `utils/password.ts`) → JWT (`hono/jwt`) → httpOnly cookie |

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
│   │   │   │   ├── ProfessionPage.tsx          # Umumiy komponent, `slug` prop → /api/professions/:slug (DB bo'lmasa 4 ta asl professiya uchun statik fallback)
│   │   │   │   ├── ResearchPage.tsx            # /api/research-profile, /api/research-links, /api/education-stages, /api/publications (barchasi DB'dan, statik fallback bilan)
│   │   │   │   └── ContactPage.tsx             # Ishlaydigan forma (→ /api/contact) + statik email/telefon/ijtimoiy kartalar (qasddan DB'dan emas — pastga qarang)
│   │   │   ├── admin/                        # Himoyalangan, i18n'siz, public nav'da yo'q
│   │   │   │   ├── AdminLayout.tsx             # useAdminAuth orqali himoya + Portfolio/Messages nav
│   │   │   │   ├── AdminPortfolio.tsx          # /admin/portfolio — to'liq tahrirlash + publish/draft
│   │   │   │   ├── AdminProfessions.tsx        # /admin/professions — to'liq CRUD (ro'yxat kartasi + batafsil sahifa matni)
│   │   │   │   ├── AdminResearch.tsx           # /admin/research — profil (faqat intro, 3 tilda), profil havolalari, ta'lim bosqichlari, nashrlar — 4 bo'lim, bittasi CRUD ro'yxat emas (profil — yagona yozuv). Affiliation/statistika/qiziqishlar keyinchalik olib tashlandi (foydalanuvchi so'rovi)
│   │   │   │   ├── ChipListEditor.tsx          # Umumiy "yoz + Enter → chip, ×  bilan o'chir" komponenti (skills, research interests)
│   │   │   │   ├── AdminMessages.tsx           # /admin/messages — xabarlarni ko'rish va javob yozish
│   │   │   │   └── useAdminAuth.ts             # /api/admin/auth/me orqali sessiya tekshiruvi
│   │   │   ├── components/
│   │   │   │   ├── Header.tsx, Footer.tsx, PageShell.tsx  # Footer'ning Contact/Social ustunlari statik (qasddan — pastga qarang), Research ustuni hamon /api/research-links'dan
│   │   │   │   ├── LocaleDropdown.tsx, ThemeToggle.tsx
│   │   │   │   ├── Hero.tsx, CodeTypewriter.tsx, StatTile.tsx
│   │   │   │   ├── Professions.tsx, LatestSection.tsx, ContactSection.tsx  # ContactSection'dagi tezkor havolalar ham statik
│   │   │   ├── hooks/
│   │   │   │   ├── useParticleField.ts         # Hero'dagi signal-to'lqin canvas animatsiyasi
│   │   │   │   ├── useReveal.ts, useCountUp.ts
│   │   │   │   ├── usePublications.ts
│   │   │   │   ├── useProfessions.ts, useProfession.ts   # /api/professions (ro'yxat) va /api/professions/:slug (bitta)
│   │   │   │   ├── useResearchProfile.ts, useProfileLinks.ts, useEducationStages.ts
│   │   │   ├── i18n/
│   │   │   │   ├── uz.json, en.json, ru.json     # Bir xil kalitlar to'plami
│   │   │   │   ├── LocaleContext.tsx, LocaleLayout.tsx, paths.ts
│   │   │   ├── theme/ThemeContext.tsx
│   │   │   ├── data/professionIcons.tsx          # Admin panelda tanlanadigan sobit icon to'plami (slug/kategoriya xaritasi endi DB'da)
│   │   │   ├── styles/globals.css                # Rang tokenlari (kun/tun) + Tailwind @theme
│   │   │   └── config.ts                         # API_BASE_URL
│   │   ├── functions/                        # Cloudflare Pages Functions (botlar JS ishlatmaydi)
│   │   │   ├── blog/index.ts, blog/[slug].ts # /blog va /blog/:slug meta teglari, yo'q postga 404
│   │   │   ├── {uz,en,ru}/[[path]].ts        # til sahifalari meta teglari, yo'q manzilga 404 (_lib/page.ts)
│   │   │   ├── sitemap.xml.ts                # statik sahifalar, yo'nalishlar, chiqarilgan postlar
│   │   │   ├── _lib/person.ts                # JSON-LD: sayt egasi, WebSite, ProfilePage
│   │   │   └── _lib/blog.ts                  # umumiy qism; API_URL bilan API manzili almashtiriladi
│   │   ├── index.html, vite.config.ts, package.json
│   │
│   └── api/
│       ├── src/
│       │   ├── index.ts, app.ts
│       │   ├── routes/
│       │   │   ├── index.ts                      # /api/health, /portfolio, /professions, /contact, /publications, /research-profile, /research-links, /education-stages, /blog, /admin
│       │   │   ├── portfolio.routes.ts             # GET — faqat published (+ profession'i published bo'lganlar, kaskad)
│       │   │   ├── professions.routes.ts           # GET / (faqat published), GET /:slug
│       │   │   ├── contact.routes.ts                # POST — validatsiya + DB + Resend bildirishnoma
│       │   │   ├── publications.routes.ts           # GET — faqat published
│       │   │   ├── researchProfile.routes.ts        # GET — yagona yozuv, ?locale=
│       │   │   ├── researchProfileLinks.routes.ts   # GET — faqat published
│       │   │   ├── educationStages.routes.ts        # GET — faqat published, ?locale=
│       │   │   ├── blog.routes.ts                   # GET /, GET /:slug, POST /:slug/view
│       │   │   └── admin/
│       │   │       ├── blog.routes.ts                 # CRUD + POST /images (R2)
│       │   │       ├── auth.routes.ts                 # POST /login, POST /logout, GET /me
│       │   │       ├── portfolio.routes.ts            # GET (barchasi), PATCH /:id (to'liq tahrirlash)
│       │   │       ├── professions.routes.ts          # GET (barchasi), POST, PATCH /:id, DELETE /:id
│       │   │       ├── researchProfile.routes.ts      # GET, PATCH (yagona yozuv, create/delete yo'q)
│       │   │       ├── researchProfileLinks.routes.ts # GET (barchasi), POST, PATCH /:id, DELETE /:id
│       │   │       ├── educationStages.routes.ts      # GET (barchasi), POST, PATCH /:id, DELETE /:id
│       │   │       ├── publications.routes.ts         # GET (barchasi), POST, PATCH /:id, DELETE /:id
│       │   │       └── contact.routes.ts              # GET (barchasi), POST /:id/reply
│       │   ├── controllers/ (+ admin/)
│       │   ├── services/ (+ admin/)
│       │   ├── db/
│       │   │   ├── client.ts                      # getDb() — LAZY, D1 binding'ini birinchi so'rovda o'qiydi
│       │   │   ├── schema.ts
│       │   │   ├── seed.ts, seedAdmin.ts
│       │   │   ├── import-blog.ts                 # eski blog eksporti → SQL (bir martalik)
│       │   ├── middlewares/
│       │   │   ├── errorHandler.ts, cors.ts
│       │   │   ├── requireAdminAuth.ts             # Cookie'dagi JWT'ni tekshiradi
│       │   │   └── rateLimit.ts                     # Urinishlar chegarasi, D1'dagi auth_throttle jadvalida sanaladi
│       │   └── utils/
│       │       ├── jwt.ts, password.ts
│       │       └── email.ts                        # Resend: sendContactNotification, sendContactReply
│       ├── drizzle/                              # Migratsiya fayllari (git'ga qo'shiladi)
│       ├── drizzle.config.ts, wrangler.toml
│
├── packages/shared/src/types.ts   # PortfolioItem, Profession(Record), Publication, ResearchProfile(Record), ProfileLink, EducationStage(Record), ContactMessage(Record), Locale
│
├── .env / .env.example
├── package.json (Bun workspaces), tsconfig.json
├── CLAUDE.md
├── docs/  (aim.md, stack.md, WEBURLS.md, SAHIFALAR.md, DIZAYN.md, STRUKTURA.md — shu fayl, answers.md, CHANGELOG.md)
└── assets/  (diplom/sertifikat PDF'lari — saytga yuklanmaydi, faqat matn sifatida ishlatildi)
```

## 3. Qatlamlar orasidagi javobgarlik

| Qatlam | Vazifasi |
|---|---|
| **routes** (api) | URL'ni controller'ga bog'lash |
| **controllers** | `Context` orqali so'rov/javob, validatsiya natijasini o'qish |
| **services** | Biznes-logika, Drizzle so'rovlari |
| **db** | `getDb()` — lazy D1 klienti, sxema; `scriptClient.ts` — seed skriptlari uchun lokal D1 |
| **middlewares** | Auth, CORS, rate-limit, xatolik ushlash |
| **routes** (web) | Sahifa komponenti, `hooks/` orqali API bilan ishlaydi |

Qoida: **route → controller → service → db** (backend), **sahifa → hook → fetch** (frontend).

## 4. Sahifalar (haqiqiy amalga oshirilgan)

| Yo'l | Sahifa | Holat |
|---|---|---|
| `/` | → `/en`ga redirect | ✅ |
| `/{locale}/` | Bosh sahifa (Hero, statistika, 4 yo'nalish, aloqa teaser) | ✅ |
| `/{locale}/about` | Men haqimda (bio, ko'nikmalar, yo'l, ta'lim, sertifikatlar) | ✅ |
| `/{locale}/professions/:slug` | Har bir yo'nalish (umumiy komponent, `/api/professions/:slug`dan) | ✅ |
| `/{locale}/portfolio` | Olib tashlangan (2026-12-22), shu tildagi bosh sahifaga yo'naltiradi. Admin va `/api/portfolio` saqlangan | ✅ |
| `/{locale}/research` | Ilmiy profil (intro/tashkilot/qiziqish/statistika), profil havolalari, ta'lim bosqichlari, nashrlar — barchasi DB'dan, `/admin/research` orqali boshqariladi | ✅ |
| `/{locale}/contact` | Ishlaydigan forma → DB + Resend | ✅ |
| `/blog` | Blog ro'yxati: kategoriya filtri, qidiruv (tilsiz, o'zbekcha) | ✅ |
| `/blog/:slug` | Bitta post | ✅ |
| `/admin/blog` | Postlar: ro'yxat, muharrir, qoralama/chiqarish, muqova | ✅ |
| `/admin/login` | Eski manzil: umumiy `/{locale}/login?next=/admin/...` sahifasiga o'tkazadi | ✅ |
| `/admin/portfolio` | Portfolio: publish/draft + to'liq tahrirlash formasi | ✅ |
| `/admin/professions` | Professions: publish/draft + to'liq tahrirlash (ro'yxat kartasi va batafsil sahifa matni) | ✅ |
| `/admin/research` | Research: profil formasi + profil havolalari/ta'lim bosqichlari/nashrlar uchun publish/draft CRUD | ✅ |
| `/admin/messages` | Kelgan xabarlar ro'yxati + javob yozish (Resend orqali) | ✅ |
| `/admin/mistakes` | Tashrif buyuruvchilar ko'rsatgan xatolar (Ctrl+Enter yoki footer'dagi yozuv), "Tuzatildi" belgisi bilan | ✅ |

## 5. i18n

- `i18n/{locale}.json` — uz/en/ru, bir xil kalitlar. Standart til: **en**.
- `LocaleContext` — React context, `localStorage`ga yozadi; `LocaleLayout` URL'dagi `:locale` bilan sinxronlaydi (ikki tomonlama: dropdown ham URL'ni, ham contextni yangilaydi).
- Admin panel i18n'dan mustaqil (faqat inglizcha matn).

## 6. Tema

- `ThemeContext` — `data-theme="light"/"dark"` atributini `<html>`ga qo'yadi, `localStorage`da saqlaydi. Boshlang'ich holat — tizim sozlamasi (`prefers-color-scheme`).
- Rang tokenlari `styles/globals.css`da CSS custom property sifatida, Tailwind `@theme inline` orqali utility klasslarga (`bg-accent`, `text-ink` va h.k.) ulangan — komponentda xom hex yozilmaydi.

## 7. Ma'lumotlar bazasi (Cloudflare D1 + Drizzle) — haqiqiy sxema

| Jadval | Maydonlar | Izoh |
|---|---|---|
| `portfolio_items` | `id`, `slug`, `title`, `description`, `categories[]` (erkin matn massivi — bitta loyiha bir nechta professiyaga tegishli bo'lishi mumkin, masalan YRES `["developer","energy-audit"]`; har biri `professions.slug`ga mos bo'lishi kutiladi, lekin FK yo'q), `tech_stack[]`, `demo_url`, `github_url`, `image_url`, `status` (`draft`/`published`), `is_featured` (bosh sahifada ko'rsatish uchun admin belgisi), `sort_order`, `created_at`, `updated_at` | Kaskad qoida: element faqat **barcha** `categories`si tegishli professiyalarda `draft` bo'lsa yashiriladi — kamida bittasi published (yoki professionga mos kelmasa) bo'lsa ko'rinadi (`portfolio.service.ts`, JS qatlamida, DB join emas) |
| `professions` | `id`, `slug`, `title`, `short_description`, `icon`, `detail_intro`, `skills_label` (ixtiyoriy), `skills[]`, `note` (ixtiyoriy), `cta_label`/`cta_path` (ixtiyoriy), `status` (`draft`/`published`), `sort_order`, `created_at`, `updated_at` | Bosh sahifadagi kartalar, `/portfolio` filtri va `/professions/:slug` batafsil sahifasini boshqaradi — to'liq `/admin/professions` orqali CRUD. Seed: asl 4 professiya (`developer`, `energy-audit`, `researcher`, `data-science`), barchasi `published` |
| `publications` | `id`, `title` (**unique** — seed/admin `onConflictDoNothing` shu ustunga tayanadi), `authors`, `venue`, `year`, `url`, `citation_count`, `status` (`draft`/`published`, **default `published`** — boshqa jadvallardan farqli, aks holda migratsiya mavjud 3 ta nashrni yashirib qo'yardi; yangi admin yozuvlari `draft`dan boshlanadi), `sort_order` | Seed: 3 ta real nashr (ORCID/Scholar'dan), Google Scholar API integratsiyasi yo'q — qo'lda admin CRUD orqali boshqariladi |
| `research_profile` | `id`, `intro_{uz,en,ru}`, `updated_at` | Yagona qator (`/research`dagi intro paragraf) — publish/draft yo'q, doim ko'rinadi, `/admin/research`dan tahrirlanadi. Affiliation/qiziqishlar/statistika keyinchalik olib tashlandi (foydalanuvchi so'rovi) |
| `research_profile_links` | `id`, `label` (**unique**), `href`, `mono`, `tone` (`accent`/`pulse`), `sub` (ixtiyoriy), `status`, `sort_order` | Google Scholar/ORCID/Scopus/WoS kartalari — tarjima qilinmaydi (atoqli nom/ID). `/research`, `/admin/research` va Footer'ning "Research" ustuni shu yerdan o'qiydi. Seed: 4 ta mavjud havola, `published` |
| `education_stages` | `id`, `slug`, `label_{uz,en,ru}`, `description_{uz,en,ru}`, `year`, `ongoing`, `status`, `sort_order` | `/about` va `/research`ning ta'lim ro'yxati shu yerdan (ikkalasi ham bir manbadan o'qiydi, ajralib ketmasligi uchun). Seed: `bachelor`/`master`/`phd` (`published`); "umumiy o'rta ta'lim" va "o'rta maxsus/litsey" bosqichlari **qasddan seed qilinmagan** (haqiqiy ma'lumot yo'q) — admin `/admin/research`dan qo'shishi kerak |
| `blog_posts` | `id`, `slug` (**unique**), `title`, `excerpt`, `content` (HTML, brauzerda tozalanadi), `cover_image`, `category`, `status` (`draft`/`published`), `views`, `published_at`, `created_at`, `updated_at` | Ommaviy API faqat `published`ni qaytaradi |
| `blog_subscribers` | `id`, `email` (**unique**), `unsubscribe_token` (**unique**), `unsubscribed_at`, `created_at` | Eski blogdan saqlangan ro'yxat; hozircha forma ham, xat ham yo'q |
| `contact_messages` | `id`, `name`, `email`, `subject`, `message`, `is_read`, **`reply_text`**, **`replied_at`**, `created_at` | `reply_text`/`replied_at` — admin javobi yuborilgach to'ldiriladi |
| `mistake_reports` | `id`, `page_path`, `quote`, `context`, `comment`, `resolved_at`, `created_at` | `POST /api/mistakes`, admin: `/api/admin/mistakes`. Ism va email yo'q, email bildirishnoma yuborilmaydi |
| `cv_links` | `message_id`, `token_hash`, `access` (`view`/`download`), `devices`, `expires_at`, `created_at` | CV so'roviga yuborilgan havola, har xabarga bittadan; kalit va qurilmalar hash holida |
| `admin_users` | `id`, `email`, `password_hash`, `created_at` | 1 ta yozuv: `info@saidmurod.com` |
| `users`, `user_identities`, `user_sessions`, `user_tokens`, `telegram_logins`, `auth_throttle` | Tashrifchi akkauntlari: profil, ulangan Google/GitHub/Telegram, sessiya va xat havolalari (faqat xeshi), Telegram kirish so'rovlari, urinishlar hisobi | `admin_users` bilan aloqasi yo'q |

Migratsiyalar: `apps/api/drizzle/0000_init_d1.sql` — 2026-09-27da Neon (Postgres)dan D1 (SQLite)ga o'tilganda butun sxema bitta boshlang'ich migratsiya sifatida qayta yaratildi (eski Postgres migratsiyalari `0000`–`0012` git tarixida qoladi). SQLite'da massiv yo'qligi sababli `categories[]`, `tech_stack[]`, `skills_*[]` ustunlari JSON matn sifatida saqlanadi; API javob formati o'zgarmagan. Buyruqlar: `bun run db:generate` / `db:migrate` (lokal) / `db:migrate:remote` (production) / `db:seed` (lokal).

**Muhim arxitektura qarori**: `db/client.ts`dagi `getDb()` **lazy** — D1 binding'i bo'lmasa ham server (va `/api/health`) ishga tushadi, DB faqat haqiqatan kerak bo'lgan so'rovda ulanadi. Bu birinchi versiyada butun serverni yiqitib qo'ygan xato edi, tuzatildi.

**Contact ma'lumotlari qasddan statik**: email/telefon/Telegram/GitHub/LinkedIn ilgari `contact_channels` jadvali orqali admin-boshqariladigan qilingan edi (`/admin/contact-info`), lekin bu ma'lumot deyarli hech qachon o'zgarmaydi va Footer **har bir sahifada** ko'rinadi — DB'dan olish har safar tarmoq so'rovi va yuklanish lahzasida noto'g'ri (masalan endi unpublish qilingan) ma'lumot birlashib ko'rinish xavfini keltirib chiqargani sababli butun feature (jadval, `/admin/contact-info`, `useContactChannels`) olib tashlandi — `ContactPage.tsx`/`ContactSection.tsx`/`Footer.tsx`da qo'lda yozilgan holda qoladi (DB'dagi so'nggi published holatga mos). Footer'ning "Research" ustuni bundan mustasno — u hamon `research_profile_links`dan dinamik o'qiydi.

## 8. Admin autentifikatsiya oqimi (amalga oshirilgan)

1. `POST /api/admin/auth/login` — email+parol, `verifyPassword` (PBKDF2-SHA256) bilan tekshiradi, `rateLimit` (15 daqiqada 10 urinish) ostida.
2. To'g'ri bo'lsa `hono/jwt` bilan imzolangan token (`HS256`, 7 kun) **httpOnly, SameSite=Lax cookie**ga yoziladi (`saidmurod_admin_session`).
3. `requireAdminAuth` middleware — barcha `/api/admin/*` (portfolio, contact) so'rovlarida cookie'dagi JWT'ni tekshiradi.
4. Frontend: `useAdminAuth` hook `/api/admin/auth/me`ni chaqiradi (`credentials:"include"`); `AdminLayout` sessiya yo'q bo'lsa umumiy `/{locale}/login?next=/admin/...` sahifasiga yo'naltiradi.
5. `POST /api/admin/auth/logout` — cookie'ni o'chiradi.

**CORS eslatma**: `localhost:5173` ↔ `localhost:8787` turli origin, lekin bitta "site" (localhost) — shuning uchun `SameSite=Lax` cookie fetch so'rovlarida ham ishlaydi. Productionda API shu sababli `api.saidmurod.com`da (`wrangler.toml` → `routes`); `workers.dev` manzilida cookie yuborilmaydi.

## 9. Admin panel imkoniyatlari

- **`/admin/portfolio`**: ro'yxat tepasida professiya bo'yicha filtr pill'lari (bir nechta kategoriyaga tegishli loyiha barcha mos filtrlarda ko'rinadi); har bir yozuv uchun Publish/Unpublish + Feature-on-home + "Edit" — sarlavha, tavsif, **bir nechta** kategoriya (checkbox, `/admin/professions`dan dinamik ro'yxat — masalan YRES bir vaqtda `developer` va `energy-audit`), texnologiyalar, GitHub/Demo/Rasm URL'larini to'liq tahrirlash (`PATCH /api/admin/portfolio/:id`).
- **`/admin/professions`**: yangi professiya qo'shish/tahrirlash/o'chirish + Publish/Unpublish — sarlavha, qisqa tavsif, icon, batafsil sahifa matni (intro, skills/services ro'yxati va yorlig'i, ixtiyoriy izoh, ixtiyoriy CTA tugma) (`POST`/`PATCH /api/admin/professions/:id`/`DELETE /api/admin/professions/:id`).
- **`/admin/research`** — 4 bo'lim:
  - **Profil**: intro/tashkilot/qiziqish teglari (3 tilda) + citations/h-index — yagona forma, publish/draft yo'q (`GET`/`PATCH /api/admin/research-profile`).
  - **Profil havolalari**: Scholar/ORCID/Scopus/WoS kabi kartalar — to'liq CRUD + publish/draft (`/api/admin/research-links`).
  - **Ta'lim bosqichlari**: har biri 3 tilli label+tavsif, yil, "davom etmoqda" belgisi, publish/draft — bu yerdan yangi bosqich (masalan o'rta ta'lim, litsey) qo'shiladi (`/api/admin/education-stages`).
  - **Nashrlar**: sarlavha/mualliflar/jurnal/yil/iqtibos/URL — to'liq CRUD + publish/draft (`/api/admin/publications`). Google Scholar bilan avtomatik sinxronlanmaydi — qo'lda kiritiladi.
- **`/admin/messages`**: barcha kelgan xabarlar (`GET /api/admin/contact`), har biriga javob yozish maydoni — yuborilganda Resend orqali xabar yuboruvchiga real email boradi va yozuv `replied_at`/`reply_text` bilan belgilanadi (`POST /api/admin/contact/:id/reply`).

## 10. Email (Resend)

- `utils/email.ts`: `sendContactNotification` (yangi xabar kelganda `CONTACT_NOTIFY_EMAIL`ga, `Reply-To: xabar_yuboruvchi`, matnida sayt URL'i va admin dashboard havolasi bilan) va `sendContactReply` (admin javobini xabar yuboruvchiga, asl xabarni keltirib).
- **Muhim texnik nozik jihat**: Resend SDK xatoni exception sifatida tashlamaydi — `{ data, error }` obyekti qaytaradi. `assertSent()` helper shu `error`ni tekshirib, kerak bo'lsa qo'lda `throw` qiladi — aks holda email yuborilmasa ham so'rov "muvaffaqiyatli" ko'rinib qolar edi (bu xato aniqlanib, tuzatildi).
- `sendContactNotification` — best-effort (DB'ga yozilgandan keyin chaqiriladi, xato bo'lsa faqat log qilinadi, foydalanuvchiga xato ko'rsatilmaydi). `sendContactReply` — muvaffaqiyatsiz bo'lsa xato butun so'rovni to'xtatadi (`replied_at` yozilmaydi), chunki bu holda admin haqiqatan ham xabar ketmaganini bilishi kerak.
- Resend'da domen (`saidmurod.com`) tasdiqlangan, `from: noreply@saidmurod.com` ishlatiladi.

## 11. Muhit o'zgaruvchilari (`.env`)

| O'zgaruvchi | Vazifasi |
|---|---|
| `JWT_SECRET` | Admin JWT imzosi uchun (tasodifiy generatsiya qilindi) |
| `RESEND_API_KEY` | Resend API kaliti |
| `CONTACT_NOTIFY_EMAIL` | Yangi xabar bildirishnomasi qayerga boradi (`info@saidmurod.com`) |
| `WEB_BASE_URL` | Frontend manzili — bildirishnoma email'idagi havolalar uchun (`http://localhost:5173`, productionda haqiqiy domen) |

Lokal dev (`wrangler dev`) sirlarni `apps/api/.dev.vars`dan o'qiydi (`.gitignore`da). DB uchun o'zgaruvchi kerak emas — D1 `wrangler.toml`dagi `[[d1_databases]]` binding orqali ulanadi.

## 12. Deploy (kod tomoni tayyor — hisob ulanishi kutilmoqda)

- `apps/web` → Cloudflare Pages (build: `bun run build`, chiqish papkasi: `dist`). `/en/contact` kabi til sahifalarini `functions/{uz,en,ru}` ochadi: yangi sahifa qo'shilsa `functions/_lib/page.ts`dagi `PAGES`ga ham yoziladi, aks holda 404 bo'ladi. Boshqa noma'lum manzilga build yasagan `404.html` chiqadi, `/admin/*` esa `_redirects` orqali ochiladi. `public/_redirects`ga `/index.html` manzilli qoida yozilmaydi — sababi o'sha fayl ichida.
- `apps/api` → Cloudflare Workers (`bun run deploy` / `wrangler deploy`, dry-run uchun `bun run deploy:dry-run`). `wrangler` devDependency va bu ikki script `apps/api/package.json`ga qo'shildi.
- **Muhim tuzatish**: parol hash'lash avval `Bun.password.hash/.verify` (argon2id) edi — bu Workers runtime'ida (`workerd`) mavjud emas (`Bun` global yo'q), production'da har bir login xatolik bergan bo'lardi. `apps/api/src/utils/password.ts` Web Crypto (`crypto.subtle`, PBKDF2-SHA256, 100 000 iteratsiya: Cloudflare production bundan kattasini rad etadi) ga o'tkazildi — bu ham Bun'da, ham Workers'da ishlaydi. Format: `pbkdf2$<iteratsiya>$<saltHex>$<hashHex>`. **Eslatma**: eski (agar mavjud bo'lsa) argon2id hash'lar endi mos kelmaydi — production'ga chiqishdan oldin `bun run db:seed` ichidagi/`seedAdmin.ts` orqali admin parolini qayta o'rnatish kerak.
- `wrangler.toml`ga `compatibility_flags = ["nodejs_compat"]` qo'shildi — bu bo'lmasa `process.env` Workers'da `undefined` bo'lib, birinchi so'rovdayoq server yiqiladi. Shu faylga `[vars]` ostida `CONTACT_NOTIFY_EMAIL` va `WEB_BASE_URL` (maxfiy emas, shuning uchun commit qilinadi) ham qo'shildi — deploy'dan oldin `WEB_BASE_URL`ni haqiqiy domenga tekshirib qo'ying.
- Maxfiy qiymatlar hali ham `wrangler secret put` orqali qo'lda o'rnatilishi kerak (kod bu ishni avtomatik qila olmaydi — Cloudflare hisobi kerak): `JWT_SECRET`, `RESEND_API_KEY`.
- CORS (`middlewares/cors.ts`) faqat `WEB_BASE_URL` (production'da `saidmurod.com`, lokalda `localhost:5173`) va `blog.saidmurod.com`ga ruxsat beradi.
- **Xavfsizlik sarlavhalari**: sahifalar uchun `apps/web/functions/_middleware.ts` (CSP, HSTS, iframe taqiqi), API uchun `middlewares/securityHeaders.ts`. Saytga yangi tashqi skript, iframe yoki API manzili qo'shilsa, CSP ro'yxatiga ham yoziladi, aks holda brauzer uni bloklaydi. `public/` ga yangi statik fayl qo'shilsa, `public/_routes.json` dagi `exclude` ga yozish tavsiya etiladi.
- **Admin sessiyasi** parolga bog'langan: parol almashsa yoki `ADMIN_GOOGLE_EMAIL` o'zgarsa, eski kirishlar darhol tugaydi.
- **Rate-limit**: `rateLimit.ts` urinishlarni D1'dagi `auth_throttle` jadvalida bitta atomar upsert bilan sanaydi, shuning uchun chegara barcha Worker isolate'larida umumiy.
- `bun test` (6/6 o'tdi) va `apps/web`da `bun run build` hamda `apps/api`da `wrangler deploy --dry-run` shu holatda muvaffaqiyatli tekshirildi.
