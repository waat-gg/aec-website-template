/* =========================================================
   LEGAL PAGES (privacy.html, terms.html)
   Page-specific behaviour only. The header, mobile menu, progress bar,
   footer and WhatsApp button come from script.js (load it first).
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const toc = document.querySelector('.lg-toc');
  const links = Array.from(document.querySelectorAll('.lg-toc a'));
  const sections = links
    .map(a => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean);

  /* -----------------------------------------------------
     1. The contents list is always open on desktop, and
        collapsed (tap to open) on phones.
  ----------------------------------------------------- */
  const desktop = window.matchMedia('(min-width: 900px)');
  function syncToc(){
    if (!toc) return;
    toc.open = desktop.matches;
  }
  syncToc();
  desktop.addEventListener?.('change', syncToc);

  // tapping a contents link on a phone closes the list so the section is visible
  links.forEach(a => a.addEventListener('click', () => {
    if (!desktop.matches && toc) toc.open = false;
  }));

  /* -----------------------------------------------------
     2. Highlight the section currently being read
  ----------------------------------------------------- */
  if (!('IntersectionObserver' in window) || !sections.length) return;

  function setCurrent(id){
    links.forEach(a => {
      const isCurrent = a.getAttribute('href') === '#' + id;
      if (isCurrent) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setCurrent(entry.target.id);
    });
  }, { rootMargin: '-15% 0px -75% 0px' });

  sections.forEach(s => io.observe(s));
  setCurrent(sections[0].id);
});
