/* =========================================
   ROUTER AND EVENTS
   Pages live in the URL (#/menu, #/orders…).
   A refresh starts again on the home page.
   ========================================= */
const App = (() => {
  const { $, $$, toast } = UI;
  const TITLES = { '': 'Home', menu: 'Menu', favorites: 'Favorites', checkout: 'Checkout', orders: 'Orders' };
  const main = $('#main');
  let cleanup = null;

  function route() {
    const [page, param] = location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
    return { page: page || '', param };
  }

  function render() {
    const { page, param } = route();

    cleanup?.();
    cleanup = null;

    const pages = {
      '': () => Views.home(main),
      menu: () => Views.menu(main),
      favorites: () => Views.favorites(main),
      checkout: () => Checkout.render(main),
      orders: () => (param ? Views.orderDetail(main, param) : Views.orders(main))
    };
    const known = Object.hasOwn(pages, page);
    cleanup = (known ? pages[page]() : Views.notFound(main)) || null;

    document.title = `${known ? TITLES[page] : 'Not found'} · ${CONFIG.brand}`;
    $$('[data-nav]').forEach((link) => {
      if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    UI.sync();
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('meta[name="theme-color"]').content = theme === 'dark' ? '#08131f' : '#dff1ff';
    const dark = theme === 'dark';
    $('#themeToggle i').className = `fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`;
    $('#themeToggle').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  function applyPromo(code) {
    const clean = code.trim().toUpperCase();
    if (!clean) return toast('Enter a promo code', { type: 'error' });
    if (!Object.hasOwn(PROMOS, clean)) return toast('That code isn’t valid', { type: 'error' });
    const { subtotal } = Cart.totals();
    const problem = Cart.promoProblem(clean, subtotal);
    // Codes that only need a bigger basket are kept and apply by themselves later.
    if (problem && subtotal >= PROMOS[clean].min) return toast(problem, { type: 'error' });
    Cart.setPromo(clean);
    if (problem) toast(`${clean} saved. ${problem}`, { type: 'info', action: 'Menu', onAction: () => { UI.closeAll(); go('#/menu'); } });
    else toast(`${clean} applied`);
  }

  const addedToast = (name) => toast(`${name} added`, $('#cartDrawer').open ? {} : { action: 'View basket', onAction: () => { UI.closeAll(); UI.openCart(); } });

  /* ---------- Click actions ---------- */
  const actions = {
    fav: ({ id }) => toast(Cart.toggleFavorite(id) ? 'Saved to favorites' : 'Removed from favorites'),
    add: ({ id }) => { Cart.add(id); addedToast(Cart.dishById(id).name); },
    details: ({ id }) => UI.openDish(id),
    'open-cart': () => UI.openCart(),
    'close-dialog': (_, el) => UI.closeDialog(el.closest('dialog')),
    'sheet-qty': ({ step }, el) => {
      const form = el.closest('form');
      const output = form.elements.qty;
      output.value = Math.min(CONFIG.maxQtyPerLine, Math.max(1, Number(output.value) + Number(step)));
      UI.updateSheetTotal(form);
    },
    qty: ({ key, step }) => {
      const line = Cart.lines().find((l) => l.key === key);
      if (line) Cart.setQty(key, line.qty + Number(step));
    },
    checkout: () => {
      UI.closeAll();
      go('#/checkout');
    },
    'promo-apply': ({ code }) => applyPromo(code),
    'promo-remove': () => Cart.setPromo(''),
    category: ({ category }) => { Views.setFilters({ category, q: '', diet: 'all' }); go('#/menu'); },
    reorder: ({ id }) => {
      const added = Orders.reorder(id);
      if (added) UI.openCart();
      else toast('Those dishes are no longer available', { type: 'error' });
    },
    print: () => window.print(),
    search: () => { go('#/menu'); setTimeout(() => $('#menuSearch')?.focus(), 50); },
    // Contact details sit in the footer of every page.
    contact: () => {
      const footer = $('#contact');
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      footer.focus({ preventScroll: true });
      footer.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    },
    theme: () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'),
    skip: () => main.focus()
  };

  /* ---------- Form submissions ---------- */
  const forms = {
    'hero-search': (data) => { Views.setFilters({ q: data.q.trim(), category: 'all', diet: 'all' }); go('#/menu'); },
    promo: (data) => applyPromo(data.code),
    dish: (_, form) => {
      const dish = Cart.dishById(form.dataset.id);
      Cart.add(dish.id, UI.sheetSelection(form));
      UI.closeDialog(form.closest('dialog'));
      addedToast(dish.name);
    }
  };

  /* ---------- Wiring ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !Object.hasOwn(actions, el.dataset.action)) return;
    if (el.tagName === 'A') e.preventDefault();
    actions[el.dataset.action](el.dataset, el);
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    forms[form.dataset.form]?.(Object.fromEntries(new FormData(form)), form);
  });

  document.addEventListener('change', (e) => {
    const sheet = e.target.closest('.dish-sheet');
    if (sheet) UI.updateSheetTotal(sheet);
  });

  // Links inside an open dialog that point at the current page still need to close it.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('dialog a[href^="#/"]');
    if (link) UI.closeAll();
  });

  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      $(':scope > .toasts', dialog)?.remove();
      if (!$('dialog[open]')) document.body.classList.remove('locked');
      if (dialog.id === 'payDialog') {
        Payment.stop();
        const order = dialog.dataset.order;
        delete dialog.dataset.order;
        if (order) go(`#/orders/${order}`);
      }
    });
    // Clicking the dimmed backdrop closes the drawer and dish sheet, never a payment.
    if (dialog.id !== 'payDialog') {
      dialog.addEventListener('click', (e) => { if (e.target === dialog) UI.closeDialog(dialog); });
    }
  });

  window.addEventListener('hashchange', () => {
    Payment.stop();
    UI.closeAll();
    render();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });

  document.addEventListener('state-change', () => UI.sync());

  window.addEventListener('scroll', () => $('.site-header').classList.toggle('is-scrolled', window.scrollY > 10), { passive: true });

  // Every load is a fresh start: home page, scrolled to the top.
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.href.split('#')[0]);
  window.scrollTo(0, 0);

  setTheme(document.documentElement.dataset.theme);
  $('#year').textContent = new Date().getFullYear();
  render();

  return { render, go };
})();
