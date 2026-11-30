/* =========================================
   EMBERPAY — our own demo payment gateway
   Runs entirely in the browser: no third-party
   service, no network calls, no real money.
   Only the demo card and demo UPI IDs below are
   accepted, so real details are never needed.
   Nothing typed here is stored.
   ========================================= */
const Payment = (() => {
  const { $, $$, esc, money } = UI;

  /* ---------- Demo accounts: change these to your own ---------- */
  const DEMO = {
    otp: '123456',
    upiPin: '1234',
    cards: [
      { number: '4000111122223333', expiry: '12/34', cvv: '123', pays: true,  label: 'Payment succeeds' },
      { number: '4000000000000000', expiry: '12/34', cvv: '123', pays: false, label: 'Payment declined' }
    ],
    upi: [
      { id: 'success@emberpay', holder: 'Demo Payer', pays: true,  label: 'Payment succeeds' },
      { id: 'decline@emberpay', holder: 'Demo Payer', pays: false, label: 'Payment declined' }
    ]
  };

  const METHODS = [
    { id: 'card', name: 'Demo card', icon: 'fa-credit-card', hint: 'Card number, CVV and one-time password' },
    { id: 'upi', name: 'Demo UPI', icon: 'fa-mobile-screen-button', hint: 'UPI ID and PIN' }
  ];

  const MAX_TRIES = 3;
  const grouped = (number) => number.replace(/(.{4})(?=.)/g, '$1 ');
  const txnId = () => 'EP' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1000);

  /* Each time the window opens or closes the run number changes, so a payment
     the person abandoned can never complete later. */
  let run = 0;
  let timers = [];
  const wait = (ms, then) => {
    const token = run;
    timers.push(setTimeout(() => { if (token === run) then(); }, ms));
  };
  function stop() { run++; timers.forEach(clearTimeout); timers = []; }

  /* ---------- Window ---------- */
  const dialog = () => $('#payDialog');
  const body = () => $('#payBody');

  function frame(job) {
    dialog().innerHTML = `
      <div class="pay">
        <header class="pay-head">
          <div><span class="pay-brand"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> EmberPay</span><small>Demo gateway · no money is charged</small></div>
          <strong>${money(job.amount)}</strong>
          <button type="button" class="icon-btn" data-action="close-dialog" aria-label="Cancel payment"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </header>
        <nav class="pay-tabs" aria-label="Payment method">
          ${METHODS.map((m) => `<button type="button" data-tab="${m.id}"><i class="fa-solid ${m.icon}" aria-hidden="true"></i> ${m.name}</button>`).join('')}
        </nav>
        <div class="pay-body" id="payBody"></div>
      </div>`;
    $$('[data-tab]', dialog()).forEach((tab) => tab.addEventListener('click', () => show(job, tab.dataset.tab)));
  }

  // Switching method is only possible before a payment is under way.
  const tabs = (visible) => { $('.pay-tabs', dialog()).hidden = !visible; };

  function show(job, method) {
    tabs(true);
    $$('[data-tab]', dialog()).forEach((tab) => tab.setAttribute('aria-pressed', tab.dataset.tab === method));
    (method === 'upi' ? upiScreen : cardScreen)(job);
  }

  function spinner(title, text) {
    tabs(false);
    body().innerHTML = `<div class="pay-state" aria-live="polite"><div class="spinner"></div><h3>${title}</h3><p>${text}</p></div>`;
  }

  const showError = (message) => {
    const slot = $('.form-error', body());
    slot.textContent = message;
    slot.hidden = false;
  };

  function success(job, result) {
    // Record the order first, so closing this screen cannot lose it.
    const outcome = job.onSuccess(result);
    if (!outcome.ok) return failure(job, result.method, outcome.message);
    tabs(false);
    body().innerHTML = `
      <div class="pay-state" aria-live="polite">
        <div class="tick"><i class="fa-solid fa-check" aria-hidden="true"></i></div>
        <h3>Payment successful</h3>
        <p>${money(job.amount)} paid with ${esc(result.label)}</p>
        <p class="muted">Order ${outcome.orderId}<br>Transaction ${result.txnId}</p>
        <button type="button" class="btn btn-block btn-center" data-action="close-dialog">Track my order</button>
      </div>`;
    dialog().dataset.order = outcome.orderId;
  }

  function failure(job, method, reason) {
    tabs(false);
    body().innerHTML = `
      <div class="pay-state" aria-live="assertive">
        <div class="tick is-fail"><i class="fa-solid fa-xmark" aria-hidden="true"></i></div>
        <h3>Payment didn’t go through</h3>
        <p>${esc(reason)}<br>Your basket is untouched.</p>
        <button type="button" class="btn btn-block btn-center" id="payRetry">Try again</button>
      </div>`;
    $('#payRetry').addEventListener('click', () => show(job, method));
  }

  // The last step for both methods: the demo "bank" approves or declines.
  function authorise(job, account, result) {
    spinner('Processing payment', 'Please don’t close this window.');
    wait(1200, () => {
      if (!account.pays) return failure(job, result.method, 'The bank declined this payment.');
      success(job, { ...result, txnId: txnId() });
    });
  }

  /* ---------- Demo card: details → one-time password ---------- */
  function cardScreen(job) {
    body().innerHTML = `
      <div class="demo-box">
        <b>Tap a demo card to fill the form</b>
        ${DEMO.cards.map((c) => `<button type="button" data-card="${c.number}"><code>${grouped(c.number)}</code><span>${c.label}</span></button>`).join('')}
        <small>Expiry ${DEMO.cards[0].expiry} · CVV ${DEMO.cards[0].cvv}</small>
      </div>
      <div class="card-preview" aria-hidden="true">
        <div><i class="fa-solid fa-microchip"></i><b>EmberPay Demo</b></div>
        <p id="cardNumberView">•••• •••• •••• ••••</p>
        <div><span id="cardNameView">YOUR NAME</span><span id="cardExpiryView">MM/YY</span></div>
      </div>
      <form id="cardForm" novalidate>
        <label class="field"><span>Card number</span><input name="number" inputmode="numeric" maxlength="19" placeholder="${grouped(DEMO.cards[0].number)}" autocomplete="off"></label>
        <label class="field"><span>Name on card</span><input name="holder" maxlength="26" autocomplete="off"></label>
        <div class="field-row">
          <label class="field"><span>Expiry</span><input name="expiry" inputmode="numeric" maxlength="5" placeholder="MM/YY" autocomplete="off"></label>
          <label class="field"><span>CVV</span><input name="cvv" type="password" inputmode="numeric" maxlength="3" placeholder="•••" autocomplete="off"></label>
        </div>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-block btn-center">Pay ${money(job.amount)}</button>
      </form>`;

    const form = $('#cardForm');
    const { number, holder, expiry, cvv } = form.elements;

    const refresh = () => {
      $('#cardNumberView').textContent = number.value + '•••• •••• •••• ••••'.slice(number.value.length);
      $('#cardNameView').textContent = holder.value.toUpperCase() || 'YOUR NAME';
      $('#cardExpiryView').textContent = expiry.value || 'MM/YY';
    };
    number.addEventListener('input', () => { number.value = grouped(number.value.replace(/\D/g, '').slice(0, 16)); refresh(); });
    expiry.addEventListener('input', (e) => {
      let digits = expiry.value.replace(/\D/g, '').slice(0, 4);
      if (digits.length > 2 || (digits.length === 2 && e.inputType !== 'deleteContentBackward')) digits = digits.slice(0, 2) + '/' + digits.slice(2);
      expiry.value = digits;
      refresh();
    });
    holder.addEventListener('input', refresh);
    cvv.addEventListener('input', () => { cvv.value = cvv.value.replace(/\D/g, ''); });

    $$('[data-card]', body()).forEach((button) => button.addEventListener('click', () => {
      const card = DEMO.cards.find((c) => c.number === button.dataset.card);
      number.value = grouped(card.number);
      holder.value = holder.value || job.contact?.name || 'Demo Payer';
      expiry.value = card.expiry;
      cvv.value = card.cvv;
      refresh();
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const card = DEMO.cards.find((c) => c.number === number.value.replace(/\D/g, ''));
      if (!card) return showError('Use one of the demo cards listed above.');
      if (holder.value.trim().length < 2) return showError('Enter the name on the card.');
      if (expiry.value !== card.expiry) return showError(`Wrong expiry date. This demo card uses ${card.expiry}.`);
      if (cvv.value !== card.cvv) return showError(`Wrong CVV. This demo card uses ${card.cvv}.`);

      spinner('Contacting your bank', 'Sending a one-time password.');
      wait(1000, () => otpScreen(job, card));
    });
  }

  function otpScreen(job, card) {
    let tries = MAX_TRIES;
    body().innerHTML = `
      <form id="otpForm" class="pay-state" novalidate>
        <div class="tick is-info"><i class="fa-solid fa-lock" aria-hidden="true"></i></div>
        <h3>Verify it’s you</h3>
        <p>Enter the one-time password. For this demo it is <b>${DEMO.otp}</b>.</p>
        <input class="otp" name="otp" inputmode="numeric" maxlength="6" aria-label="One-time password" autocomplete="off" placeholder="••••••">
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-block btn-center">Verify and pay</button>
      </form>`;
    const input = $('#otpForm').elements.otp;
    input.focus();
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
    $('#otpForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value !== DEMO.otp) {
        if (--tries === 0) return failure(job, 'card', 'Too many wrong OTP attempts.');
        input.value = '';
        return showError(`Wrong OTP. ${tries} ${tries === 1 ? 'try' : 'tries'} left.`);
      }
      authorise(job, card, { method: 'card', label: `demo card •••• ${card.number.slice(-4)}` });
    });
  }

  /* ---------- Demo UPI: ID → PIN ---------- */
  function upiScreen(job) {
    body().innerHTML = `
      <div class="demo-box">
        <b>Tap a demo UPI ID to fill it in</b>
        ${DEMO.upi.map((u) => `<button type="button" data-upi="${u.id}"><code>${u.id}</code><span>${u.label}</span></button>`).join('')}
        <small>UPI PIN ${DEMO.upiPin}</small>
      </div>
      <form id="upiForm" novalidate>
        <label class="field"><span>UPI ID</span><input name="upi" placeholder="${DEMO.upi[0].id}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn btn-block btn-center">Verify and continue</button>
      </form>`;
    const input = $('#upiForm').elements.upi;
    $$('[data-upi]', body()).forEach((button) => button.addEventListener('click', () => { input.value = button.dataset.upi; }));
    $('#upiForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const account = DEMO.upi.find((u) => u.id === input.value.trim().toLowerCase());
      if (!account) return showError('Use one of the demo UPI IDs listed above.');
      spinner('Checking UPI ID', esc(account.id));
      wait(800, () => pinScreen(job, account));
    });
  }

  function pinScreen(job, account) {
    let tries = MAX_TRIES;
    body().innerHTML = `
      <form id="pinForm" class="pay-state" novalidate>
        <h3>${esc(account.holder)}</h3>
        <p>${esc(account.id)}<br>Enter your UPI PIN. For this demo it is <b>${DEMO.upiPin}</b>.</p>
        <input class="otp" name="pin" type="password" inputmode="none" maxlength="4" aria-label="UPI PIN" autocomplete="off" placeholder="••••">
        <p class="form-error" role="alert" hidden></p>
        <div class="keypad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-digit="${n}">${n}</button>`).join('')}
          <button type="button" data-erase aria-label="Delete last digit"><i class="fa-solid fa-delete-left" aria-hidden="true"></i></button>
          <button type="button" data-digit="0">0</button>
          <button class="keypad-ok" aria-label="Confirm payment"><i class="fa-solid fa-check" aria-hidden="true"></i></button>
        </div>
      </form>`;
    const form = $('#pinForm');
    const input = form.elements.pin;
    input.focus();
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
    $$('[data-digit]', form).forEach((key) => key.addEventListener('click', () => {
      if (input.value.length < 4) input.value += key.dataset.digit;
    }));
    $('[data-erase]', form).addEventListener('click', () => { input.value = input.value.slice(0, -1); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.length < 4) return showError('Enter all 4 digits.');
      if (input.value !== DEMO.upiPin) {
        if (--tries === 0) return failure(job, 'upi', 'Too many wrong PIN attempts.');
        input.value = '';
        return showError(`Wrong PIN. ${tries} ${tries === 1 ? 'try' : 'tries'} left.`);
      }
      authorise(job, account, { method: 'upi', label: `UPI ${account.id}` });
    });
  }

  /* job = { method, amount, contact, onSuccess({ method, label, txnId }) → { ok, orderId | message } } */
  function start(job) {
    stop();
    delete dialog().dataset.order;
    frame(job);
    UI.openDialog(dialog());
    show(job, job.method);
  }

  return { METHODS, start, stop };
})();
