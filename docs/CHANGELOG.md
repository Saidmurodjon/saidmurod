# O'zgarishlar tarixi

> Bu loyihaning ishlab chiqilishi davomida bir vaqtning o'zida ikkita Claude Code seansi (parallel ishlagan) tomonidan qilingan asosiy o'zgarishlarning inson o'qiy oladigan xulosasi. Aniq diff uchun har doim `git log`/`git show <hash>` asosiy manba hisoblanadi — bu fayl faqat umumiy tasvir beradi.

## 2026-07-26 — Loyiha asosi

- **Boshlang'ich commit** (`bf6817d`) — React+Vite+Tailwind frontend, Bun+Hono API, Neon+Drizzle DB, uz/en/ru i18n, admin panel va erkin suzuvchi rang-barang zarrachali hero fon bilan butun loyiha birinchi marta git'ga qo'shildi. Hujjatlar (`aim.md`, `stack.md`, `STRUKTURA.md` va h.k.) `docs/` papkasiga yig'ildi, `CLAUDE.md` ildizda qoldi.
- Ikkita parallel Claude Code seansi bitta ish papkasida ishlashi mumkinligi sababli, `CLAUDE.md`ga **"Parallel seanslar"** bo'limi qo'shildi (`2bd8959`) — doira ajratish, tez-tez commit qilish, destruktiv git buyruqlaridan oldin `git status` tekshirish qoidalari bilan.

## Hero va Research sahifasi (1-seans)

- Home sahifadagi soxta "voltage sparkline/uptime" statusbar olib tashlandi — real ma'lumot bermay, faqat vizual shovqin qo'shayotgan edi (`efe9da1`).
- Hero fonidagi zarracha animatsiyasi to'liq qayta yozildi: qat'iy 5 qatorli to'lqin o'rniga erkin suzuvchi, rang-barang (ko'k/binafsha/amber/atirgul) zarrachalar, chuqurlik (parallaks) hissi, sichqoncha bilan itarish+burama effekti.
- **Research (Ilmiy faoliyat) sahifasi interaktiv qilindi** (`fa15a8e`): Bakalavr/Magistr/PhD bosqichlari uchun ochiladigan (accordion) timeline, "Yakunlangan"/"Davom etmoqda" holat belgilari; Google Scholar/ORCID/Scopus/Web of Science havolalari monogram-belgili, ID ko'rsatuvchi interaktiv kartalarga aylantirildi.
- `professions.controller.ts`/`professions.service.ts`da tur (type) xatolari tuzatildi — `slug` parametri `undefined` bo'lishi mumkinligi va `createProfession`ning `?? null` tekshiruvini unutgani (`c28a9b4`).

## Professions (Yo'nalishlar) — to'liq DB-asosli qilindi (2-seans)

- Yo'nalishlar (Full-stack dasturchi, Energo auditor va h.k.) avval kodga qattiq yozilgan edi — endi `professions` jadvali + public/admin API orqali boshqariladi, `/admin/professions`da to'liq CRUD (`2e46a95`).
- Har bir yo'nalish matni **uch tilda alohida** saqlanadi (titleUz/titleEn/titleRu va h.k.), admin formasida Uz/En/Ru tab-almashtirgich bilan (`caaa80b`).
- Yo'nalish "unpublish" qilinsa, uning portfolio loyihalari ham avtomatik yashiriladi (cascade); `/portfolio`ga har bir yo'nalish uchun "Ko'nikmalar" (skills) ko'rsatuvchi bo'lim qo'shildi (`c3ccbec`), keyin filtr pill'lari bilan birlashtirildi (`16cfc8f`).
- Ko'nikma chip'lariga ikonka va hover effekti qo'shildi (`bec1d95`); admin panelda vergul bilan ajratilgan matn o'rniga qo'shish/o'chirish chip-muharriri (`cb7fd6f`), va bitta tildan boshqasiga ko'nikmalarni nusxalash tugmasi (`7188fa5`) qo'shildi.
- Bosh sahifada qaysi loyihalar ko'rsatilishini admin endi aniq belgilaydi — `isFeatured` maydoni va "Feature on home" tugmasi orqali, avvalgi "birinchi 3 tasi" mantig'i o'rniga (`a2d0411`).

## Admin panel — Dashboard va sidebar (1-seans)

- YRES loyihasining admin dashboard'i namuna olinib, `/admin/dashboard` qo'shildi: portfolio/professions/xabarlar bo'yicha metrik kartalar, kategoriya bo'yicha bar-chart, so'nggi xabarlar ro'yxati — yangi backend endpoint yoki kutubxona (recharts) qo'shmasdan, mavjud admin API'lar va sof Tailwind bilan (`dd07c25`).
- `AdminLayout`dagi tekis yuqori navigatsiya o'rniga **kichraytiriladigan chap sidebar** (holat `localStorage`da saqlanadi, uzun sahifalarda ham ko'rinishi uchun `sticky`), mobil uchun ikon qatori, kichraytirish tugmasi navbarga ko'chirildi.

