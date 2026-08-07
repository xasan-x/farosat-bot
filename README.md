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
│   ├── reset.js            # /reset komandasi logikasi (maxfiy, faqat admin)
│   ├── addfarosat.js        # /addfarosat komandasi logikasi (maxfiy, faqat admin)
│   └── removefarosat.js      # /removefarosat komandasi logikasi (maxfiy, faqat admin)
├── utils/
│   ├── date.js            # Asia/Tashkent sanasi bilan ishlash
│   └── name.js             # Foydalanuvchi ismini formatlash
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

## Admin komandasi: /reset

`/reset` yoki `/reset@farosatGramBot` — maxfiy komanda, foydalanuvchilar
menyusida ko'rinmaydi. Faqat `.env` faylidagi `ADMIN_ID`ga mos Telegram
ID'dan yuborilsa ishlaydi va **komanda yuborilgan guruhdagi** barcha
foydalanuvchilarning farosat balini (score) 0 ga tushiradi. Bot bir nechta
guruhda ishlatilsa ham, faqat shu guruhning ma'lumoti o'zgaradi — boshqa
guruhlarga ta'sir qilmaydi. Boshqa foydalanuvchilar yozsa, bot rad javobini
qaytaradi va hech narsa o'zgarmaydi.

## Admin komandasi: /addfarosat

`/addfarosat @username son` yoki `/addfarosat@farosatGramBot @username son` —
maxfiy komanda, foydalanuvchilar menyusida ko'rinmaydi. Faqat `ADMIN_ID`ga
mos Telegram ID'dan yuborilsa ishlaydi va ko'rsatilgan foydalanuvchining
farosat baliga (score) berilgan sonni qo'shadi. Son manfiy ham bo'lishi
mumkin (masalan `-30`) — bu holda ball ayiriladi, lekin score hech qachon
0 dan pastga tushmaydi. Masalan:

```
/addfarosat @javohir 50
```

**Eslatma:** bot foydalanuvchini faqat guruh ichida oldin kamida bir marta
`/farosat` bosgan bo'lsagina username orqali topa oladi (Telegram bot API
username bo'yicha to'g'ridan-to'g'ri qidirishga ruxsat bermaydi, shuning
uchun bot o'zi ilgari ko'rgan foydalanuvchilarni bazasida saqlab boradi).
Agar o'sha odam hali botdan foydalanmagan bo'lsa, bot buni topolmasligi
haqida xabar beradi.

## Admin komandasi: /removefarosat

`/removefarosat @username son` yoki `/removefarosat@farosatGramBot @username son`
— maxfiy komanda, foydalanuvchilar menyusida ko'rinmaydi. Faqat `ADMIN_ID`ga
mos Telegram ID'dan yuborilsa ishlaydi va ko'rsatilgan foydalanuvchining
farosat balidan (score) berilgan sonni ayiradi. Son musbat butun son
bo'lishi shart (masalan `-10` kabi kiritish xato hisoblanadi, chunki
komandaning o'zi ayirish uchun). Score hech qachon 0 dan pastga tushmaydi.
Masalan:

```
/removefarosat @javohir 30
```

Foydalanuvchi topilmasa yoki format noto'g'ri bo'lsa, bot tegishli xato
xabarini qaytaradi.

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
