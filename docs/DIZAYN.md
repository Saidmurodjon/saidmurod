# Dizayn tizimi — saidmurod.com

> Vizual maket: bosh sahifa Artifact sifatida taqdim etildi. Yo'nalish: **rasmiy oq fon + dinamik zarrachalar animatsiyasi** ([antigravity.google](https://antigravity.google/) uslubiga asoslangan — brauzer orqali haqiqiy ranglar/shrift/animatsiya turi tekshirib chiqildi). Bu fayl token tizimini hujjatlashtiradi — kod yozilganda shu qiymatlar `tailwind.config.ts`ga ko'chiriladi.

## 0. Konsepsiya: "Signal maydoni" (antigravity.google'dan ilhomlanib)

Referens sayt (antigravity.google) tekshirilganda aniqlangan haqiqiy parametrlar:
- Fon — sof oq (`#fff`), matn — deyarli qora, biroz sovuq tusli (`rgb(18,19,23)`)
- Shrift — "Google Sans Flex" (proprietar); bizda tizim sans-serif stack bilan almashtiriladi
- Tugmalar — to'liq pill shakl (`border-radius: 9999px`), asosiy tugma qora fon + oq matn, ikkinchi darajali tugma juda xira ko'k-kulrang fon bilan
- Dinamik animatsiya — `canvas` asosidagi **zarrachalar tizimi** (`particles-container`), gradient blob emas