## Research sahifasi — to'liq admin-boshqariladigan qilindi (2-seans)

- `/research` deyarli butunlay kodga yozilgan edi (intro, iqtibos/h-index sonlari, Scholar/ORCID/Scopus/WoS ro'yxati, ta'lim bosqichlari). Endi `research_profile`, `research_profile_links`, `education_stages` jadvallari qo'shildi — `education_stages` ham `/research`, ham `/about` sahifasi tomonidan ishlatiladi, ikkalasi bir-biridan uzilib qolmasligi uchun (`1c14afa`).
- `publications` jadvaliga `status` ustuni va to'liq admin CRUD qo'shildi; shu jarayonda `onConflictDoNothing()`da unique target yo'qligi sababli seed skripti qayta ishga tushirilganda yozuvlar uch marta ko'payib ketayotgan eski xato ham tuzatildi.
- Yangi `/admin/research` sahifasi to'rtta bo'lim bilan: profil formasi, havolalar ro'yxati, ta'lim bosqichlari, nashrlar.

## So'nggi tozalash

- Yo'nalishlar soni endi dinamik bo'lgani uchun "To'rt yo'nalish" sarlavhasidagi qattiq "to'rt" soni olib tashlandi; til tanlash ro'yxatidan ortiqcha "UZ —" prefiksi olib tashlandi (`9446942`).
- Hero'dagi "100+ audit qilingan obyekt" ko'rsatkichi haqiqiy songa mos ravishda "70+"ga tuzatildi (`fad39c1`).

## Portfolio va Research — keyingi tozalash (2-seans)

- Bitta loyiha endi **bir nechta kategoriyaga** tegishli bo'lishi mumkin (masalan YRES — ham "developer", ham "energy-audit") — `category` ustuni `categories` massiviga o'zgartirildi, admin panelda checkbox-guruh va filtr pill'lari qo'shildi (`656f2d8`).
- Research profilidan "Affiliation" va statistik sonlar (iqtibos/h-index) olib tashlandi — qo'lda yangilab turish shart bo'lgan, Scholar API'siz qiyin saqlanadigan maydonlar edi; ta'lim bosqichlari endi accordion emas, har doim ochiq, bosqichma-bosqich fade-up bilan ko'rinadigan yo'l-xarita shaklida (`d4b1f65`). Ilmiy qiziqish teglari ham xuddi shu sababdan olib tashlandi (`84d5f90`).
- Scholar/ORCID/Scopus/WoS kartalari endi harf-monogramma o'rniga soddalashtirilgan chiziqli ikonkalar bilan ko'rsatiladi (`a299c9e`).

## Contact (Aloqa) sahifasi — bir necha bosqichli qayta ishlash (2-seans)

- `/contact` sahifasiga to'g'ridan-to'g'ri aloqa ma'lumotlari (email, telefon) va ijtimoiy tarmoq havolalari qo'shildi — dastlab `SAHIFALAR.md`da rejalashtirilgan, lekin hech qachon amalga oshirilmagan edi (`cfba117`), so'ng fikr-mulohaza asosida qayta dizayn qilindi: sub-yorliqlar, hover holatlari, email/telefonni bosganda clipboard'ga nusxalash, ijtimoiy tarmoqlar uchun to'liq kartalar (`6a6d10e`).
- Aloqa kanallari admin-boshqariladigan qilindi (`99e0e13`), keyin yuklanish paytida noshr etilgan kanal bir zumga ko'rinib qolish xatosi tuzatildi (`aa512b6`), footer'ning "Research" ustuni ham DB'ga ulandi (`9aa3438`).
- Yakunda: aloqa ma'lumotlari yiliga bir marta o'zgaradi, lekin footer har sahifada yuklanadi — shuncha tez-tez network so'rovi qilish foydadan ko'ra ko'proq muammo (loading-holat, murakkablik) keltirdi, shu sabab **statik matnga qaytarildi** (`c838a1f`) — bu jarayonda `research_profile_links` jadvalida seed qayta ishga tushirilganda yozuvlar takrorlanib ketayotgan yana bir eski xato ham tuzatildi (unique constraint yo'qligi sababli, xuddi `publications`da avval topilganidek).
- Hero'dagi "Bog'lanish" tugmasi endi sahifa ichidagi bo'limga emas, to'g'ridan-to'g'ri `/contact` sahifasiga olib boradi (`f483823`).
- `apps/api/tsconfig.json`da `outDir` `rootDir`siz yozilgani sababli IDE'da ko'rinib turgan (lekin `tsc --noEmit` orqali sezilmagan) TS5011 konfiguratsiya xatosi tuzatildi (`cb10281`).

