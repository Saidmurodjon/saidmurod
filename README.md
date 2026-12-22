<div align="center">

# saidmurod.com

**Saidmurod Hamdamning shaxsiy vizitka sayti**

Ilmiy tadqiqotchi · Energo auditor · Full-stack dasturchi · Data science mutaxassisi

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Hono](https://img.shields.io/badge/Hono-4-E36002?logo=hono&logoColor=white)](https://hono.dev)
[![Bun](https://img.shields.io/badge/Bun-1.3+-000000?logo=bun&logoColor=white)](https://bun.sh)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Pages%20%2B%20Workers%20%2B%20D1-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com)

[saidmurod.com](https://saidmurod.com) · [saidmurod.com/blog](https://saidmurod.com/blog)

</div>

---

## Mundarija

- [Loyiha haqida](#loyiha-haqida)
- [Imkoniyatlar](#imkoniyatlar)
- [Texnologiyalar](#texnologiyalar)
- [Arxitektura](#arxitektura)
- [Papka tuzilishi](#papka-tuzilishi)
- [Ishga tushirish](#ishga-tushirish)
- [Skriptlar](#skriptlar)
- [API](#api)
- [Deploy](#deploy)
- [Hujjatlar](#hujjatlar)
- [Aloqa](#aloqa)

## Loyiha haqida

`saidmurod.com` — uch tilli (o'zbek, ingliz, rus), kun/tun rejimli professional vizitka sayt. Unda qisqa ma'lumot, ilmiy faoliyat va kasbiy yo'nalishlar jamlangan. Blog (faqat o'zbekcha) `/blog` manzilida, postlari shu saytning bazasida; `blog.saidmurod.com`dan ko'chirish tartibi: [docs/BLOG_KOCHIRISH.md](./docs/BLOG_KOCHIRISH.md).

Sayt kontentining deyarli hammasi (yo'nalishlar, portfolio, ilmiy profil, nashrlar, ta'lim bosqichlari) kodga yozilmagan — u ma'lumotlar bazasida saqlanadi va himoyalangan admin panel orqali boshqariladi.

## Imkoniyatlar

**Ommaviy sayt**

- 🌐 **Uch til** — `/{uz|en|ru}/...` ko'rinishidagi URL, standart til `en`; barcha matn `i18n/*.json` fayllarida
- 🌗 **Kun/tun rejimi** — tizim sozlamasiga (`prefers-color-scheme`) moslashadi, qo'lda ham almashtiriladi
- 📱 **Moslashuvchan dizayn** — mobil, planshet va desktop uchun mobile-first Tailwind layout
- 🧭 **Yo'nalishlar** — har bir kasbiy yo'nalish uchun alohida sahifa va ko'nikmalar ro'yxati
- 🎓 **Ilmiy faoliyat** — Google Scholar, ORCID, Scopus, Web of Science profillari, nashrlar, ta'lim bosqichlari va blogdagi so'nggi postlar
- 📝 **Blog** — `/blog` ro'yxati va postlar, admin panelda muharrir; Telegram/Facebook kartochkasi va postlarni ham o'z ichiga olgan `sitemap.xml` Pages Functions orqali
- ✉️ **Aloqa formasi** — xabar DB'ga yoziladi, adminga Resend orqali email bildirishnoma boradi
- 🔎 **SEO** — `Person` sxemasi (JSON-LD), sahifa meta teglari, `sitemap.xml`, `robots.txt`

**Admin panel** (`/admin`)

- 🔐 JWT autentifikatsiyasi — token faqat `httpOnly` cookie'da, parollar PBKDF2-SHA256 bilan hashlangan (Web Crypto — Workers'da ham ishlaydi)
- 📊 Dashboard — portfolio, yo'nalishlar va xabarlar bo'yicha ko'rsatkichlar
- ✏️ Portfolio, yo'nalishlar va ilmiy profilni to'liq tahrirlash (CRUD, `draft`/`published` holati, uch tilda)
- 💬 Kelgan xabarlarni ko'rish va ularga saytdan turib email orqali javob yozish

## Texnologiyalar

| Qatlam | Texnologiya |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, React Router v7, TypeScript |
| Backend / API | Hono 4 (Cloudflare Workers'da) |
| Validatsiya | Zod + `@hono/zod-validator` |
| Ma'lumotlar bazasi | Cloudflare D1 (SQLite) + Drizzle ORM |
| Email | Resend |
| Runtime / paket menejeri | Bun (workspaces monorepo) |
| Deploy | Cloudflare Pages (web), Cloudflare Workers (api) |
| Lint | Oxlint |

## Arxitektura

```
 Brauzer ──► Cloudflare Pages (apps/web, React SPA)
                    │  fetch (hooks/)
                    ▼
            Cloudflare Worker (apps/api, Hono)
            route → controller → service → db
                    │                     │
                    ▼                     ▼
            Cloudflare D1           Resend (email)
                                    R2 blog-images (post rasmlari)
```

Asosiy tamoyillar:

- **Backend'da bir tomonlama qatlamlar**: `routes → controllers → services → db`. Controller'larda biznes-logika yo'q, service'lar Hono'ning `Context`iga bog'liq emas.
- **Frontend'da** sahifa komponentlari to'g'ridan-to'g'ri `fetch` chaqirmaydi — API bilan faqat `hooks/` (`useProfessions()` va h.k.) ishlaydi.
- **Bir xil javob formati**: muvaffaqiyatda `{ data }`, xatoda `{ error: { message, code } }`. Xatolar markazlashgan `errorHandler` (`app.onError`) orqali ushlanadi.
- **Lazy DB ulanishi**: `getDb()` D1 binding'ini birinchi haqiqiy so'rovda o'qiydi, shuning uchun DB sozlanmagan bo'lsa ham `/api/health` kabi endpointlar ishlab turadi.
- **Nega D1**: avval ishlatilgan Neon'ning bepul tarifi bo'sh turganda uxlab qolardi va birinchi tashrif buyuruvchi bir necha soniya kutardi. D1 esa Worker'ga to'g'ridan-to'g'ri ulanadi: na "uyg'onish", na tashqi tarmoq so'rovi bor.

Batafsil: [docs/STRUKTURA.md](./docs/STRUKTURA.md).

## Papka tuzilishi

```
saidmurod/
├── apps/
│   ├── web/                 # React + Vite frontend (Cloudflare Pages)
│   │   ├── functions/       # Pages Functions: /blog meta teglari, sitemap.xml
│   │   └── src/
│   │       ├── routes/      # Ommaviy sahifalar
│   │       ├── admin/       # Admin panel sahifalari
│   │       ├── components/  # Qayta ishlatiladigan UI komponentlar
│   │       ├── hooks/       # API bilan ishlash (useProfessions, useProfession, ...)
│   │       ├── i18n/        # uz.json, en.json, ru.json + locale context
│   │       ├── theme/       # Kun/tun rejimi
│   │       └── styles/      # Rang tokenlari va Tailwind @theme
│   └── api/                 # Hono API (Cloudflare Workers)
│       ├── src/
│       │   ├── routes/      # URL → controller
│       │   ├── controllers/ # So'rov/javob
│       │   ├── services/    # Biznes-logika (+ *.test.ts)
│       │   ├── db/          # Drizzle sxema, lazy client, seed skriptlari
│       │   ├── middlewares/ # CORS, auth, rate-limit, errorHandler
│       │   └── utils/       # JWT, parol, email
│       ├── drizzle/         # SQL migratsiyalar
│       └── wrangler.toml
├── packages/shared/         # Web va API uchun umumiy TypeScript turlari
├── docs/                    # Loyiha hujjatlari
└── CLAUDE.md                # Kod yozish qoidalari
```

## Ishga tushirish

### Talablar

- [Bun](https://bun.sh) 1.3 yoki undan yangi
- Cloudflare akkaunti — faqat deploy uchun; lokal ishlab chiqish uchun shart emas

### 1. O'rnatish

```bash
git clone https://github.com/Saidmurodjon/saidmurod.git
cd saidmurod
bun install
```

### 2. Muhit o'zgaruvchilari

`wrangler dev` sirlarni `apps/api/.dev.vars` faylidan o'qiydi. Namuna sifatida [`.env.example`](./.env.example)dan foydalaning:

```bash
cp .env.example apps/api/.dev.vars
```

| O'zgaruvchi | Tavsif |
|---|---|
| `JWT_SECRET` | Admin JWT imzolash uchun kalit (uzun, tasodifiy qator) |
| `RESEND_API_KEY` | [Resend](https://resend.com) API kaliti |
| `CONTACT_NOTIFY_EMAIL` | Aloqa formasi bildirishnomalari yuboriladigan manzil |
| `WEB_BASE_URL` | Frontend manzili (email'lardagi havolalar uchun) |

Frontend API manzilini `VITE_API_URL` orqali oladi (standart: `http://localhost:8787`).

> Ma'lumotlar bazasi uchun o'zgaruvchi kerak emas — D1 `apps/api/wrangler.toml`dagi `DB` binding'i orqali ulanadi.

### 3. Lokal ma'lumotlar bazasi

```bash
cd apps/api
bun run db:migrate                                           # migratsiyalarni lokal D1'ga qo'llash
bun run db:seed                                              # boshlang'ich kontent
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='...' \
  bun run src/db/seedAdmin.ts                                # admin akkaunt yaratish
```

### 4. Dev serverlar

Ikki alohida terminalda, loyiha ildizidan:

```bash
bun run dev:api    # http://localhost:8787  (wrangler dev)
bun run dev:web    # http://localhost:5173  (vite)
```

Admin panel: <http://localhost:5173/admin/login>

## Skriptlar

**Ildizda**

| Buyruq | Vazifasi |
|---|---|
| `bun run dev:web` | Frontend dev server |
| `bun run dev:api` | API dev server (`wrangler dev`) |
| `bun run build:web` | Frontend production build |
| `bun test` | Barcha testlar |

**`apps/api`da**

| Buyruq | Vazifasi |
|---|---|
| `bun run db:generate` | `schema.ts` o'zgarishidan yangi migratsiya yaratish |
| `bun run db:migrate` | Migratsiyalarni lokal D1'ga qo'llash |
| `bun run db:migrate:remote` | Migratsiyalarni production D1'ga qo'llash |
| `bun run db:seed` | Lokal DB'ni boshlang'ich ma'lumot bilan to'ldirish |
| `bun run deploy:dry-run` | Worker build'ini deploy qilmasdan tekshirish |
| `bun run deploy` | Worker'ni qo'lda deploy qilish |

**`apps/web`da**: `bun run lint` (Oxlint), `bun run preview`.

## API

Barcha endpointlar `/api` prefiksi ostida. Ommaviy endpointlar faqat `published` holatidagi yozuvlarni qaytaradi.

| Metod | Yo'l | Tavsif |
|---|---|---|
| `GET` | `/api/health` | Server holati |
| `GET` | `/api/professions`, `/api/professions/:slug` | Kasbiy yo'nalishlar |
| `GET` | `/api/portfolio` | Portfolio loyihalari |
| `GET` | `/api/publications` | Ilmiy nashrlar |
| `GET` | `/api/research-profile` | Ilmiy profil (`?locale=`) |
| `GET` | `/api/research-links` | Scholar / ORCID / Scopus / WoS havolalari |
| `GET` | `/api/education-stages` | Ta'lim bosqichlari (`?locale=`) |
| `GET` | `/api/blog`, `/api/blog/:slug` | Chiqarilgan postlar (`?category=`, `?q=`, `?sort=`, `?limit=`, `?offset=`) va bitta post |
| `POST` | `/api/blog/:slug/view` | Ko'rishlar sanog'i |
| — | `/api/admin/blog` | Postlar CRUD, rasm yuklash `POST /api/admin/blog/images` |
| `POST` | `/api/contact` | Aloqa formasi (Zod validatsiyasi) |
| — | `/api/admin/*` | Admin CRUD — `requireAdminAuth` middleware ortida |

## Deploy

Deploy Cloudflare'ning o'z GitHub integratsiyasi orqali amalga oshiriladi — `main`ga push qilinganda Cloudflare o'zi build va deploy qiladi (GitHub Actions ishlatilmaydi):

- **`apps/web`** → Cloudflare Pages ("Connect to Git")
- **`apps/api`** → Cloudflare Workers ("Workers Builds")

Production sirlari GitHub'ga emas, to'g'ridan-to'g'ri Cloudflare'ga kiritiladi:

```bash
cd apps/api
wrangler secret put JWT_SECRET
wrangler secret put RESEND_API_KEY
```

Sxema o'zgarganda production DB'ga migratsiya:

```bash
bun run db:migrate:remote
```

**Deploy oldidan tekshiruv ro'yxati:**

- [ ] `bun test` muvaffaqiyatli o'tdi
- [ ] `bun run build:web` xatosiz
- [ ] `bun run deploy:dry-run` (`apps/api`da) xatosiz
- [ ] Yangi migratsiya bo'lsa — `db:migrate:remote` qo'llandi

## Hujjatlar

| Fayl | Mazmuni |
|---|---|
| [CLAUDE.md](./CLAUDE.md) | Kod yozish, xavfsizlik, DB va deploy qoidalari |
| [docs/aim.md](./docs/aim.md) | Loyiha maqsadi |
| [docs/stack.md](./docs/stack.md) | Texnologiyalar ro'yxati |
| [docs/STRUKTURA.md](./docs/STRUKTURA.md) | Papka/fayl strukturasi va DB sxemasi |
| [docs/WEBURLS.md](./docs/WEBURLS.md) | Sahifalar va route'lar |
| [docs/SAHIFALAR.md](./docs/SAHIFALAR.md) | Sahifalar mazmuni |
| [docs/DIZAYN.md](./docs/DIZAYN.md) | Dizayn tizimi |
| [docs/CLAUDE_ULASH.md](./docs/CLAUDE_ULASH.md) | Claude va Claude Duet'ni saytga ulash |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md) | O'zgarishlar tarixi |

Hissa qo'shishdan oldin [CLAUDE.md](./CLAUDE.md)dagi qoidalar bilan tanishib chiqing — xususan, har bir yangi matn uchala tilga birdaniga qo'shiladi, har bir endpoint kirish ma'lumotlarini validatsiya qiladi va `any` turi ishlatilmaydi.

## Aloqa

**Saidmurod Hamdam**

- 🌐 [saidmurod.com](https://saidmurod.com)
- ✉️ [info@saidmurod.com](mailto:info@saidmurod.com)
- 💼 [LinkedIn](https://www.linkedin.com/in/saidmurodjon/) · [GitHub](https://github.com/Saidmurodjon) · [Telegram](https://t.me/saidmurod_hamdam)
- 🎓 [Google Scholar](https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en) · [ORCID](https://orcid.org/0009-0001-5136-5830) · [Scopus](https://www.scopus.com/authid/detail.uri?authorId=59227849800)

---

<div align="center">
<sub>© Saidmurod Hamdam. Barcha huquqlar himoyalangan.</sub>
</div>
