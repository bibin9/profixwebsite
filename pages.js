const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('.menu'), nav = $('#nav');
if (menu && nav) {
  const set = o => { menu.setAttribute('aria-expanded', String(o)); nav.classList.toggle('open', o); };
  menu.addEventListener('click', () => set(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('.bar')) set(false); });
  $('.bar').addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
}
$$('[role=tablist]').forEach(list => {
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const pick = i => tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = n !== i; });
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => {
    const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return; e.preventDefault(); pick(n); tabs[n].focus(); }); });
});
const dlg = $('dialog'), open = $('[data-demo]');
if (dlg && open) {
  open.addEventListener('click', () => dlg.showModal());
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => open.focus());
}
addEventListener('pointermove', e => {
  if (still.matches || e.pointerType !== 'mouse') return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  $$('.screen').forEach(s => { s.style.setProperty('--ry', -15 + x * 14 + 'deg'); s.style.setProperty('--rx', 6 - y * 9 + 'deg'); });
}, { passive: true });

// ---------- lifecycle player ----------
const box = $('[data-lc]');
if (box) {
  const { mk, steps } = JSON.parse(box.querySelector('[data-lc-data]').textContent);
  const play = box.querySelector('[data-lc-play]'), rail = [...box.querySelectorAll('.rail button')], scr = box.querySelector('.lc-screen');
  const el = k => box.querySelector(`[data-lc-${k}]`), bar = el('bar');
  const DUR = 4600; let cur = 0, playing = false, timer, seen = false;
  const dd = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function show(i) {
    const s = steps[i], prev = steps[cur];
    cur = i;
    rail.forEach((b, n) => { b.setAttribute('aria-pressed', String(n === i)); b.parentNode.classList.toggle('done', n <= i); });
    el('count').textContent = `Step ${i + 1} of ${steps.length}`; el('title').textContent = s.t; el('text').textContent = s.d;
    const swap = () => {
      el('doc').textContent = s.doc; const st = el('status'); st.textContent = s.status; st.className = 'state ' + s.tone;
      el('fields').innerHTML = s.fields.map(([a, b]) => dd(esc(a), esc(b))).join('');
      scr.classList.remove('swap');
    };
    if (still.matches) swap(); else { scr.classList.add('swap'); setTimeout(swap, 220); }
    const m = el('metrics'), cells = [...m.querySelectorAll('dd')];
    s.m.forEach((v, n) => { if (cells[n].textContent !== v) { cells[n].textContent = v; cells[n].classList.remove('hit'); void cells[n].offsetWidth; cells[n].classList.add('hit'); } });
    label(); if (playing) queue();
  }
  const label = () => { play.textContent = playing ? 'Pause' : cur === steps.length - 1 ? 'Play again' : 'Play lifecycle'; play.dataset.state = playing ? 'pause' : cur === steps.length - 1 ? 'again' : 'play'; play.setAttribute('aria-label', play.textContent); };
  const runBar = () => { bar.classList.remove('run'); void bar.offsetWidth; if (playing && !still.matches) { bar.style.setProperty('--dur', DUR + 'ms'); bar.classList.add('run'); } };
  const queue = () => { clearTimeout(timer); runBar(); timer = setTimeout(() => { if (!playing) return; if (cur === steps.length - 1) stop(); else show(cur + 1); }, DUR); };
  const stop = () => { playing = false; clearTimeout(timer); bar.classList.remove('run'); label(); };
  const start = () => { playing = true; if (cur === steps.length - 1) show(0); else { label(); queue(); } };
  play.addEventListener('click', () => playing ? stop() : start());
  rail.forEach((b, i) => b.addEventListener('click', () => { stop(); show(i); }));
  box.addEventListener('keydown', e => { if (e.target.closest('.rail') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); const n = Math.max(0, Math.min(steps.length - 1, cur + (e.key === 'ArrowRight' ? 1 : -1))); stop(); show(n); rail[n].focus(); } });
  document.addEventListener('visibilitychange', () => document.hidden && playing && stop());
  // start once by itself the first time it comes into view, and stop when it leaves
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen && !still.matches) { seen = true; start(); } else if (!e.isIntersecting && playing) stop(); }, { threshold: .45 }).observe(box);
  $$('[data-lc-start]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); seen = true;
    const y = box.getBoundingClientRect().top + scrollY - ($('.bar')?.offsetHeight || 64) - 12;
    scrollTo({ top: y, behavior: still.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', '#lifecycle');
    setTimeout(start, still.matches ? 0 : 500);
  }));
  label();
}
