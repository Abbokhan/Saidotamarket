/* ══════════════════════════════════════════
   Said Ota Market — Mini App logikasi
   ══════════════════════════════════════════ */

'use strict';

/* ─── Sozlamalar ─── */
const CONFIG = {
  API_URL: '',                  // '' = GitHub Pages statik rejim (demo)
  API_SECRET: '',               // backend ulanganda to'ldiriladi
  MIN_ORDER_SUM: 100000,
  DELIVERY_FEE: 0,
  CURRENCY: "so'm",
  STORAGE_KEY: 'som_cart_v1',
};

/* Telegram WebApp */
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  try { tg.setHeaderColor('#1f7a3f'); tg.setBackgroundColor('#f6f7f9'); } catch (e) {}
}

/* ─── Namunali katalog (statik rejim uchun) ─── */
/* Backend ulanganda bu blok o'chadi va ma'lumot bazadan olinadi. */
const DEMO_CATALOG = [
  { id: 1, category: '🍞 Non va non mahsulotlari', emoji: '🍞', products: [
    { id: 101, name: 'Obi non', price: 4000, unit: 'dona' },
    { id: 102, name: 'Patir non', price: 8000, unit: 'dona' },
    { id: 103, name: 'Lochira non', price: 6000, unit: 'dona' },
  ]},
  { id: 2, category: '🥛 Sut mahsulotlari', emoji: '🥛', products: [
    { id: 201, name: 'Sut 1 L', price: 12000, unit: 'litr' },
    { id: 202, name: 'Qatiq 0.5 L', price: 9000, unit: 'dona' },
    { id: 203, name: 'Tvorog 200 g', price: 18000, unit: 'dona' },
    { id: 204, name: 'Pishloq 200 g', price: 25000, unit: 'dona' },
  ]},
  { id: 3, category: "🥚 Tuxum va go'sht", emoji: '🥚', products: [
    { id: 301, name: 'Tuxum (10 dona)', price: 22000, unit: 'paket' },
    { id: 302, name: "Tovuq filesi 1 kg", price: 45000, unit: 'kg' },
    { id: 303, name: "Mol go'shti 1 kg", price: 95000, unit: 'kg' },
  ]},
  { id: 4, category: "🌾 Don mahsulotlari", emoji: '🌾', products: [
    { id: 401, name: 'Guruch 1 kg', price: 16000, unit: 'kg' },
    { id: 402, name: 'Un 1 kg', price: 9000, unit: 'kg' },
    { id: 403, name: 'Makaron 400 g', price: 11000, unit: 'dona' },
  ]},
  { id: 5, category: "🫒 Yog' va ziravorlar", emoji: '🫒', products: [
    { id: 501, name: "Paxta yog'i 1 L", price: 20000, unit: 'litr' },
    { id: 502, name: 'Shakar 1 kg', price: 14000, unit: 'kg' },
    { id: 503, name: 'Tuz 1 kg', price: 4000, unit: 'kg' },
    { id: 504, name: 'Choy 100 g', price: 15000, unit: 'dona' },
  ]},
  { id: 6, category: '🥤 Ichimliklar', emoji: '🥤', products: [
    { id: 601, name: 'Ichimlik suvi 1.5 L', price: 4000, unit: 'dona' },
    { id: 602, name: 'Gazli suv 1 L', price: 6000, unit: 'dona' },
    { id: 603, name: 'Sharbat 1 L', price: 14000, unit: 'dona' },
  ]},
  { id: 7, category: '🍎 Meva-sabzavot', emoji: '🍎', products: [
    { id: 701, name: 'Kartoshka 1 kg', price: 8000, unit: 'kg' },
    { id: 702, name: 'Piyoz 1 kg', price: 6000, unit: 'kg' },
    { id: 703, name: 'Sabzi 1 kg', price: 7000, unit: 'kg' },
    { id: 704, name: 'Olma 1 kg', price: 15000, unit: 'kg' },
    { id: 705, name: 'Banan 1 kg', price: 26000, unit: 'kg' },
  ]},
];

/* ─── Holat ─── */
let catalog = [];
let cart = loadCart();
let activeCategory = 'all';
let searchTerm = '';

/* ─── Yordamchilar ─── */
const $ = (id) => document.getElementById(id);

function money(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}

function saveCart() {
  try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
}

function cartCount() { return cart.reduce((s, i) => s + i.qty, 0); }
function cartSubtotal() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }
function cartTotal() { return cartSubtotal() + CONFIG.DELIVERY_FEE; }

let toastTimer = null;
function toast(message, kind = 'info') {
  const el = $('toast');
  el.textContent = message;
  el.dataset.kind = kind;
  el.dataset.show = 'true';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.dataset.show = 'false'; }, 2600);
}