## Production'ga chiqarish (Cloudflare Pages + Workers)

- Loyiha birinchi marta **production'ga chiqarildi**: `apps/api` — Cloudflare Workers (`saidmurod-api`), `apps/web` — Cloudflare Pages (`saidmurod-web`), ikkalasi ham Cloudflare'ning o'z GitHub integratsiyasi orqali ulandi — `main`ga har push'da o'zi build+deploy qiladi, GitHub Actions yoki GitHub Secrets kerak emas (`f946831`, `e005be8`).
- Deploy oldidan tayyorgarlik: `Bun.password` (argon2id) Cloudflare Workers'da mavjud bo'lmagani uchun Web Crypto PBKDF2-SHA256'ga almashtirildi; `wrangler.toml`ga `nodejs_compat` bayrog'i qo'shildi.
- **Ikkita production-only xato topilib tuzatildi:**
  1. Cloudflare Pages monorepo'dagi `workspace:*` sintaksisini standart `npm install`da tushunmagani uchun build muvaffaqiyatsiz bo'lgan — `BUN_VERSION` muhit o'zgaruvchisi qo'shilib, Build command'ga `bun install` aniq yozildi.
  2. Sirlar (`DATABASE_URL` va h.k.) `wrangler secret put` orqali to'g'ri kiritilgan bo'lsa ham, ishlab turgan Worker ularni ko'rmayotgan edi — sababi: `nodejs_compat` bayrog'i o'zi `process.env`ni to'ldirmas ekan, buning uchun alohida `nodejs_compat_populate_process_env` bayrog'i kerak ekan (`aee018b`). Bu tuzatilgach va domen (`saidmurod.com`) ulangach, sayt real ma'lumotlar bilan to'liq ishga tushdi.
- Matn tozalash: Farg'ona politexnika instituti hozirgi nomi (FDTU) bilan birga qo'shildi, "Energo auditor" → "Energiya auditori"ga standartlashtirildi, uch tilda (`858bec0`).

## 2026-12-22 — Portfolio ommaviy saytdan olindi

- Bosh sahifadagi loyihalar bloki, `/portfolio` sahifasi, menyudagi havola va yo'nalish sahifalaridagi loyihalar olib tashlandi. `/portfolio` ga kelgan eski havolalar bosh sahifaga yo'naltiriladi. Admin panel, API va bazadagi yozuvlar o'z joyida.
- Menyuda bo'shagan joyga hech qayerdan havola bo'lmagan `/about` (Men haqimda) qo'yildi.

## 2026-12-22 — Bosh sahifa telefon uchun qulaylashtirildi

- "Blogdan" va "Nashrlar" ro'yxatlari qo'shildi (`LatestSection.tsx`), har birida oxirgi 3 ta yozuv. API ishlamasa yoki ro'yxat bo'sh bo'lsa ustun ko'rinmaydi.
- Hero'dagi "70+ audit qilingan obyekt" o'rniga blogdagi maqolalar soni qo'yildi, son API'dan olinadi.
- Hero, "Men haqimda", "Ilmiy tadqiqotchi" va "Ilmiy faoliyat" matnlari umumiy yo'nalishlarga o'tkazildi: elektr ta'minoti ishonchliligi, qayta tiklanuvchi energiya, tarmoq xavfsizligi (`0005`, `0006` migratsiyalari). Hero matni qisqa va umumiy: soha va yo'nalishlar.
- Hero'ga energetika sohasidagi tajriba (2016-yildan beri, 10+ yil) qo'shildi.
- Yo'nalish kartasi butunlay havola bo'ldi, menyu tugmasi va footer havolalarining bosiladigan maydoni kattalashdi, bog'lanish bo'limiga telefon raqami qo'shildi.
- Hero zarrachalari matndan uzoqlashtirildi: keng ekranda faqat o'ng tomonda, torroq ekranda xira.

