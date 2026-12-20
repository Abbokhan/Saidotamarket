# 🛍 Said Ota Market — Telegram Mini App

Oziq-ovqat do'koni uchun Telegram bot + Mini App.

| Sozlama | Qiymat |
|---|---|
| Do'kon nomi | Said Ota Market |
| Yo'nalish | Oziq-ovqat |
| To'lov | Naqd, Click, Payme |
| Yetkazib berish | **Bepul** 🎉 |
| Minimal buyurtma | **100 000 so'm** |
| Admin ID | 6396201557 |

---

## 📁 Tuzilish

```text
said-ota-market/
├── webapp/
│   ├── index.html      ← Mini App do'kon interfeysi
│   ├── style.css       ← mobil dizayn
│   └── app.js          ← savatcha, qidiruv, buyurtma
├── bot/
│   ├── main.py         ← Aiogram 3 bot + HTTP API
│   ├── database.py     ← SQLite bazasi va katalog
│   └── config.py       ← .env o'qish
├── .env.example        ← sozlamalar namunasi
├── requirements.txt
└── README.md
```

---

## 🔐 1-qadam: Tokenni almashtirish

Yozgan tokeningiz ochiq qoldi — uni **albatta** yangilang:

1. Telegram'da [@BotFather](https://t.me/BotFather) → `/mybots`
2. Botingizni tanlang → **API Token** → **Revoke current token**
3. Yangi tokenni olasiz

---

## ⚙️ 2-qadam: Botni o'rnatish

```bash
cd said-ota-market

# Virtual muhit
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

# Kutubxonalar
pip install -r requirements.txt

# Sozlamalar fayli
cp .env.example .env               # Windows: copy .env.example .env
```

`.env` faylini ochib to'ldirasiz:

```env
BOT_TOKEN=123456789:yangi-token-shu-yerga
ADMIN_ID=6396201557
WEBAPP_URL=https://said-ota-market.vercel.app
SHOP_NAME=Said Ota Market
MIN_ORDER_SUM=100000
DELIVERY_FEE=0
API_SECRET=kuchli-tasodifiy-matn
```

Ishga tushirish:

```bash
python bot/main.py
```

Bot ishga tushsa, Telegram'da `/start` bosing. ✅

---

## 🌐 3-qadam: Mini App'ni Vercel'ga joylash

1. [github.com](https://github.com) → yangi **public** repository: `said-ota-market`
2. `webapp/` papkasidagi `index.html`, `style.css`, `app.js` fayllarini yuklaysiz
3. [vercel.com](https://vercel.com) → **Continue with GitHub**
4. **Add New → Project** → repositoriyani tanlab **Import** → **Deploy**
5. 30–60 soniyadan keyin manzil tayyor:

```text
https://said-ota-market.vercel.app
```

SSL avtomatik — hech narsa sozlash shart emas. ✅

---

## 🔗 4-qadam: Mini App'ni botga ulash

1. `.env` faylida `WEBAPP_URL` ga Vercel manzilini yozasiz
2. Botni qayta ishga tushirasiz — menyu tugmasi avtomatik o'rnatiladi
3. Yoki qo'lda: [@BotFather](https://t.me/BotFather) → `/mybots` → botingiz → **Bot Settings → Menu Button** → manzilni kiritasiz

Endi botda **🛍 Do'konni ochish** tugmasi bosilganda Mini App ochiladi. 🎉

---

## 🔄 5-qadam: Backend'ni ulash (buyurtmalar botga kelsin)

Hozir `webapp/app.js` **statik rejimda** — buyurtma brauzerda saqlanadi va botga bormaydi. Buyurtmalar sizga Telegram'da kelishi uchun:

1. Bot `bot/main.py` ichida `127.0.0.1:8080` da kichik API ko'taradi (`POST /api/order`)
2. Uni internetga chiqarish kerak — **Render** (bepul) yoki **VPS**
3. Chiqqan manzilni `webapp/app.js` ga yozasiz:

```js
const CONFIG = {
  API_URL: 'https://said-ota-market-api.onrender.com',
  API_SECRET: 'kuchli-tasodifiy-matn',   // .env dagi bilan bir xil
  MIN_ORDER_SUM: 100000,
  DELIVERY_FEE: 0,
  ...
};
```

> ⚠️ `API_SECRET` brauzer kodida ko'rinadi. Ishlab chiqarishda bu yerni to'g'ri autentifikatsiya bilan almashtiriladi — Mini App `initData` sini serverda `BOT_TOKEN` bilan tekshirish kerak.

---

## 💳 Click va Payme haqida

Click/Payme'ni ulash uchun **haqiqiy to'lov integratsiyasi** kerak:

- **Yuridik shaxs yoki YaTT** ro'yxatidan o'tgan bo'lishingiz shart
- Click va Payme'dan **merchant kalitlari** olinadi (kabinet orqali)
- To'lov **callback** manzillari (HTTPS) sozlanadi

Hozircha botda **naqd** va **"Click/Payme" belgisi** bor — ya'ni mijoz usulni tanlaydi, lekin to'lov qo'lda amalga oshiriladi. Haqiqiy integratsiyani keyingi bosqichda ulaymiz.

---

## 📦 Mahsulotlarni o'zgartirish

**A variant — kodda:** `bot/database.py` faylidagi `SEED_CATALOG` ro'yxatini tahrirlaysiz, `shop.db` ni o'chirib, botni qayta ishga tushirasiz.

**B variant — bazada:** `shop.db` faylini DB brauzerida (masalan *DB Browser for SQLite*) ochib, `products` jadvalidagi narx va nomlarni to'g'ridan-to'g'ri o'zgartirasiz.

---

## 🤖 Bot buyruqlari

| Buyruq | Vazifasi |
|---|---|
| `/start` | Bosh menyu |
| `/help` | Yordam |
| `/orders` | Buyurtmalarim |
| `/contact` | Aloqa |
| `/stats` | Statistika (faqat admin) |

**Admin uchun:** har yangi buyurtma sizga tugmalar bilan keladi — ✅ Qabul qilish · ❌ Bekor qilish · 🚚 Yo'lga chiqdi · 🎉 Yetkazildi. Tugmani bosganingizda mijozga avtomatik xabar boradi.

---

## ⚠️ Muhim eslatmalar

- `.env` faylini **hech qachon** GitHub'ga yuklamang (`.gitignore` ga qo'shing)
- Bot 24 soat ishlashi uchun server kerak — kompyuteringiz o'chsa, bot ham to'xtaydi
- `shop.db` faylini vaqti-vaqti bilan nusxalab qo'ying (zaxira)
