/* =========================================
   SHARED UI: helpers, cards, cart drawer,
   dish dialog, toasts
   ========================================= */
const UI = (() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = (amount) => '₹' + Number(amount).toLocaleString('en-IN');

  const dateTime = (ts) => new Date(ts).toLocaleString('en-IN',
    { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  /* ---------- Toasts ---------- */
  function toast(message, { type = 'ok', action, onAction } = {}) {
    // Open dialogs sit above the page, so toasts have to live inside them to be seen.
    const dialogs = $$('dialog[open]');
    const host = dialogs[dialogs.length - 1] || document.body;
    let stack = $(':scope > .toasts', host);
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toasts';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      host.appendChild(stack);
    }
    const icon = { ok: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' }[type];
    const item = document.createElement('div');
    item.className = `toast toast-${type}`;
    item.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span>${esc(message)}</span>`;
    if (action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action;
      button.onclick = () => { item.remove(); onAction(); };
      item.appendChild(button);
    }
    stack.appendChild(item);
    while (stack.children.length > 3) stack.firstElementChild.remove();
    setTimeout(() => { item.classList.add('leaving'); setTimeout(() => item.remove(), 300); }, 3200);
  }

  /* ---------- Dialogs ---------- */
  function openDialog(dialog) {
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('locked');
  }

  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
  }

  function closeAll() { $$('dialog[open]').forEach(closeDialog); }

  /* ---------- Reusable pieces ---------- */
  const vegMark = (dish) =>
    `<span class="veg-mark ${dish.veg ? 'is-veg' : 'is-nonveg'}" role="img" aria-label="${dish.veg ? 'Vegetarian' : 'Non-vegetarian'}" title="${dish.veg ? 'Vegetarian' : 'Non-vegetarian'}"></span>`;

  const favButton = (id) => {
    const saved = Cart.favorites().includes(id);
    return `<button type="button" class="fav-btn" data-action="fav" data-id="${id}" aria-pressed="${saved}" aria-label="Save to favorites">
      <i class="fa-${saved ? 'solid' : 'regular'} fa-heart" aria-hidden="true"></i></button>`;
  };

  const addLabel = (id) => {
    const n = Cart.countOf(id);
    return n ? `<i class="fa-solid fa-plus" aria-hidden="true"></i> Add <b>${n}</b>` : '<i class="fa-solid fa-plus" aria-hidden="true"></i> Add';
  };

  function dishCard(dish) {
    return `
    <article class="dish-card">
      <div class="dish-media ${dish.cutout ? 'is-cutout' : ''}">
        <button type="button" class="dish-open" data-action="details" data-id="${dish.id}" aria-label="View ${esc(dish.name)}">
          <img src="${dish.image}" alt="" loading="lazy">
        </button>
        ${dish.tag ? `<span class="tag">${esc(dish.tag)}</span>` : ''}
        ${favButton(dish.id)}
      </div>
      <div class="dish-body">
        <div class="dish-title">
          ${vegMark(dish)}
          <h3><button type="button" data-action="details" data-id="${dish.id}">${esc(dish.name)}</button></h3>
        </div>
        <p class="dish-desc">${esc(dish.desc)}</p>
        <div class="dish-meta">
          <span><i class="fa-solid fa-star star" aria-hidden="true"></i> ${dish.rating} <small>(${dish.reviews})</small></span>
          <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${dish.mins} min</span>
          ${dish.spicy ? '<span class="spicy"><i class="fa-solid fa-pepper-hot" aria-hidden="true"></i> Spicy</span>' : ''}
        </div>
        <div class="dish-foot">
          <strong>${money(dish.price)}</strong>
          <button type="button" class="btn btn-small" data-action="add" data-id="${dish.id}" data-add-label="${dish.id}">${addLabel(dish.id)}</button>
        </div>
      </div>
    </article>`;
  }

  const emptyState = (icon, title, text, href, cta) => `
    <div class="empty">
      <i class="fa-solid ${icon}" aria-hidden="true"></i>
      <h2>${title}</h2>
      <p>${text}</p>
      ${href ? `<a class="btn" href="${href}">${cta}</a>` : ''}
    </div>`;

  function billRows(t, totalLabel = 'To pay') {
    return `
      <dl class="bill">
        <div><dt>Item total</dt><dd>${money(t.subtotal)}</dd></div>
        ${t.discount ? `<div class="good"><dt>Discount (${esc(t.code)})</dt><dd>−${money(t.discount)}</dd></div>` : ''}
        <div><dt>Delivery fee</dt><dd>${t.delivery ? money(t.delivery) : '<span class="good">Free</span>'}</dd></div>
        <div><dt>Platform fee</dt><dd>${money(t.platform)}</dd></div>
        <div><dt>GST (${Math.round(CONFIG.taxRate * 100)}%)</dt><dd>${money(t.tax)}</dd></div>
        ${t.tip ? `<div><dt>Rider tip</dt><dd>${money(t.tip)}</dd></div>` : ''}
        <div class="bill-total"><dt>${totalLabel}</dt><dd>${money(t.total)}</dd></div>
      </dl>
      ${t.savings ? `<p class="savings"><i class="fa-solid fa-piggy-bank" aria-hidden="true"></i> You save ${money(t.savings)} on this order</p>` : ''}`;
  }

  /* ---------- Cart drawer ---------- */
  function renderCart() {
    const drawer = $('#cartDrawer');
    const body = $('#cartBody', drawer);
    const foot = $('#cartFoot', drawer);
    const items = Cart.lines();
    const total = Cart.count();
    $('#cartTitleCount', drawer).textContent = total ? `${total} item${total === 1 ? '' : 's'}` : '';

    if (!items.length) {
      body.innerHTML = emptyState('fa-basket-shopping', 'Your basket is empty', 'Add a dish and it will show up here.', '#/menu', 'Browse the menu');
      foot.innerHTML = '';
      return;
    }

    // Keep the person's place when the list is redrawn.
    const scroll = body.scrollTop;
    const typed = $('#promoInput', body)?.value || '';
    const focused = document.activeElement?.closest?.('[data-focus-key]')?.dataset.focusKey;
    const t = Cart.totals();
    const progress = Math.min(100, Math.round(((CONFIG.freeDeliveryAbove - t.toFreeDelivery) / CONFIG.freeDeliveryAbove) * 100));

    const inCart = new Set(items.map((l) => l.id));
    const wanted = items.some((l) => l.dish.category === 'dessert') ? ['drinks', 'bowls'] : ['drinks', 'dessert'];
    const suggestions = DISHES.filter((d) => wanted.includes(d.category) && !inCart.has(d.id))
      .sort((a, b) => b.reviews - a.reviews).slice(0, 4);

    body.innerHTML = `
      <div class="ship-meter">
        <p>${t.toFreeDelivery > 0
          ? `Add <b>${money(t.toFreeDelivery)}</b> more for free delivery`
          : '<i class="fa-solid fa-truck-fast" aria-hidden="true"></i> <b>Free delivery unlocked</b>'}</p>
        <div class="meter"><span style="width:${t.toFreeDelivery > 0 ? progress : 100}%"></span></div>
      </div>

      <ul class="cart-lines">
        ${items.map((l) => `
          <li class="cart-line">
            <img src="${l.dish.image}" alt="" class="${l.dish.cutout ? 'is-cutout' : ''}">
            <div class="cart-line-info">
              <h4>${esc(l.dish.name)}</h4>
              ${l.detail ? `<small>${esc(l.detail)}</small>` : ''}
              ${l.note ? `<small class="note">“${esc(l.note)}”</small>` : ''}
              <strong>${money(l.total)}</strong>
            </div>
            <div class="stepper">
              <button type="button" data-action="qty" data-key="${esc(l.key)}" data-step="-1" data-focus-key="${esc(l.key)}:-1" aria-label="Remove one ${esc(l.dish.name)}">
                <i class="fa-solid ${l.qty === 1 ? 'fa-trash-can' : 'fa-minus'}" aria-hidden="true"></i></button>
              <span aria-label="Quantity">${l.qty}</span>
              <button type="button" data-action="qty" data-key="${esc(l.key)}" data-step="1" data-focus-key="${esc(l.key)}:1" aria-label="Add one ${esc(l.dish.name)}" ${l.qty >= CONFIG.maxQtyPerLine ? 'disabled' : ''}>
                <i class="fa-solid fa-plus" aria-hidden="true"></i></button>
            </div>
          </li>`).join('')}
      </ul>

      ${suggestions.length ? `
      <h3 class="drawer-sub">Goes well with your order</h3>
      <div class="suggestions">
        ${suggestions.map((d) => `
          <button type="button" class="suggestion" data-action="add" data-id="${d.id}" data-focus-key="add:${d.id}">
            <img src="${d.image}" alt="" class="${d.cutout ? 'is-cutout' : ''}">
            <span>${esc(d.name)}</span>
            <b>${money(d.price)} <i class="fa-solid fa-circle-plus" aria-hidden="true"></i></b>
          </button>`).join('')}
      </div>` : ''}

      <h3 class="drawer-sub">Offers</h3>
      ${t.code ? `
        <div class="promo-chip ${t.applied ? 'is-applied' : ''}">
          <i class="fa-solid ${t.applied ? 'fa-circle-check' : 'fa-circle-info'}" aria-hidden="true"></i>
          <span><b>${esc(t.code)}</b> ${t.applied ? 'applied' : esc(t.problem)}</span>
          <button type="button" data-action="promo-remove">Remove</button>
        </div>` : `
        <form class="promo-form" data-form="promo">
          <input id="promoInput" name="code" placeholder="Promo code" aria-label="Promo code" autocomplete="off" maxlength="20">
          <button class="btn btn-small btn-ghost">Apply</button>
        </form>
        <div class="promo-codes">
          ${Object.keys(PROMOS).map((code) => `<button type="button" data-action="promo-apply" data-code="${code}" title="${esc(PROMOS[code].title)}. ${esc(PROMOS[code].note)}">${code}</button>`).join('')}
        </div>`}

      ${billRows(t)}`;

    foot.innerHTML = `
      <button type="button" class="btn btn-block" data-action="checkout">
        <span>Checkout</span>
        <span>${money(t.total)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
      </button>`;

    body.scrollTop = scroll;
    if (typed && $('#promoInput', body)) $('#promoInput', body).value = typed;
    if (focused) {
      const again = $$('[data-focus-key]', body).find((el) => el.dataset.focusKey === focused);
      again?.focus({ preventScroll: true });
    }
  }

  function openCart() {
    renderCart();
    openDialog($('#cartDrawer'));
  }

  /* ---------- Dish details & customisation ---------- */
  function openDish(id) {
    const dish = Cart.dishById(id);
    if (!dish) return;
    const dialog = $('#dishDialog');
    const { sizes = [], addons = [] } = Cart.optionsFor(dish);
    dialog.innerHTML = `
      <form class="dish-sheet" data-form="dish" data-id="${dish.id}">
        <button type="button" class="icon-btn dialog-close" data-action="close-dialog" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        <div class="dish-sheet-media ${dish.cutout ? 'is-cutout' : ''}">
          <img src="${dish.image}" alt="${esc(dish.name)}">
          ${favButton(dish.id)}
        </div>
        <div class="dish-sheet-body">
          <div class="dish-title">${vegMark(dish)}<h2 id="dishDialogTitle">${esc(dish.name)}</h2></div>
          <div class="dish-meta">
            <span><i class="fa-solid fa-star star" aria-hidden="true"></i> ${dish.rating} <small>(${dish.reviews})</small></span>
            <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${dish.mins} min</span>
          </div>
          <p>${esc(dish.desc)}</p>
          ${sizes.length ? `<fieldset><legend>Choose a size</legend><div class="choices">
            ${sizes.map((s, i) => `<label class="choice"><input type="radio" name="size" value="${s.id}" ${i === 0 ? 'checked' : ''}>
              <span>${esc(s.name)} <small>${s.extra ? '+' + money(s.extra) : 'Included'}</small></span></label>`).join('')}
          </div></fieldset>` : ''}
          ${addons.length ? `<fieldset><legend>Add extras</legend><div class="choices">
            ${addons.map((a) => `<label class="choice"><input type="checkbox" name="addon" value="${a.id}">
              <span>${esc(a.name)} <small>+${money(a.price)}</small></span></label>`).join('')}
          </div></fieldset>` : ''}
          <label class="field"><span>Note for the kitchen (optional)</span>
            <input name="note" maxlength="80" placeholder="e.g. less spicy, no onion" autocomplete="off"></label>
        </div>
        <div class="dish-sheet-foot">
          <div class="stepper stepper-large">
            <button type="button" data-action="sheet-qty" data-step="-1" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
            <output name="qty">1</output>
            <button type="button" data-action="sheet-qty" data-step="1" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
          </div>
          <button class="btn" type="submit"><span>Add to basket</span> <span data-sheet-total>${money(Cart.unitPrice(dish, sizes[0]?.id))}</span></button>
        </div>
      </form>`;
    openDialog(dialog);
    $('.dish-sheet', dialog).scrollTop = 0;
  }

  function sheetSelection(form) {
    const data = new FormData(form);
    return {
      size: data.get('size') || '',
      addons: data.getAll('addon'),
      note: data.get('note') || '',
      qty: Number(form.elements.qty.value)
    };
  }

  function updateSheetTotal(form) {
    const dish = Cart.dishById(form.dataset.id);
    const choice = sheetSelection(form);
    $('[data-sheet-total]', form).textContent = money(Cart.unitPrice(dish, choice.size, choice.addons) * choice.qty);
  }

  /* ---------- Header & anything showing counts ---------- */
  function sync() {
    const count = Cart.count();
    $$('[data-cart-count]').forEach((el) => { el.textContent = count; el.hidden = count === 0; });
    const favs = Cart.favorites();
    $$('[data-fav-count]').forEach((el) => { el.textContent = favs.length; el.hidden = favs.length === 0; });
    $$('.fav-btn').forEach((button) => {
      const saved = favs.includes(button.dataset.id);
      button.setAttribute('aria-pressed', saved);
      $('i', button).className = `fa-${saved ? 'solid' : 'regular'} fa-heart`;
    });
    $$('[data-add-label]').forEach((button) => { button.innerHTML = addLabel(button.dataset.addLabel); });


    if ($('#cartDrawer').open) renderCart();
  }

  return { $, $$, esc, money, dateTime, toast, openDialog, closeDialog, closeAll, vegMark, dishCard,
           emptyState, billRows, renderCart, openCart, openDish, sheetSelection, updateSheetTotal, sync };
})();
