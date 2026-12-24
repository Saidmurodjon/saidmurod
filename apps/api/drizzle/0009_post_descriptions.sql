-- Maqolalarga qidiruv natijasi uchun qo'lda yozilgan tavsif (matn boshidan kesilgani o'rniga).
-- LIKE '%…': faqat avtomatik kesilgan tavsif almashadi, tahrirlangani bosib ketilmaydi.
UPDATE blog_posts SET excerpt = 'Barqaror rivojlanishning to''rt yo''nalishi: ruhiy, aqliy, jismoniy va ijtimoiy o''sish. Har kuni kichik qadam tashlash nega muhimligi haqida qisqacha.' WHERE slug = 'hayotda-barqaror-rivojlanish-siri' AND excerpt LIKE '%…';
--> statement-breakpoint
UPDATE blog_posts SET excerpt = 'Odamlar nega dastur, film va kurslarni tekinga olishga intiladi va bunday tejash keyin xavfsizlik, huquq va obro''ga qanday zarar yetkazishi mumkin.' WHERE slug = 'insonlar-nega-pul-tolashdan-qochishadi' AND excerpt LIKE '%…';
--> statement-breakpoint
UPDATE blog_posts SET excerpt = 'Ish to''xtaganda ham elektr sarflaydigan baza yuklama nima, u qayerdan paydo bo''ladi, uni korxonada va uyda qanday o''lchash hamda kamaytirish mumkin.' WHERE slug = 'kechasi-hech-kim-ishlamasa-ham-elektr-hisoblagichi-nega-aylanaveradi' AND excerpt LIKE '%…';
--> statement-breakpoint
UPDATE blog_posts SET excerpt = 'Telegram akkaunti va shaxsiy ma''lumotlar qanday o''g''irlanadi? Fishing, parol, ikki bosqichli tasdiqlash va zaxira nusxa haqida oddiy tavsiyalar.' WHERE slug = 'malumotingiz-qanday-qoldan-ketadi-va-uni-qanday-saqlab-qolish-mumkin' AND excerpt LIKE '%…';
--> statement-breakpoint
UPDATE blog_posts SET excerpt = 'Uyingiz qishda nega isimaydi? Issiqlik devor, deraza va tirqishlardan qanday chiqib ketishi va uni uy sharoitida kamaytirish yo''llari.' WHERE slug = 'qishda-turar-joyda-issiqlik-yoqotilishi-va-uni-kamaytirish-yollari' AND excerpt LIKE '%…';
--> statement-breakpoint
UPDATE blog_posts SET excerpt = 'Quyosh paneli quvvatini harorat, degradatsiya, issiq nuqta va chang qanday kamaytiradi, qaysi pasayish tabiiy, qaysi biri esa nosozlik belgisi.' WHERE slug = 'quyosh-paneli-nega-yillar-otib-kamroq-elektr-beradi' AND excerpt LIKE '%…';
--> statement-breakpoint
UPDATE blog_posts SET excerpt = 'AnyDesk o''rniga RustDesk: bepul va ochiq kodli masofaviy boshqaruv dasturi. Nega unga o''tganim, qanday ulanishi va ishlatish tajribam.' WHERE slug = 'rustdesk-bepul-va-ishonchli-masofaviy-boshqaruv-vositasi' AND excerpt LIKE '%…';
