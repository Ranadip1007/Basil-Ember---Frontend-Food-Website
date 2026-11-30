/* =========================================
   CHECKOUT: address → delivery time → payment
   ========================================= */
const Checkout = (() => {
  const { $, $$, esc, money, billRows, emptyState, toast } = UI;
  const TIPS = [0, 20, 30, 50];
  const ADDRESS_FIELDS = ['label', 'name', 'phone', 'line', 'city', 'pincode'];

  // datetime-local inputs want local time, not UTC
  const localStamp = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const earliest = () => new Date(Date.now() + 45 * 60000);
  const latest = () => new Date(Date.now() + 7 * 86400000);

  const field = (name, label, value, attrs = '', wide = false) => `
    <label class="field ${wide ? 'wide' : ''}"><span>${label}</span>
      <input name="${name}" value="${esc(value)}" ${attrs}><small class="field-error"></small></label>`;

  function render(main) {
    if (!Cart.count()) {
      main.innerHTML = `<section class="wrap page">${emptyState('fa-basket-shopping', 'Your basket is empty', 'Add something tasty before checking out.', '#/menu', 'Browse the menu')}</section>`;
      const onRefill = (e) => { if (e.detail === 'cart' && Cart.count()) App.render(); };
      document.addEventListener('state-change', onRefill);
      return () => document.removeEventListener('state-change', onRefill);
    }

    const saved = Orders.addresses();
    const first = saved[0];
    const d = {
      label: first?.label || 'Home', name: first?.name || '', phone: first?.phone || '',
      line: first?.line || '', city: first?.city || '', pincode: first?.pincode || '',
      when: 'now', scheduleAt: '', instructions: '', tip: 0, method: 'card',
      ...Orders.draft()
    };
    if (!Payment.METHODS.some((m) => m.id === d.method)) d.method = 'card';

    main.innerHTML = `
      <section class="wrap page">
        <a href="#/menu" class="link back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Add more dishes</a>
        <header class="page-head"><h1>Checkout</h1><p>Tell us where to deliver, then pay.</p></header>

        <div class="checkout">
          <form id="checkoutForm" novalidate>
            <div class="panel">
              <h2><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Delivery address</h2>
              ${saved.length ? `<div class="saved-addresses">
                ${saved.map((a) => `<div class="saved-address">
                  <button type="button" data-address="${a.id}"><b>${esc(a.label)}</b><span>${esc(a.line)}, ${esc(a.city)}</span></button>
                  <button type="button" data-forget="${a.id}" aria-label="Delete ${esc(a.label)} address: ${esc(a.line)}"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>
                </div>`).join('')}
              </div>` : ''}
              <div class="form-grid">
                ${field('name', 'Full name', d.name, 'autocomplete="name"')}
                ${field('phone', 'Mobile number', d.phone, 'type="tel" inputmode="numeric" maxlength="10" autocomplete="tel"')}
                ${field('line', 'Flat, building and street', d.line, 'autocomplete="street-address"', true)}
                ${field('city', 'City', d.city, 'autocomplete="address-level2"')}
                ${field('pincode', 'PIN code', d.pincode, 'inputmode="numeric" maxlength="6" autocomplete="postal-code"')}
                <label class="field"><span>Save as</span><select name="label">
                  ${['Home', 'Work', 'Other'].map((l) => `<option ${d.label === l ? 'selected' : ''}>${l}</option>`).join('')}
                </select></label>
              </div>
            </div>

            <div class="panel">
              <h2><i class="fa-regular fa-clock" aria-hidden="true"></i> Delivery time</h2>
              <div class="choices">
                <label class="choice"><input type="radio" name="when" value="now" ${d.when === 'now' ? 'checked' : ''}><span>As soon as possible <small>30–45 min</small></span></label>
                <label class="choice"><input type="radio" name="when" value="later" ${d.when === 'later' ? 'checked' : ''}><span>Schedule for later <small>Up to 7 days ahead</small></span></label>
              </div>
              <label class="field" id="scheduleField" ${d.when === 'later' ? '' : 'hidden'}><span>Date and time</span>
                <input type="datetime-local" name="scheduleAt" value="${esc(d.scheduleAt)}" min="${localStamp(earliest())}" max="${localStamp(latest())}"><small class="field-error"></small></label>
              <label class="field"><span>Delivery instructions (optional)</span>
                <textarea name="instructions" rows="2" maxlength="200" placeholder="e.g. ring the bell twice">${esc(d.instructions)}</textarea></label>
              <fieldset><legend>Tip your rider</legend><div class="choices choices-inline">
                ${TIPS.map((t) => `<label class="choice"><input type="radio" name="tip" value="${t}" ${Number(d.tip) === t ? 'checked' : ''}><span>${t ? money(t) : 'No tip'}</span></label>`).join('')}
              </div></fieldset>
            </div>

            <div class="panel">
              <h2><i class="fa-solid fa-wallet" aria-hidden="true"></i> Payment method</h2>
              <div class="methods">
                ${Payment.METHODS.map((m) => `<label class="method"><input type="radio" name="method" value="${m.id}" ${d.method === m.id ? 'checked' : ''}>
                  <i class="fa-solid ${m.icon}" aria-hidden="true"></i><span><b>${m.name}</b><small>${m.hint}</small></span></label>`).join('')}
              </div>
            </div>
          </form>

          <aside class="panel summary" id="summary"></aside>
        </div>
      </section>`;

    const form = $('#checkoutForm', main);
    const read = () => Object.fromEntries(new FormData(form));

    function drawSummary() {
      const values = read();
      const t = Cart.totals(Number(values.tip));
      $('#summary', main).innerHTML = `
        <h2>Your order</h2>
        <ul class="summary-items">${Cart.lines().map((l) => `<li><span>${l.qty} × ${esc(l.dish.name)}${l.detail ? `<small>${esc(l.detail)}</small>` : ''}</span><b>${money(l.total)}</b></li>`).join('')}</ul>
        <button type="button" class="link" data-action="open-cart">Edit basket or offers</button>
        ${t.code && !t.applied ? `<p class="form-error">${esc(t.problem)}</p>` : ''}
        ${billRows(t)}
        <button type="submit" form="checkoutForm" class="btn btn-block btn-center">
          <i class="fa-solid fa-lock" aria-hidden="true"></i> Pay ${money(t.total)}</button>
        <p class="fine">Demo payment. No real money is taken.</p>`;
    }

    function markError(name, message) {
      const input = form.elements[name];
      const wrapper = input.closest('.field');
      wrapper.classList.toggle('has-error', Boolean(message));
      input.setAttribute('aria-invalid', Boolean(message));
      $('.field-error', wrapper).textContent = message;
    }

    function validate(v) {
      const checks = {
        name: v.name.trim().length >= 2 ? '' : 'Enter the recipient’s name.',
        phone: /^\d{10}$/.test(v.phone.trim()) ? '' : 'Enter a 10-digit mobile number.',
        line: v.line.trim().length >= 5 ? '' : 'Enter your flat, building and street.',
        city: v.city.trim().length >= 2 ? '' : 'Enter your city.',
        pincode: /^\d{6}$/.test(v.pincode.trim()) ? '' : 'Enter a 6-digit PIN code.'
      };
      const when = new Date(v.scheduleAt).getTime();
      checks.scheduleAt = v.when !== 'later' || (when >= earliest().getTime() - 60000 && when <= latest().getTime())
        ? '' : 'Pick a time between 45 minutes and 7 days from now.';
      Object.entries(checks).forEach(([name, message]) => markError(name, message));
      const bad = Object.keys(checks).find((name) => checks[name]);
      if (bad) form.elements[bad].focus();
      return !bad;
    }

    form.addEventListener('input', (e) => {
      const { name, value } = e.target;
      Orders.saveDraft({ ...read() });
      if (e.target.closest('.field.has-error')) markError(name, '');
      if (name === 'when') $('#scheduleField', main).hidden = value !== 'later';
      if (name === 'tip') drawSummary();
    });

    $$('[data-address]', form).forEach((button) => button.addEventListener('click', () => {
      const address = saved.find((a) => a.id === button.dataset.address);
      ADDRESS_FIELDS.forEach((name) => { form.elements[name].value = address[name]; });
      ADDRESS_FIELDS.filter((n) => n !== 'label').forEach((name) => markError(name, ''));
      Orders.saveDraft(read());
      toast(`Using your ${address.label.toLowerCase()} address`);
    }));

    $$('[data-forget]', form).forEach((button) => button.addEventListener('click', () => {
      Orders.saveDraft(read()); // keep what is typed while the list is redrawn
      Orders.removeAddress(button.dataset.forget);
      App.render();
      toast('Address deleted', { type: 'info' });
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = read();
      if (!Cart.count() || !validate(v)) return;

      const address = Object.fromEntries(ADDRESS_FIELDS.map((n) => [n, v[n].trim()]));
      const items = Cart.lines();
      const totals = Cart.totals(Number(v.tip));
      const snapshot = JSON.stringify([items.map((l) => [l.key, l.qty]), totals.total]);

      // Called by the gateway once the payment is approved.
      const finish = (result) => {
        const now = Cart.totals(Number(v.tip));
        if (JSON.stringify([Cart.lines().map((l) => [l.key, l.qty]), now.total]) !== snapshot) {
          return { ok: false, message: 'Your basket changed during payment. Please review it and pay again.' };
        }
        Orders.saveAddress(address);
        const order = Orders.place({
          items, totals, address,
          instructions: v.instructions.trim(),
          scheduledFor: v.when === 'later' ? new Date(v.scheduleAt).getTime() : null,
          payment: {
            method: result.method, label: result.label, txnId: result.txnId,
            status: 'Paid (demo)'
          }
        });
        Orders.clearDraft();
        Cart.clear();
        return { ok: true, orderId: order.id };
      };

      Payment.start({ method: v.method, amount: totals.total, contact: address, onSuccess: finish });
    });

    drawSummary();

    const onChange = (e) => {
      if (e.detail !== 'cart') return;
      if (Cart.count()) drawSummary();
      else App.render(); // basket emptied: swap in the empty state
    };
    document.addEventListener('state-change', onChange);
    return () => document.removeEventListener('state-change', onChange);
  }

  return { render };
})();