## 2026-12-22 — Claude va Claude Duet konnektori

- API'ga `/mcp` endpointi qo'shildi: Claude blog, loyihalar, nashrlar va profil matnlarini o'qiydi, tahrirlaydi, chop etadi, aloqa xabarlariga email orqali javob beradi. O'chirish vositasi yo'q. Ulash tartibi: [CLAUDE_ULASH.md](./CLAUDE_ULASH.md).
- Konnektor blog uchun rasm ham yuklaydi: havoladan nusxalab yoki faylni vaqtinchalik yuklash havolasiga yuborib.

## 2026-12-23 — Sayt tekshiruvidan keyingi tuzatishlar

- `/uz`, `/en`, `/ru` sahifalari botlarga o'z tilidagi sarlavha, canonical, hreflang va ulashish rasmini beradi (`og-{uz,en,ru}.png`). Avval hammasi inglizcha bosh sahifa bo'lib ko'rinardi. Yo'q manzil haqiqiy 404 qaytaradi.
- Sitemap'ga yo'nalish sahifalari qo'shildi.
- Blog posti ochilganda footer sakrashi yo'qoldi (CLS 0,34 dan 0 ga).
- `/` endi doim inglizchaga emas, saqlangan yoki brauzer tiliga olib boradi.
- Telefonda va yo'nalish kartalarida matn chapga tekislanadi, kengroq ekranda ikki chetga tekislash qoldi. Uchta karta qatorni to'liq egallaydi.
- Yo'nalish sahifalariga bog'lanish tugmasi, energiya auditoriga sertifikatlar qo'shildi. Admin yashirgan yo'nalish endi zaxira matn bilan ochilmaydi.
- CV sahifasi brauzerning PDF oynasi o'rniga varaqlarni o'zi chizadi (`pdfjs-dist`, faqat shu sahifada yuklanadi): varaqlar qog'ozdagidek alohida turadi, havolalar va matn belgilash ishlaydi. Yuklab olinadigan PDF o'zgarmaydi.
- "Men haqimda" CV bilan moslandi: "Yo'l" 2019-yildan boshlanadi, dasturlash 2021-yil fevraldan, sertifikatlarga berilgan sana va amal qilish muddati yozildi, yana ikkita sertifikat qo'shildi. Bazada PhD bosqichi to'ldirildi va 2026-yilgi maqola qo'shildi.
- Energetika tajribasi 2019-yildan (7+ yil), energo audit 2024-yildan hisoblanadi (Saidmurod qarori, avval 2016-yildan 10+ yil edi).
- SEO teglari: shaxs haqidagi JSON-LD endi server HTML'ida (avval faqat JS ishlagach chiqardi), unga `WebSite` va `ProfilePage` qo'shildi. Sahifa sarlavha va tavsiflari uch tilda to'ldirildi. API uzilganda post va yo'nalish sahifalari canonical sifatida `/en` ni ko'rsatmaydi.
- Blog posti matni JS ishlatmaydigan botlar uchun `<noscript>` ichida ham beriladi. `www.saidmurod.com` asosiy manzilga 301 bilan yo'naltiriladi (`apps/www-redirect`, qo'lda `wrangler deploy`).

## 2026-12-23 — Xavfsizlikni kuchaytirish

