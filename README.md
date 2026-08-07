# Farosat Bot

Telegram guruh boti — a'zolar kuniga bir marta `/farosat` komandasi orqali
0 dan 10 gacha tasodifiy ball to'playdi, `/top30` orqali guruhdagi reytingni
ko'rishadi. Bot faqat guruh chatlarida ishlaydi, private (shaxsiy) chatda
javob bermaydi.

Username: **@farosatGramBot**

## Papkalar tuzilishi

```
farosat bot/
├── index.js            # Bot ishga tushirilishi, komandalarni ro'yxatdan o'tkazish
├── db.js                # SQLite ulanishi va ma'lumotlar bazasi funksiyalari
├── commands/
│   ├── farosat.js        # /farosat komandasi logikasi
│   ├── top30.js           # /top30 komandasi logikasi
│   ├── globaltop10.js      # /globaltop10 komandasi logikasi
│   ├── reset.js            # /reset komandasi logikasi (maxfiy, faqat admin)
│   ├── addfarosat.js        # /addfarosat komandasi logikasi (maxfiy, faqat admin, reply-based)
│   ├── removefarosat.js      # /removefarosat komandasi logikasi (maxfiy, faqat admin, reply-based)
│   └── removetime.js          # /removetime komandasi logikasi (maxfiy, faqat admin, reply-based)
├── utils/
│   ├── date.js            # Asia/Tashkent sanasi bilan ishlash
│   ├── name.js             # Foydalanuvchi ismini formatlash
│   ├── adminCheck.js        # ADMIN_ID tekshiruvi
│   ├── replyTarget.js        # Reply-based admin komandalar uchun umumiy tekshiruv
│   └── congrats.js            # 200 chegarasi tabrik xabari
├── .env.example
├── package.json
└── farosat.db             # SQLite bazasi (avtomatik yaratiladi)
```

## 1. BotFather'da bot yaratish va token olish

1. Telegram'da [@BotFather](https://t.me/BotFather) bilan suhbat oching.
2. `/newbot` komandasini yuboring.
3. Bot uchun nom kiriting, masalan: `Farosat Bot`.
4. Bot uchun username kiriting: `farosatGramBot` (oxiri `bot` bilan tugashi shart).
5. BotFather sizga token beradi, masalan:
   `123456789:AAExampleTokenPlaceholder` — shu tokenni saqlab qo'ying.
6. Botni guruhlarga qo'shish uchun BotFather'da `/setjoingroups` orqali
   guruhga qo'shilishga ruxsat berilganini tekshiring (odatda default yoqilgan).
7. Agar botga guruh a'zolari ro'yxatini yoki xabarlar matnini to'liq o'qish
   kerak bo'lsa, `/setprivacy` orqali Privacy Mode'ni **Disable** qiling
   (aks holda bot faqat o'ziga qaratilgan komandalarni ko'radi, bu loyiha
   uchun bu yetarli).

## 2. O'rnatish

Node.js (v18+) o'rnatilgan bo'lishi kerak.

```bash
cd "farosat bot"
npm install
```

`better-sqlite3` native modul bo'lgani uchun o'rnatishda kompilyatsiya
vositalari (Windows'da odatda `node-gyp` uchun kerak bo'ladigan build tools)
talab qilinishi mumkin. Agar xatolik chiqsa, Node.js versiyasini LTS'ga
yangilang yoki `npm install --build-from-source` bilan qayta urinib ko'ring.

## 3. .env faylini sozlash

`.env.example` faylidan nusxa oling va tokeningizni kiriting:

```bash
cp .env.example .env
```

`.env` faylini oching va quyidagicha to'ldiring:

```
BOT_TOKEN=BotFather_bergan_tokeningiz
ADMIN_ID=sizning_telegram_user_idingiz
```

