/* ---------- Data ---------- */
const FREE_SHIP = 75;
const PRODUCTS = [
  { id: 1,  name: 'Cone Dripper',         cat: 'Brewers',  price: 34,  rating: 4.8, bg: '#F8D9A0', note: 'Ceramic, size 02',        tag: 'Bestseller' },
  { id: 2,  name: 'Gooseneck Kettle',     cat: 'Kettles',  price: 79,  rating: 4.9, bg: '#BFD8D2', note: 'Temperature control, 0.9 L', tag: 'New' },
  { id: 3,  name: 'Hand Burr Grinder',    cat: 'Grinders', price: 96,  rating: 4.7, bg: '#F4B8A6', note: '40 mm steel burrs' },
  { id: 4,  name: 'Stoneware Mug',        cat: 'Mugs',     price: 22,  rating: 4.6, bg: '#C9CCE8', note: 'Hand glazed, 300 ml' },
  { id: 5,  name: 'Yirgacheffe Beans',    cat: 'Beans',    price: 18,  rating: 4.9, bg: '#E3D2B8', note: 'Floral, lemon, 250 g',     tag: 'Fresh roast' },
  { id: 6,  name: 'Glass Server',         cat: 'Brewers',  price: 29,  rating: 4.5, bg: '#CFE6F0', note: 'Heat-safe, 600 ml' },
  { id: 7,  name: 'Huila Beans',          cat: 'Beans',    price: 17,  rating: 4.7, bg: '#EBC9A4', note: 'Caramel, red apple, 250 g' },
  { id: 8,  name: 'Electric Grinder',     cat: 'Grinders', price: 129, rating: 4.8, bg: '#D9B8E0', note: '31 settings, quiet motor', tag: 'Top pick' },
  { id: 9,  name: 'Double-wall Cup',      cat: 'Mugs',     price: 16,  rating: 4.4, bg: '#F6E3A1', note: 'Borosilicate, 200 ml' },
  { id: 10, name: 'French Press',         cat: 'Brewers',  price: 45,  rating: 4.6, bg: '#B9DDB5', note: 'Steel frame, 1 L' },
  { id: 11, name: 'Stovetop Kettle',      cat: 'Kettles',  price: 52,  rating: 4.5, bg: '#F2C2C2', note: 'Enamel steel, 1.2 L' },
  { id: 12, name: 'Sumatra Dark Beans',   cat: 'Beans',    price: 16,  rating: 4.3, bg: '#D8C0A8', note: 'Cocoa, cedar, 250 g' }
];

/* ---------- Product drawings (simple SVG per category) ---------- */
const INK = '#14213D';
const ART = {
  Brewers:  `<svg viewBox="0 0 120 120"><rect x="22" y="100" width="76" height="8" rx="4" fill="${INK}"/><path d="M34 70h52l-5 30H39z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M24 24h72l-14 46H38z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="20" y="16" width="80" height="9" rx="4.5" fill="${INK}"/></svg>`,
  Grinders: `<svg viewBox="0 0 120 120"><rect x="34" y="66" width="52" height="42" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="40" y="36" width="40" height="30" fill="${INK}"/><path d="M60 36V14h28" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="14" r="6" fill="#FF6B4A"/></svg>`,
  Kettles:  `<svg viewBox="0 0 120 120"><path d="M30 104V58q0-18 30-18t30 18v46z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M90 66q26-30 8-46" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M34 52q-16-4-18 14" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="50" y="32" width="20" height="8" rx="4" fill="${INK}"/></svg>`,
  Mugs:     `<svg viewBox="0 0 120 120"><path d="M26 40h60v46q0 18-30 18t-30-18z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M86 52h10q14 0 14 14t-14 14H84" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M46 28q-6-8 0-14M66 28q-6-8 0-14" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  Beans:    `<svg viewBox="0 0 120 120"><path d="M30 28h60l8 78H22z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="26" y="18" width="68" height="14" rx="4" fill="${INK}"/><ellipse cx="60" cy="72" rx="14" ry="20" fill="#6b3f1d" transform="rotate(20 60 72)"/><path d="M52 58q14 14 4 28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`
};
const CATS = ['All', ...new Set(PRODUCTS.map(p => p.cat))];

