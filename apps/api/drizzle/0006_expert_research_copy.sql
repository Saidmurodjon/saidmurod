-- Tadqiqot matnlari soha atamalariga keltirildi (apps/web/src/i18n bilan bir xil).
-- Har bir UPDATE eski matnni tekshiradi: admin paneldan tahrirlangan matn bosib ketilmaydi.
UPDATE professions SET short_description_uz = 'Elektr ta''minoti ishonchliligi, qayta tiklanuvchi energiya manbalari va elektr tarmoqlari xavfsizligi bo''yicha tadqiqotlar.' WHERE slug = 'researcher' AND short_description_uz = 'Elektr ta''minoti, muqobil energiya manbalari va elektr tarmoqlari xavfsizligi bo''yicha tadqiqotlar.';
--> statement-breakpoint
UPDATE professions SET detail_intro_uz = 'Elektr ta''minoti ishonchliligi, qayta tiklanuvchi energiya manbalari va elektr tarmoqlari xavfsizligini tadqiq qilaman. Nashrlarim kuchlanish nomutanosibligi va transformatorlarning issiqlik holati haqida.' WHERE slug = 'researcher' AND detail_intro_uz = 'Elektr ta''minoti, muqobil energiya manbalari va elektr tarmoqlari xavfsizligini tadqiq qilaman. Nashrlarim kuchlanish nomutanosibligi va transformatorlarning issiqlik holati haqida.';
--> statement-breakpoint
UPDATE research_profile SET intro_uz = 'Elektr ta''minoti ishonchliligi, qayta tiklanuvchi energiya manbalarining tarmoqqa ulanishi, elektr tarmoqlari xavfsizligi va energiya samaradorligini o''rganaman.' WHERE intro_uz = 'Elektr ta''minoti, muqobil energiya manbalari, elektr tarmoqlari xavfsizligi va energiya samaradorligini o''rganaman.';
--> statement-breakpoint
UPDATE professions SET short_description_en = 'Research on power supply reliability, renewable energy and the security of electrical grids.' WHERE slug = 'researcher' AND short_description_en = 'Research on power supply, alternative energy sources and the safety of electrical grids.';
--> statement-breakpoint
UPDATE professions SET detail_intro_en = 'I research power supply reliability, renewable energy and the security of electrical grids. My publications cover voltage unbalance and transformer heating.' WHERE slug = 'researcher' AND detail_intro_en = 'I research power supply, alternative energy sources and the safety of electrical grids. My publications cover voltage unbalance and transformer heating.';
--> statement-breakpoint
UPDATE research_profile SET intro_en = 'I study power supply reliability, the grid integration of renewable energy, the security of electrical grids and energy efficiency.' WHERE intro_en = 'I study power supply, alternative energy sources, the safety of electrical grids and energy efficiency.';
--> statement-breakpoint
UPDATE professions SET short_description_ru = 'Исследования надёжности электроснабжения, возобновляемых источников энергии и безопасности электросетей.' WHERE slug = 'researcher' AND short_description_ru = 'Исследования по электроснабжению, альтернативным источникам энергии и безопасности электросетей.';
--> statement-breakpoint
UPDATE professions SET detail_intro_ru = 'Исследую надёжность электроснабжения, возобновляемые источники энергии и безопасность электросетей. Мои публикации посвящены несимметрии напряжения и нагреву трансформаторов.' WHERE slug = 'researcher' AND detail_intro_ru = 'Исследую электроснабжение, альтернативные источники энергии и безопасность электросетей. Мои публикации посвящены несимметрии напряжения и нагреву трансформаторов.';
--> statement-breakpoint
UPDATE research_profile SET intro_ru = 'Изучаю надёжность электроснабжения, подключение возобновляемых источников энергии к сети, безопасность электросетей и энергоэффективность.' WHERE intro_ru = 'Изучаю электроснабжение, альтернативные источники энергии, безопасность электросетей и энергоэффективность.';