`ADMIN_ID` — bu bot egasining Telegram user ID'i (raqam). Uni olish uchun
Telegram'da [@userinfobot](https://t.me/userinfobot) bilan suhbat oching va
`/start` bosing — bot sizga `Id` maydonida user ID'ingizni yuboradi. Shu
raqamni nusxalab, `.env` faylidagi `ADMIN_ID` qiymatiga qo'ying. Bu ID orqali
faqat siz maxfiy `/reset` komandasidan foydalana olasiz (pastga qarang).

## 4. Botni ishga tushirish

```bash
npm start
```

Konsolda `Farosat Bot ishga tushdi (@farosatGramBot)...` xabari chiqsa,
bot ishga tushgan va guruhlarda buyruqlarni kutmoqda.

## 5. Foydalanish

1. Botni kerakli Telegram guruhiga qo'shing.
2. Guruhda `/farosat` yoki `/farosat@farosatGramBot` yuboring — kuniga
   bir marta 0-10 oralig'ida ball qo'shiladi.
3. `/top30` yoki `/top30@farosatGramBot` yuboring — guruhdagi TOP 30
   reyting ko'rsatiladi.
4. Kun almashishi Asia/Tashkent vaqt zonasi bo'yicha aniq soat 00:00 da
   hisoblanadi.
5. `/globaltop10` yoki `/globaltop10@farosatGramBot` yuboring — istalgan
   guruhdan yoki botning shaxsiy chatidan chaqirilishi mumkin.

## /globaltop10 — barcha guruhlar bo'yicha Global TOP 10

