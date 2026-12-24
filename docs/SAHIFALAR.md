# Sahifalar va ularning mazmuni — saidmurod.com

> Manba: [aim.md](./aim.md), [WEBURLS.md](./WEBURLS.md), sahifa ro'yxati uchun [STRUKTURA.md](./STRUKTURA.md) 4-bo'lim.
> Har bir sahifa uz/en/ru tillarida, kun/tun rejimida ishlaydi (global qoida, alohida ko'rsatilmaydi).
> **Holat**: quyidagi barcha ommaviy sahifalar + admin panel amalga oshirilgan va lokal dev'da (real Neon DB, real Resend email bilan) tekshirilgan. Reja bilan farq qilgan joylar pastda "⚙️ Amalga oshirilganda" izohi bilan ko'rsatilgan.

## Amalga oshirilgan qo'shimcha sahifa: Admin — Messages

Rejada yo'q edi, foydalanuvchi so'rovi bilan qo'shildi: `/admin/messages` — barcha kelgan aloqa xabarlari ro'yxati, har biriga admin panelidan to'g'ridan-to'g'ri javob yozish (Resend orqali xabar yuboruvchining email'iga boradi, "Reply-To" — `info@saidmurod.com`). Javob yuborilgan xabarlar "Replied [sana]" belgisi bilan ko'rsatiladi. `AdminLayout`da "Portfolio" bilan bir qatorda nav sifatida.

## Global elementlar (har bir sahifada)

**Header (Navbar)**
- Logotip/ism → bosh sahifaga havola
- Navigatsiya: Bosh sahifa, Men haqimda, Yo'nalishlar (dropdown: Dasturchi / Energo auditor / Ilmiy tadqiqotchi / Data science), Portfolio, Ilmiy faoliyat, Aloqa
- "Blog" tugmasi → tashqi havola `blog.saidmurod.com` (yangi tabda ochiladi)
- Til almashtirgich: UZ / EN / RU
- Kun/tun rejim tugmasi
- Mobil versiyada: hamburger menyu

**Footer**
- Qisqa bio (1-2 gap) + unvonlar
- Tezkor havolalar (sitemap): sahifalar ro'yxati
- Ijtimoiy tarmoq va aloqa ikonalari: Telegram, GitHub, LinkedIn, Instagram, Email, Telefon
- Ilmiy profillar: Google Scholar, ORCID, Scopus, Web of Science
- "Blog" havolasi
- Copyright va yil

---

## 1. Bosh sahifa — `/`

| Bo'lim | Mazmuni |
|---|---|
| Hero | Ism-familya (Saidmurod Hamdam), qisqa slogan (masalan "Dasturchi. Energo auditor. Tadqiqotchi."), profil rasmi, 2 ta CTA tugma: "Portfolio" va "Bog'lanish" |
| 4 yo'nalish kartochkalari | Har biri: ikonka, nomi (Full-stack dasturchi / Energo auditor / Ilmiy tadqiqotchi / Data science mutaxassisi), 1 qatorlik tavsif, "Batafsil" havolasi tegishli professions sahifasiga |
| Statistika bloki | "5+ yil dasturlash tajribasi", "2+ yil energo audit tajribasi", "100+ audit qilingan obyekt", (ilmiy nashrlar soni — Scholar'dan olinishi mumkin) |
| Tanlangan portfolio loyihalari | 3 ta so'nggi/tanlangan loyiha kartochkasi (rasm, nom, texnologiyalar, havola) + "Barcha loyihalar" tugmasi → `/portfolio` |
| Blog teaser (ixtiyoriy, keyingi bosqich) | "Oxirgi maqolalar" — `blog.saidmurod.com`dan RSS/API orqali 2-3 ta sarlavha + "Blogga o'tish" tugmasi |
| Aloqa CTA | Qisqa matn + "Bog'lanish" tugmasi → `/contact` |

---

## 2. Men haqimda — `/about`

| Bo'lim | Mazmuni |
|---|---|
| Profil bloki | Katta rasm, ism, joriy unvonlar ro'yxati |
| Bio | To'liq tanishtiruv matni (aim.md'dagi ma'lumotlar asosida yoziladi) |
| Ko'nikmalar (skills) | Texnik ko'nikmalar guruhlangan holda: Frontend (React, ...), Backend (Node.js, ...), Tillar (JavaScript, Python, SQL, ...), Boshqa (energo audit vositalari, data science kutubxonalari) |
| Tajriba yo'li (timeline) | Yillar bo'yicha: dasturlash faoliyati bosqichlari, energo audit faoliyati bosqichlari, ilmiy faoliyat bosqichlari |
| Ta'lim / sertifikatlar | Asl hujjatlar (`assets/`) saytda ko'rsatilmaydi — faqat quyidagi ma'lumotlar matn sifatida chiqariladi:<br>**Bakalavr** — Farg'ona politexnika instituti, "Energetika (gidroenergetika)" yo'nalishi, kvalifikatsiya: Muhandis-energetik, 2023-yil 1-iyul, Farg'ona (ro'yxat №1302)<br>**Magistr** — "TIIAME" Milliy tadqiqot universiteti (Toshkent), "Elektr ta'minoti (tarmoqlar bo'yicha)" mutaxassisligi, kvalifikatsiya: Muhandis-energetik, 2025-yil 20-iyun, Toshkent (ro'yxat №9371)<br>**PhD** — 05.05.01 ixtisosligi bo'yicha (davom etmoqda)<br>**Energiya auditori sertifikatlari** — quyida 3.2-bo'limda batafsil<br>**Energy Expert Basic Course** — Ajou University in Tashkent + Energy Expert Training Center, 29-iyul 2025 (sertifikat №EEBI20250729-254)<br>**Energy Expert Advanced Course** — Ajou University in Tashkent + Energy Expert Training Center, 29-avgust 2025 (sertifikat №EEAI20250829-015) |
| CTA | "Portfolioni ko'rish" va "Bog'lanish" tugmalari |

---

## 3. Yo'nalishlar (Professions) — 4 ta alohida sahifa

Umumiy shablon (barcha 4 sahifada bir xil tuzilma, mazmuni farqlanadi):

| Bo'lim | Mazmuni |
|---|---|
| Sarlavha | Yo'nalish nomi + qisqa tavsif (1-2 gap) |
| Ko'nikmalar/texnologiyalar | Shu yo'nalishga oid ro'yxat |
| Tajriba tafsiloti | Yillar, loyihalar/obyektlar soni, muhim yutuqlar |
| Tegishli portfolio | Faqat shu yo'nalishga oid loyihalar filtri (portfolio'dan `category` bo'yicha) |
| CTA | "Hamkorlik taklifi" yoki "Bog'lanish" tugmasi |

**3.1 Full-stack dasturchi — `/professions/developer`**
- Texnologiyalar (GitHub repolaridan aniqlandi): JavaScript/TypeScript, Node.js, Express, React, Tailwind CSS, Bootstrap, MongoDB, MySQL, REST API, Python, Dart/Flutter, Telegraf (Telegram bot API)
- GitHub profiliga havola (`github.com/Saidmurodjon`)
- Namunaviy loyihalar (GitHub'dagi ochiq repolardan tanlangan):
  1. **media-downloader-bot** — Instagram/TikTok'dan video yuklab beruvchi Telegram bot (Node.js, Express, MongoDB, Telegraf)
  2. **HisobKit / HisobKitPlatform** — hisob-kitob mobil ilovasi va backend platformasi (Dart/Flutter + TypeScript)
  3. **image-word-agent** — lokal AI agent: rasmni tahlil qilib Word hujjatga aylantiradi (Python)
  4. **hackathon-front** — "Tibbiyot sohasini tizimlashtirish" hackathon loyihasi (React, Tailwind CSS, REST API)
  5. **government-backend-and-bot** / **domain-site-admin-panel** — davlat xizmati uchun backend, bot va admin panel (Node.js, MongoDB/MySQL, Telegraf, REST API)
  6. **energetics-faculty** / **energetika-institute-uz** — energetika sohasidagi tashkilotlar uchun saytlar (React, Tailwind CSS) — dasturlash va energetika yo'nalishlarini bog'lovchi loyiha sifatida alohida ta'kidlanadi
- **Private repolar** (Chrome orqali login qilingan holda GitHub'dan to'liq ro'yxat olindi — 70+ repo, 3 sahifa):
  - **my-company** — "Full-stack company platform: Hono API on Cloudflare Workers, React/Vite frontend on Cloudflare Pages, Neon PostgreSQL" — **foydalanuvchi tasdiqladi: bu alohida, saidmurod.com bilan bog'liq bo'lmagan loyiha**, portfolio'da alohida loyiha sifatida ko'rsatiladi (referens/shablon sifatida ishlatilmaydi)
  - **energy-auditor** (TypeScript) — energo audit uchun alohida ilova/tizim — Energo auditor sahifasida asosiy loyiha sifatida ko'rsatilishi mumkin
  - **CallRecorder** — Android qo'ng'iroqlarni yozib oluvchi ilova (Kotlin, Jetpack Compose, MVVM) — "mobil dasturlar" ga misol
  - **blog** — blog.saidmurod.com manba kodi (JavaScript)
  - **medicines-ui / medicines-backend** — tibbiyot/dorixona mavzusidagi loyiha (JavaScript)
  - **domain-registration-frontend** — domen ro'yxatga olish tizimi (React, Axios, Tailwind)
  - **uzs** — "UzStandart ochiq ma'lumot portali" (JavaScript)
  - **open-budget / openbudgetbot** — ochiq byudjet sayti va Telegram bot (JavaScript, PHP)
  - **AI-tutorial** — AI bo'yicha o'quv/repo loyihasi (Python)
  - **smartx.uz** — GitHub profilidagi "SmartX" tashkiloti bilan bog'liq sayt
- **Public qo'shimcha loyihalar** (2-3-sahifalarda topilgan):
  - **tezis-backend** — "Farg'ona politexnika instituti Energetika Fakulteti uchun" backend (Node.js, Express, MongoDB) — ilmiy/akademik faoliyat bilan bog'liq, `Research` sahifasiga ham havola qilish mumkin
  - **dentist-clinic-frontend/backend** — stomatologiya klinikasi sayti (React, Bootstrap5)
  - **government-backend-and-bot / GovernmentServicebot / domain-site-admin-panel** — davlat xizmatlari uchun backend, bot va admin panel
- **Foydalanuvchi qarori**: barcha loyihalar (public + private) Neon DB'ga portfolio yozuvi sifatida qo'shiladi; **qaysi birini saytda ko'rsatish/yashirish admin panel orqali hal qilinadi** (qo'lda kod o'zgartirish emas). Demak `portfolio_items` jadvalida `is_published` (yoki `status: draft/published`) maydoni bo'lishi shart.

**3.2 Energo auditor — `/professions/energy-audit`**
- Tajriba: 2+ yil, 100+ bino va sanoat korxonasi energo auditi
- Xizmat turlari (foydalanuvchi tasdiqladi — barchasi taqdim etiladi):
  - Energetik tekshiruv va audit hisoboti
  - Energiya tejash bo'yicha tavsiyalar
  - Termografiya (issiqlik tasvirlash)
  - Energiya balansi hisob-kitobi
- Litsenziya/sertifikat (asl fayllar `assets/`da, saytda faqat matn sifatida ko'rsatiladi — original skan/PDF chiqarilmaydi):
  - **"Energiya auditori" sertifikati (bino-inshootlar uchun)** — №EAB-250001264, test natijasi 44 ball, berilgan 04.04.2026, amal qilish muddati 04.04.2029. Bergan tashkilot: O'zbekiston Respublikasi Vazirlar Mahkamasi huzuridagi Energiya samaradorligi milliy agentligi va "O'zenergoinspeksiya" (Elektr energiyasi, neft mahsulotlari va gazdan foydalanishni nazorat qilish inspeksiyasi)
  - **"Energiya auditori" sertifikati (sanoat uchun)** — №EAS-250000060, test natijasi 40 ball, berilgan 20.06.2026, amal qilish muddati 20.06.2029 — bergan tashkilotlar yuqoridagi bilan bir xil
  - **Energy Expert Basic Course** — Ajou University in Tashkent / Energy Expert Training Center, 29-iyul 2025 (№EEBI20250729-254)
  - **Energy Expert Advanced Course** — Ajou University in Tashkent / Energy Expert Training Center, 29-avgust 2025 (№EEAI20250829-015)
- Case study bloki: obyektlarning aksariyati **strategik obyektlar** bo'lgani uchun aniq nom/manzil/ma'lumotlar **oshkor etilmaydi**. Sahifada shaxsni/obyektni aniqlab bo'lmaydigan umumiy shaklda ko'rsatiladi, masalan: "Sanoat korxonasi (nomi maxfiy) — energiya balansi audити, X% energiya tejash tavsiya qilindi" kabi anonimlashtirilgan format.

**3.3 Ilmiy tadqiqotchi — `/professions/researcher`**
- Ilmiy yo'nalish (ORCID'dagi nashrlar asosida aniqlandi): **Elektr energetikasi** — transformatorlarning issiqlik holatini modellashtirish, elektr tarmoqlarida kuchlanish nosimmetriyasi (voltage unbalance) va nosimmetrik jarayonlarni aniqlash algoritmlari
- Ilmiy profillarga qisqa havolalar (to'liq ro'yxat `/research`da)
- "Ilmiy faoliyatni to'liq ko'rish" tugmasi → `/research`

**3.4 Data science mutaxassisi — `/professions/data-science`**
- Google Scholar profilida "Data Science" va "Artificial Intelligence" rasman **ilmiy qiziqish sohalari** sifatida ko'rsatilgan (Institute of Energy Problems of the Academy of Sciences of the Republic of Uzbekistan)
- **Ko'nikmalar** (Mohir Dev "Data sayns va Sun'iy intellekt 2.0" kursi dasturidan olindi — `ds.mohirdev.uz`):
  - Python asoslari (sintaksis va ma'lumotlar bilan ishlash)
  - Data sayns metodologiyasi
  - Ma'lumotlar tahlili — raqamli va jadvalli ma'lumotlar
  - Ma'lumotlarga ishlov berish — bazadan olish, tozalash, birlashtirish (ETL)
  - Ma'lumotlar bazasi va SQL — PostgreSQL
  - Ma'lumotlarni vizualizatsiya qilish
  - Machine Learning va Deep Learning
  - NLP / Audio — Speech-to-Text (STT) va Text-to-Speech (TTS) texnologiyalari (bonus modul)
- **Amaliy loyihalar** (kurs dasturi mavzulari; foydalanuvchi tasdig'i bilan bajarilish holati belgilandi):
  1. ✅ **Tayyor** — Restoran biznesi tahlili (ma'lumotlarga ishlov berish) — portfolio'ga qo'shiladi
  2. ✅ **Tayyor** — Xalqaro baxt holatini grafiklar bilan ifodalash (vizualizatsiya) — portfolio'ga qo'shiladi
  3. ⏳ Bajarilmagan — Bank mijozlarining noroziligini o'rganish — churn tahlili (Machine Learning)
  4. ⏳ Bajarilmagan — Mijozlarni xarajat turiga qarab segmentlash (Machine Learning)
  5. ⏳ Bajarilmagan — Sirroz bemorlarining omon qolish prognozini aniqlash (Deep Learning, sertifikat loyihasi)
- Yondosh GitHub loyihalari: **local-agent**, **image-word-agent**, **AI-tutorial** (Python, AI-agentlar) — klassik data science'dan ko'ra AI-agent avtomatizatsiyasiga yaqin, ammo "Data Science / AI" ko'nikmasi namunasi sifatida qo'shilishi mumkin
- Portfolio sahifasida (bo'lim 4) faqat 1 va 2-loyihalar "data science" filtri ostida ko'rsatiladi; 3-5 loyihalar tugallangach admin panel orqali qo'shiladi.

---

## 4. Portfolio — `/portfolio`

> **2026-12-22: ommaviy saytdan olib tashlandi** (Saidmurod qarori). Bosh sahifa bloki, menyu, `/portfolio` va yo'nalish sahifalaridagi loyihalar yo'q; admin panel, API va baza saqlangan. Menyudagi va dasturchi sahifasidagi "Portfolio" havolasi hamda eski `/:locale/portfolio` manzili https://altiv.uz/projects ga olib boradi (2026-12-23). Quyidagi matn tarix uchun.

| Bo'lim | Mazmuni |
|---|---|
| Filtr/tablar | Barchasi / Dasturlash / Energo audit / Ilmiy / Data science |
| Loyiha kartochkalari | Rasm/skrinshot, nomi, qisqa tavsif, ishlatilgan texnologiyalar (badge'lar), havolalar (Demo, GitHub, PDF-hisobot — turiga qarab). Faqat **admin panelda "published" deb belgilangan** loyihalar ko'rsatiladi (70+ repodan GitHub orqali yig'ilgan ma'lumotlar — 3.1-bo'limga qarang). |
| Loyiha tafsiloti (ixtiyoriy, keyingi bosqich) | `/portfolio/:slug` — to'liq tavsif, rasm galereyasi, muammo/yechim/natija (hali qilinmagan) |

**⚙️ Amalga oshirilgan holat**: filtr tugmalari (Barchasi + 4 kategoriya) ishlaydi, ma'lumot `GET /api/portfolio`dan (Neon DB, faqat `status=published`) real vaqtda olinadi. Boshlang'ich seed: 3 ta loyiha (`media-downloader-bot`, "Restaurant business analysis", "Energy Auditor"). Qolgan GitHub loyihalarini (70+ repo) qo'shish — quyidagi "Keyingi qadam"ga qarang.

---

## 4b. Admin panel — `/admin` (himoyalangan, faqat egasi uchun)

Foydalanuvchi qarori bilan qo'shildi: barcha portfolio yozuvlari DB'da saqlanadi, lekin saytda ko'rinishini admin hal qiladi.

| Bo'lim | Mazmuni |
|---|---|
| Kirish | Umumiy `/{locale}/login` sahifasi: Google (admin hisobi) yoki admin paroli |
| Portfolio boshqaruvi (`/admin/portfolio`) | Har bir loyiha yozuvi uchun: ko'rsatish/yashirish (`published`/`draft`), tavsifni tahrirlash, rasm yuklash, tartibni o'zgartirish |
| Nashrlar boshqaruvi (ixtiyoriy) | Ilmiy nashrlar ro'yxatini qo'lda tahrirlash (Scholar/Scopus qo'lda sinxronlanmagani uchun) |
| Aloqa formasi xabarlari (`/admin/messages`) | Kelgan xabarlar ro'yxati + **javob yozish** (Resend orqali yuboriladi, "Replied" belgisi bilan) |

Bu sahifa jamoat foydalanuvchilariga (frontend navigatsiyada) ko'rsatilmaydi, faqat to'g'ridan-to'g'ri URL + autentifikatsiya orqali kiriladi.

**⚙️ Amalga oshirilgan holat**: hammasi ishlaydi — login (email+parol→JWT httpOnly cookie), portfolio ro'yxati va **to'liq tahrirlash formasi** (sarlavha/tavsif/kategoriya/texnologiyalar/URL'lar, faqat publish/draft emas), xabarlar ro'yxati va javob yozish. Rasm yuklash (fayl sifatida) hali qilinmagan — hozircha faqat rasm **URL**'i kiritiladi.

---

## 5. Ilmiy faoliyat — `/research`

| Bo'lim | Mazmuni |
|---|---|
| Qisqa kirish | Ilmiy faoliyat haqida umumiy matn |
| Profil havolalari | Google Scholar, ORCID (`0009-0001-5136-5830`), Scopus, Web of Science (ResearcherID `QQC-3251-2026`) — har biri ikonka + tugma bilan |
| Ilmiy tashkilot | Institute of Energy Problems of the Academy of Sciences of the Republic of Uzbekistan (Google Scholar profili bo'yicha) |
| Ilmiy qiziqish sohalari | Power Engineering, Renewable Energy, Energy Audit, Data Science, Artificial Intelligence, Information (Scholar profilidan) |
| Nashrlar ro'yxati | Chrome orqali (login qilingan holatda) ORCID, Google Scholar va Scopus'dan tasdiqlandi — jami **3 ta nashr**: <br>1. *"Development of an algorithm for identifying asymmetric processes in electric distribution networks"* — D. Yusupov, A. Muminov, O. Kutbidinov, M. Anorboyev, S. Khamdamov — ICTEA: International Conference on Thermal Engineering, 1(1), 2024 — 4 marta iqtibos keltirilgan (Scholar) <br>2. *"Modeling and predicting the thermal state of a transformer through an adaptive intelligent approach"* — M. Mukhammadjonov, Y. Dilmurod, O. Kutbidinov, K. Saidmurodjon va b. — Vibroengineering Procedia 60, 626-633, 2025 — 2 marta iqtibos keltirilgan <br>3. *"Simulation model for determining the voltage unbalance coefficient in distribution electrical networks"* — Молодой учёный (Young Scientist), 2025 |
| Hammualliflar | Odiljon Kutbidinov (dotsent), Dilmurod Yusupov (O'zR FA Energetika muammolari instituti), Muxammadjonov Muxammadyusuf (Farg'ona davlat texnika universiteti) |
| Statistika (Google Scholar) | Citations: **6**, h-index: **2**, i10-index: **0** |
| Statistika (Scopus, Scopus ID 59227849800) | Hujjatlar: 1, Iqtiboslar: 1, h-index: 1 — affiliatsiya: TIIAME NRU, Toshkent |
| Statistika (Web of Science, ResearcherID QQC-3251-2026) | Jami hujjatlar: 3, WoS'da indekslangan: 1, indekslanmagan: 2 |

**⚙️ Amalga oshirilgan holat**: 3 ta nashr `GET /api/publications`dan (Neon DB, seed qilingan) real vaqtda chiqadi. Statistika (citations/h-index) hozircha sahifada **qo'lda** yozilgan (frontend'da hardcode qilingan raqamlar) — Scholar/Scopus/WoS avtomatik sinxronlanmagani sababli; kelajakda admin panel orqali tahrirlanadigan qilish mumkin.

---

## 6. Aloqa — `/contact`

| Bo'lim | Mazmuni |
|---|---|
| Kontakt ma'lumotlari | Email: `info@saidmurod.com` (yoki `info@saidmurod.uz`), Telefon: `+998 91 131 20 71` |
| Ijtimoiy tarmoqlar | Telegram (`t.me/saidmurod_hamdam`), GitHub, LinkedIn, Instagram — ikonka + havola |
| Aloqa formasi | Maydonlar: Ism, Email, Xabar mavzusi (ixtiyoriy), Xabar matni; "Yuborish" tugmasi → backend `contact` endpointiga POST |
| Muvaffaqiyat/xato holati | Forma yuborilgach tasdiqlash xabari yoki xatolik ko'rsatiladi |

**⚙️ Amalga oshirilgan holat**: forma to'liq ishlaydi — `POST /api/contact` orqali Neon DB'ga yoziladi VA Resend orqali `info@saidmurod.com`ga bildirishnoma email boradi (sayt URL'i va admin dashboard havolasi bilan). Email yuborish "best-effort" — muvaffaqiyatsiz bo'lsa ham xabar saqlanadi, foydalanuvchiga xatolik ko'rsatilmaydi.

---

## Amalga oshirish tarixi (qisqacha)

- GitHub'dagi private repolar to'liq ro'yxati olindi (70+ repo, Chrome orqali) — jumladan `my-company`, `energy-auditor`, `CallRecorder`, `blog`, `data-science`.
- Google Scholar, Scopus, Web of Science'dan haqiqiy nashrlar, hammualliflar va statistika olindi.
- `my-company` — saidmurod.com bilan bog'liq emasligi tasdiqlandi.
- Diplom (bakalavr, magistr) va 4 ta sertifikat matnlari About/Energo auditor sahifalariga kiritildi; asl fayllar saytga yuklanmadi.
- Data science ko'nikmalari Mohir Dev dasturidan olindi; 5 ta amaliy loyihadan 1-2 tasi tayyor deb belgilandi.
- **Butun sayt qurildi va ishga tushirildi**: React+Vite+Tailwind frontend, Hono+Bun API, Neon DB (migratsiya+seed), admin panel (JWT auth, portfolio to'liq tahrirlash, xabarlarga javob), Resend email integratsiyasi — barchasi lokal dev'da brauzer orqali sinovdan o'tkazildi.
- **Portfolio to'ldirildi**: foydalanuvchi 12 ta GitHub loyihasini tanladi (`yres`, `smart-monitoring`, `HisobKit`, `local-agent`, `CallRecorder`, `blog`, `energetika-institute-uz`, `touchId-ui`+`government-backend-and-bot` — bitta loyiha, `edu`, `domain-registration-frontend`+`domain-registration-backend` — bitta loyiha, `hackathon-front`). Har biri **GitHub CLI (`gh repo clone`) orqali to'liq klonlanib**, real kod/README/package.json o'qilib, aniq tavsif va texnologiyalar yozildi (shunchaki repo-ro'yxat sahifasidagi yuzaki tavsif emas). Hammasi `status: draft` sifatida DB'ga qo'shildi (`db/seed-more-projects.ts`) — qaysi birini chop etish `/admin/portfolio`dan tanlanadi.
  - Muhim topilmalar: `yres` — Saidmurodning o'z Excel-asosidagi energo audit hisob-kitobini to'liq SaaS platformaga aylantirgan yirik loyihasi (bizning saytimiz bilan bir xil Hono+Neon+Cloudflare stack); `smart-monitoring` — GES (gidroenergetika) uskunalarini real vaqtda monitoring qiluvchi tizim; `energetika-institute-uz` — uning ilmiy ishlaydigan O'zR FA Energetika muammolari institutining rasmiy sayti; `touchId-ui` nomi chalg'ituvchi — aslida hokimiyat texnik xizmat ko'rsatish/dalolatnoma tizimi (TouchID/barmoq izi bilan bog'liq emas).

## Keyingi qadam (hali qilinmagan)

1. Admin panelda "yangi loyiha qo'shish" (Create) tugmasi — hozircha faqat mavjudlarini tahrirlash va publish/draft almashtirish bor, yangisini qo'shish faqat DB seed skripti orqali.
2. Portfolio loyiha tafsiloti sahifasi (`/portfolio/:slug`) — hali qilinmagan.
3. Rasm yuklash (fayl sifatida, hozir faqat URL) — hali qilinmagan.
4. Scholar/Scopus/WoS statistikasini (citations, h-index) admin paneldan tahrirlanadigan qilish — hozircha frontend'da hardcode.
5. Cloudflare'ga real deploy (`STRUKTURA.md` 12-bo'lim) — hali qilinmagan, hozircha faqat lokal dev.
6. Login rate-limit hozircha in-memory — Cloudflare Workers'ga o'tganda KV/Durable Object'ga almashtirilishi kerak.
7. `hackathon-tibbiyot` loyihasi uchun hackathon nomi/tashkiloti/yili hali aniqlanmagan (LinkedIn'dan avtomatik topib bo'lmadi) — foydalanuvchi keyinroq to'ldirishi mumkin.
