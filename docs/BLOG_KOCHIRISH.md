# blog.saidmurod.com ni saidmurod.com/blog ga köçiriş rejasi

Qaror (Saidmurod, 2026-12-22). Ikki sayt birlaşadi, blog `saidmurod.com/blog` da turadi.
301 yönaltiriş qilinmaydi (**2026-12-24 da özgardi:** eski manzillar 301 bilan yangisiga ötadi, egasining roziligi bilan). Telegramdagi havolalar qölda yangi manzilga almaştiriladi.
Postlar saidmurod.com bazasiga köçiriladi, blog ilovasi (`~/Desktop/blog`) keyin töxtatiladi.

Saidmurod aytgan: birlaştiriş, `/blog` manzili, 301 yöqligi, Telegram havolalari qölda.
2026-12-22 da tasdiqlangan: bazaga köçiriş, slug tuzatiş (3-bölim), Tiptap (4.5) va 7-bölimdagi takliflar. Faqat 7.6 ("anfis 93") javobi kutilmoqda.

Altiv bilan çegara (qaror altiv `00_BOSHLASH.md` 5-bölimda): blog altiv.uz ga köçmaydi. Energoaudit va şaxsiy mavzular saidmurod.com/blog da, IT va kompaniya mazmuni altiv.uz `/articles` va `/news` da. Altiv bazasida blog.saidmurod.com ga havola yöq, u tomonda almaştiriladigan narsa yöq.

### Seanslar taqsimoti

| Seans | Repo | Vazifa |
|---|---|---|
| saidmurod | `~/Desktop/saidmurod` | Barça kod, import, deploy. Şu faylni ham faqat şu seans yangilaydi |
| blog | `~/Desktop/blog` | Yangi imkoniyat qöşilmaydi. 5-bölimdagi muzlatiş, canonical va oxirida töxtatiş |
| altiv | `~/Desktop/altiv` | Kod özgarmaydi, tayyor kod manbasi (4-bölim). `00_BOSHLASH.md` jurnalini yuritadi |

2026-12-22 holati: blog repo'da tugallanmagan iş yöq (`main` = `origin/main` = a680f22), köçiriş kodi heç qayerda boşlanmagan.

## 1. Boşlanğiç holat (2026-12-22, prod D1 `blog` dan faqat öqib olingan)

| Narsa | Soni | Nima qilinadi |
|---|---|---|
| Postlar | 12 (6 çiqqan, şundan 5 tasi ommaviy, 6 qoralama) | çiqqan va kerakli qoralamalar köçadi, testlar köçmaydi (3-bölim) |
| Yopiq post (email orqali oçiladigan) | 1 çiqqan (`secret-post`, test) | imkoniyat köçmaydi |
| Foydalanuvçilar | 3 (1 admin) | köçmaydi, admin saidmurod.com dagi `admin_users` dan kiradi |
| Izohlar | 1 | köçmaydi (izoh bölimi qilinmaydi) |
| Obunaçilar | 6 (5 faol) | jadval köçadi (`unsubscribe_token`, `unsubscribed_at` bilan), söraladi (7-bölim) |
| Hujjatlar | 1 yopiq ("anfis 93") | hujjat boşqaruvi köçmaydi. Diqqat: `/api/docs/:slug` havolasi blog Worker'i bilan birga öladi (7-bölim) |
| Rasmlar | 25 ta, R2 `blog-images`, `img.saidmurod.com` | joyida qoladi, postdagi rasm manzillari özgarmaydi |
| Körişlar (`views`) | 2 | ustun bilan köçadi |

5 ta ommaviy post HTML'i tekşirildi: faqat `p, br, h2, h3, img, em, strong, a, ul, li, blockquote`, klass va style yöq. Qoralamalarda kod bloki ham bor (25). Tiptap ularni biroz özgartirib saqlaydi, tozalaş 5-bölim 2-bandda.
Muqova rasmi faqat 28-postda bor, qolgan 4 tasiga Telegram kariçkasi uçun umumiy `og:image` kerak (hozir saidmurod.com da umuman yöq).

`img.saidmurod.com` va `docs.saidmurod.com` R2 bucketlarga bağlangan, blog workerini töxtatiş ularga ta'sir qilmaydi.

