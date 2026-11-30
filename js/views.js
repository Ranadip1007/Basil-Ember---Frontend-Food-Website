/* =========================================
   PAGES: home, menu, favorites, orders
   Each view draws into <main> and may return
   a cleanup function for its timers.
   ========================================= */
const Views = (() => {
  const { $, $$, esc, money, dateTime, dishCard, emptyState, billRows, toast } = UI;
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Home ---------- */
  function home(main) {
    const heroes = HERO_DISHES.map(Cart.dishById);
    const popular = [...DISHES].sort((a, b) => b.reviews - a.reviews).slice(0, 8);
    const last = Orders.all().find((o) => !o.cancelledAt);

    main.innerHTML = `
      <section class="hero" aria-roledescription="carousel" aria-label="Featured dishes">
        <div class="wrap hero-grid">
          <div class="hero-copy">
            <p class="pill"><i class="fa-solid fa-fire" aria-hidden="true"></i> Cooked to order, delivered hot</p>
            <h1>Dinner that arrives <em>still sizzling.</em></h1>
            <p class="lead">Wood-fired pizza, slow roasts and fresh bowls from our kitchen to your door. Free delivery above ${money(CONFIG.freeDeliveryAbove)}.</p>
            <form class="hero-search" data-form="hero-search" role="search">
              <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input type="search" name="q" placeholder="Search pizza, dumplings, cake…" aria-label="Search the menu" autocomplete="off">
              <button class="btn">Search</button>
            </form>
            <ul class="hero-stats">
              <li><b>${DISHES.length}</b><span>dishes</span></li>
              <li><b>25 min</b><span>typical prep</span></li>
              <li><b>${(DISHES.reduce((s, d) => s + d.rating, 0) / DISHES.length).toFixed(1)}★</b><span>average rating</span></li>
            </ul>
          </div>

          <div class="hero-stage">
            <div class="hero-ring" aria-hidden="true"></div>
            ${heroes.map((d, i) => `
              <figure class="hero-slide ${i === 0 ? 'is-active' : ''}" ${i ? 'inert' : ''}>
                <img src="${d.image}" alt="${esc(d.name)}">
                <figcaption>
                  <span><b>${esc(d.name)}</b><small><i class="fa-solid fa-star star" aria-hidden="true"></i> ${d.rating} · ${money(d.price)}</small></span>
                  <button type="button" class="btn btn-small" data-action="details" data-id="${d.id}">Order</button>
                </figcaption>
              </figure>`).join('')}
            <div class="hero-dots">
              ${heroes.map((d, i) => `<button type="button" class="${i === 0 ? 'is-active' : ''}" data-slide="${i}" aria-label="Show ${esc(d.name)}"></button>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="wrap section">
        <header class="section-head"><h2>What are you craving?</h2></header>
        <div class="category-tiles">
          ${CATEGORIES.filter((c) => c.id !== 'all').map((c) => `
            <button type="button" class="category-tile" data-action="category" data-category="${c.id}">
              <i class="fa-solid ${c.icon}" aria-hidden="true"></i>
              <span>${c.name}</span>
              <small>${DISHES.filter((d) => d.category === c.id).length} dishes</small>
            </button>`).join('')}
        </div>
      </section>

      ${last ? `
      <section class="wrap section section-tight">
        <div class="again">
          <div class="again-images">${last.items.slice(0, 3).map((i) => `<img src="${i.image}" alt="">`).join('')}</div>
          <div><h3>Hungry for the same again?</h3><p>${esc(last.items.map((i) => `${i.qty} × ${i.name}`).join(', '))}</p></div>
          <button type="button" class="btn" data-action="reorder" data-id="${last.id}"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Reorder</button>
        </div>
      </section>` : ''}

      <section class="wrap section">
        <header class="section-head">
          <h2>Popular right now</h2>
          <a href="#/menu" class="link">See the full menu <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        </header>
        <div class="dish-grid">${popular.map(dishCard).join('')}</div>
      </section>

      <section class="wrap section">
        <header class="section-head"><h2>Today’s offers</h2></header>
        <div class="offers">
          ${Object.entries(PROMOS).map(([code, p]) => `
            <article class="offer">
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.note)}</p>
              <div><code>${code}</code>
                <button type="button" class="btn btn-small btn-light" data-action="promo-apply" data-code="${code}">Use code</button></div>
            </article>`).join('')}
        </div>
      </section>

      <section class="wrap section">
        <div class="surprise">
          <div class="surprise-copy">
            <h2>Can’t decide?</h2>
            <p>Let the kitchen pick. Spin for a random dish.</p>
            <label class="switch"><input type="checkbox" id="surpriseVeg"><span></span> Vegetarian only</label>
            <button type="button" class="btn" id="spinBtn"><i class="fa-solid fa-shuffle" aria-hidden="true"></i> Surprise me</button>
          </div>
          <div class="surprise-result" id="surpriseResult" aria-live="polite">
            <div class="surprise-placeholder"><i class="fa-solid fa-question" aria-hidden="true"></i></div>
          </div>
        </div>
      </section>

      <section class="wrap section">
        <header class="section-head"><h2>From craving to doorstep</h2></header>
        <ol class="steps">
          <li><i class="fa-solid fa-hand-pointer" aria-hidden="true"></i><h3>Pick your dishes</h3><p>Choose sizes and extras, and add a note for the kitchen.</p></li>
          <li><i class="fa-solid fa-credit-card" aria-hidden="true"></i><h3>Pay your way</h3><p>Use the demo card or demo UPI on our own payment gateway.</p></li>
          <li><i class="fa-solid fa-motorcycle" aria-hidden="true"></i><h3>Track it live</h3><p>Follow every step from the stove to your door.</p></li>
        </ol>
      </section>`;

    /* Featured dish rotator */
    const slides = $$('.hero-slide', main);
    const dots = $$('.hero-dots button', main);
    let current = 0, paused = false;
    const show = (next) => {
      current = (next + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle('is-active', i === current); s.inert = i !== current; });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    };
    dots.forEach((dot) => dot.addEventListener('click', () => show(Number(dot.dataset.slide))));
    const stage = $('.hero-stage', main);
    ['pointerenter', 'focusin'].forEach((e) => stage.addEventListener(e, () => { paused = true; }));
    ['pointerleave', 'focusout'].forEach((e) => stage.addEventListener(e, () => { paused = false; }));
    let startX = null;
    stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (startX !== null && Math.abs(e.clientX - startX) > 50) show(current + (e.clientX < startX ? 1 : -1));
      startX = null;
    });
    const rotate = reducedMotion() ? null : setInterval(() => { if (!paused && !document.hidden) show(current + 1); }, 5000);

    /* Surprise picker */
    let spin = null;
    let lastPick = '';
    $('#spinBtn', main).addEventListener('click', () => {
      const vegOnly = $('#surpriseVeg', main).checked;
      const pool = DISHES.filter((d) => (!vegOnly || d.veg) && d.id !== lastPick);
      const result = $('#surpriseResult', main);
      const button = $('#spinBtn', main);
      const pick = () => pool[Math.floor(Math.random() * pool.length)];
      let ticks = reducedMotion() ? 0 : 14;
      button.disabled = true;
      const step = () => {
        const dish = pick();
        if (ticks-- > 0) {
          result.innerHTML = `<div class="surprise-spinning"><img src="${dish.image}" alt=""></div>`;
          spin = setTimeout(step, 90);
        } else {
          lastPick = dish.id;
          result.innerHTML = dishCard(dish);
          button.disabled = false;
        }
      };
      step();
    });

    return () => { clearInterval(rotate); clearTimeout(spin); };
  }

  /* ---------- Menu with search, filters and sorting ---------- */
  const DEFAULT_FILTERS = { q: '', category: 'all', diet: 'all', sort: 'popular' };
  const filters = () => ({ ...DEFAULT_FILTERS, ...Store.read('filters', {}) });
  const setFilters = (changes) => Store.write('filters', { ...filters(), ...changes });

  function filtered() {
    const f = filters();
    const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const sorters = {
      popular: (a, b) => b.reviews - a.reviews,
      rating: (a, b) => b.rating - a.rating,
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      fast: (a, b) => a.mins - b.mins
    };
    return DISHES.filter((d) => {
      const text = `${d.name} ${d.desc} ${CATEGORIES.find((c) => c.id === d.category).name}`.toLowerCase();
      return (f.category === 'all' || d.category === f.category)
        && (f.diet === 'all' || (f.diet === 'veg') === d.veg)
        && terms.every((term) => text.includes(term));
    }).sort(sorters[f.sort] || sorters.popular);
  }

  function menu(main) {
    const f = filters();
    main.innerHTML = `
      <section class="wrap page">
        <header class="page-head"><h1>Our menu</h1><p>Made when you order. Customise anything.</p></header>

        <div class="toolbar">
          <div class="search-box">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="search" id="menuSearch" placeholder="Search dishes…" aria-label="Search dishes" value="${esc(f.q)}" autocomplete="off">
          </div>
          <div class="segmented" role="group" aria-label="Diet">
            ${[['all', 'All'], ['veg', 'Veg'], ['nonveg', 'Non-veg']].map(([id, label]) =>
              `<button type="button" data-diet="${id}" aria-pressed="${f.diet === id}">${label}</button>`).join('')}
          </div>
          <label class="sort"><span>Sort</span>
            <select id="menuSort">
              ${[['popular', 'Most popular'], ['rating', 'Top rated'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['fast', 'Fastest']].map(([id, label]) =>
                `<option value="${id}" ${f.sort === id ? 'selected' : ''}>${label}</option>`).join('')}
            </select>
          </label>
        </div>

        <div class="chips" role="group" aria-label="Category">
          ${CATEGORIES.map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${f.category === c.id}">
            <i class="fa-solid ${c.icon}" aria-hidden="true"></i> ${c.name}</button>`).join('')}
        </div>

        <p class="result-count" id="resultCount" aria-live="polite"></p>
        <div id="menuResults"></div>
      </section>`;

    const draw = () => {
      const list = filtered();
      $('#resultCount', main).textContent = `${list.length} dish${list.length === 1 ? '' : 'es'}`;
      $('#menuResults', main).innerHTML = list.length
        ? `<div class="dish-grid">${list.map(dishCard).join('')}</div>`
        : `<div class="empty"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><h2>Nothing matches yet</h2>
             <p>Try a shorter search or a different category.</p><button type="button" class="btn" id="resetFilters">Clear filters</button></div>`;
      $('#resetFilters', main)?.addEventListener('click', () => { Store.write('filters', DEFAULT_FILTERS); menu(main); });
    };

    $('#menuSearch', main).addEventListener('input', (e) => { setFilters({ q: e.target.value }); draw(); });
    $('#menuSort', main).addEventListener('change', (e) => { setFilters({ sort: e.target.value }); draw(); });
    const group = (selector, key, attribute) => $$(selector, main).forEach((button) =>
      button.addEventListener('click', () => {
        setFilters({ [key]: button.dataset[attribute] });
        $$(selector, main).forEach((b) => b.setAttribute('aria-pressed', b === button));
        draw();
      }));
    group('[data-diet]', 'diet', 'diet');
    group('[data-cat]', 'category', 'cat');
    draw();

    const active = $('.chip[aria-pressed="true"]', main);
    if (active) active.parentElement.scrollLeft = active.offsetLeft - active.parentElement.offsetLeft - 16;
  }

  /* ---------- Favorites ---------- */
  function favorites(main) {
    const draw = () => {
      const list = Cart.favorites().map(Cart.dishById);
      main.innerHTML = `
        <section class="wrap page">
          <header class="page-head"><h1>Your favorites</h1><p>Dishes you’ve saved for later.</p></header>
          ${list.length ? `<div class="dish-grid">${list.map(dishCard).join('')}</div>`
            : emptyState('fa-heart', 'No favorites yet', 'Tap the heart on any dish to keep it here.', '#/menu', 'Browse the menu')}
        </section>`;
    };
    draw();
    const onChange = (e) => { if (e.detail === 'favs') draw(); };
    document.addEventListener('state-change', onChange);
    return () => document.removeEventListener('state-change', onChange);
  }

  /* ---------- Orders ---------- */
  const badge = (s) => `<span class="status status-${s.id}">${s.label}</span>`;

  function orders(main) {
    const list = Orders.all();
    main.innerHTML = `
      <section class="wrap page page-narrow">
        <header class="page-head"><h1>Your orders</h1><p>Track what’s coming and reorder past favorites.</p></header>
        ${list.length ? `<ul class="order-list">${list.map((o) => `
          <li class="order-card">
            <div class="order-card-top">
              <div><h2>${o.id}</h2><small>${dateTime(o.createdAt)} · ${esc(o.payment.label)}</small></div>
              <span data-status="${o.id}">${badge(Orders.status(o))}</span>
            </div>
            <p>${esc(o.items.map((i) => `${i.qty} × ${i.name}`).join(', '))}</p>
            <div class="order-card-foot">
              <strong>${money(o.totals.total)}</strong>
              <div>
                <button type="button" class="btn btn-small btn-ghost" data-action="reorder" data-id="${o.id}">Reorder</button>
                <a class="btn btn-small" href="#/orders/${o.id}">View order</a>
              </div>
            </div>
          </li>`).join('')}</ul>`
          : emptyState('fa-receipt', 'No orders yet', 'Your orders will show up here as soon as you place one.', '#/menu', 'Order something')}
      </section>`;

    const timer = setInterval(() => list.forEach((o) => {
      const slot = $(`[data-status="${o.id}"]`, main);
      const html = badge(Orders.status(o));
      if (slot && slot.innerHTML !== html) slot.innerHTML = html;
    }), 1000);
    return () => clearInterval(timer);
  }

  function orderDetail(main, id) {
    const order = Orders.find(id);
    if (!order) {
      main.innerHTML = `<section class="wrap page">${emptyState('fa-circle-question', 'Order not found', 'Orders are cleared when the page is refreshed.', '#/orders', 'See your orders')}</section>`;
      return;
    }
    const a = order.address;
    main.innerHTML = `
      <section class="wrap page page-narrow">
        <a href="#/orders" class="link back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> All orders</a>

        <div class="panel tracker">
          <div class="tracker-head">
            <div><h1 id="trackTitle"></h1><p id="trackText" aria-live="polite"></p></div>
            <span class="demo-note" title="The timeline is sped up so you can watch it">Demo timeline</span>
          </div>
          <div class="meter"><span id="trackBar"></span></div>
          <ol class="track-steps">
            ${Orders.STAGES.map((s) => `<li><i class="fa-solid ${s.icon}" aria-hidden="true"></i><span>${s.label}</span></li>`).join('')}
          </ol>
        </div>

        <div class="panel receipt">
          <div class="receipt-head">
            <div><h2>${esc(CONFIG.brand)} receipt</h2><small>Order ${order.id} · ${dateTime(order.createdAt)}</small></div>
            <button type="button" class="btn btn-small btn-ghost no-print" data-action="print"><i class="fa-solid fa-print" aria-hidden="true"></i> Print</button>
          </div>
          <ul class="receipt-items">
            ${order.items.map((i) => `<li>
              <img src="${i.image}" alt="">
              <div><b>${i.qty} × ${esc(i.name)}</b>${i.detail ? `<small>${esc(i.detail)}</small>` : ''}${i.note ? `<small>“${esc(i.note)}”</small>` : ''}</div>
              <span>${money(i.total)}</span></li>`).join('')}
          </ul>
          ${billRows(order.totals, order.payment.method === 'cod' ? 'Total' : 'Total paid')}
          <div class="receipt-meta">
            <div><h3>Deliver to</h3><p>${esc(a.name)}, ${esc(a.phone)}<br>${esc(a.line)}, ${esc(a.city)} ${esc(a.pincode)}</p>
              ${order.scheduledFor ? `<p>Scheduled for ${dateTime(order.scheduledFor)}</p>` : ''}
              ${order.instructions ? `<p>“${esc(order.instructions)}”</p>` : ''}</div>
            <div><h3>Payment</h3><p>${esc(order.payment.label)}<br>${esc(order.payment.status)}${order.payment.txnId ? `<br>Ref ${esc(order.payment.txnId)}` : ''}</p>
              <p class="muted">Test transaction — no money was charged.</p></div>
          </div>
        </div>

        <div class="order-actions no-print">
          <button type="button" class="btn" data-action="reorder" data-id="${order.id}"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Order again</button>
          <button type="button" class="btn btn-ghost btn-danger" id="cancelBtn">Cancel order</button>
        </div>
      </section>`;

    const cancelButton = $('#cancelBtn', main);
    let confirming = null;

    const tick = () => {
      const fresh = Orders.find(id);
      if (!fresh) return;
      const s = Orders.status(fresh);
      const text = s.id === 'cancelled'
        ? (fresh.payment.method === 'cod' ? 'Nothing to refund.' : 'A refund would be sent to your payment method (demo).')
        : s.label === 'Scheduled' ? `We’ll start cooking at ${dateTime(fresh.scheduledFor)}.`
        : s.done ? 'Enjoy your meal!'
        : `Arriving in about ${Math.floor(s.secondsLeft / 60)}:${String(s.secondsLeft % 60).padStart(2, '0')}`;
      $('#trackTitle', main).textContent = s.label;
      if ($('#trackText', main).textContent !== text) $('#trackText', main).textContent = text;
      $('#trackBar', main).style.width = `${s.progress * 100}%`;
      $('.tracker', main).classList.toggle('is-cancelled', s.id === 'cancelled');
      $$('.track-steps li', main).forEach((li, i) => {
        li.classList.toggle('is-done', i <= s.index);
        li.classList.toggle('is-current', i === s.index && !s.done && s.label !== 'Scheduled');
      });
      cancelButton.hidden = !Orders.canCancel(fresh);
    };

    cancelButton.addEventListener('click', () => {
      if (!confirming) {
        cancelButton.textContent = 'Tap again to cancel';
        confirming = setTimeout(() => { confirming = null; cancelButton.textContent = 'Cancel order'; }, 3000);
        return;
      }
      clearTimeout(confirming);
      toast(Orders.cancel(id) ? 'Order cancelled' : 'The kitchen has already started on this order', { type: 'info' });
      tick();
    });

    tick();
    const timer = setInterval(tick, 1000);
    return () => { clearInterval(timer); clearTimeout(confirming); };
  }

  function notFound(main) {
    main.innerHTML = `<section class="wrap page">${emptyState('fa-map', 'Page not found', 'That page isn’t on our menu.', '#/', 'Back to home')}</section>`;
  }

  return { home, menu, favorites, orders, orderDetail, notFound, setFilters };
})();
