-- Sayt matnlari sodda tilda qayta yozildi (apps/web/src/i18n bilan bir xil).
-- Har bir UPDATE eski matnni tekshiradi: admin paneldan tahrirlangan matn bosib ketilmaydi.
UPDATE professions SET detail_intro_uz = 'Veb-ilovalar, Telegram botlar va mobil ilovalar yozaman. Qilgan ishlarim orasida video yuklovchi bot, davlat xizmatlari uchun backend va hackathon loyihalari bor.' WHERE slug = 'developer' AND detail_intro_uz = 'Veb-ilovalar, Telegram botlar va mobil yechimlar yarataman — video yuklovchi botdan tortib davlat xizmati backend''lari va hackathon loyihalarigacha.';
--> statement-breakpoint
UPDATE professions SET short_description_uz = 'Node.js, React, TypeScript va Python''da veb-ilovalar, Telegram botlar va mobil ilovalar.' WHERE slug = 'developer' AND short_description_uz = 'Node.js, React, TypeScript va Python asosida veb-ilovalar, Telegram botlar va mobil yechimlar.';
--> statement-breakpoint
UPDATE professions SET detail_intro_en = 'I write web apps, Telegram bots and mobile apps. My work includes a video-downloading bot, backends for government services and hackathon projects.' WHERE slug = 'developer' AND detail_intro_en = 'I build web applications, Telegram bots and mobile solutions — from a video-downloading bot to government-service backends and hackathon projects.';
--> statement-breakpoint
UPDATE professions SET short_description_en = 'Web apps, Telegram bots and mobile apps in Node.js, React, TypeScript and Python.' WHERE slug = 'developer' AND short_description_en = 'Web apps, Telegram bots and mobile solutions built with Node.js, React, TypeScript and Python.';
--> statement-breakpoint
UPDATE professions SET detail_intro_ru = 'Пишу веб-приложения, Telegram-ботов и мобильные приложения. Среди моих работ бот для скачивания видео, бэкенды для госуслуг и проекты с хакатонов.' WHERE slug = 'developer' AND detail_intro_ru = 'Создаю веб-приложения, Telegram-ботов и мобильные решения — от бота для скачивания видео до бэкендов госуслуг и хакатон-проектов.';
--> statement-breakpoint
UPDATE professions SET short_description_ru = 'Веб-приложения, Telegram-боты и мобильные приложения на Node.js, React, TypeScript и Python.' WHERE slug = 'developer' AND short_description_ru = 'Веб-приложения, Telegram-боты и мобильные решения на Node.js, React, TypeScript и Python.';
--> statement-breakpoint
UPDATE professions SET detail_intro_uz = 'Bino va sanoat korxonalarida energo audit o''tkazaman: obyektni ko''rikdan o''tkazaman, termografiya qilaman, energiya balansini hisoblayman va tejash choralari yozilgan hisobot topshiraman.' WHERE slug = 'energy-audit' AND detail_intro_uz = 'Bino va sanoat korxonalari uchun to''liq tsiklli energo audit: tekshiruv hisobotlari, termografiya va sertifikatlangan metodologiyaga asoslangan energiya tejash tavsiyalari.';
--> statement-breakpoint
UPDATE professions SET note_uz = 'Audit qilingan obyektlarning ko''pi strategik ahamiyatga ega, shuning uchun nomi va manzilini oshkor qilmayman.' WHERE slug = 'energy-audit' AND note_uz = 'Audit qilingan obyektlarning aksariyati strategik obyektlar bo''lgani uchun nom va manzillar maxfiy saqlanadi; case study''lar anonimlashtirilgan shaklda ko''rsatiladi.';
--> statement-breakpoint
UPDATE professions SET detail_intro_en = 'I audit buildings and industrial plants: I inspect the site, do the thermography, calculate the energy balance and deliver a report with energy-saving measures.' WHERE slug = 'energy-audit' AND detail_intro_en = 'Full-cycle energy audits for buildings and industrial plants: inspection reports, thermography, and energy-saving recommendations backed by a certified methodology.';
--> statement-breakpoint
UPDATE professions SET note_en = 'Most of the sites I have audited are strategic, so I don''t disclose their names or locations.' WHERE slug = 'energy-audit' AND note_en = 'Most audited facilities are strategic sites, so names and locations are kept confidential; case studies are shown in anonymised form.';
--> statement-breakpoint
UPDATE professions SET detail_intro_ru = 'Провожу энергоаудит зданий и промышленных предприятий: обследую объект, делаю термографию, считаю энергобаланс и сдаю отчёт с мерами по экономии энергии.' WHERE slug = 'energy-audit' AND detail_intro_ru = 'Полный цикл энергоаудита зданий и промышленных предприятий: отчёты обследования, термография и рекомендации по энергосбережению на основе сертифицированной методологии.';
--> statement-breakpoint
UPDATE professions SET note_ru = 'Большинство обследованных объектов стратегические, поэтому их названия и адреса я не разглашаю.' WHERE slug = 'energy-audit' AND note_ru = 'Большинство обследованных объектов — стратегические, поэтому названия и адреса не разглашаются; кейсы показаны в обезличенном виде.';
--> statement-breakpoint
UPDATE professions SET detail_intro_uz = 'Elektr tarmoqlaridagi kuchlanish nomutanosibligini modellashtiraman va transformatorlarning issiqlik holatini sun''iy intellekt usullari bilan bashorat qilaman.' WHERE slug = 'researcher' AND detail_intro_uz = 'Ilmiy faoliyatim elektr energetikasi va amaliy sun''iy intellekt kesishmasida: elektr tarmoqlarida kuchlanish nomutanosibligini modellashtirish va transformatorlarning issiqlik holatini bashorat qilish.';
--> statement-breakpoint
UPDATE professions SET detail_intro_en = 'I model voltage unbalance in distribution networks and use AI methods to predict how transformers heat up.' WHERE slug = 'researcher' AND detail_intro_en = 'My research sits at the intersection of power engineering and applied AI: modelling voltage unbalance and predicting transformer thermal behaviour in electrical distribution networks.';
--> statement-breakpoint
UPDATE professions SET detail_intro_ru = 'Моделирую несимметрию напряжения в распределительных сетях и прогнозирую нагрев трансформаторов методами искусственного интеллекта.' WHERE slug = 'researcher' AND detail_intro_ru = 'Мои исследования — на стыке электроэнергетики и прикладного ИИ: моделирование несимметрии напряжения и прогнозирование теплового состояния трансформаторов в распределительных сетях.';
--> statement-breakpoint
UPDATE professions SET detail_intro_uz = 'Mohir Dev''ning Data Science va sun''iy intellekt dasturida o''qiganman: Python, ma''lumotlarga ishlov berish, SQL va PostgreSQL, vizualizatsiya, machine learning.' WHERE slug = 'data-science' AND detail_intro_uz = 'Mohir Dev''ning Data Science va Sun''iy Intellekt dasturi orqali tayyorgarlik: Python asoslari, ma''lumotlarga ishlov berish, SQL/PostgreSQL, vizualizatsiya va machine learning.';
--> statement-breakpoint
UPDATE professions SET note_uz = NULL WHERE slug = 'data-science' AND note_uz = 'Dasturdagi 5 ta amaliy loyihadan 2 tasi tugallangan va quyida portfolioda ko''rsatilgan; qolganlari jarayonda.';
--> statement-breakpoint
UPDATE professions SET detail_intro_en = 'I trained in Mohir Dev''s Data Science and AI programme: Python, data wrangling, SQL and PostgreSQL, visualisation and machine learning.' WHERE slug = 'data-science' AND detail_intro_en = 'Trained through Mohir Dev''s Data Science & AI programme: Python fundamentals, data wrangling, SQL/PostgreSQL, visualisation, and machine learning.';
--> statement-breakpoint
UPDATE professions SET note_en = NULL WHERE slug = 'data-science' AND note_en = '2 of 5 practice projects from the programme are complete and shown in the portfolio below; the rest are in progress.';
--> statement-breakpoint
UPDATE professions SET detail_intro_ru = 'Учился по программе Mohir Dev «Data Science и ИИ»: Python, обработка данных, SQL и PostgreSQL, визуализация, машинное обучение.' WHERE slug = 'data-science' AND detail_intro_ru = 'Подготовка по программе Data Science и ИИ от Mohir Dev: основы Python, работа с данными, SQL/PostgreSQL, визуализация и машинное обучение.';
--> statement-breakpoint
UPDATE professions SET note_ru = NULL WHERE slug = 'data-science' AND note_ru = '2 из 5 практических проектов программы завершены и показаны в портфолио ниже; остальные в процессе.';
--> statement-breakpoint
UPDATE research_profile SET intro_uz = 'Elektr taqsimlash tarmoqlarining ishonchliligini o''rganaman: kuchlanish nomutanosibligi, transformatorlarning qizishi va ularni sun''iy intellekt yordamida oldindan aniqlash.' WHERE intro_uz = 'Ilmiy faoliyatim elektr energetikasi va amaliy sun''iy intellekt kesishmasida, tarmoqlar barqarorligiga qaratilgan.';
--> statement-breakpoint
UPDATE research_profile SET intro_en = 'I study the reliability of electrical distribution networks: voltage unbalance, transformer heating, and how to predict both with AI.' WHERE intro_en = 'My research sits at the intersection of electrical power engineering and applied AI, focused on the reliability of distribution networks.';
--> statement-breakpoint
UPDATE research_profile SET intro_ru = 'Изучаю надёжность распределительных электросетей: несимметрию напряжения, нагрев трансформаторов и их прогнозирование с помощью ИИ.' WHERE intro_ru = 'Мои исследования — на стыке электроэнергетики и прикладного ИИ, сфокусированы на надёжности распределительных сетей.';
--> statement-breakpoint
UPDATE education_stages SET description_uz = 'Bakalavr. Farg''ona politexnika instituti (hozirgi FDTU), «Energetika (gidroenergetika)», muhandis-energetik, 2023-yil 1-iyul, Farg''ona' WHERE slug = 'bachelor' AND description_uz = 'Bakalavr — Farg''ona politexnika instituti, "Energetika (gidroenergetika)", Muhandis-energetik, 2023-yil 1-iyul, Farg''ona';
--> statement-breakpoint
UPDATE education_stages SET description_en = 'Bachelor''s degree. Fergana Polytechnic Institute (now FDTU), “Power Engineering (hydro power engineering)”, Energy Engineer, 1 July 2023, Fergana' WHERE slug = 'bachelor' AND description_en = 'Bachelor''s — Fergana Polytechnic Institute, "Power Engineering (hydro power engineering)", Energy Engineer, 1 July 2023, Fergana';
--> statement-breakpoint
UPDATE education_stages SET description_ru = 'Бакалавр. Ферганский политехнический институт (ныне FDTU), «Энергетика (гидроэнергетика)», инженер-энергетик, 1 июля 2023, Фергана' WHERE slug = 'bachelor' AND description_ru = 'Бакалавр — Ферганский политехнический институт, «Энергетика (гидроэнергетика)», инженер-энергетик, 1 июля 2023, Фергана';
--> statement-breakpoint
UPDATE education_stages SET description_uz = 'Magistr. «TIIAME» Milliy tadqiqot universiteti, «Elektr ta''minoti (tarmoqlar bo''yicha)», muhandis-energetik, 2025-yil 20-iyun, Toshkent' WHERE slug = 'master' AND description_uz = 'Magistr — "TIIAME" Milliy tadqiqot universiteti, "Elektr ta''minoti (tarmoqlar bo''yicha)", Muhandis-energetik, 2025-yil 20-iyun, Toshkent';
--> statement-breakpoint
UPDATE education_stages SET description_en = 'Master''s degree. “TIIAME” National Research University, “Power supply (by networks)”, Power Engineer, 20 June 2025, Tashkent' WHERE slug = 'master' AND description_en = 'Master''s — "TIIAME" National Research University, "Power supply (by networks)", Power Engineer, 20 June 2025, Tashkent';
--> statement-breakpoint
UPDATE education_stages SET description_ru = 'Магистр. Национальный исследовательский университет «TIIAME», «Электроснабжение (по сетям)», инженер-энергетик, 20 июня 2025, Ташкент' WHERE slug = 'master' AND description_ru = 'Магистр — Национальный исследовательский университет «TIIAME», «Электроснабжение (по сетям)», инженер-энергетик, 20 июня 2025, Ташкент';
--> statement-breakpoint
UPDATE education_stages SET description_uz = 'PhD izlanuvchisi, 05.05.01 ixtisosligi (davom etmoqda)' WHERE slug = 'phd' AND description_uz = 'PhD izlanuvchisi — 05.05.01 ixtisosligi bo''yicha (davom etmoqda)';
--> statement-breakpoint
UPDATE education_stages SET description_en = 'PhD candidate, specialty 05.05.01 (in progress)' WHERE slug = 'phd' AND description_en = 'PhD candidate — specialty 05.05.01 (in progress)';
--> statement-breakpoint
UPDATE education_stages SET description_ru = 'Соискатель PhD, специальность 05.05.01 (в процессе)' WHERE slug = 'phd' AND description_ru = 'Соискатель PhD — специальность 05.05.01 (в процессе)';
