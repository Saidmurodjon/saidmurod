# CLAUDE.md

Bu loyihada ishlashda amal qilinadigan qoidalar. `saidmurod.com` — vizitka + portfolio sayt (uz/en/ru, kun/tun rejim). Stack: **React + Vite + Tailwind** (frontend), **Bun + Hono** (backend/API), **Cloudflare D1 (SQLite) + Drizzle** (DB), **Cloudflare Pages/Workers** (deploy). Struktura uchun [STRUKTURA.md](./docs/STRUKTURA.md) ga qarang.

## Umumiy tamoyillar

- Kerak bo'lgandan ortiq abstraksiya yaratma. Bitta joyda ishlatiladigan logika uchun alohida helper/klass yozma — kod qayerda ishlatilsa, o'sha yerda tur.
- "Ehtimol keyin kerak bo'ladi" degan mulohaza bilan kod yozma. Faqat hozirgi talabga javob ber.
- Bitta funksiya — bitta vazifa. Agar funksiya nomida "va" so'zi kerak bo'lsa (masalan `validateAndSave`), uni ikkiga bo'l.
- O'xshash 2-3 qatorlik kodni erta abstraksiya qilib yubormaslik kerak — takrorlanish ba'zan noto'g'ri abstraksiyadan yaxshiroq.

## Struktura qoidalari ([STRUKTURA.md](./docs/STRUKTURA.md)ga mos)

- Backend'da chaqiruv yo'nalishi faqat bir tomonlama: **route → controller → service → db**. Teskari chaqiruv (masalan `db`dan `service`ni chaqirish) taqiqlanadi.
- `controllers/` ichida biznes-logika yozilmaydi — faqat `Context` (`c`) dan ma'lumot olish, `service` chaqirish, javob qaytarish.
- `services/` ichida Hono'ning `Context` obyekti ishlatilmaydi — service'lar frameworkdan mustaqil bo'lishi kerak (test qilish oson bo'lishi uchun).
- Har bir yangi resurs uchun `routes/`, `controllers/`, `services/` da bir xil nomlash: `portfolio.routes.ts`, `portfolio.controller.ts`, `portfolio.service.ts`.
- Frontend'da sahifa komponenti (`routes/`) to'g'ridan-to'g'ri `fetch` chaqirmaydi — API bilan ishlash alohida `hooks/`ga chiqariladi (masalan `usePortfolio()`).
- Matn hech qachon komponent ichiga hardcode yozilmaydi — har doim `i18n/{locale}.json`dan kalit orqali olinadi. Yangi matn qo'shilganda uchala tilga (`uz`, `en`, `ru`) bir vaqtda qo'shiladi.
- Rang/tema qiymatlari komponentda hardcode qilinmaydi — Tailwind konfiguratsiyasidagi markaziy palitra va `dark:` prefiksidan foydalaniladi.

## Kod yozish uslubi