Saidmurod uchun bu g'oya moslashtirildi: hero fonida oq (yoki tun rejimida deyarli qora) fonda sekin suzib yuruvchi nuqtalar (zarrachalar) bor, ular bir-biriga yaqinlashganda nozik chiziq bilan bog'lanadi — bu ham "signal/tarmoq" metaforasini davom ettiradi (elektr tarmog'i, neyron tarmoq, ma'lumotlar bog'lanishi), lekin endi **juda xira va rasmiy** tarzda, oldingi HUD/neon variantidan farqli o'laroq.

## 1. Rang tokenlari (yakuniy — hi-tech rangli, oq fon)

| Token | Kun | Tun | Vazifasi |
|---|---|---|---|
| `--bg` | `#FFFFFF` (sof oq) | `#05070A` | Asosiy fon |
| `--bg-raised` | `#F4F7FC` | `#0A0F14` | Kartochka/panel foni (asosiy fondan sal farqlanadi) |
| `--ink` | `#0F2338` | `#D9F1FB` | Asosiy matn |
| `--muted` | `#4C6780` | `#6B8794` | Ikkinchi darajali matn |
| `--accent` | `#1E63C9` (blueprint ko'ki) | `#2FE6FF` (HUD siyani) | Havolalar **va** asosiy tugma foni |
| `--pulse` | `#B5651D` | `#FFB020` | Zarrachalar orasidagi kamdan-kam aksent nuqta |
| `--pill-primary-bg` | `var(--accent)` | `var(--accent)` | Asosiy tugma foni — endi qora/oq emas, `--accent`ning o'zi |
| `--pill-secondary-bg` | ko'k shaffof (`rgba(30,99,201,.08)`) | siyan shaffof (`rgba(47,230,255,.1)`) | Ikkinchi darajali tugma |
| `--particle` / `--particle-accent` | xira to'q ko'k / to'yingan ko'k | xira oq / yorqin siyan | Zarrachalar animatsiyasi rangi |
| `--glow` | yo'q (`0 0 0 transparent`) | `0 0 16px` siyan soya | Tun rejimida tugma hover'ida neon porlash |

**Muhim (o'zgardi)**: dastlab "official" yo'nalishda asosiy tugma qora/oq pill edi, `--accent` faqat havolalar uchun edi. Foydalanuvchi so'rovi bilan bu bekor qilindi — endi asosiy tugma ham `--accent` (hi-tech ko'k/siyan) rangida, fon esa sof oq (`#FFFFFF`) saqlanib qoladi.

## 2. Tipografika

- **Asosiy shrift** (barcha darajalar — sarlavha, matn, tugma): tizim sans-serif stack (`-apple-system, Segoe UI, Roboto, Helvetica Neue...`) — antigravity.google'ning "Google Sans Flex"iga eng yaqin ochiq muqobil. Vazn farqi (450/500/600) orqali ierarxiya yaratiladi, alohida shrift oilasi emas.
- **Utility (faqat texnologiya teglari)**: mono stack — bu yagona joy qolgan, chunki portfolio kartochkalaridagi texnologiya belgilari (`Node.js`, `Python`) uchun engineering-flavor saqlanishi kerak deb topildi.
- H1 o'lchami `clamp(2.4rem, 5.6vw, 3.75rem)`, og'irligi 450 — antigravity.google'dagi H1 (48px, weight 450) ga mos.

## 3. Layout va komponentlar

- Kartalar (professions, portfolio): **yumshoq yumaloq burchak** (`border-radius: 20px` kartalar, `14px` ichki elementlar) — bu antigravity.google'ning pill/rounded tilidan ilhomlangan qasddan tanlov (avvalgi "keskin burchak" hi-tech yo'nalishidan farqli).
- Tugmalar: to'liq pill (`9999px`) — asosiy qora/oq to'ldirilgan, ikkinchi darajali xira fon + nozik chegara bilan.
- Statistika bloklari mustaqil "raised" kartochkalar sifatida (grid-chiziq bento emas) — engilroq, ko'proq bo'sh joy bilan.
- Soyalar (`--shadow`) juda yumshoq va past kontrastli — faqat kichik ikonka konteynerlari va kartalarga chuqurlik berish uchun.

## 4. Zarrachalar animatsiyasi (Canvas)

- Butun hero maydonida erkin suzib yuruvchi ~30-40 nuqta (asta-sekin tasodifiy yo'nalishda harakatlanadi, chetga tegganda qaytadi).
- Yaqin nuqtalar orasida masofaga qarab shaffoflik bilan chiziq chiziladi (yaqin bo'lsa yorqinroq).
- Nuqtalarning ~12%i `--particle-accent` (indigo) rangida — qolgani neytral `--particle` rangida — bitta aksent hamma joyda emas, kamdan-kam uchraydi.
- `prefers-reduced-motion: reduce` — animatsiya to'xtaydi, statik bitta kadr qoladi.
- Bu **antigravity.google'ning haqiqiy texnikasi** (canvas-based particle system, gradient blob emas) — brauzerda tekshirib, `main-particles-container`/`morphing-particles-container` klasslari orqali tasdiqlandi.

## 4b. Interaktivlik (dinamiklik oshirildi)

Birinchi versiya statik edi — antigravity.google'ga solishtirilganda kamroq "jonli" bo'lib ko'ringani uchun quyidagilar qo'shildi:

- **Sichqonchaga reaksiya beruvchi zarrachalar**: kursor hero maydonida bo'lganda, yaqin zarrachalar undan asta-sekin "itariladi" (repel effekti).
- **Scroll-reveal**: statistika, 4-yo'nalish va portfolio kartochkalari sahifa skroll qilinganda birin-ketin (staggered, ~80ms farq bilan) pastdan paydo bo'ladi (`IntersectionObserver`).
- **Animatsiyalangan raqamlar**: statistika (5+, 2+, 100+, 3) ko'rinish maydoniga kirganda 0'dan haqiqiy qiymatga sanaladi (easing bilan, ~0.9s).
- **Hover mikro-interaksiyalar**: kartochkalar sichqoncha ustiga kelganda biroz yuqoriga ko'tariladi + soya kuchayadi; ikonka konteyneri yengil aylanadi/kattalashadi; tugmalar bosilganda yuqoriga siljib, soya oladi.
- Barchasi `prefers-reduced-motion: reduce` holatida o'chadi — kartochkalar darhol to'liq ko'rinadi, animatsiyasiz.

## 4c. Yakuniy sozlashlar

- **Rang**: layout/animatsiya "Official" (v3) versiyasidan qoladi, lekin rang tokenlari **hi-tech (v2) versiyasiga qaytarildi** — oq/qora pill emas, balki `--accent` (kun: `#1E63C9` blueprint ko'ki, tun: `#2FE6FF` HUD siyani) asosiy tugma foni sifatida ishlatiladi. Tun rejimida tugma hover'ida yengil `--glow` (neon soya) qo'shildi.
- **Tema tugmasi**: endi fon/chegarasiz — faqat ikonka. Quyosh va oy ikonkalari bir joyda ustma-ust turadi, tema almashganda `rotate + scale + opacity` orqali bir-biriga "morph" bo'ladi (0.5s), fon quti yo'q.
- **Til almashtirgich**: bosilganda joriy tanlangan til pill-fonda aniq ko'rinadi (bosilgan tugmaga oq/fon + soya beriladi), **standart til — EN** (avval UZ edi).
- **Ism**: to'liq "Saidmurodjon Khamdamov" o'rniga qisqartirilgan **"Saidmurod Hamdam"** ishlatiladi (wordmark, hero H1, footer, copyright).
- **Fon**: kun rejimidagi `--bg` xira ko'k-tusli (`#F0F4FA`) emas, **sof oq (`#FFFFFF`)** qilib belgilandi; kartochkalar farqlanishi uchun `--bg-raised` juda xira ko'k-tusli (`#F4F7FC`) saqlanib qoldi.
- **Til tanlash**: 3 ta pill-tugma o'rniga **dropdown menyu** — joriy til (`EN ▾`) tugmasi bosilganda pastga ochiladigan ro'yxat chiqadi (UZ/EN/RU, har biri to'liq nom bilan: "UZ — O'zbek" va h.k.), tanlangani `aria-selected` va accent rang bilan belgilanadi, tashqariga bosilganda yoki `Esc` bilan yopiladi.

## 4d. Animatsiyaga to'rtinchi qo'shimcha (foydalanuvchi tanlovi)

- **Signal to'lqini**: zarrachalar endi butunlay tasodifiy emas — 5 ta "qator"ga joylashtirilgan va har biri sinusoida bo'yicha sekin to'lqinlanadi (oscilloscope'dagi bir nechta kanal kabi), gorizontal yo'nalishda ham asta drift qiladi. Kursor yaqinlashganda qo'shimcha "itarish + spring-back" effekti qo'shiladi.
- **Scroll parallaks**: hero ichidagi zarrachalar canvas'i sahifa skroll qilinganda kontentga nisbatan sekinroq harakatlanadi (`translateY`, hero balandligiga nisbatan hisoblangan), chuqurlik hissi beradi.
- **Terminal-yozuv paneli**: keng ekranlarda (≥1020px) hero'ning o'ng tomonida kichik "kod muharriri" oynachasi — unda TypeScript obyekt yoziladi, to'liq yozilgach pauza, keyin o'chib qayta yoziladi (cheksiz loop, blinking kursor bilan).
- **Jonli sparkline**: hero ostidagi status-satrida doimiy tebranib turuvchi kichik grafik (`canvas`, area-fill + porlab turuvchi oxirgi nuqta bilan) va yoniga "GRID 230.4V" kabi asta o'zgarib turuvchi raqam — energiya o'lchagichi metaforasi.
- Barchasi `prefers-reduced-motion: reduce`da soddalashtiriladi/to'xtaydi (parallaks o'chadi, sparkline bir marta chiziladi, typewriter to'liq matnni bir zumda ko'rsatadi).

## 4e. Interaktivlik — 5 qatordagi to'lqinning o'zi interaktiv (amalga oshirilgan)

antigravity.google Chrome orqali jonli tekshirildi (sichqonchani kuzatmaydi, sahifa yuklanganda bir martalik rangli "confetti portlashi" bo'ladi). Foydalanuvchi qarori bilan bu "portlash/uchqun" g'oyasi **olib tashlandi** — interaktivlik butunlay hero fonidagi 5 qatorli to'lqin-zarrachalarning o'zida:

- **Kuchaytirilgan kursor itarishi**: to'lqin-zarrachalarni itarish radiusi va kuchi oshirildi (150px, kvadratik pasayish egri chizig'i bilan) — kursor harakati fon to'rida aniq "to'lqin" hosil qiladi.
- **Yaqinlashganda porlash**: kursorga yaqin zarrachalar (170px radiusda) asta-sekin kattalashadi, `--particle-accent` rangiga o'tadi va `shadowBlur` bilan porlaydi; ular orasidagi bog'lovchi chiziqlar ham yorqinlashadi va qalinlashadi. Kursor uzoqlashganda hammasi silliq (`lerp`, 0.15/frame) asl holatiga qaytadi.
- Alohida uchqun/portlash effekti yo'q — faqat qator ichidagi zarrachalarning tabiiy reaksiyasi.
- `prefers-reduced-motion: reduce`da butun animatsiya (to'lqin, itarish, porlash) o'chadi, statik bitta kadr qoladi.

**Sinov bo'yicha eslatma**: avtomatlashtirilgan Chrome sinovida `document.visibilityState` doim `"hidden"` bo'lib chiqdi (brauzer tab'i haqiqiy ekran fokusiga ega emas) — bu holatda barcha brauzerlar `requestAnimationFrame`ni butunlay to'xtatadi (quvvat tejash uchun standart, spetsifikatsiyaga asoslangan xulq-atvor). Shu sabab uzluksiz animatsiyani screenshot orqali to'liq tasdiqlab bo'lmadi; buning o'rniga `pointermove` hodisasi to'g'ridan-to'g'ri JavaScript orqali yuborilib, listener'ning to'g'ri koordinata bilan ishga tushishi tasdiqlandi. Oddiy (haqiqiy foydalanuvchi) brauzerida sahifa har doim `visible` bo'lgani uchun animatsiya to'liq va uzluksiz ishlaydi.

## 5. Nima o'zgardi (oldingi versiyalardan)

| Versiya | Fon | Tugma | Kartalar | Animatsiya |
|---|---|---|---|---|
| v1 — "Signal" (minimal) | Och indigo-tusli oq | Indigo to'ldirilgan, kvadrat burchak | Grid-chiziqli, keskin burchak | Node-graph, organik chiziqlar |
| v2 — "HUD/Blueprint" (hi-tech) | Deyarli qora (tun) / ko'k chizma (kun) | Mono, uppercase, neon glow | Keskin burchak, HUD ramka | PCB-uslubidagi to'g'ri burchakli signal |
| **v3 — "Official" (joriy)** | **Sof oq / deyarli qora** | **To'liq pill, qora/oq** | **Yumshoq yumaloq, soyali** | **Erkin suzuvchi zarrachalar** |

## 6. Amalga oshirish

`tailwind.config.ts`da tokenlar CSS custom property orqali ulanadi; komponentda xom hex qiymat yozilmaydi ([CLAUDE.md](../CLAUDE.md)ga mos). Zarrachalar canvas komponenti alohida qayta ishlatiladigan hook (`useParticleField.ts`) sifatida chiqariladi.

## 7. Maketni ko'rish

Yakuniy "official" versiyasi Artifact sifatida taqdim etildi (bir xil URL, qayta nashr qilindi) — oq/qora fon, pill tugmalar, drifting zarrachalar, ikkala tema bilan.
