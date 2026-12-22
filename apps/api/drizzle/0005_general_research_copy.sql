-- Tadqiqot matnlari umumiy yo'nalishlarga o'tkazildi (apps/web/src/i18n bilan bir xil).
-- Har bir UPDATE eski matnni tekshiradi: admin paneldan tahrirlangan matn bosib ketilmaydi.
UPDATE professions SET short_description_uz = 'Elektr ta''minoti, muqobil energiya manbalari va elektr tarmoqlari xavfsizligi bo''yicha tadqiqotlar.' WHERE slug = 'researcher' AND short_description_uz = 'Elektr tarmoqlarida kuchlanish nomutanosibligi va transformatorlarning issiqlik holati bo''yicha tadqiqot.';
--> statement-breakpoint
UPDATE professions SET detail_intro_uz = 'Elektr ta''minoti, muqobil energiya manbalari va elektr tarmoqlari xavfsizligini tadqiq qilaman. Nashrlarim kuchlanish nomutanosibligi va transformatorlarning issiqlik holati haqida.' WHERE slug = 'researcher' AND detail_intro_uz = 'Elektr tarmoqlaridagi kuchlanish nomutanosibligini modellashtiraman va transformatorlarning issiqlik holatini sun''iy intellekt usullari bilan bashorat qilaman.';
--> statement-breakpoint
UPDATE research_profile SET intro_uz = 'Elektr ta''minoti, muqobil energiya manbalari, elektr tarmoqlari xavfsizligi va energiya samaradorligini o''rganaman.' WHERE intro_uz IN ('Elektr taqsimlash tarmoqlarining ishonchliligini o''rganaman: kuchlanish nomutanosibligi, transformatorlarning qizishi va ularni sun''iy intellekt yordamida oldindan aniqlash.', 'Ilmiy faoliyatim elektr energetikasi va amaliy sun''iy intellekt kesishmasida bo''lib, tarmoqlar barqarorligiga qaratilgan.');
--> statement-breakpoint
UPDATE professions SET short_description_en = 'Research on power supply, alternative energy sources and the safety of electrical grids.' WHERE slug = 'researcher' AND short_description_en = 'Research on voltage unbalance and transformer thermal behaviour in electrical distribution networks.';
--> statement-breakpoint
UPDATE professions SET detail_intro_en = 'I research power supply, alternative energy sources and the safety of electrical grids. My publications cover voltage unbalance and transformer heating.' WHERE slug = 'researcher' AND detail_intro_en = 'I model voltage unbalance in distribution networks and use AI methods to predict how transformers heat up.';
--> statement-breakpoint
UPDATE research_profile SET intro_en = 'I study power supply, alternative energy sources, the safety of electrical grids and energy efficiency.' WHERE intro_en IN ('I study the reliability of electrical distribution networks: voltage unbalance, transformer heating, and how to predict both with AI.');
--> statement-breakpoint
UPDATE professions SET short_description_ru = 'Исследования по электроснабжению, альтернативным источникам энергии и безопасности электросетей.' WHERE slug = 'researcher' AND short_description_ru = 'Исследования несимметрии напряжения и теплового состояния трансформаторов в электрических сетях.';
--> statement-breakpoint
UPDATE professions SET detail_intro_ru = 'Исследую электроснабжение, альтернативные источники энергии и безопасность электросетей. Мои публикации посвящены несимметрии напряжения и нагреву трансформаторов.' WHERE slug = 'researcher' AND detail_intro_ru = 'Моделирую несимметрию напряжения в распределительных сетях и прогнозирую нагрев трансформаторов методами искусственного интеллекта.';
--> statement-breakpoint
UPDATE research_profile SET intro_ru = 'Изучаю электроснабжение, альтернативные источники энергии, безопасность электросетей и энергоэффективность.' WHERE intro_ru IN ('Изучаю надёжность распределительных электросетей: несимметрию напряжения, нагрев трансформаторов и их прогнозирование с помощью ИИ.');