- TypeScript'da `any` ishlatilmaydi. Tur noaniq bo'lsa, `unknown` + type-guard ishlatiladi.
- Har bir API endpoint uchun kirish ma'lumotlari (`body`/`query`/`params`) validatsiyadan o'tkaziladi (`@hono/zod-validator` yoki shunga o'xshash). Validatsiyasiz endpoint yozilmaydi.
- Xatoliklar markazlashgan `errorHandler` orqali ushlanadi (`app.onError`). Har bir controller'da alohida `try/catch` bilan formatlash yozilmaydi.
- Muvaffaqiyatli va xato javoblar formati loyiha bo'ylab bir xil bo'lishi kerak (masalan `{ data }` / `{ error: { message, code } }`).
- **Izohlar majburiy** (loyiha egasining talabi): har bir fayl boshida qisqa vazifa tavsifi, har bir eksport qilinadigan funksiya/komponent ustida nima qilishi va nega shunday yozilganini tushuntiruvchi izoh bo'lishi kerak. Izoh **nima qilinayotganini emas, nima uchun** shunday qilinganini ham qamrab olishi kerak — faqat ochiqchasiga aytilmagan narsani takrorlash uchun emas.
- Funksiya/o'zgaruvchi nomlari inglizcha va aniq bo'ladi (`getPortfolioItems`, emas `gp` yoki `handleData`), izohlar esa o'zbek yoki ingliz tilida yozilishi mumkin — loyiha bo'ylab bitta til tanlanib, izchil qo'llaniladi.

## Ma'lumotlar bazasi (Cloudflare D1 + Drizzle)

- DB bilan ishlash faqat `apps/api/src/db/` qatlami orqali amalga oshiriladi, boshqa hech bir joyda to'g'ridan-to'g'ri SQL yozilmaydi.
- Foydalanuvchi kiritgan hech qanday ma'lumot xom SQL so'roviga qo'shilmaydi — faqat Drizzle'ning parametrlashtirilgan so'rovlari orqali.
- Sxema o'zgarishi Drizzle migratsiyasi sifatida yoziladi (`bun run db:generate`), `wrangler d1 migrations apply` (`db:migrate` lokal, `db:migrate:remote` production) orqali qo'llanadi; production DB'ga qo'lda o'zgartirish kiritilmaydi.
- D1 — SQLite: massiv turi yo'q (ro'yxatlar `jsonArray` — JSON matn), boolean `0/1` integer, sana unix-soniya integer sifatida saqlanadi (`schema.ts` boshidagi helper'lar). Postgres'ga xos funksiyalar (`ilike`, `arrayContains`, `sql\`now()\`` va h.k.) ishlatilmaydi.
- Neon'dan D1'ga o'tish sababi: Neon bepul tarifi bo'sh turganda uxlab qolib, birinchi tashrif buyuruvchi bir necha soniya kutardi; D1 Worker'ga to'g'ridan-to'g'ri ulanadi — uyg'onish ham, tashqi tarmoq so'rovi ham yo'q.
- Aloqa formasi/portfolio kabi yozuvlar uchun kirish ma'lumotlari service qatlamida saqlashdan oldin validatsiyadan o'tkaziladi.
- Asosiy jadvallar: `portfolio_items` (`status: draft/published`), `publications`, `contact_messages` (`reply_text`/`replied_at` bilan), `admin_users` — to'liq sxema uchun [STRUKTURA.md](./docs/STRUKTURA.md) 7-bo'limga qarang.
- Ommaviy (`/api/portfolio` kabi) endpointlar `portfolio_items`dan faqat `status = 'published'` yozuvlarni qaytaradi — bu filtr service qatlamida, har doim.
- `db/client.ts`dagi `getDb()` **lazy** bo'lishi shart — D1 binding'i (`env.DB`, `cloudflare:workers`dan) modul yuklanganda emas, birinchi haqiqiy so'rovda o'qiladi. Sabab: DB sozlanmagan holatda **butun server** (hatto `/health` kabi DB'siz endpointlar ham) yiqilmasligi kerak — bu birinchi (Neon) versiyada real xato sifatida uchragan va tuzatilgan; yangi DB-bog'liq modul qo'shilganda ham shu naqsh saqlanadi.
- `getDb()` faqat Worker ichida ishlaydi. Bun orqali ishga tushiriladigan skriptlar (seed'lar) `db/scriptClient.ts`dagi `getScriptDb()`dan foydalanadi — u wrangler'ning lokal D1'iga ulanadi. Lokal dev endi `bun run dev` = `wrangler dev` (lokal sirlar `apps/api/.dev.vars`da).

## Xavfsizlik

- Maxfiy ma'lumotlar (`JWT_SECRET`, API kalitlar) hech qachon kodga yozilmaydi — lokal dev'da `apps/api/.dev.vars`, production'da `wrangler secret` orqali saqlanadi.
- Aloqa formasi bo'lsa, spam/bot'dan himoya (masalan rate-limit yoki captcha) ko'zda tutiladi.
- Tashqi kiritilgan HTML/matn frontend'da ko'rsatilishidan oldin ekranlanadi (XSS'dan himoya); React'ning standart escaping'ini chetlab o'tuvchi `dangerouslySetInnerHTML` faqat aniq zaruratda va tozalangan (sanitized) matn bilan ishlatiladi.
- CORS sozlamalari faqat kerakli domenlarga (`saidmurod.com`, `blog.saidmurod.com`) ruxsat beradi.

## Admin panel autentifikatsiyasi (JWT)

- Parol hech qachon ochiq matnda saqlanmaydi — faqat hash qilingan holda (`admin_users.password_hash`). Hash Web Crypto (`crypto.subtle`) PBKDF2-SHA256 bilan olinadi (`utils/password.ts`), `bcrypt` kabi tashqi kutubxona shart emas. Iteratsiya soni 100 000 dan oshmaydi: Cloudflare production undan kattasini rad etadi, lokal `wrangler dev` esa rad etmaydi, shuning uchun xato faqat deploydan keyin bilinadi. `Bun.password` (argon2id) ishlatilmaydi — Cloudflare Workers'da `Bun` global yo'q, production'da har bir login yiqilardi.
- JWT `JWT_SECRET` bilan imzolanadi, qisqa amal qilish muddati bilan (masalan 7 kun); token frontend'da **httpOnly, secure, sameSite cookie**da saqlanadi — `localStorage`da emas (XSS orqali o'g'irlanishining oldini olish uchun).
- Har bir `/api/admin/*` endpoint `requireAdminAuth` middleware'i orqali o'tadi; bu middleware'siz admin route yozilmaydi.
- `/admin/login`ga login urinishlari uchun rate-limit qo'yiladi (brute-force hujumidan himoya).
- Frontend'da `/admin/*` sahifalari faqat `AdminLayout` ichida ishlaydi — sessiya tekshiruvi client tomonda ham, lekin haqiqiy himoya har doim backend middleware'da bo'ladi (frontend tekshiruvi faqat UX uchun, xavfsizlik uchun emas).

## Email (Resend)

- Resend SDK **xatoni exception sifatida tashlamaydi** — `client.emails.send(...)` har doim `{ data, error }` obyekti bilan `resolve` bo'ladi, `error` bo'lsa ham. Shu sabab har bir chaqiruvdan keyin `result.error`ni tekshirib, kerak bo'lsa qo'lda `throw` qilish **majburiy** (`utils/email.ts`dagi `assertSent()` shu uchun) — aks holda email yuborilmagan taqdirda ham chaqiruvchi kod "muvaffaqiyatli" deb hisoblab qoladi (bu aynan shu loyihada real xato sifatida uchragan va tuzatilgan).
- Foydalanuvchiga darhol ta'sir qiladigan email (masalan admin javobi xabar yuboruvchiga) — xato bo'lsa **butun so'rov muvaffaqiyatsiz** deb qaytariladi, chunki foydalanuvchi email haqiqatan ketganini bilishi kerak.
- Fon email (masalan yangi xabar haqida adminga bildirishnoma) — **best-effort**: asosiy amal (DB'ga yozish) allaqachon bajarilgan bo'lsa, email xatosi faqat log qilinadi, foydalanuvchiga ko'rsatilmaydi.

## Testlar

- Har bir `service` funksiyasi uchun kamida asosiy holat (happy path) va bitta xato holati uchun `bun test` yozilishi tavsiya etiladi.
- Testlar haqiqiy tashqi resurslarga (real D1 DB, real tashqi API) bog'liq bo'lmasligi kerak — kerak bo'lsa mock/stub ishlatiladi.

## Dizayn va moslashuvchanlik (responsive)

- Dizayn professional darajada bo'lishi va barcha ekran o'lchamlarida (mobil, planshet, desktop) to'g'ri ko'rinishi shart — har bir yangi komponent avval mobil (`sm:` dan boshlab), so'ng kattaroq ekranlar uchun Tailwind breakpoint'lari bilan moslanadi.
- Har bir sahifa kun va tun rejimida ham tekshiriladi (kontrast, o'qilishi oson bo'lishi).
- Har bir sahifa uchta tilda ham (uz/en/ru) tekshiriladi — matn uzunligi farqidan kelib chiqadigan layout buzilishiga alohida e'tibor beriladi.

## Deploy (Cloudflare)

- `apps/web` — Cloudflare Pages'ga, `apps/api` — Cloudflare Workers'ga alohida deploy qilinadi.
- Deploy **Cloudflare'ning o'z GitHub integratsiyasi** orqali amalga oshiriladi (GitHub Actions emas): Cloudflare dashboard'da repo ulanadi (Pages uchun "Connect to Git", Workers uchun "Workers Builds"), `main`ga push bo'lganda Cloudflare o'zi build+deploy qiladi. Bu GitHub Secrets yoki `.github/workflows` talab qilmaydi — hammasi Cloudflare tomonida sozlanadi.
- Backend sirlari (`JWT_SECRET`, `RESEND_API_KEY`) GitHub'ga hech qachon qo'yilmaydi — `wrangler secret put <NAME>` orqali yoki Cloudflare dashboard'ning Worker → Settings → Variables sahifasidan to'g'ridan-to'g'ri Cloudflare'ga kiritiladi.
- Deploy oldidan `bun test` va build (`vite build` / `wrangler deploy --dry-run`) lokalda muvaffaqiyatli o'tishi shart.

## Git va commit

- Har bir commit bitta mantiqiy o'zgarishni ifodalaydi (bitta bugfix, bitta feature).
- Commit xabari **nima uchun** o'zgartirilganini tushuntiradi, shunchaki "fix" yoki "update" kabi umumiy xabar yozilmaydi.
- `main` branch'ga to'g'ridan-to'g'ri kod yozilmaydi (agar loyiha kattalashsa, feature-branch ishlatiladi).

## Parallel seanslar (bir nechta Claude Code / VS Code)

Bu papkada bir vaqtning o'zida bir nechta Claude Code seansi (masalan VS Code'da alohida oynada) ishlashi mumkin. Ikkalasi ham **bitta ish papkasida** ishlaydi, shuning uchun to'qnashuv xavfi bor — bitta seans o'qigan fayl holatini ikkinchi seans orada o'zgartirib qo'yishi mumkin, natijada birinchisi eski holatga qayta yozib yuborishi mumkin.

- Ish boshlashdan oldin har doim `git status` bilan tekshirilsin — boshqa seans allaqachon qandaydir o'zgarish kiritgan yoki commit qilmagan bo'lishi mumkin.
- Ikkala seansga imkon qadar **aniq ajratilgan doira** berilsin (masalan: biri frontend/`apps/web`, biri backend/`apps/api`; yoki biri bitta komponent/fayl ustida, biri boshqasi ustida) — bir xil faylni ikkalasi bir vaqtda tahrirlamasligi kerak.
- Bir-biriga bog'liq bo'lmagan katta ishlar uchun alohida **git branch yoki worktree** ishlatish tavsiya etiladi.
- Har bir mantiqiy o'zgarishdan so'ng imkon qadar tezroq commit qilinsin — uzoq muddat commit qilinmagan katta o'zgarishlar boshqa seans bilan to'qnashish ehtimolini oshiradi.
- `git reset --hard`, `git checkout -- .`, `git clean -f`, `git push --force` kabi destruktiv buyruqlar ishlatilishidan oldin **har doim** `git status`/`git diff` tekshirilsin — boshqa seansning hali commit qilinmagan ishi yo'qolib ketmasligi uchun; bunday buyruqlar faqat foydalanuvchi aniq so'raganda ishlatiladi.
- Konflikt chiqsa, birining o'zgarishini ko'r-ko'rona bekor qilib tashlamasdan, ikkalasi ham o'qib chiqilib, mos ravishda birlashtiriladi.

## Fayllar orasidagi bog'liqlik

- Loyiha maqsadi: [aim.md](./docs/aim.md)
- Aniq texnologiyalar ro'yxati: [stack.md](./docs/stack.md)
- Sahifalar/route'lar ro'yxati: [WEBURLS.md](./docs/WEBURLS.md)
- Papka/fayl strukturasi: [STRUKTURA.md](./docs/STRUKTURA.md)

Bu fayllar to'ldirilgach, ushbu qoidalar ular bilan mosligini tekshirib, kerak bo'lsa yangilanadi.