Bu ochiq (hammaga mo'ljallangan) komanda `setMyCommands` ro'yxatiga
qo'shilgan va guruh yoki shaxsiy chatdan qat'iy nazar ishlaydi. `users_scores`
jadvalidagi barcha guruhlar (barcha `chat_id`lar) bo'yicha, har bir
foydalanuvchi (`user_id`) uchun faqat **eng yuqori** score'i olinadi — agar
odam bir nechta guruhda qatnashgan bo'lsa, guruhlardagi ballari yig'ilmaydi,
faqat eng yuqorisi hisobga olinadi. Shu tarzda hisoblangan natijalar score
bo'yicha kamayish tartibida saralanib, TOP 10 tasi chiqariladi. Bazada
umuman ma'lumot bo'lmasa: "Hozircha hech kimda farosat yo'q." deb javob
beriladi.

## Admin komandasi: /reset

`/reset` yoki `/reset@farosatGramBot` — maxfiy komanda, foydalanuvchilar
menyusida ko'rinmaydi. Faqat `.env` faylidagi `ADMIN_ID`ga mos Telegram
ID'dan yuborilsa ishlaydi va **komanda yuborilgan guruhdagi** barcha
foydalanuvchilarning farosat balini (score) 0 ga tushiradi. Bot bir nechta
guruhda ishlatilsa ham, faqat shu guruhning ma'lumoti o'zgaradi — boshqa
guruhlarga ta'sir qilmaydi. Boshqa foydalanuvchilar yozsa, bot rad javobini
qaytaradi va hech narsa o'zgarmaydi.

## Admin komandalari: /addfarosat, /removefarosat, /removetime

Har uchala komanda ham ikki xil ishlatilishni qo'llab-quvvatlaydi:

1. **Reply-based** — kimningdir xabariga javob (reply) qilib yozish:
   faqat o'sha bitta odamga ta'sir qiladi. Telegram Bot API cheklovi
   tufayli bot begona foydalanuvchini `@username` orqali to'g'ridan-to'g'ri
   tanib ololmaydi (faqat u ilgari botga yozgan bo'lsagina bazadan
   topiladi), shu sababli bu rejimda `@username` orqali chaqirish
   qo'llab-quvvatlanmaydi — faqat reply.
2. **"all" rejimi** — reply qilmasdan, komandadan keyin `all` so'zini
   yozish: shu guruhdagi (chat_id bo'yicha) `users_scores` jadvalida
   mavjud **barcha** foydalanuvchilarga bir vaqtda qo'llanadi.

Ikkalasi ham faqat `ADMIN_ID`ga mos Telegram ID'dan yuborilsa ishlaydi,
aks holda standart rad javobi qaytariladi.

Agar admin format xato yozsa (masalan reply ham qilmagan, `all` ham
yozmagan bo'lsa), har bir komanda o'ziga mos foydalanish yo'riqnomasini
qaytaradi (pastga qarang).

Agar reply qilingan xabar botning o'zidan yoki boshqa botdan bo'lsa:

```
❗ Botlarga farosat qo'shib yoki ayirib bo'lmaydi.
```

Agar `all` rejimida guruhda hali hech kim `/farosat` bosmagan bo'lsa
(`users_scores` jadvalida shu chat_id bo'yicha qator yo'q):

```
❗ Bu guruhda hali hech kim ro'yxatdan o'tmagan (hech kim /farosat bosmagan).
```

Reply-based rejimda maqsad foydalanuvchi hali botdan (`/farosat` orqali)
foydalanmagan bo'lsa ham bu uchala komanda ishlayveradi — bot uni
bazasida yangi yozuv (score=0) sifatida avtomatik yaratadi.

### /addfarosat son

Kerakli odamning xabariga javob qilib:

```
/addfarosat 50
```

Yoki butun guruhga bir vaqtda qo'llash uchun (reply talab qilinmaydi):

```
/addfarosat all 20
```

`ADMIN_ID`ga mos Telegram ID'dan yuborilsa ishlaydi. `son` — musbat butun
son bo'lishi shart. Maqsad foydalanuvchi(lar)ning farosat baliga (score)
shu son qo'shiladi. `all` rejimida guruhdagi har bir foydalanuvchi uchun
alohida-alohida tekshiriladi: agar shu qo'shishdan keyin score birinchi
marta 200 dan oshsa, mavjud "200 dan oshganda maqtov xabari" o'sha
foydalanuvchiga alohida yuboriladi (xuddi `/farosat` komandasidagi kabi).

### /removefarosat son

Kerakli odamning xabariga javob qilib:

```
/removefarosat 30
```

Yoki butun guruhga bir vaqtda qo'llash uchun (reply talab qilinmaydi):

```
/removefarosat all 15
```

`ADMIN_ID`ga mos Telegram ID'dan yuborilsa ishlaydi. `son` — musbat butun
son bo'lishi shart. Maqsad foydalanuvchi(lar)ning farosat balidan shu son
ayiriladi, lekin score hech qachon 0 dan pastga tushmaydi (`all` rejimida
ham har bir foydalanuvchi uchun alohida shu qoida qo'llanadi).

### /removetime

Kerakli odamning xabariga javob qilib (parametrsiz):

```
/removetime
```

Yoki butun guruhga bir vaqtda qo'llash uchun (reply talab qilinmaydi):

```
/removetime all
```

`ADMIN_ID`ga mos Telegram ID'dan yuborilsa ishlaydi va maqsad
foydalanuvchi(lar)ning `last_used_date`sini bugungi sanaga o'rnatadi
(score'ga tegmaydi) — shu bilan u (yoki `all` rejimida hammasi) xuddi
bugun allaqachon `/farosat` bosgandek, ertaga 00:00 dan keyingacha qayta
bosolmaydi. Bu ham maxfiy komanda, `setMyCommands` ro'yxatiga
qo'shilmagan.

## Ma'lumotlar bazasi

SQLite fayli (`farosat.db`) loyihaning ildiz papkasida avtomatik yaratiladi.
`users_scores` jadvali:

| Ustun            | Tavsif                                      |
|------------------|----------------------------------------------|
| chat_id          | Guruh chat ID (composite key qismi)          |
| user_id          | Foydalanuvchi ID (composite key qismi)       |
| full_name        | Ko'rsatiladigan ism                          |
| username         | Telegram username (@ belgisiz, bo'lmasligi mumkin) |
| score            | Umumiy to'plangan farosat balli              |
| last_used_date   | Oxirgi foydalanilgan sana (YYYY-MM-DD, Asia/Tashkent) |