/* ─── Katalogni yuklash ─── */
async function loadCatalog() {
  if (CONFIG.API_URL) {
    try {
      const res = await fetch(`${CONFIG.API_URL}/api/catalog`);
      const data = await res.json();
      if (data && Array.isArray(data.categories) && data.categories.length) {
        catalog = data.categories;
        return;
      }
    } catch (e) {
      console.warn('Katalog serverdan olinmadi, namunali katalog ishlatiladi.', e);
    }
  }
  catalog = DEMO_CATALOG;
}

/* ─── Chizish ─── */
function renderChips() {
  const box = $('categoryChips');
  box.innerHTML = '';

  const make = (label, key) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('aria-pressed', String(activeCategory === key));
    b.addEventListener('click', () => {
      activeCategory = key;
      renderChips();
      renderCatalog();
    });
    return b;
  };

  box.appendChild(make('🗂 Hammasi', 'all'));
  catalog.forEach((c) => box.appendChild(make(`${c.emoji} ${c.category.replace(/^\S+\s/, '')}`, String(c.id))));
}

function productCard(p) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="card__thumb">${p.image_url ? `<img src="${p.image_url}" alt="" style="width:100%;height:100%;object-fit:cover">` : '🛒'}</div>
    <div class="card__body">
      <h3 class="card__name"></h3>
      <p class="card__unit">${p.unit} uchun</p>
      <p class="card__price">${money(p.price)}</p>
      <button class="card__add" type="button">Savatchaga</button>
    </div>`;
  card.querySelector('.card__name').textContent = p.name;

  const btn = card.querySelector('.card__add');
  btn.addEventListener('click', () => {
    addToCart(p);
    btn.textContent = '✓ Qo\'shildi';
    btn.dataset.added = 'true';
    setTimeout(() => { btn.textContent = 'Savatchaga'; delete btn.dataset.added; }, 1200);
  });
  return card;
}

function renderCatalog() {
  const box = $('catalog');
  box.innerHTML = '';

  let sections = catalog;
  if (activeCategory !== 'all') {
    sections = catalog.filter((c) => String(c.id) === activeCategory);
  }

  const term = searchTerm.trim().toLowerCase();
  let shown = 0;

  sections.forEach((section) => {
    let products = section.products || [];
    if (term) {
      products = products.filter((p) => p.name.toLowerCase().includes(term));
    }
    if (!products.length) return;

    const title = document.createElement('h2');
    title.className = 'cat-title';
    title.textContent = `${section.emoji} ${section.category.replace(/^\S+\s/, '')}`;
    box.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'grid';
    products.forEach((p) => grid.appendChild(productCard(p)));
    box.appendChild(grid);

    shown += products.length;
  });

  if (!shown) {
    box.innerHTML = `
      <div class="empty">
        <span class="empty__emoji">😕</span>
        <p>Hech narsa topilmadi.</p>
        <p style="font-size:13px">Boshqa nom bilan urinib ko'ring.</p>
      </div>`;
  }
}

/* ─── Savatcha ─── */
function findProduct(id) {
  for (const section of catalog) {
    const found = (section.products || []).find((p) => p.id === id);
    if (found) return found;
  }
  return null;
}

function addToCart(p) {
  const existing = cart.find((i) => i.id === p.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, unit: p.unit, qty: 1 });
  }
  saveCart();
  syncCartUI();
  toast(`${p.name} savatchaga qo'shildi`, 'success');
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  saveCart();
  syncCartUI();
}

function removeItem(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  syncCartUI();
}

