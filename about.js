/* =========================================================
   ABOUT PAGE
   Self-contained. Do NOT load script.js on this page (it is written for
   the homepage hero). The shared header behaviour is included below, the
   same as on the contact page. Once more inner pages exist, move it into
   a shared js/common.js and load that everywhere.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------
     2. PAGE ENTRANCE
  ----------------------------------------------------- */
  const page = document.querySelector('.ab');
  const title = document.querySelector('.ab-title');

  if (title) {
    const words = title.textContent.trim().split(/\s+/);
    title.innerHTML = words.map(w => `<span class="word"><span>${w}</span></span>`).join(' ');
  }

  // JS is running: only now do the reveal elements start hidden
  page?.classList.add('is-ready');

  const revealEls = Array.from(document.querySelectorAll('[data-ab-reveal]'));

  // stagger within each group of siblings (value cards, partners, team members)
  revealEls.forEach(el => {
    const siblings = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-ab-reveal'));
    el.style.setProperty('--i', siblings.indexOf(el) % 4);
  });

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
     3. STORY IMAGE PARALLAX
        The photo drifts slightly slower than the page as it scrolls by.
  ----------------------------------------------------- */
  const frame = document.querySelector('.ab-story-frame');
  const storyImg = document.querySelector('.ab-story-img');

  if (frame && storyImg && !reduceMotion) {
    let ticking = false;

    function updateParallax(){
      ticking = false;
      const rect = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;   // off screen, skip
      const progress = (vh - rect.top) / (vh + rect.height);   // 0 -> 1 as it crosses the screen
      const shift = (progress - 0.5) * -(rect.height * 0.12);
      storyImg.style.setProperty('--py', shift.toFixed(1) + 'px');
    }

    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }
  /* -----------------------------------------------------
     4. PARTNER LOGOS: if a logo file is missing or fails to load,
        show the partner's name as text instead of a broken image.
  ----------------------------------------------------- */
  document.querySelectorAll('.ab-partner img').forEach(img => {
    const markMissing = () => img.closest('.ab-partner')?.classList.add('is-missing');
    img.addEventListener('error', markMissing);
    if (img.complete && img.naturalWidth === 0) markMissing();   // already failed before this ran
  });
});