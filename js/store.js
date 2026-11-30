/* =========================================
   APP DATA, CART & ORDERS
   Data is held in memory only, so refreshing
   the page resets everything.
   ========================================= */

/* ---------- In-memory data ---------- */
const Store = (() => {
  const data = new Map();

  // Copies go in and out, so changes only happen through write().
  const read = (key, fallback) => (data.has(key) ? structuredClone(data.get(key)) : fallback);
  const write = (key, value) => { data.set(key, structuredClone(value)); };
  const remove = (key) => { data.delete(key); };
  const list = (key) => read(key, []);

  const emit = (what) => document.dispatchEvent(new CustomEvent('state-change', { detail: what }));

  const randomId = (prefix) =>
    prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Clear out anything an earlier version of the app saved in this browser.
  ['localStorage', 'sessionStorage'].forEach((area) => {
    try {
      Object.keys(window[area])
        .filter((key) => key.startsWith('basil-ember:'))
        .forEach((key) => window[area].removeItem(key));
    } catch { /* storage blocked: nothing to clear */ }
  });

  return { read, write, remove, list, emit, randomId };
})();

/* ---------- Cart, favourites and promo ---------- */
const Cart = (() => {
  const dishById = (id) => DISHES.find((d) => d.id === id);

  const optionsFor = (dish) => OPTIONS[dish.category] || {};

  function unitPrice(dish, sizeId, addonIds = []) {
    const { sizes = [], addons = [] } = optionsFor(dish);
    const size = sizes.find((s) => s.id === sizeId);
    const extras = addons.filter((a) => addonIds.includes(a.id)).reduce((sum, a) => sum + a.price, 0);
    return dish.price + (size?.extra || 0) + extras;
  }

  function describe(dish, line) {
    const { sizes = [], addons = [] } = optionsFor(dish);
    const parts = [];
    const size = sizes.find((s) => s.id === line.size);
    if (size) parts.push(size.name);
    addons.filter((a) => line.addons.includes(a.id)).forEach((a) => parts.push(a.name));
    return parts.join(', ');
  }

  /* Basket lines hold only ids and quantities; prices always come from the catalog. */
  function raw() {
    return Store.list('cart').filter((l) => l && dishById(l.id) && l.qty > 0);
  }

  function lines() {
    return raw().map((line) => {
      const dish = dishById(line.id);
      const price = unitPrice(dish, line.size, line.addons);
      return { ...line, dish, price, total: price * line.qty, detail: describe(dish, line) };
    });
  }

  function save(next) {
    Store.write('cart', next);
    Store.emit('cart');
  }

  const clampQty = (qty) => Math.min(CONFIG.maxQtyPerLine, Math.max(0, qty));

  function add(id, { size, addons = [], note = '', qty = 1 } = {}) {
    const dish = dishById(id);
    if (!dish) return;
    const sizeId = size || optionsFor(dish).sizes?.[0].id || '';
    const sorted = [...addons].sort();
    const key = [id, sizeId, sorted.join('+'), note.trim()].join('|');
    const next = raw();
    const found = next.find((l) => l.key === key);
    if (found) found.qty = clampQty(found.qty + qty);
    else next.push({ key, id, size: sizeId, addons: sorted, note: note.trim(), qty: clampQty(qty) });
    save(next);
  }

  function setQty(key, qty) {
    save(raw().map((l) => (l.key === key ? { ...l, qty: clampQty(qty) } : l)).filter((l) => l.qty > 0));
  }

  function clear() {
    save([]);
    setPromo('');
  }

  const count = () => raw().reduce((sum, l) => sum + l.qty, 0);
  const countOf = (id) => raw().filter((l) => l.id === id).reduce((sum, l) => sum + l.qty, 0);

  const promoCode = () => Store.read('promo', '');
  function setPromo(code) {
    Store.write('promo', code);
    Store.emit('cart');
  }

  /* Returns why a code cannot be used right now, or '' if it can. */
  function promoProblem(code, subtotal) {
    const promo = PROMOS[code];
    if (!promo) return 'That code isn’t valid.';
    if (promo.firstOrder && Orders.all().some((o) => !o.cancelledAt)) return `${code} works on your first order only.`;
    if (subtotal < promo.min) return `Add ₹${promo.min - subtotal} more to use ${code}.`;
    return '';
  }

  function totals(tip = 0) {
    const items = lines();
    const subtotal = items.reduce((sum, l) => sum + l.total, 0);
    const code = promoCode();
    const problem = code ? promoProblem(code, subtotal) : '';
    const promo = code && !problem ? PROMOS[code] : null;

    let discount = 0;
    if (promo?.type === 'percent') discount = Math.min(Math.round((subtotal * promo.value) / 100), promo.cap || Infinity);
    if (promo?.type === 'flat') discount = Math.min(promo.value, subtotal);

    const empty = subtotal === 0;
    const freeByValue = subtotal >= CONFIG.freeDeliveryAbove;
    const freeDelivery = freeByValue || promo?.type === 'ship';
    const delivery = empty || freeDelivery ? 0 : CONFIG.deliveryFee;
    const platform = empty ? 0 : CONFIG.platformFee;
    const tax = Math.round((subtotal - discount) * CONFIG.taxRate);
    const safeTip = empty ? 0 : tip;

    return {
      subtotal, discount, delivery, platform, tax, tip: safeTip,
      total: subtotal - discount + delivery + platform + tax + safeTip,
      savings: discount + (!empty && freeDelivery ? CONFIG.deliveryFee : 0),
      code, problem, applied: Boolean(promo),
      toFreeDelivery: freeDelivery ? 0 : CONFIG.freeDeliveryAbove - subtotal
    };
  }

  const favorites = () => Store.list('favs').filter(dishById);
  function toggleFavorite(id) {
    const favs = favorites();
    const saved = !favs.includes(id);
    Store.write('favs', saved ? [...favs, id] : favs.filter((f) => f !== id));
    Store.emit('favs');
    return saved;
  }

  return { dishById, optionsFor, unitPrice, lines, add, setQty, clear, count, countOf,
           promoCode, setPromo, promoProblem, totals, favorites, toggleFavorite };
})();

