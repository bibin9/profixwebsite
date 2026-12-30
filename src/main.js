import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld } from './world.js';
import { DEPTS, SHOTS, metrics } from './data.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 720px)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = x => x * x * (3 - 2 * x);
const root = document.documentElement;

// ---------- header ----------
const bar = $('.bar'), menu = $('.menu'), nav = $('#nav');
const setMenu = o => { menu.setAttribute('aria-expanded', o); nav.classList.toggle('open', o); };
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
nav.onclick = e => { if (e.target.closest('a')) setMenu(false); };
document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('.bar')) setMenu(false); });
bar.onkeydown = e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } };

// ---------- order lifecycle ----------
const steps = $$('.step'), rail = $$('.rail button'), play = $('[data-play]');
let step = 0, playing = false, timer, auto = 0;
const goStep = i => { auto = performance.now(); steps[i].scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); };
const shown = { hand: 300, res: 0, rec: 0, pay: 0 };
const fmt = (k, v) => k === 'hand' || k === 'res' ? `${v} units` : `AED ${v.toLocaleString('en')}`;
function showStep(i) {
  step = i;
  rail.forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.parentNode.classList.toggle('done', n <= i); });
  const m = metrics(i);
  for (const k in m) if (m[k] !== shown[k]) { shown[k] = m[k]; const el = $(`[data-m=${k}]`); el.textContent = fmt(k, m[k]); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  if (playing) queue(); else label();
}
const label = () => { play.textContent = playing ? 'Pause' : step === 7 ? 'Play again' : 'Play lifecycle'; play.dataset.state = playing ? 'pause' : step === 7 ? 'again' : 'play'; play.setAttribute('aria-label', play.textContent); $('.ledger').setAttribute('aria-live', playing ? 'off' : 'polite'); };
const stop = () => { playing = false; clearTimeout(timer); label(); };
const queue = () => { clearTimeout(timer); label(); timer = setTimeout(() => { if (!playing) return; if (step === 7) stop(); else goStep(step + 1); }, step === 4 ? 7600 : 4600); };
const start = from => { playing = true; label(); if (from !== step || !inStep()) goStep(from); queue(); };
const inStep = () => { const r = steps[step].getBoundingClientRect(); return Math.abs(r.top) < innerHeight * .4; };
play.onclick = () => playing ? stop() : start(step === 7 ? 0 : step);
$('[data-play-from-start]').onclick = () => start(0);
$$('[data-go]').forEach(b => b.onclick = () => { stop(); goStep(+b.dataset.go); });
for (const ev of ['wheel', 'touchmove']) addEventListener(ev, () => playing && stop(), { passive: true });
addEventListener('keydown', e => { if (playing && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) stop(); });
document.addEventListener('visibilitychange', () => document.hidden && playing && stop());
const track = () => { const c = small.matches && innerHeight > innerWidth ? innerHeight * .25 : innerHeight / 2, i = steps.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= c && r.bottom > c; }); if (i >= 0 && i !== step) showStep(i); };
addEventListener('scroll', track, { passive: true }); addEventListener('resize', track); showStep(0); track();

// ---------- explore ----------
const explore = $('#explore'), sel = $('#dept'), pins = $('.pins'), pin = $$('.pin'), reset = $('[data-reset]'), tod = $('#tod');
let dept = 'command', yaw = 0, pitch = 0, yawT = 0, pitchT = 0, touched = false;
function choose(k, byUser = true) {
  dept = k; sel.value = k; const d = DEPTS[k]; $('#dept-name').textContent = d.name; $('#dept-text').textContent = d.text; $('#dept-link').href = d.link + '.html';
  pin.forEach(p => p.setAttribute('aria-pressed', p.dataset.dept === k)); if (byUser) changed();
}
const changed = () => { touched = yawT !== 0 || pitchT !== 0 || dept !== 'command'; reset.hidden = !touched; };
sel.onchange = () => choose(sel.value); pin.forEach(p => p.onclick = () => choose(p.dataset.dept)); choose('command', false);
$$('[data-turn]').forEach(b => b.onclick = () => { yawT += b.dataset.turn * .5; changed(); });
reset.onclick = () => { yawT = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2; yaw -= yawT; yawT = pitchT = 0; choose('command'); sel.focus(); };
const todName = v => ['Dawn', 'Morning', 'Midday', 'Golden hour', 'Dusk', 'Night'][Math.round(v / 100)];
tod.oninput = () => tod.setAttribute('aria-valuetext', todName(tod.value));