- Aloqa formasiga chegara qo'yildi: bitta tarmoqdan soatiga 5 ta xabar, kuniga ko'pi bilan 15 ta email bildirishnoma (qolgani admin panelda ko'rinadi). Avval chegara yo'q edi.
- Sahifalar va API xavfsizlik sarlavhalarini beradi: CSP, HSTS, iframe ichida ochish taqiqi.
- Admin sessiyasi parol yoki `ADMIN_GOOGLE_EMAIL` o'zgarganda darhol tugaydi (avval 7 kungacha ishlardi). Admin so'rovlarida `Origin` tekshiriladi.
- Kirish chegaralari IPv6'da butun /64 tarmoqni bitta mijoz deb sanaydi. Kirishga javob vaqti email mavjudligini bildirmaydi.
- Havola maydonlari faqat `http(s)` manzilni qabul qiladi. API'ning `workers.dev` manzili yopildi, production'da `localhost` uchun CORS olib tashlandi.
- Paketlar yangilandi: `bun audit` ogohlantirishlari 77 tadan 4 taga tushdi.

## 2026-12-23 — CV so'rov bilan ochiladi

- `/cv` endi CV o'rniga so'rov formasini ko'rsatadi. So'rov `/admin/messages` ga tushadi, u yerda 14 kunlik havola yuboriladi: "Faqat ko'rish" yoki "Ko'rish va yuklab olish".
- Havola ko'pi bilan 3 ta qurilmada ochiladi va `/admin/messages` da istalgan payt bekor qilinadi (`cv_links` jadvali, `0007_cv_links.sql`).
- CV fayli ommaviy domeni yo'q `saidmurod-private` R2 omborida (`PRIVATE_FILES`) saqlanadi. Avval `img.saidmurod.com/cv/cv.pdf` manzilida hammaga ochiq edi.
- Menyu ostidagi chiziq olib tashlandi.

## 2026-12-23 — Qish va Yangi yil bezagi

- Dekabr-fevralda hero zarrachalari qor bo'lib yog'adi. 15-dekabrdan 14-yanvargacha hero'da tabrik chiqadi. Sanalar `apps/web/src/lib/season.ts` da, bezak har qishda o'zi yoqilib o'chadi.

## 2026-12-23 — Hero raqamlari havola bo'ldi

- Beshta katak o'z tafsilotini ochadi: energetika "Yo'l" bo'limini, dasturlash va energo audit yo'nalish sahifasini, maqolalar blogni, nashrlar ilmiy ro'yxatni.
- Sahifadan sahifaga o'tganda ekran tepadan boshlanadi, `#bo'lim` havolalari (menyudagi "Yo'nalishlar" ham) kerakli joyga siljitadi.

## 2026-12-23 — "Men haqimda" matni

- Ta'lim ro'yxati eng yangisidan boshlanadi: PhD, magistr, bakalavr. "Assimetriya" va "nomutanosiblik" o'rniga hamma joyda "nosimmetriya" yoziladi.

## 2026-12-24 — Xato haqida xabar berish

- Matnni belgilab Ctrl+Enter (Mac'da ⌘+Enter) yoki footer'dagi "Xabar bering" bosilsa, xabar oynasi ochiladi. Ism va email so'ralmaydi. Suzuvchi tugma ataylab yo'q (loyiha egasining qarori).
- Xabarlar `mistake_reports` jadvaliga (`0008_mistake_reports.sql`) yoziladi va `/admin/mistakes` da ko'rinadi.
- Sahifa chizilishida xato chiqsa, oq ekran o'rniga xabar va "Sahifani yangilash" tugmasi chiqadi (`ErrorBoundary`).
- Footer'ga sayt ma'lumotlaridan foydalanganda saidmurod.com ga havola berish sharti yozildi.

## 2026-12-24 — Bitta kirish sahifasi

- `/admin/login` sahifasi olib tashlandi: admin ham umumiy `/{locale}/login` dan Google yoki admin paroli bilan kiradi va so'ragan bo'limiga qaytadi. Admin va tashrif buyuruvchi hisoblari bazada alohida qoladi.

## 2026-12-24 — Blog qidiruvda ko'proq chiqishi uchun

- Maqolaga qo'lda tavsif yozish mumkin (admin muharrirdagi "Tavsif" va Claude ulagichidagi `excerpt`). Qo'lda yozilgan tavsif matn o'zgarganda saqlanadi, bo'sh qoldirilsa avvalgidek matn boshidan olinadi. Yetti maqolaning tavsifi `0009_post_descriptions.sql` bilan yozildi.
- Maqola ostida avval shu mavzudagi yozuvlar chiqadi. `/blog` ro'yxati JS ishlatmaydigan botlarga ham ko'rinadi.
- `blog.saidmurod.com` yangi manzillarga 301 bilan yo'naltiriladi (eski blog repo'sida). 2026-12-22 dagi "301 qilinmaydi" qarori bekor qilindi.

## Push holati

Barcha yuqoridagi commitlar `main` branch orqali `github.com/Saidmurodjon/saidmurod`ga push qilingan va **production'da jonli**: `https://saidmurod.com` (Cloudflare Pages) + `https://api.saidmurod.com` (Cloudflare Workers).
