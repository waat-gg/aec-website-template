/* =========================================================
   CONTACT PAGE
   Self-contained. Do NOT load script.js on this page: that file is
   written for the homepage hero and expects hero elements that don't
   exist here. This file carries the shared header behaviour itself.
   (When more inner pages exist, move the header code below into a
   shared js/common.js and load it everywhere.)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------
     2. PAGE ENTRANCE
  ----------------------------------------------------- */
  const page = document.querySelector('.ct');
  const title = document.querySelector('.ct-title');

  if (title) {
    const words = title.textContent.trim().split(/\s+/);
    title.innerHTML = words.map(w => `<span class="word"><span>${w}</span></span>`).join(' ');
  }

  // JS is running: only now do the reveal elements start hidden
  page?.classList.add('is-ready');
  const revealEls = Array.from(document.querySelectorAll('[data-ct-reveal]'));
  revealEls.forEach((el, i) => el.style.setProperty('--i', i % 3));

  setTimeout(() => title?.classList.add('is-revealed'), 200);

  function revealAll(){ revealEls.forEach(el => el.classList.add('is-in')); }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealAll();
  }
  setTimeout(revealAll, 3500); // safety net for embedded previews

  /* -----------------------------------------------------
     3. PRE-SELECT THE ENQUIRY TYPE FROM ?topic=...
        (Section 8 on the homepage links here with a topic)
  ----------------------------------------------------- */
  const form = document.getElementById('ctForm');
  if (!form) return;

  const topicSelect = form.elements['topic'];
  const topicParam = new URLSearchParams(window.location.search).get('topic');
  if (topicSelect && topicParam) {
    const match = Array.from(topicSelect.options).find(o => o.value === topicParam);
    if (match) topicSelect.value = topicParam;
  }

  /* -----------------------------------------------------
     4. VALIDATION + SUBMIT
  ----------------------------------------------------- */
  const status = document.getElementById('ctStatus');
  const success = document.getElementById('ctSuccess');
  const submitBtn = document.getElementById('ctSubmit');
  const formWrap = document.getElementById('ctFormWrap');
  const againBtn = document.getElementById('ctAgain');

  const rules = {
    name:    v => v.trim().length >= 2 ? '' : 'Please enter your name.',
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    topic:   v => v ? '' : 'Please choose what you would like to do.',
    message: v => v.trim().length >= 10 ? '' : 'Please tell us a little about your project (at least a sentence).'
  };

  function validateField(name){
    const field = form.elements[name];
    if (!field || !rules[name]) return true;
    const message = rules[name](field.value);
    const wrap = field.closest('.ct-field');
    const err = document.getElementById('err-' + name);
    wrap.classList.toggle('has-error', !!message);
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (err) err.textContent = message;
    return !message;
  }

  Object.keys(rules).forEach(name => {
    const field = form.elements[name];
    field.addEventListener('blur', () => validateField(name));
    field.addEventListener('input', () => {
      if (field.closest('.ct-field').classList.contains('has-error')) validateField(name);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';

    // honeypot: bots fill this, people never see it
    if (form.elements['company'].value) return;

    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      const firstBad = form.querySelector('.has-error input, .has-error select, .has-error textarea');
      firstBad?.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    const endpoint = (form.getAttribute('data-endpoint') || '').trim();
    const connected = endpoint && endpoint !== 'YOUR_FORM_ENDPOINT';

    try {
      if (connected) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(form)
        });
        if (!res.ok) throw new Error('Request failed');
      } else {
        // DEMO MODE: no form service is connected yet, so nothing is actually sent.
        console.warn('[contact form] data-endpoint is not set — message was NOT sent. See the comment in contact.html.');
        await new Promise(r => setTimeout(r, 600));
      }

      formWrap.hidden = true;
      success.hidden = false;
      success.setAttribute('tabindex', '-1');
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      form.reset();
      if (topicSelect && topicParam) topicSelect.value = topicParam;
    } catch (err) {
      status.textContent = 'Sorry, something went wrong sending your message. Please try again, or message us on WhatsApp.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';
    }
  });

  againBtn?.addEventListener('click', () => {
    success.hidden = true;
    formWrap.hidden = false;
    form.elements['name'].focus();
  });
});