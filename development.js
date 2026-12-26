/* =========================================================
   DEVELOPMENTS PAGE
   Page-specific behaviour only. The shared header, mobile menu, progress
   bar and magnetic buttons live in js/common.js — load common.js first.
   Do NOT load script.js on this page (it is written for the homepage hero).
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const page = document.querySelector('.dv');
  const title = document.querySelector('.dv-title');
  const cards = Array.from(document.querySelectorAll('.dv-card'));
  const chips = Array.from(document.querySelectorAll('.dv-chip'));
  const countEl = document.getElementById('dvCount');
  const emptyEl = document.getElementById('dvEmpty');

  /* -----------------------------------------------------
     1. PAGE ENTRANCE
  ----------------------------------------------------- */
  if (title) {
    const words = title.textContent.trim().split(/\s+/);
    title.innerHTML = words.map(w => `<span class="word"><span>${w}</span></span>`).join(' ');
  }

  // JS is running: only now do the reveal elements start hidden
  page?.classList.add('is-ready');

  const revealEls = Array.from(document.querySelectorAll('[data-dv-reveal]'));
  revealEls.forEach(el => {
    const siblings = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-dv-reveal'));
    el.style.setProperty('--i', siblings.indexOf(el) % 3);
  });

  setTimeout(() => title?.classList.add('is-revealed'), 200);

  function reveal(el){
    el.classList.add('is-in');
    // once a card has finished its slow entrance, switch it to the quick filter transition
    if (el.classList.contains('dv-card')) setTimeout(() => el.classList.add('is-settled'), 1300);
  }
  function revealAll(){ revealEls.forEach(reveal); }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          reveal(entry.target);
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
     2. CATEGORY FILTER
  ----------------------------------------------------- */
  function applyFilter(type){
    chips.forEach(chip => chip.setAttribute('aria-pressed', chip.getAttribute('data-filter') === type));

    let visible = 0;
    cards.forEach(card => {
      const match = type === 'all' || card.getAttribute('data-category') === type;
      if (match) visible++;

      if (match) {
        if (card.hidden) {
          card.hidden = false;
          card.classList.add('is-out');
          void card.offsetHeight;              // commit the faded-out start state
        }
        card.classList.remove('is-out');
      } else if (!card.hidden) {
        card.classList.add('is-out');
        setTimeout(() => { if (card.classList.contains('is-out')) card.hidden = true; }, reduceMotion ? 0 : 350);
      }
    });

    if (countEl) countEl.textContent = visible === 1 ? 'Showing 1 project' : `Showing ${visible} projects`;
    if (emptyEl) emptyEl.hidden = visible !== 0;
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => applyFilter(chip.getAttribute('data-filter')));
  });

  // support links like developments.html?type=residential
  const typeParam = new URLSearchParams(window.location.search).get('type');
  if (typeParam && chips.some(c => c.getAttribute('data-filter') === typeParam)) {
    applyFilter(typeParam);
  }

  /* -----------------------------------------------------
     3. PROJECT DETAIL DIALOG
  ----------------------------------------------------- */
  const dialog = document.getElementById('dvDialog');
  if (!dialog) return;

  const dlg = {
    media:  document.getElementById('dvDlgMedia'),
    status: document.getElementById('dvDlgStatus'),
    type:   document.getElementById('dvDlgType'),
    loc:    document.getElementById('dvDlgLoc'),
    title:  document.getElementById('dvDlgTitle'),
    desc:   document.getElementById('dvDlgDesc'),
    size:   document.getElementById('dvDlgSize'),
    scale:  document.getElementById('dvDlgScale'),
    when:   document.getElementById('dvDlgWhen'),
    role:   document.getElementById('dvDlgRole'),
    close:  document.getElementById('dvDlgClose')
  };

  let opener = null;
  let closing = false;

  function openDialog(card){
    const data = card.querySelector('.dv-data');
    opener = card.querySelector('.dv-card-btn');

    dlg.media.style.backgroundImage = `url('${data.getAttribute('data-img')}')`;
    dlg.status.textContent = card.querySelector('.dv-status').textContent;
    dlg.type.textContent = card.querySelector('.dv-card-type').textContent;
    dlg.loc.textContent = data.getAttribute('data-location');
    dlg.title.textContent = card.querySelector('.dv-card-name').textContent;
    dlg.desc.textContent = data.querySelector('.dv-data-desc').textContent;
    dlg.size.textContent = data.getAttribute('data-size');
    dlg.scale.textContent = data.getAttribute('data-scale');
    dlg.when.textContent = data.getAttribute('data-when');
    dlg.role.textContent = data.getAttribute('data-role');

    closing = false;
    document.body.style.overflow = 'hidden';

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');           // very old browsers: show without the modal layer
    }
    dialog.scrollTop = 0;
    requestAnimationFrame(() => dialog.classList.add('is-open'));
    dlg.close.focus({ preventScroll: true });
  }

  function closeDialog(){
    if (closing || !dialog.open) return;
    closing = true;
    dialog.classList.remove('is-open');

    setTimeout(() => {
      if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
      document.body.style.overflow = '';
      opener?.focus({ preventScroll: true });
      closing = false;
    }, reduceMotion ? 0 : 400);
  }

  cards.forEach(card => {
    card.querySelector('.dv-card-btn').addEventListener('click', () => openDialog(card));
  });

  dlg.close.addEventListener('click', closeDialog);

  // Escape: run the closing animation instead of the browser's instant close
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(); });

  // click on the dimmed backdrop (the dialog element itself) closes
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); });
});