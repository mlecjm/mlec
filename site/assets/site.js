// Progressive enhancement only: every page reads and navigates without this file.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  // Remember the language the visitor picks, and keep their place on the page when switching.
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => {
    try { localStorage.setItem('lang', a.dataset.lang); } catch { /* storage blocked: nothing to remember */ }
    if (location.hash) a.hash = location.hash;
  }));

  // Email addresses
  $$('[data-u]').forEach(s => {
    const a = document.createElement('a'), address = `${s.dataset.u}@${s.dataset.d}`;
    a.href = `mailto:${address}`; a.textContent = address; s.replaceWith(a);
  });

  // Menu on small screens
  const btn = $('.menu-btn'), nav = $('.main-nav'), small = matchMedia('(max-width: 68rem)');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  const fit = () => { btn.hidden = !small.matches; setMenu(false); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });
  small.addEventListener('change', fit); fit();

  // Publication search
  const form = $('.filter');
  if (form) {
    const q = $('#q'), type = $('#type'), count = $('.count', form), empty = $('.empty');
    const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
    const items = $$('.pub[data-type]').map(el => ({ el, text: plain($$('h3, .alt, .authors, .venue', el).map(n => n.textContent).join(' ') + ' ' + (el.closest('.year')?.firstElementChild.textContent || '')) }));
    const apply = () => {
      const words = plain(q.value).split(/\s+/).filter(Boolean), on = words.length || type.value;
      let n = 0;
      items.forEach(({ el, text }) => {
        const show = (!type.value || el.dataset.type === type.value) && words.every(w => text.includes(w));
        el.hidden = !show; n += show;
      });
      $$('.year').forEach(y => { y.hidden = !$('.pub:not([hidden])', y); });
      $$('.block').forEach(b => { b.hidden = !!on && !$('.pub:not([hidden])', b); });
      count.textContent = (n === 1 ? form.dataset.one : form.dataset.many).replace('{n}', n);
      empty.hidden = n > 0;
    };
    form.hidden = false;
    form.addEventListener('submit', e => e.preventDefault());
    q.addEventListener('input', apply); type.addEventListener('change', apply); apply();
    // A section link must work even while a filter hides that section.
    $$('.toc a').forEach(a => a.addEventListener('click', () => { q.value = ''; type.value = ''; apply(); }));
  }

  // Copy citation
  const toast = $('.toast'); let timer;
  $$('.cite').forEach(b => {
    b.hidden = false;
    b.addEventListener('click', async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(b.dataset.cite); } catch { ok = false; }
      toast.textContent = ok ? toast.dataset.ok : toast.dataset.fail;
      toast.classList.add('on'); clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('on'), 2500);
    });
  });

  // Photo viewer
  const viewer = $('.viewer'), shots = $$('[data-zoom]');
  if (shots.length && viewer.showModal) {
    const pic = $('img', viewer), cap = $('.viewer-cap', viewer); let at = 0;
    const group = () => $$('[data-zoom]', shots[at].closest('.album, .strip, figure') || document);
    const show = a => {
      at = shots.indexOf(a); pic.src = a.href; pic.alt = $('img', a).alt; cap.textContent = a.dataset.caption;
      const alone = group().length < 2; $('[data-prev]', viewer).hidden = alone; $('[data-next]', viewer).hidden = alone;
    };
    const step = d => { const g = group(); show(g[(g.indexOf(shots[at]) + d + g.length) % g.length]); };
    shots.forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show(a); viewer.showModal(); }));
    $('[data-prev]', viewer).addEventListener('click', () => step(-1));
    $('[data-next]', viewer).addEventListener('click', () => step(1));
    $('[data-close]', viewer).addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', e => { if (group().length < 2) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    viewer.addEventListener('close', () => { pic.removeAttribute('src'); shots[at].focus(); });
  }
})();
