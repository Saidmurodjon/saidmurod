# Claude va Claude Duet'ni saytga ulash

Sayt `https://api.saidmurod.com/mcp` manzilida MCP server beradi. U Claude akkauntiga bir marta maxsus konnektor sifatida qo'shiladi.

## Nima qila oladi

| Bo'lim | O'qish | Yozish |
|---|---|---|
| Blog, loyihalar, nashrlar | ha, qoralamalar bilan | yaratish, tahrirlash, chop etish, chop etishni bekor qilish |
| Yo'nalishlar, ta'lim, ilmiy kirish matni, profil havolalari | ha | tahrirlash |
| Rasmlar (JPEG, PNG, WebP, GIF, 8 MB gacha) | | internetdagi rasmni nusxalash (`import_image`), faylni 30 daqiqalik havolaga yuklash (`create_image_upload`) |
| Aloqa xabarlari | ha | email javob, har bir xabarga bir marta |
| ORCID | | sinxronlashni hozir ishga tushirish |

Ataylab berilmagan: yozuvlarni o'chirish, CV fayli, tashrif buyuruvchilar akkauntlari.

## Yoqish

1. Kalit yaratish va Cloudflare'ga yozish (`apps/api` ichida). Birinchi buyruq kalitni ekranga chiqarmay buferga nusxalaydi, ikkinchisi so'raganda shu kalit qo'yiladi:

   ```sh
   openssl rand -hex 32 | tr -d '\n' | pbcopy
   bunx wrangler secret put MCP_TOKEN
   ```

2. [claude.ai/customize/connectors](https://claude.ai/customize/connectors) sahifasida maxsus (custom) konnektor qo'shish:
   - URL: `https://api.saidmurod.com/mcp`
   - Sign-in method: `API key`, Send as: `Authorization: Bearer`.
   - API key maydoniga faqat kalitning o'zi qo'yiladi, `Bearer` so'zisiz: uni Claude o'zi qo'shadi.
3. Claude'da «saytimdagi blog postlar ro'yxatini ko'rsat» deb tekshirish, keyin xuddi shuni Duet'da so'rash.

Claude Code uchun:

```sh
claude mcp add --transport http --scope user saidmurod https://api.saidmurod.com/mcp --header "Authorization: Bearer <kalit>"
```

## Xavfsizlik

- Kalitni bilgan odam saytni tahrirlay oladi va sizning nomingizdan xabarlarga javob yozadi. U faqat Cloudflare'da va Claude'da turadi.
- Kirishni uzish: `bunx wrangler secret delete MCP_TOKEN`. Kalitni almashtirish: `secret put` qayta bajariladi, konnektor o'chirilib yangi kalit bilan qayta qo'shiladi.
- Aloqa xabarlarini begona odamlar yozadi, ichida Claude'ga qaratilgan buyruq bo'lishi mumkin. Shuning uchun `reply_to_message` va chop etish uchun «har doim so'rash» rejimini qoldirish tavsiya etiladi.