const con = $('#console'); const first = steps[0]; const away = () => con.classList.toggle('away', first.getBoundingClientRect().top > innerHeight * .6); addEventListener('scroll', away, { passive: true }); addEventListener('resize', away); away(); new ResizeObserver(() => con.parentNode.style.setProperty('--ch', con.offsetHeight + 'px')).observe(con);

// phones held upright: keep the extra explore controls folded so the city stays in view
const more = $('.more'), fold = matchMedia('(max-width: 720px) and (orientation: portrait)');
const setFold = () => { if (more) more.open = !fold.matches; }; setFold(); fold.addEventListener('change', setFold);

// ---------- product tabs ----------
const tabs = $$('[role=tab]');
const pick = i => tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = n !== i; });
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); pick(n); tabs[n].focus(); }; });
$('#product').addEventListener('pointermove', e => { if (still.matches || e.pointerType !== 'mouse') return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; $$('.screen').forEach(s => { s.style.setProperty('--ry', -15 + x * 14 + 'deg'); s.style.setProperty('--rx', 6 - y * 9 + 'deg'); }); });

// ---------- 3D ----------
addEventListener('scroll', () => bar.classList.toggle('on', scrollY > innerHeight * .25), { passive: true }); bar.classList.toggle('on', scrollY > innerHeight * .25);
const flat = () => { root.classList.add('flat'); root.classList.remove('ready'); };
try { init(); } catch (e) { console.info('3D is unavailable; showing the flat version.'); flat(); }