function syncCartUI() {
  const count = cartCount();
  const badge = $('cartCount');
  badge.textContent = String(count);
  badge.dataset.empty = count === 0 ? 'true' : 'false';

  const list = $('cartList');
  list.innerHTML = '';

  if (!cart.length) {
    list.innerHTML = `<div class="empty" style="padding:28px 10px">
      <span class="empty__emoji">🛒</span><p>Savatcha bo'sh</p></div>`;
  } else {
    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item__info">
          <p class="cart-item__name"></p>
          <p class="cart-item__price">${money(item.price)} × ${item.qty} = <b>${money(item.price * item.qty)}</b></p>
        </div>
        <div class="qty">
          <button type="button" data-act="minus">−</button>
          <span>${item.qty}</span>
          <button type="button" data-act="plus">+</button>
        </div>
        <button class="cart-item__del" type="button" data-act="del" aria-label="O'chirish">🗑</button>`;
      row.querySelector('.cart-item__name').textContent = item.name;
      row.querySelector('[data-act="minus"]').addEventListener('click', () => changeQty(item.id, -1));
      row.querySelector('[data-act="plus"]').addEventListener('click', () => changeQty(item.id, 1));
      row.querySelector('[data-act="del"]').addEventListener('click', () => removeItem(item.id));
      list.appendChild(row);
    });
  }

  const subtotal = cartSubtotal();
  const total = cartTotal();
  $('cartSubtotal').textContent = money(subtotal);
  $('cartTotal').textContent = money(total);
  $('formTotal').textContent = money(total);

  const enough = subtotal >= CONFIG.MIN_ORDER_SUM;
  const checkout = $('checkoutBtn');
  checkout.disabled = !cart.length || !enough;
  checkout.textContent = !cart.length
    ? 'Buyurtma berish'
    : enough
      ? 'Buyurtma berish'
      : `Kamida ${money(CONFIG.MIN_ORDER_SUM)} bo'lishi kerak`;

  const notice = $('minNotice');
  if (cart.length && !enough) {
    notice.hidden = false;
    notice.innerHTML = `⚠️ Yana <b>${money(CONFIG.MIN_ORDER_SUM - subtotal)}</b> qo'shsangiz buyurtma bera olasiz`;
  } else if (!cart.length) {
    notice.hidden = false;
    notice.innerHTML = `💰 Minimal buyurtma: <b>${money(CONFIG.MIN_ORDER_SUM)}</b> · 🚚 Yetkazish bepul`;
  } else {
    notice.hidden = true;
  }
}

/* ─── Oynalarni boshqarish ─── */
function openSheet(id) { $(id).setAttribute('aria-hidden', 'false'); }
function closeSheet(id) { $(id).setAttribute('aria-hidden', 'true'); }

/* ─── Buyurtma yuborish ─── */
async function submitOrder(event) {
  event.preventDefault();

  const form = event.target;
  const btn = $('submitOrder');
  const payload = {
    user_id: tg?.initDataUnsafe?.user?.id || 0,
    customer_name: form.customer_name.value.trim(),
    phone: form.phone.value.trim(),
    address: form.address.value.trim(),
    comment: form.comment.value.trim(),
    payment: form.payment.value,
    items: cart.map((i) => ({ id: i.id, qty: i.qty })),
  };

  if (!payload.customer_name || !payload.phone || !payload.address) {
    toast('Iltimos, barcha maydonlarni to\'ldiring', 'error');
    return;
  }
  if (cartSubtotal() < CONFIG.MIN_ORDER_SUM) {
    toast(`Minimal buyurtma — ${money(CONFIG.MIN_ORDER_SUM)}`, 'error');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Yuborilmoqda...';

  try {
    if (CONFIG.API_URL) {
      const res = await fetch(`${CONFIG.API_URL}/api/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Api-Secret': CONFIG.API_SECRET },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Server xatoligi');

      finishOrder(data.order_id);
    } else {
      /* Statik rejim: buyurtmani brauzerda saqlaymiz va konsolga chiqaramiz.
         Backend ulanganda bu tarmoq yuqoridagi fetch bilan almashtiriladi. */
      console.log('Buyurtma (demo rejim):', payload);
      const pending = JSON.parse(localStorage.getItem('som_pending_orders') || '[]');
      pending.push({ ...payload, created_at: new Date().toISOString() });
      localStorage.setItem('som_pending_orders', JSON.stringify(pending));
      finishOrder('DEMO');
    }
  } catch (err) {
    console.error(err);
    toast("Buyurtmani yuborishda xatolik. Qayta urinib ko'ring.", 'error');
    btn.disabled = false;
    btn.textContent = 'Buyurtmani yuborish';
  }
}

function finishOrder(orderId) {
  cart = [];
  saveCart();
  syncCartUI();
  closeSheet('formSheet');
  closeSheet('cartSheet');

  const form = $('orderForm');
  form.reset();

  const btn = $('submitOrder');
  btn.disabled = false;
  btn.textContent = 'Buyurtmani yuborish';

  toast(`✅ Buyurtma #${orderId} qabul qilindi!`, 'success');

  if (tg) {
    try {
      tg.showPopup({
        title: 'Buyurtma qabul qilindi 🎉',
        message: `Rahmat! Buyurtmangiz #${orderId} qabul qilindi.\nOperator tez orada siz bilan bog'lanadi.`,
        buttons: [{ type: 'ok', text: 'Yaxshi' }],
      });
    } catch (e) {}
  }
}

/* ─── Hodisalarni ulash ─── */
function bindEvents() {
  $('cartBtn').addEventListener('click', () => { syncCartUI(); openSheet('cartSheet'); });
  $('checkoutBtn').addEventListener('click', () => { closeSheet('cartSheet'); openSheet('formSheet'); });
  $('orderForm').addEventListener('submit', submitOrder);

  document.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', () => {
      const which = el.dataset.close;
      closeSheet(which === 'cart' ? 'cartSheet' : 'formSheet');
    });
  });

  let searchTimer = null;
  $('searchInput').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchTerm = e.target.value;
      renderCatalog();
    }, 220);
  });
}

/* ─── Ishga tushirish ─── */
(async function init() {
  bindEvents();
  await loadCatalog();
  renderChips();
  renderCatalog();
  syncCartUI();
})();