## 2. Manzillar

| Eski | Yangi |
|---|---|
| `blog.saidmurod.com/` | `saidmurod.com/blog` |
| `blog.saidmurod.com/post/:slug` | `saidmurod.com/blog/:slug` |
| `blog.saidmurod.com/search` | `saidmurod.com/blog` sahifasidagi qidiruv (alohida sahifa yöq) |

Blog faqat özbekça, shuning uçun `/blog` til prefiksisiz (`/uz/`, `/en/` emas) turadi. Header va footer `uz` tilida çiqadi.

## 3. Postlar va yangi slug

Havolalar baribir qölda almaştirilgani uçun buzuq slug'lar (apostrof örnida tire, oxirida tire) şu safar tuzatiladi. Qolganlari özgarmaydi.

| id | Holat | Eski slug | Yangi slug |
|---|---|---|---|
| 28 | çiqqan | qishda-turar-joyda-issiqlik-yoqotilishi-va-uni-kamaytirish-yollari | özgarmaydi |
| 27 | çiqqan | ma-lumotingiz-qanday-qo-ldan-ketadi-va-uni-qanday-saqlab-qolish-mumkin | malumotingiz-qanday-qoldan-ketadi-va-uni-qanday-saqlab-qolish-mumkin |
| 24 | çiqqan | rustdesk-bepul-va-ishonchli-masofaviy-boshqaruv-vositasi | özgarmaydi |
| 11 | çiqqan | insonlar-nega-pul-to-lashdan-qochishadi- | insonlar-nega-pul-tolashdan-qochishadi |
| 10 | çiqqan | hayotda-barqaror-rivojlanish-siri | özgarmaydi |
| 29 | qoralama | quyosh-paneli-nega-yillar-otib-kamroq-elektr-beradi | özgarmaydi |
| 26 | qoralama (private) | aqlli-energetika-tarmoqlarida-smart-grid-… | qisqartiriladi, çiqarilganda |
| 25 | qoralama (private) | ma-lumotlarni-siqish-entropiya-… | malumotlarni-siqish-entropiya-… |
| 5 | qoralama | tartibsizlikdan-tartibga--nega-men-baribir-notion-ga-qaytdim- | tartibsizlikdan-tartibga-nega-notionga-qaytdim |
| 23, 22, 21 | test | secret-post, ted, test-uchun | köçmaydi |

## 4. Bosqiçlar

Har bosqiç alohida commit, `feat/blog` branchida (`main` dan). Prodga faqat 5-bölimda çiqiladi.
Avval `docs/readme` branchi `main` ga qöşiladi, undagi README va CLAUDE.md commitlari hali `main` da yöq.

Altivda React 19 da işlayotgan tayyor kod bor, noldan yozilmaydi, moslab olinadi:

| Kerak | Altivdagi manba (`~/Desktop/altiv/apps/web/`) |
|---|---|
| Muharrir (Tiptap) | `src/components/editor/RichTextEditor.tsx` |
| HTML tozalaş | `src/lib/sanitize.ts` (DOMPurify, brauzerda) |
| Telegram/SEO teglari, haqiqiy 404 | `functions/_middleware.ts`, `src/lib/seo.ts` |
| Dinamik sitemap | `functions/sitemap.xml.ts` |

### 4.1. Baza (apps/api) — bajarildi 2026-12-22 (prodga qöllanmagan)
- `schema.ts` ga `blog_posts` jadvali: `id, slug (unique), title, excerpt, content (HTML), cover_image, category, status (draft/published), views, published_at, created_at, updated_at`.
- Eski `posts` da `excerpt` va `published_at` yöq: excerpt matndan yasaladi, `published_at` = `created_at`.
- `blog_subscribers` jadvali (faqat röyxatni saqlaş uçun, forma va xat birinçi versiyada yöq).
- Drizzle migratsiyasi `apps/api/drizzle/` da, lokal `db:migrate` bilan tekşiriladi.