function init() {
  if (new URLSearchParams(location.search).has('flat')) return flat();
  const canvas = $('#world canvas'), mobile = small.matches || matchMedia('(pointer: coarse)').matches;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: mobile, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = .92;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 900);
  const world = buildWorld(scene, { mirror: mobile ? 512 : 1024, shadow: mobile ? 1024 : 2048 });
  document.fonts?.load('700 20px Jakarta').then(world.redrawPhone);
  let dpr = Math.min(devicePixelRatio, mobile ? 1.5 : 1.75), composer, bloom, W, H;
  if (!mobile) {
    composer = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .4, .55, .92); composer.addPass(bloom); composer.addPass(new OutputPass());
  }
  const size = () => { W = canvas.parentNode.clientWidth; H = canvas.parentNode.clientHeight; gl.setPixelRatio(dpr); gl.setSize(W, H, false); composer?.setPixelRatio(dpr); composer?.setSize(W, H); measure(); };
  // scroll position -> stage number, holding still around each stage
  const anchors = $$('[data-stage]'); let marks = [];
  const measure = () => { marks = anchors.map(a => { const r = a.getBoundingClientRect(); return { s: +a.dataset.stage, y: r.top + scrollY + (a.id === 'top' ? 0 : a === explore || a.id === 'close' ? Math.max(0, (r.height - innerHeight) / 2) : 0) }; }); };
  const stageAt = y => { if (y <= marks[0].y) return 0; for (let i = 0; i < marks.length - 1; i++) { const a = marks[i], b = marks[i + 1]; if (y < b.y) { const u = (y - a.y) / (b.y - a.y); return a.s + smooth(clamp((u - .1) / .8, 0, 1)); } } return marks.at(-1).s; };
  const vP = new THREE.Vector3(), vT = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), sph = new THREE.Spherical(), foc = new THREE.Vector3(), focT = new THREE.Vector3(), pr = new THREE.Vector3();
  let stage = null, shift = 0, zoom = 1, zoomT = 1;
  const pose = s => {
    const i = Math.min(SHOTS.length - 2, Math.floor(s)), f = s - i, A = SHOTS[i], B = SHOTS[i + 1];
    // interpolate around the target so the camera circles the city instead of cutting through it
    vT.fromArray(A.t).lerp(b.fromArray(B.t), f); a.fromArray(A.p).sub(b.fromArray(A.t)); sph.setFromVector3(a); const s1 = { r: sph.radius, p: sph.phi, t: sph.theta };
    a.fromArray(B.p).sub(b.fromArray(B.t)); sph.setFromVector3(a); let dt = sph.theta - s1.t; dt = ((dt + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const ex = clamp(1 - Math.abs(s - 9), 0, 1);
    sph.set(s1.r + (sph.radius - s1.r) * f + Math.sin(f * Math.PI) * Math.abs(dt) * 7, s1.p + (sph.phi - s1.p) * f, s1.t + dt * f + yaw * ex);
    // phones held upright: explore from higher up and further back, so the whole city fits above the panel
    if (small.matches && W < H) { sph.phi += (.6 - sph.phi) * ex; sph.radius *= 1 + .38 * ex; }
    sph.phi = clamp(sph.phi + pitch * ex, .25, 1.45); vT.addScaledVector(foc, ex);
    const asp = W / H; sph.radius *= (asp < .8 ? 1.42 : asp < 1.2 ? 1.22 : asp < 1.5 ? 1.08 : 1) * (1 + (zoom - 1) * ex);
    vP.setFromSpherical(sph).add(vT); vP.y = Math.max(vP.y, 1.6); cam.position.copy(vP); cam.lookAt(vT);
    const d = A.d + (B.d - A.d) * f, mine = +tod.value / 100; const day = d + (mine - SHOTS[9].d) * ex; world.setDay(day); world.refreshEnv(gl, day);
    // leave room for the copy: city sits right of it on wide screens, above or below it on narrow ones
    const close = clamp(s - 9, 0, 1); let ox, oy;
    if (asp < .8 && small.matches) { // phones: step card pinned at the top, figures at the bottom, city in between
      const base = s < 1 ? -.17 * (1 - s) - .07 * s : -.07, w = clamp(s - 8, 0, 1) * (1 - close);
      oy = base * (1 - w) * (1 - close) + .26 * w + .07 * close; ox = -.07 * w;
    } else if (asp < .8) { ox = 0; oy = s < 1 ? -.17 * (1 - s) + .17 * s : .17 + (.2 - .17) * ex - .1 * close; } else { ox = -.17 * (1 - close) - .1 * close; oy = close * .1 + .03 * clamp(s, 0, 1) - .06 * (1 - clamp(s, 0, 1)); ox -= .06 * (1 - clamp(s, 0, 1)); }
    cam.aspect = asp; cam.setViewOffset(W, H, W * ox, H * oy, W, H);
  };
  const updatePins = on => { pins.classList.toggle('on', on); if (!on) return; const dk = $('.deck').getBoundingClientRect(); pin.forEach(p => { const d = DEPTS[p.dataset.dept]; pr.set(d.at[0], d.h + .8, d.at[1]).project(cam); const x = (pr.x + 1) / 2 * W, y = (1 - pr.y) / 2 * H, w = p.offsetWidth / 2; const out = pr.z > 1 || x - w < 4 || x + w > W - 4 || y < 110 || y > innerHeight - 10 || (x - w < dk.right + 8 && x + w > dk.left && y > dk.top && y - 50 < dk.bottom); p.style.visibility = out ? 'hidden' : ''; p.style.transform = `translate(${x - w}px,${y - 50}px)`; }); };

  // drag and click on the city
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(); let drag = null;
  explore.addEventListener('pointerdown', e => { if (e.target.closest('.deck,.pin') || e.button) return; drag = { x: e.clientX, y: e.clientY, yaw: yawT, pitch: pitchT, far: 0 }; explore.classList.add('grab'); if (e.pointerType === 'mouse') explore.setPointerCapture(e.pointerId); });
  const at = e => { m2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(m2, cam); return ray.intersectObjects(world.hit)[0]?.object.userData.k; };
  explore.addEventListener('pointermove', e => { if (!drag) { if (e.pointerType === 'mouse' && !e.target.closest('.deck')) explore.style.cursor = at(e) ? 'pointer' : ''; return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far < 5) return; explore.style.cursor = ''; yawT = drag.yaw - dx * .006; pitchT = clamp(drag.pitch - dy * .003, -.5, .45); changed(); });
  const up = e => { if (!drag) return; explore.classList.remove('grab'); if (drag.far < 5 && e.type === 'pointerup') { const k = at(e); if (k) choose(k); } drag = null; };
  explore.addEventListener('pointerup', up); explore.addEventListener('pointercancel', up);

  let last = performance.now(), T = 0, slow = 0, frames = 0, intro = still.matches ? 1 : 0, dead = false;
  const productEl = $('#product'), coverEnd = $('.allmods'); let lastDraw = 0;
  function draw(dt) {
    if (still.matches) T = 1.35; else T += dt;
    const target = stageAt(scrollY); if (stage === null || still.matches) stage = target; stage += (target - stage) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(target - stage) < .0004) stage = target;
    const k = still.matches ? 1 : 1 - Math.exp(-dt * 5); yaw += (yawT - yaw) * k; pitch += (pitchT - pitch) * k; if (Math.abs(yawT - yaw) < 1e-4) yaw = yawT; if (Math.abs(pitchT - pitch) < 1e-4) pitch = pitchT;
    const home = dept === 'command', d = DEPTS[dept].at; home ? focT.set(0, 0, 0) : focT.set(d[0], 2, d[1] + 6); foc.lerp(focT, k * .6 + (still.matches ? .4 : 0)); zoomT = home ? 1 : .6; zoom += (zoomT - zoom) * (still.matches ? 1 : k * .6); if (Math.abs(zoomT - zoom) < 1e-4) zoom = zoomT; if (foc.distanceToSquared(focT) < 1e-8) foc.copy(focT);
    intro = Math.min(1, intro + dt / 2.8);
    pose(stage); if (intro < 1 && stage < .5) { const e = Math.pow(1 - intro, 3); cam.position.y += e * 26; cam.position.multiplyScalar(1 + e * .35); cam.lookAt(vT); }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const n = Math.round(stage), mode = n >= 1 && n <= 8 ? 'step' : n === 9 ? 'explore' : 'wide'; world.setStep(mode === 'step' ? n - 1 : -1, T); world.update(T, mode, dept, Math.atan2(cam.position.x, cam.position.z));
    updatePins(Math.abs(stage - 9) < .12 && explore.getBoundingClientRect().bottom > innerHeight * .45);
    if (bloom) { bloom.strength = 0.03 + world.uNight.value * .24; bloom.threshold = 1 - world.uNight.value * .12; }
    composer && bloom.enabled ? composer.render() : gl.render(scene, cam);
  }
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return;
    const r = productEl.getBoundingClientRect(), r2 = (coverEnd || productEl).getBoundingClientRect(); if (r.top <= 0 && r2.bottom >= innerHeight) return;
    if (mobile && now - lastDraw < 30) return; const dt = Math.min((now - lastDraw) / 1000, .05); lastDraw = now;
    draw(dt);
    // step quality down on slower machines
    if (++frames > 20) { slow = slow * .9 + Math.min(raw, .25) * .1; if (slow > .03 && frames > 50) { frames = 21; slow = 0; if (dpr > 1) { dpr = Math.max(1, dpr - .35); size(); } else if (bloom?.enabled) bloom.enabled = false; } }
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; flat(); });
  size(); new ResizeObserver(size).observe(document.body); addEventListener('resize', size);
  draw(.016); root.classList.add('ready');
  if (new URLSearchParams(location.search).has('manual')) { window.__px = { draw, jump: () => { stage = null; intro = 1; yaw = yawT; pitch = pitchT; for (let i = 0; i < 1; i++) draw(0); }, settle: () => { stage = null; intro = 1; foc.copy(focT); zoom = zoomT; yaw = yawT; pitch = pitchT; }, info: () => gl.info.render, add: s => { T += s; } }; return; }
  requestAnimationFrame(loop);
}