/* ---------- Orders, addresses and checkout draft ---------- */
const Orders = (() => {
  const all = () => Store.list('orders');
  const find = (id) => all().find((o) => o.id === id);

  function save(next) {
    Store.write('orders', next);
    Store.emit('orders');
  }

  function place({ items, totals, address, instructions, scheduledFor, payment }) {
    const order = {
      id: 'BE' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10),
      createdAt: Date.now(),
      scheduledFor: scheduledFor || null,
      items: items.map((l) => ({
        id: l.id, name: l.dish.name, image: l.dish.image, size: l.size, addons: l.addons,
        note: l.note, detail: l.detail, qty: l.qty, price: l.price, total: l.total
      })),
      totals, address, instructions, payment, cancelledAt: null
    };
    save([order, ...all()]);
    return order;
  }

  const STAGES = [
    { id: 'confirmed', label: 'Order confirmed', icon: 'fa-receipt' },
    { id: 'preparing', label: 'Being prepared',  icon: 'fa-fire-burner' },
    { id: 'onTheWay',  label: 'On the way',      icon: 'fa-motorcycle' },
    { id: 'delivered', label: 'Delivered',       icon: 'fa-house-circle-check' }
  ];

  /* Status is worked out from the clock. */
  function status(order, now = Date.now()) {
    if (order.cancelledAt) return { id: 'cancelled', label: 'Cancelled', index: -1, progress: 0, done: true };
    const start = order.scheduledFor || order.createdAt;
    const elapsed = (now - start) / 1000;
    const marks = [0, CONFIG.trackingSeconds.preparing, CONFIG.trackingSeconds.onTheWay, CONFIG.trackingSeconds.delivered];
    let index = 0;
    marks.forEach((mark, i) => { if (elapsed >= mark) index = i; });
    const label = elapsed < 0 ? 'Scheduled' : STAGES[index].label;
    return {
      id: STAGES[index].id, label, index,
      progress: Math.min(1, Math.max(0, elapsed / marks[3])),
      secondsLeft: Math.max(0, Math.ceil(marks[3] - elapsed)),
      done: index === 3
    };
  }

  const canCancel = (order) => {
    const s = status(order);
    return s.index === 0 && !order.cancelledAt;
  };

  function cancel(id) {
    const order = find(id);
    if (!order || !canCancel(order)) return false;
    save(all().map((o) => (o.id === id ? { ...o, cancelledAt: Date.now() } : o)));
    return true;
  }

  function reorder(id) {
    const order = find(id);
    if (!order) return 0;
    const available = order.items.filter((i) => Cart.dishById(i.id));
    available.forEach((i) => Cart.add(i.id, { size: i.size, addons: i.addons, note: i.note, qty: i.qty }));
    return available.length;
  }

  const addresses = () => Store.list('addresses');

  function saveAddress(address) {
    const list = addresses();
    const same = list.find((a) => a.line === address.line && a.pincode === address.pincode);
    const entry = { ...address, id: same?.id || Store.randomId('a') };
    Store.write('addresses', same ? list.map((a) => (a.id === same.id ? entry : a)) : [...list, entry]);
    return entry;
  }

  function removeAddress(id) {
    Store.write('addresses', addresses().filter((a) => a.id !== id));
    Store.emit('addresses');
  }

  /* Keeps a half-filled checkout form while you visit other pages. */
  const draft = () => Store.read('draft', {});
  const saveDraft = (changes) => Store.write('draft', { ...draft(), ...changes });
  const clearDraft = () => Store.remove('draft');

  return { all, find, place, status, canCancel, cancel, reorder, STAGES,
           addresses, saveAddress, removeAddress, draft, saveDraft, clearDraft };
})();