### 4.2. API (apps/api, route → controller → service) — bajarildi 2026-12-22
- `GET /api/blog` (çiqqanlar, sahifalaş, `?category=`, `?q=` qidiruv)
- `GET /api/blog/:slug` (bitta post)
- `POST /api/blog/:slug/view` (sanoq; bir brauzer bir marta, admin sanalmaydi, eski blogdagi qoida)
- Admin: `GET/POST/PATCH/DELETE /api/admin/blog`, rasm yuklaş `POST /api/admin/blog/images` (R2 `blog-images` bucket, `wrangler.toml` ga binding qöşiladi)
- Post HTML ni tozalaş (sanitize), çunki sahifada `dangerouslySetInnerHTML` bilan çiqadi. DOMPurify DOM talab qiladi va Worker'da işlamaydi, şuning uçun altivdagidek körsatiş paytida brauzerda tozalanadi.
- Slug: eski `buildSlug` (`~/Desktop/blog/server/api/controllers/post.controller.js`) köçiriladi. Çiqqan postning slug'i sarlavha özgarsa ham özgarmaydi.
- Hozirgi `blog.service.ts` (taşqi blogdan postlarni olib keladi) öz bazasidan öqiydigan qilib qayta yoziladi, `/api/blog-posts` keyin olib taşlanadi. `blog.service.test.ts` ham yangilanadi.