/* ---------- State ---------- */
const state = { cat: 'All', q: '', sort: 'featured', cart: load('drip-cart', {}), wish: load('drip-wish', []) };
function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save() {
  try { localStorage.setItem('drip-cart', JSON.stringify(state.cart)); localStorage.setItem('drip-wish', JSON.stringify(state.wish)); } catch {}
}

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const money = n => '$' + n.toFixed(2);
const byId = id => PRODUCTS.find(p => p.id === id);
let toastTimer;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Shop rendering ---------- */
function renderChips() {
  $('chips').innerHTML = CATS.map(c => `<button class="chip ${c === state.cat ? 'active' : ''}" data-cat="${c}" aria-pressed="${c === state.cat}">${c}</button>`).join('');
}
function visibleProducts() {
  let list = PRODUCTS.filter(p => (state.cat === 'All' || p.cat === state.cat) &&
    (p.name + ' ' + p.cat + ' ' + p.note).toLowerCase().includes(state.q.toLowerCase()));
  if (state.sort === 'low') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'high') list.sort((a, b) => b.price - a.price);
  if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  return list;
}
function renderGrid() {
  const list = visibleProducts();
  $('resultCount').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
  $('grid').innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="thumb" style="background:${p.bg}">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
        <button class="heart ${state.wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Save ${p.name}">${state.wish.includes(p.id) ? '♥' : '♡'}</button>
        ${ART[p.cat]}
      </div>
      <div class="info">
        <h3>${p.name}</h3>
        <p class="meta">${p.note}</p>
        <p class="meta">★ ${p.rating.toFixed(1)}</p>
        <div class="buy"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.id}">Add to cart</button></div>
      </div>
    </article>`).join('')
    : `<p class="empty">Nothing matches "${state.q}". Try another word or clear the filter.</p>`;
}

/* ---------- Cart ---------- */
function cartTotals() {
  let count = 0, total = 0;
  for (const [id, qty] of Object.entries(state.cart)) { count += qty; total += byId(+id).price * qty; }
  return { count, total };
}
function renderCart() {
  const { count, total } = cartTotals();
  $('cartCount').textContent = count;
  $('subtotal').textContent = money(total);
  const entries = Object.entries(state.cart);
  $('cartList').innerHTML = entries.length ? entries.map(([id, qty]) => {
    const p = byId(+id);
    return `<li class="cart-item">
      <div class="mini" style="background:${p.bg}">${ART[p.cat]}</div>
      <div><h4>${p.name}</h4><div class="meta">${money(p.price)}</div>
        <div class="qty"><button data-dec="${p.id}" aria-label="Decrease quantity">−</button><span>${qty}</span><button data-inc="${p.id}" aria-label="Increase quantity">+</button></div></div>
      <div><strong>${money(p.price * qty)}</strong><button class="remove" data-rm="${p.id}">Remove</button></div>
    </li>`;
  }).join('') : `<li class="cart-empty">Your cart is empty. Pick something from the counter.</li>`;
  const left = FREE_SHIP - total;
  $('shipText').textContent = count === 0 ? `Add ${money(FREE_SHIP)} to get free shipping.`
    : left > 0 ? `You're ${money(left)} away from free shipping.` : 'You have free shipping.';
  $('shipBar').style.width = Math.min(100, (total / FREE_SHIP) * 100) + '%';
  $('checkout').disabled = !count;
  save();
}
function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  renderCart();
  const c = $('cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  toast(`${byId(id).name} added to cart`);
}
function changeQty(id, d) {
  state.cart[id] = (state.cart[id] || 0) + d;
  if (state.cart[id] <= 0) delete state.cart[id];
  renderCart();
}
function toggleDrawer(open) {
  $('drawer').classList.toggle('open', open);
  $('overlay').classList.toggle('show', open);
  $('drawer').setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) $('closeCart').focus();
}

/* ---------- Events ---------- */
$('chips').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  state.cat = b.dataset.cat; renderChips(); renderGrid();
});
$('search').addEventListener('input', e => { state.q = e.target.value.trim(); renderGrid(); });
$('sort').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });
$('grid').addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) return addToCart(+add.dataset.add);
  const w = e.target.closest('[data-wish]');
  if (w) {
    const id = +w.dataset.wish;
    state.wish = state.wish.includes(id) ? state.wish.filter(x => x !== id) : [...state.wish, id];
    save(); renderGrid();
    toast(state.wish.includes(id) ? 'Saved to your wishlist' : 'Removed from wishlist');
  }
});
$('cartList').addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.inc) changeQty(+t.dataset.inc, 1);
  if (t.dataset.dec) changeQty(+t.dataset.dec, -1);
  if (t.dataset.rm) changeQty(+t.dataset.rm, -999);
});
$('openCart').addEventListener('click', () => toggleDrawer(true));
$('closeCart').addEventListener('click', () => toggleDrawer(false));
$('overlay').addEventListener('click', () => toggleDrawer(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleDrawer(false); });
$('clearCart').addEventListener('click', () => { state.cart = {}; renderCart(); });
$('checkout').addEventListener('click', () => {
  const { total } = cartTotals();
  state.cart = {}; renderCart(); toggleDrawer(false);
  toast(`Order placed for ${money(total)}. This is a demo, so nothing was charged.`);
});
$('newsForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('email').value.trim(), msg = $('formMsg');
  if (!/^\S+@\S+\.\S+$/.test(v)) { msg.textContent = 'Enter a valid email address, like name@example.com.'; return; }
  msg.textContent = `Thanks. The first email is on its way to ${v}.`;
  $('newsForm').reset();
});

/* ---------- Init ---------- */
renderChips(); renderGrid(); renderCart();