### 4.3. Sayt (apps/web) — bajarildi 2026-12-22 (lokal)
- `/blog` (ro'yxat, kategoriya filtri, qidiruv, "Köp öqilgan" saralaşi) va `/blog/:slug` (post) sahifalari, `useBlogPosts` / `useBlogPost` hook'lari.
- Header'dagi `Blog ↗` taşqi havola içki `/blog` ga aylanadi (ikki joy, Header.tsx 40 va 127 qatorlar).
- `ResearchPage.tsx` dagi `BLOG_URL`, `functions/_lib/person.ts` dagi `sameAs`, `cors.ts` dagi `blog.saidmurod.com` yangilanadi.
- `_redirects` ga `/blog` va `/blog/*` qöşiladi. Diqqat: undagi `/* /index.html 404` qoidasi prodda işlamayapti, yöq sahifa ham 200 qaytaradi (tekşirildi: `saidmurod.com/yoq-sahifa`). Yöq postga 404 ni Pages Function beradi (4.4).
- Post matni uslubi, namuna `~/Desktop/blog/ui/src/styles/reader.css` (sarlavha, royxat, iqtibos, rasm) kun va tun rejimida.
- Portfoliodagi `blog-platform` yozuvi `demoUrl` si `blog.saidmurod.com`, admin paneldan yangilanadi.
- Google Analytics (`G-CR8ZDXGFEC`) faqat blogda ulangan. Kerak bölsa, `/blog` ga qöşiladi (7-bölim).
- i18n qoidasi: sahifa matnlari `uz.json` (va en, ru) ga kalit bilan yoziladi, post matni bazadan keladi.

### 4.4. Telegram körinişi (eng muhim qism) — bajarildi 2026-12-22 (lokal)
Sayt faqat brauzerda çiziladi (SPA), Telegram boti JS işlatmaydi. Eski blog buni `ui/functions/post/[slug].js` bilan hal qilgan.
- `apps/web/functions/blog/[slug].js` Pages Function. `index.html` ni olib, HTMLRewriter bilan `title`, `description`, `og:*`, `twitter:*`, `canonical` va JSON-LD `BlogPosting` ni post ma'lumotiga almaştiradi.
- Yöq yoki qoralama slug uçun 404 ni function özi qaytaradi (eski blog bunda 200 beradi). API'ga altivdagidek oddiy `fetch` bilan boradi, service binding kerak emas.
- Muqovasiz postlar uçun umumiy `og:image` tayyorlanadi.
- `/blog` ro'yxat sahifasi uçun ham umumiy blog meta.
- Tekşiruv: `curl -A TelegramBot https://saidmurod.com/blog/<slug>` javobida postning sarlavhasi va rasmi bölişi kerak.

### 4.5. Admin panel — bajarildi 2026-12-22 (lokal)
- `/admin/blog`: ro'yxat, yangi post, tahrirlaş, qoralama yoki çiqarilgan, muqova rasmi.
- Muharrir: eski blogdagi `react-quill` React 19 da işlamaydi. Örniga Tiptap (HTML saqlaydi, mavjud postlar importdagi tozalaşdan keyin oçiladi). Altivdagi `RichTextEditor.tsx` olinadi (yuqoridagi jadval).
- Eski muharrirdagi himoya saqlanadi: matnning `localStorage` dagi avtomatik nusxasi va sessiya tugaganda matnni yöqotmay qayta kiriş.

### 4.6. Sitemap va SEO — bajarildi 2026-12-22 (lokal)
- `public/sitemap.xml` statik. U öçirilib, örniga Pages Function `functions/sitemap.xml.ts` qoyiladi (hozirgi statik manzillar + postlar).
- `robots.txt` da sitemap manzili tekşiriladi.

### 4.7. Deploydan oldin hal qilinadi
- **API manzili `api.saidmurod.com`** (branchda tayyor, jonli emas). Sabab: sayt `saidmurod.com` da, API `workers.dev` da edi, cookie esa `SameSite=Lax`, brauzer uni boşqa saytga yubormaydi (koddan aniqlangan, jonli kiriş sinalmagan). Tartib:
  1. Worker deploy bölganda `wrangler.toml` dagi `routes` domenni va DNS yozuvini özi yaratadi. Tekşiruv: `curl https://api.saidmurod.com/health`.
  2. Şu javob bergandan keyin `fix/api-domain` branchi `main` ga qöşiladi: production build `VITE_API_URL` ni hisobga olmaydi va doim yangi manzilga ulanadi. Undan oldin qöşilsa, sayt yöq domenga ulanib, ma'lumotsiz qoladi.
  3. `/admin` ga kirib tekşiriladi. Eski `workers.dev` manzil oçiq qoladi, keyin `workers_dev = false` qilinadi.
- **Yagona dashboard:** `saidmurod.com/admin/dashboard` da blog körişlari, qoralamalar va eng köp öqilgan postlar ham bor. Eski blog dashboardi (izohlar, foydalanuvçilar, hujjatlar) köçmaydi va blog bilan birga töxtaydi.
- Pages loyihasining ildizi repo ildizi (`pages_build_output_dir = apps/web/dist`, 2026-12-22 da tekşirildi), Pages esa `functions/` ni faqat ildizdan qidiradi. Şuning uçun ildizda `functions` → `apps/web/functions` symlink bor, u öçirilsa `/blog` meta teglari va sitemap işlamaydi. Deploydan keyin `curl -A TelegramBot` bilan tekşiriladi.

### 4.8. Haqiqiy nusxa bilan sinov — bajarildi 2026-12-22 (lokal)
9 ta post va 6 obunaçi lokal bazaga ikki marta kiritildi, takror yöq. Hamma postda matn, rasm, havola, röyxat va kod soni muharrirda ham bir xil, 11 ta rasmning hammasi oçiladi.
25-post (qoralama): eski blogdayoq jadvali bir abzatsga yopişib qolgan ("AlgoritmAnalogiyaSamaradorlik…"), çiqarişdan oldin qölda tuzatiladi. Muharrirda jadval yöq, röyxat qilib yozilsa böladi.
Eksport köçiriş kuni qayta olinadi (muzlatişdan keyin).

## 5. Köçiriş kuni (tartib bilan)

0. Muzlatiş: şu paytdan eski blogda post yozilmaydi, tahrirlanmaydi va **öçirilmaydi**. Eski admin postni öçirganda yoki rasmini almaştirganda faylni umumiy `blog-images` bucketidan ham öçiradi, yangi saytda rasm yöqoladi. Post id va holatlari şu kuni qayta öqiladi (29-post ungaça çiqqan bölişi mumkin).
1. Prod `blog` D1 dan zaxira: `wrangler d1 export blog --remote --output blog-2026-12-XX.sql` (fayl repo'ga qöşilmaydi).
2. `cd apps/api && bun run src/db/import-blog.ts <eksport.sql> <natija.sql>`, natija `wrangler d1 execute saidmurod --local|--remote --file <natija.sql>` bilan qöllanadi. Qayta işlatilsa yangi admindagi tahrirlarni bosib ketadi, şuning uçun tahrirdan OLDIN. Skript (`apps/api/src/db/import-blog.ts`): eski `posts` dan tanlangan id'lar, yangi slug (3-bölim jadvali), `created_at` va `views` saqlanadi. Postdagi içki havolalar `blog.saidmurod.com/post/` → `/blog/` ga almaştiriladi (hozir bunday havola yöq). HTML tozalanadi:
   - boş `<p><br></p>` olib taşlanadi, oraliqni CSS beradi
   - `<img>` `<p>` içidan çiqariladi (24, 25, 26, 28, 29)
   - `<pre class="ql-syntax">` → `<pre><code>` (25)
   - tab (5, 24) va ortiqça `&nbsp;` (25) tozalanadi
   - 11-postning bölimi "all", haqiqiysi beriladi; rasmlarga `alt` qöşiladi
   - tekşiruv: 25, 28, 29 Tiptap'da oçib özgartirmay saqlanadi, HTML farqi soliştiriladi
3. Avval lokal bazaga, keyin prodga (`--remote`) migratsiya va import. Prod D1 ga yoziş buyruğini Saidmurod özi işga tuşiradi (`! ...`). Import obunaçilarga xat yubormasligi kerak.
4. `main` ga merge, Cloudflare deploy.
5. Tekşiruv: 5 ta çiqqan post oçiladi, rasmlar çiqadi, Telegram körinişi (4.4), 360 va 1280 px skrinşot, sitemap.
6. Telegram havolalari almaştiriladi (6-bölim).
7. Eski blog işlab turgan haftada uning post sahifalaridagi `canonical` yangi manzilga qaratiladi (bu yönaltiriş emas). Aks holda Google bir xil matnni ikki manzilda köradi.
8. Bir hafta kuzatilgandan keyin blog Pages va Worker loyihasi töxtatiladi. D1 `blog` baza va R2 bucketlar öçirilmaydi.

## 6. Telegram havolalari

- Telegram kanalidagi har bir `blog.saidmurod.com` havolasi 2 va 3-bölim jadvali böyiça almaştiriladi.
- Ro'yxatni Saidmurod tuzadi (kanalda `blog.saidmurod.com` böyiça qidiruv).
- Tahrirlangan postdagi kariçka (link preview) yangilanmasa, @WebpageBot ga yangi havola yuboriladi.
- 301 yöqligi uçun boşqa joylardagi eski havolalar (Google indeksi, boşqalar ulaşgan xabarlar) blog töxtatilgandan keyin oçilmaydi. Bu qabul qilingan.

## 7. Qarorlar (1–5 tasdiqlangan 2026-12-22, 6 oçiq)

| # | Savol | Qaror |
|---|---|---|
| 1 | 5, 25, 26, 29-qoralamalar köçsinmi? | Hammasi qoralama holatida köçsin, saytda körinmaydi |
| 2 | 5 ta obunaçi va obuna saqlansinmi? Hozir post çiqqanda obunaçilarga xat ketadi (`notifications.js`) | Birinçi versiyada forma va xat bölmasin, jadval köçsin. Diqqat: eski xatlardagi "obunani bekor qiliş" havolasi blog töxtaganda işlamaydi, şuning uçun obuna qayta yoqilsa, yangi bekor qiliş sahifasi şart |
| 3 | Töxtatilgandan keyin `blog.saidmurod.com` da nima tursin? | "Blog köçdi" degan oddiy sahifa, yangi manzilga havola bilan |
| 4 | Izoh bölimi kerakmi? (bitta izoh bor) | Kerak emas |
| 5 | Google Analytics yangi saytda ham kerakmi? | Kerak bölsa butun saytga, blogga alohida emas |
| 6 | "anfis 93" yopiq hujjati kimgadir berilganmi? | Berilgan bölsa faylni boşqa yöl bilan yuboriş, `docs.saidmurod.com` havolasi ruxsatni tekşirmaydi |

## 8. Doiradan taşqari

- saidmurod.com dagi IT portfolio altiv.uz bilan takrorlanişi. Alohida iş, birlaştirişdan keyin.
  Ikkala portfelda ham bor: YRES, HisobKit, media-downloader-bot (2026-12-22, jonli saytlardan).
