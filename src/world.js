import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { DEPTS, STEPS, metrics } from './data.js';

const C = h => new THREE.Color(h);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function buildWorld(scene, quality) {
  const uNight = { value: 0 }, uTime = { value: 0 };
  const mats = {
    land: new THREE.MeshStandardMaterial({ color: '#c9d1dc', roughness: .95 }),
    quay: new THREE.MeshStandardMaterial({ color: '#8e9bb0', roughness: .9 }),
    pave: new THREE.MeshStandardMaterial({ color: '#e3e7ee', roughness: .9 }),
    grass: new THREE.MeshStandardMaterial({ color: '#7fa98f', roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ color: '#4b566c', roughness: .85 }),
    line: new THREE.MeshStandardMaterial({ color: '#f5f7fb', roughness: .8 }),
    white: new THREE.MeshStandardMaterial({ color: '#f3f5f9', roughness: .55 }),
    stone: new THREE.MeshStandardMaterial({ color: '#d9cfc2', roughness: .8 }),
    navy: new THREE.MeshStandardMaterial({ color: '#2a4274', roughness: .5, metalness: .15 }),
    steel: new THREE.MeshStandardMaterial({ color: '#93a3bb', roughness: .35, metalness: .7 }),
    glass: new THREE.MeshStandardMaterial({ color: '#6d99b8', roughness: .08, metalness: .9 }),
    aqua: new THREE.MeshStandardMaterial({ color: '#4cc4c6', roughness: .45 }),
    amber: new THREE.MeshStandardMaterial({ color: '#e9a14f', roughness: .6 }),
    coral: new THREE.MeshStandardMaterial({ color: '#d9705a', roughness: .6 }),
    crate: new THREE.MeshStandardMaterial({ color: '#cf9c63', roughness: .8 }),
    dark: new THREE.MeshStandardMaterial({ color: '#1a2338', roughness: .7 }),
    glow: new THREE.MeshStandardMaterial({ color: '#6fd8d8', emissive: '#6fd8d8', emissiveIntensity: 1 }),
    warm: new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb560', emissiveIntensity: 0 }),
  };
  const bag = {};
  const put = (g, m) => { (bag[m] ||= []).push(g.index ? g.toNonIndexed() : g); };
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  // y = base of the box
  const box = (x, y, z, w, h, d, m, ry = 0, r) => {
    r ??= Math.min(w, h, d) > .3 ? .05 : 0;
    const g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d);
    g.applyMatrix4(M.compose(V.set(x, y + h / 2, z), Q.setFromEuler(E.set(0, ry, 0)), S));
    put(g, m);
  };
  const cyl = (x, y, z, r1, r2, h, m, n = 16) => { const g = new THREE.CylinderGeometry(r1, r2, h, n); g.translate(x, y + h / 2, z); put(g, m); };
  const wins = [], lamps = [], palms = [];
  const G = .5; // ground level

  // windows on all four faces of a block
  const facade = (x, z, w, h, d, y0, { fh = .86, ww = .56, gap = .26, wh = .5, top = .5, sill = .45, sides = [0, 1, 2, 3] } = {}) => {
    for (const s of sides) {
      const len = s % 2 ? d : w, off = (s % 2 ? w : d) / 2 + .012;
      const n = Math.max(1, Math.floor((len - .4) / (ww + gap)));
      const step = (len - .3) / n, ry = s * Math.PI / 2;
      for (let y = y0 + sill; y < y0 + h - top; y += fh) for (let i = 0; i < n; i++) {
        const a = -len / 2 + .15 + step * (i + .5);
        wins.push([x + Math.cos(ry) * a + Math.sin(ry) * off, y + wh / 2, z - Math.sin(ry) * a + Math.cos(ry) * off, ry, step - gap * .55, wh]);
      }
    }
  };
  const block = (x, z, w, h, d, m = 'white', y = G, o) => { box(x, y, z, w, h, d, m); facade(x, z, w, h, d, y, o); box(x, y + h, z, w + .16, .16, d + .16, 'navy'); };
  const roofKit = (x, y, z) => { box(x, y, z, .8, .4, .6, 'steel'); box(x + .9, y, z + .3, .45, .3, .45, 'white'); };
  const palm = (x, z, s = 1) => palms.push([x, G, z, s * (.85 + rnd() * .35), rnd() * 6]);
  const lamp = (x, z) => lamps.push([x, z]);

  // ---------- land ----------
  const slab = (cx, cz, w, d, m, y, h, r) => {
    const sh = new THREE.Shape(), a = w / 2, b = d / 2;
    sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r); sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b);
    sh.lineTo(-a + r, b); sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); g.translate(cx, y, cz); g.deleteAttribute('uv'); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); put(g, m);
  };
  slab(0, 0, 45, 36, 'quay', -1.4, 1.7, 3); slab(0, 0, 44, 35, 'land', -.5, .95, 2.7);
  slab(4, -31, 16, 11, 'quay', -1.4, 1.7, 2.5); slab(4, -31, 15.2, 10.2, 'land', -.5, .95, 2.2);
  // roads: ring avenues through x = +-6 and z = +-6
  const R = .456;
  const road = (x, z, w, d) => box(x, R - .05, z, w, .07, d, 'road', 0, 0);
  road(0, -6, 42, 2.3); road(0, 6, 42, 2.3); road(-6, 0, 2.3, 33.6); road(6, 0, 2.3, 33.6);
  for (let i = -20; i <= 20; i += 1.3) if (Math.abs(Math.abs(i) - 6) > 1.5) { box(i, R + .005, -6, .6, .025, .07, 'line'); box(i, R + .005, 6, .6, .025, .07, 'line'); }
  for (let i = -16; i <= 16; i += 1.3) if (Math.abs(Math.abs(i) - 6) > 1.5) { box(-6, R + .005, i, .07, .025, .6, 'line'); box(6, R + .005, i, .07, .025, .6, 'line'); }
  for (const x of [-6, 6]) for (const z of [-6, 6]) for (let k = -3; k <= 3; k++) { box(x + k * .28, R + .005, z + 1.55, .15, .025, .6, 'line'); box(x + 1.55, R + .005, z + k * .28, .6, .025, .15, 'line'); }
  // bridge
  box(6, R - .25, -21.6, 2.6, .28, 10.4, 'quay', 0, 0); road(6, -22.6, 2.2, 13);
  for (let i = -27; i <= -17; i += 1.3) box(6, R + .005, i, .07, .025, .6, 'line');
  for (const s of [-1, 1]) {
    box(6 + s * 1.25, .5, -21.6, .08, .35, 10, 'white');
    box(6 + s * 1.3, -1.2, -21.6, .26, 7.4, .34, 'white');
    for (let k = 1; k <= 5; k++) for (const e of [-1, 1]) {
      const a = new THREE.Vector3(6 + s * 1.3, 6 - (5 - k) * .55, -21.6), b = new THREE.Vector3(6 + s * 1.3, .6, -21.6 + e * k * .98);
      const g = new THREE.CylinderGeometry(.022, .022, a.distanceTo(b), 5);
      g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), S)); put(g, 'steel');
    }
  }
  box(6, 5.4, -21.6, 2.6, .22, .26, 'white');
  // paving
  const pave = (x, z, w, d, m = 'pave') => box(x, .4, z, w, .1, d, m, 0, 0);
  pave(0, 0, 9.4, 9.4); pave(-13.6, -11.6, 12.6, 8.6); pave(-14, 0, 12.8, 9.2); pave(13.4, -11.6, 12, 8.6); pave(13.6, 0, 12.2, 9.2);
  pave(0, 11.6, 9.2, 8.6); pave(13.4, 11.6, 12, 8.6); pave(-13.4, 11.6, 12, 8.6, 'grass'); pave(0, -11.8, 9.2, 8.8, 'grass'); pave(1, -31, 7.4, 8.6);

  // ---------- command center ----------
  box(0, G, 0, 7, .5, 7, 'navy'); box(0, G + .5, 0, 6.2, .12, 6.2, 'glow');
  block(0, 0, 5.4, 4.4, 5.4, 'white', G + .6); block(0, 0, 4.4, 4.6, 4.4, 'white', G + 5.16);
  box(0, G + 9.9, 0, 4.1, .1, 4.1, 'glow', 0, 0); box(0, G + 10, 0, 3.6, .7, 3.6, 'navy');
  for (const s of [-1, 1]) { box(s * 2.72, G + .6, 2.72, .2, 9.2, .2, 'navy'); }
  box(0, G + .6, 3.2, 2.4, 1.5, .9, 'glass'); box(0, G + 2.1, 3.5, 3, .14, 1.7, 'navy');
  // the PROfix mark, standing on the roof
  const mark = new THREE.Group(), markW = new THREE.MeshStandardMaterial({ color: '#f1f5fc', emissive: '#f1f5fc', emissiveIntensity: .4, roughness: .4 }), markA = new THREE.MeshStandardMaterial({ color: '#6fd8d8', emissive: '#6fd8d8', emissiveIntensity: .6, roughness: .4 });
  const poly = (pts, m, dep = 2.4) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a - 16, 16 - b))), { depth: dep, bevelEnabled: true, bevelSize: .16, bevelThickness: .16, bevelSegments: 2 }); g.translate(0, 0, -dep / 2); mark.add(new THREE.Mesh(g, m)); };
  poly([[6.5, 13], [11.1, 13], [11.1, 26], [6.5, 26]], markW); poly([[13, 13], [17.6, 13], [26, 26], [21.4, 26]], markW, 2.2); poly([[13, 26], [17.6, 26], [26, 13], [21.4, 13]], markA, 2.6);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(2.9, 24, 16), markA); dot.position.set(8.8 - 16, 16 - 8.2, 0); mark.add(dot);
  mark.scale.setScalar(.185); mark.position.set(0, G + 12.75, 0); mark.rotation.y = Math.PI / 4; mark.traverse(o => { o.castShadow = true; }); scene.add(mark);

  // ---------- warehouse: open front, stocked racks ----------
  const wx = -13.6, wz = -11.8;
  box(wx, G, wz, 11, .12, 6.8, 'quay'); box(wx, G, wz - 3.3, 11, 3.6, .25, 'white'); box(wx - 5.4, G, wz, .25, 3.6, 6.8, 'white'); box(wx + 5.4, G, wz, .25, 3.6, 6.8, 'white');
  for (const s of [0, 1, 2]) box(wx - 3.65 + s * 3.65, G + 3.6, wz - .1, 3.5, .3, 7.5, s === 1 ? 'aqua' : 'navy');
  box(wx, G + 3.2, wz + 3.35, 11, .5, .2, 'navy');
  for (const s of [-5.3, -1.8, 1.8, 5.3]) box(wx + s, G, wz + 3.3, .24, 3.4, .24, 'navy');
  for (let a = 0; a < 5; a++) for (const row of [0, 1]) {
    const rx = wx - 4.2 + a * 2.1, rz = wz - 2.3 + row * 2.1;
    for (const l of [0, 1, 2]) { box(rx, G + .5 + l * .95, rz, 1.8, .07, .8, 'amber'); for (const c of [-.55, 0, .55]) if (rnd() > .13) box(rx + c, G + .57 + l * .95, rz, .46, .34 + rnd() * .22, .55, rnd() > .25 ? 'crate' : 'aqua', 0, .03); }
    for (const e of [-.9, .9]) box(rx + e, G, rz, .07, 2.8, .8, 'steel');
  }
  for (const s of [-3.6, 0, 3.6]) box(wx + s, G + 3.42, wz, 2.4, .07, .25, 'warm');

  // ---------- procurement: container port ----------
  const cols = ['navy', 'aqua', 'coral', 'amber', 'white', 'steel'];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const n = 1 + Math.floor(rnd() * 3); for (let l = 0; l < n; l++) box(-15.6 + a * 2.35, G + l * .86, -2.7 + b * 1.5, 2.15, .84, .92, cols[Math.floor(rnd() * 6)], 0, .04); }
  block(-9.6, 2.9, 3.2, 2.5, 2.2, 'white'); 
  const cx0 = -20.2;
  for (const z of [-1.6, 2.2]) for (const x of [-21.4, -18.8]) box(x, G, z, .24, 5.6, .24, 'coral');
  for (const z of [-1.6, 2.2]) box(cx0, 5.9, z, 2.9, .25, .25, 'coral');
  box(-21.5, 6.1, .3, 11.4, .34, .5, 'coral'); box(cx0, 6.4, .3, .25, 2.2, .25, 'coral'); box(-21.4, 5.9, .3, .25, .25, 4, 'coral'); box(-18.8, 5.9, .3, .25, .25, 4, 'coral');
  const trolley = new THREE.Group();
  const tb = (w, h, d, y, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[m]); q.position.y = y; q.castShadow = true; trolley.add(q); return q; };
  tb(.8, .3, .8, 5.9, 'navy'); const cable = tb(.05, 1, .05, 5, 'dark'), load = tb(2.1, .84, .92, 4, 'aqua'); trolley.position.z = .3; scene.add(trolley);
  // ship
  const ship = new THREE.Group(); { const keep = { ...bag }; for (const k in bag) delete bag[k];
    const sh = new THREE.Shape(); sh.moveTo(-1.7, -7); sh.lineTo(1.7, -7); sh.lineTo(1.7, 5); sh.quadraticCurveTo(1.5, 7.6, 0, 8.8); sh.quadraticCurveTo(-1.5, 7.6, -1.7, 5);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -.7, 0); put(g, 'navy'); box(0, 1, .2, 3.3, .1, 13, 'coral');
    for (let z = -2; z < 6; z++) for (const x of [-1.02, 0, 1.02]) { if (z % 1 || (z + 2) % 2.2 > 1) continue; const n = 1 + Math.floor(rnd() * 3); for (let l = 0; l < n; l++) box(x, 1.1 + l * .86, -z * 1.1 + 1, .95, .84, 2, cols[Math.floor(rnd() * 6)], 0, .04); }
    box(0, 1.1, 5.4, 2.9, 2.6, 1.5, 'white'); box(0, 3.1, 4.6, 2.9, .45, .1, 'glass'); cyl(0, 3.7, 5.7, .35, .45, 1, 'coral');
    for (const k in bag) ship.add(mesh(k)); for (const k in bag) delete bag[k]; Object.assign(bag, keep); }
  ship.position.set(-26.2, -.15, 1); ship.rotation.y = 0; scene.add(ship);

  // ---------- retail ----------
  block(0, 11.2, 8, 3, 4.4, 'stone', G, { sides: [1, 2, 3] });
  box(0, G + .2, 13.42, 7.4, 1.9, .08, 'glass'); for (const x of [-2.5, 0, 2.5]) box(x, G + .2, 13.48, .12, 1.9, .1, 'white');
  for (let i = 0; i < 12; i++) box(-3.66 + i * .666, G + 2.15, 13.9, .666, .1, 1.1, i % 2 ? 'white' : 'aqua', 0, 0);
  box(0, G + 2.5, 13.46, 3.4, .42, .1, 'warm'); roofKit(-2, G + 3.16, 10.6);
  for (const x of [-3, -1, 1, 3]) { cyl(x, G, 15, .3, .24, .4, 'navy', 10); cyl(x, G + .4, 15, .34, .1, .4, 'grass', 8); }
  // ---------- crm ----------
  block(11.8, 11.4, 4.4, 4.6, 5, 'white'); block(16, 12.2, 3.6, 2.8, 4.2, 'stone'); box(13.9, G, 14.3, 2.2, 2, 1, 'glass'); roofKit(11.4, G + 4.76, 11);
  // speech bubble sign
  box(11.8, G + 4.76, 13.2, 1.9, 1.2, .25, 'aqua', 0, .12); for (const x of [-.5, 0, .5]) cyl(11.8 + x, G + 5.28, 13.35, .11, .11, .12, 'white', 10);
  // ---------- finance ----------
  block(12.4, -11.6, 4.2, 9.8, 4.2, 'navy'); block(16.8, -11.4, 3.4, 6, 3.8, 'white'); for (const [i, h] of [.5, .9, 1.4].entries()) box(11.4 + i, G + 9.96, -11.6, .6, h, .6, 'glow');
  for (let i = 0; i < 5; i++) cyl(10.8 + i * .8, G, -8.9, .13, .13, 2, 'white', 10); box(12.4, G + 2, -9, 4.2, .25, 1, 'white');
  // ---------- owner plaza, giant phone ----------
  cyl(14.6, G, .4, 2.6, 2.8, .35, 'navy', 40); cyl(14.6, G + .35, .4, 2.35, 2.35, .05, 'glow', 40);
  const phone = new THREE.Group(); const body = new THREE.Mesh(new RoundedBoxGeometry(3.7, 7.2, .42, 4, .2), mats.dark); body.castShadow = true; phone.add(body);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = .216; phone.add(scr); phone.position.set(14.6, G + 4.05, .4); phone.rotation.y = .88; scene.add(phone);
  const drawPhone = step => {
    const m = metrics(step), c = cv.getContext('2d'), f = (w, s) => { c.font = `${w} ${s}px Jakarta, sans-serif`; };
    c.fillStyle = '#f1f5fc'; c.fillRect(0, 0, 512, 1024); c.fillStyle = '#111b32'; c.fillRect(0, 0, 512, 190); c.fillStyle = '#fff'; f(700, 42); c.fillText('Owner insights', 36, 120); c.fillStyle = '#6fd8d8'; f(600, 24); c.fillText('All branches', 36, 158);
    [['On hand', m.hand + ' units'], ['Reserved', m.res + ' units'], ['Receivable', 'AED ' + m.rec.toLocaleString('en')], ['Payment received', 'AED ' + m.pay.toLocaleString('en')]].forEach(([a, b], i) => {
      const y = 222 + i * 128; c.fillStyle = i === 3 && m.pay ? '#6fd8d8' : '#fff'; c.beginPath(); c.roundRect(28, y, 456, 112, 18); c.fill(); c.fillStyle = i === 3 && m.pay ? '#111b32' : '#47546c'; f(600, 24); c.fillText(a, 52, y + 42); c.fillStyle = '#111b32'; f(700, 42); c.fillText(b, 52, y + 88); });
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(28, 740, 456, 250, 18); c.fill(); c.fillStyle = '#111b32'; f(700, 25); c.fillText('Sales by week', 52, 784);
    [32.4, 41.2, 47.8, 63.2].forEach((v, i) => { c.fillStyle = i === 3 ? '#0b6470' : '#6fd8d8'; c.beginPath(); c.roundRect(56 + i * 106, 970 - v * 2.6, 76, v * 2.6, 8); c.fill(); }); tex.needsUpdate = true;
  };
  // ---------- branches ----------
  block(1.2, -31.4, 3.8, 6, 3.8, 'white'); block(-.2, -27.9, 2.4, 2.2, 1.8, 'stone'); block(9, -32, 3, 4.2, 3.4, 'navy'); box(1.2, G + 6.16, -31.4, 1.5, .5, 1.5, 'aqua');
  road(6, -30.5, 2.2, 5); 
  // ---------- neighbourhood: customers ----------
  for (let i = 0; i < 9; i++) { const x = -17.6 + (i % 3) * 3.9, z = 9.2 + Math.floor(i / 3) * 2.7, h = 1.5 + Math.floor(rnd() * 4) * .86; block(x, z, 2.5, h, 1.8, ['stone', 'white', 'stone'][i % 3]); if (rnd() > .5) box(x + .5, G + h + .16, z, .6, .4, .6, 'white'); }
  for (const [x, z, w, h, d] of [[-2.6, -13.4, 2.4, 5.2, 2.4], [2.6, -14, 2.6, 3.4, 2.2]]) block(x, z, w, h, d, 'stone');
  slab(0, -10, 5.4, 2.6, 'aqua', .49, .05, 1.2); // park pool
  for (const p of [[-3.8, -8.6], [-1.4, -8.2], [1.2, -8.3], [3.6, -8.8], [-3.6, -11.4], [3.7, -11.6], [.2, -12.4], [-4.1, 4.1], [4.1, 4.1], [4.1, -4.1], [-4.1, -4.1], [-3.9, 8.3], [3.9, 8.3], [9, 8.4], [17.8, 8.6], [19, 15], [9, -8.4], [18.9, -8.3], [10, 3.9], [18.8, 4], [19.2, -3.4], [10, -3.6], [-2.2, -27.4], [3, -27.2], [10.3, -28.4], [-2.4, -34.6], [3.6, -35], [-8.2, 8.2], [-8.1, 15.4], [-19.6, 15.2], [-19.8, 9], [-15.7, 15.6], [-12, 15.8], [-7.8, -3.9], [4, 15.6], [-4, 15.6], [-8.2, -15.5], [9, -15.4], [19.3, -15]]) palm(...p);
  for (const a of [-18, -12, 0, 12, 18]) { lamp(a, -4.6); lamp(a, 7.4); } for (const b of [-13, 0, 13]) { lamp(-7.4, b); lamp(7.4, b); } lamp(4.6, -18.4); lamp(7.4, -25); lamp(7.4, -29.5);

  function mesh(k) { const g = mergeGeometries(bag[k].map(q => { for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); return q; })); const o = new THREE.Mesh(g, mats[k]); o.castShadow = !['road', 'line', 'land', 'pave', 'glow', 'warm'].includes(k); o.receiveShadow = true; return o; }
  for (const k in bag) scene.add(mesh(k));

  // ---------- windows ----------
  const wm = new THREE.MeshStandardMaterial({ color: '#7fa3c4', roughness: .08, metalness: .9, emissive: '#ffb765' });
  wm.onBeforeCompile = s => { s.uniforms.uNight = uNight; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aR; varying float vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying float vR;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= smoothstep(vR, vR+.12, uNight*.86) * (.55+1.1*fract(vR*37.));'); };
  const wg = new THREE.PlaneGeometry(1, 1), wi = new THREE.InstancedMesh(wg, wm, wins.length), ar = new Float32Array(wins.length);
  wins.forEach((w, i) => { wi.setMatrixAt(i, M.compose(V.set(w[0], w[1], w[2]), Q.setFromEuler(E.set(0, w[3], 0)), new THREE.Vector3(w[4], w[5], 1))); ar[i] = .03 + rnd(); });
  wg.setAttribute('aR', new THREE.InstancedBufferAttribute(ar, 1)); wi.receiveShadow = true; scene.add(wi);

  // ---------- palms ----------
  const trunk = new THREE.CylinderGeometry(.05, .09, 1.7, 6).toNonIndexed(); trunk.translate(0, .85, 0);
  const leaf = []; for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(.3, 1.05, 1, 4), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = (p.getY(j) + .525) / 1.05, x = p.getX(j) * Math.sin(Math.PI * Math.min(1, t * .85 + .15)); p.setXYZ(j, x, .22 * Math.sin(t * 2.2) - t * t * .55 - Math.abs(x) * .35, t * 1.05); } g.rotateY(i * Math.PI * 2 / 9); g.translate(0, 1.7, 0); g.computeVertexNormals(); leaf.push(g.toNonIndexed()); }
  const inst = (g, m, list, f) => { const o = new THREE.InstancedMesh(g, m, list.length); list.forEach((a, i) => { f(a, i); o.setMatrixAt(i, M); }); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o; };
  const pf = a => M.compose(V.set(a[0], a[1], a[2]), Q.setFromEuler(E.set(0, a[4], 0)), new THREE.Vector3(a[3], a[3], a[3]));
  inst(trunk, new THREE.MeshStandardMaterial({ color: '#8c715a', roughness: 1 }), palms, pf); inst(mergeGeometries(leaf), new THREE.MeshStandardMaterial({ color: '#3f8468', roughness: .8, side: THREE.DoubleSide }), palms, pf);

  // ---------- street lights ----------
  const pole = mergeGeometries([new THREE.BoxGeometry(.06, 1.9, .06).translate(0, .95, 0), new THREE.BoxGeometry(.06, .06, .6).translate(0, 1.9, .2)]);
  inst(pole, mats.steel, lamps, a => M.makeTranslation(a[0], G, a[1])); inst(new THREE.BoxGeometry(.14, .07, .34).translate(0, 1.85, .4), mats.warm, lamps, a => M.makeTranslation(a[0], G, a[1]));
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32); gg.addColorStop(0, '#fff'); gg.addColorStop(.4, '#777'); gg.addColorStop(1, '#000'); gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64);
  const gt = new THREE.CanvasTexture(gc), pool = new THREE.MeshBasicMaterial({ map: gt, color: '#ffa850', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false });
  const po = inst(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), pool, lamps, a => M.makeTranslation(a[0], .53, a[1] + .4)); po.castShadow = po.receiveShadow = false;

  // ---------- traffic ----------
  const carB = new RoundedBoxGeometry(.95, .3, .46, 1, .07).translate(0, .24, 0), carT = new RoundedBoxGeometry(.5, .22, .4, 1, .06).translate(-.04, .46, 0);
  const lanes = [['x', 5.45, 1], ['x', 6.55, -1], ['x', -6.55, 1], ['x', -5.45, -1], ['z', 5.45, 1], ['z', 6.55, -1], ['z', -6.55, 1], ['z', -5.45, -1]];
  const cars = []; for (let i = 0; i < 18; i++) cars.push({ l: lanes[i % 8], o: rnd(), s: .8 + rnd() * .5 });
  const cc = ['#f3f5f9', '#1d2f55', '#4cc4c6', '#d9705a', '#93a3bb', '#e9a14f'];
  const carM = [inst(carB, new THREE.MeshStandardMaterial({ roughness: .35, metalness: .2 }), cars, () => M.identity()), inst(carT, mats.glass, cars, () => M.identity()), inst(new THREE.BoxGeometry(.05, .09, .38).translate(.48, .25, 0), mats.warm, cars, () => M.identity())];
  cars.forEach((_, i) => carM[0].setColorAt(i, C(cc[i % 6])));
  const moveCars = t => { cars.forEach((c, i) => { const L = c.l[0] === 'x' ? 41 : 33, u = ((t * c.s * .05 + c.o) % 1), p = (u - .5) * L * c.l[2], k = Math.min(1, Math.min(u, 1 - u) * 14);
      const ry = c.l[0] === 'x' ? (c.l[2] > 0 ? 0 : Math.PI) : (c.l[2] > 0 ? -Math.PI / 2 : Math.PI / 2); M.compose(V.set(c.l[0] === 'x' ? p : c.l[1], R + .01, c.l[0] === 'x' ? c.l[1] : p), Q.setFromEuler(E.set(0, ry, 0)), new THREE.Vector3(k, k, k)); carM.forEach(m => m.setMatrixAt(i, M)); }); carM.forEach(m => m.instanceMatrix.needsUpdate = true); };

  // ---------- delivery truck + forklift ----------
  const part = (grp, w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, .04), mats[m]); q.position.set(x, y, z); q.castShadow = true; grp.add(q); return q; };
  const truck = new THREE.Group(); part(truck, 2, 1.15, 1.05, -.3, .95, 0, 'white'); part(truck, 2.02, .22, 1.07, -.3, .72, 0, 'aqua'); part(truck, .75, .9, 1, 1.15, .78, 0, 'navy'); part(truck, .1, .36, .84, 1.5, .95, 0, 'glass'); part(truck, 3, .16, .9, .05, .3, 0, 'dark'); part(truck, .05, .14, .84, 1.54, .45, 0, 'warm');
  for (const x of [-.9, 1]) for (const z of [-.45, .45]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .18, 14).rotateX(Math.PI / 2), mats.dark); w.position.set(x, .24, z); truck.add(w); } scene.add(truck);
  const lift = new THREE.Group(); part(lift, .8, .45, .55, -.1, .35, 0, 'amber'); part(lift, .07, 1.5, .5, .38, .8, 0, 'dark'); part(lift, .5, .05, .5, -.1, 1.25, 0, 'dark'); part(lift, .05, .7, .05, -.32, .9, .2, 'dark'); part(lift, .05, .7, .05, -.32, .9, -.2, 'dark'); part(lift, .6, .05, .42, .7, .3, 0, 'steel');
  const hero = new THREE.Mesh(new RoundedBoxGeometry(.62, .56, .6, 1, .05), new THREE.MeshStandardMaterial({ color: '#6fd8d8', emissive: '#35c9c9', emissiveIntensity: .9 })); hero.position.set(.75, .62, 0); lift.add(hero); scene.add(lift);

  // ---------- arcs of light ----------
  const arcPt = k => { const d = DEPTS[k]; return new THREE.Vector3(d.at[0], k === 'branches' ? 7 : d.h - (k === 'owner' ? .3 : .2), d.at[1]); };
  const arcMat = (col, flow) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime, c: { value: C(col) }, o: { value: 1 }, flow: { value: flow } },
    vertexShader: 'varying vec2 vU; void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime,o,flow; uniform vec3 c; varying vec2 vU; void main(){ float h=fract(uTime*.42); float d=h*1.25-vU.x; float tail=d>0.?exp(-d*7.):0.; float dash=step(.45,fract(vU.x*26.-uTime*1.6)); float e=smoothstep(0.,.03,vU.x)*smoothstep(1.,.97,vU.x); gl_FragColor=vec4(mix(c*1.15,vec3(1.8),tail*.8), (mix(.35,.62,dash)+tail)*e*o);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const arc = (a, b, r) => { const A = arcPt(a), B = arcPt(b), mid = A.clone().add(B).multiplyScalar(.5); mid.y = Math.max(A.y, B.y) + A.distanceTo(B) * .3; const q = new THREE.QuadraticBezierCurve3(A, mid, B); const m = new THREE.Mesh(new THREE.TubeGeometry(q, 64, r, 8), arcMat('#35c3c8', 1)); m.userData.curve = q; m.visible = false; m.renderOrder = 3; scene.add(m); return m; };
  const arcs = STEPS.map(([a, b]) => arc(a, b, .13)); const hub = Object.keys(DEPTS).filter(k => k !== 'command').map(k => [k, arc(k, 'command', .075)]);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 14), new THREE.MeshBasicMaterial({ color: C('#b9ffff').multiplyScalar(1.7), toneMapped: false })); scene.add(orb);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#35c3c8', transparent: true, depthWrite: false })); ring.position.y = .56; scene.add(ring);

  const drive = new THREE.CatmullRomCurve3([[1, -6], [2.6, -6], [4.6, -6.1], [5.8, -7.2], [6, -9], [6, -16], [6, -22], [6, -27], [6, -31]].map(([x, z]) => new THREE.Vector3(x, R, z)), false, 'centripetal');
  const forkPath = new THREE.CatmullRomCurve3([[-13.2, -10.2], [-12.6, -8.6], [-11.6, -7.8], [-10.3, -7.5]].map(([x, z]) => new THREE.Vector3(x, G + .1, z)));
  const tan = new THREE.Vector3();

  // ---------- sky, sea, light ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: C('#000') }, mid: { value: C('#000') }, hor: { value: C('#000') }, sunC: { value: C('#fff') }, sun: { value: new THREE.Vector3() }, uNight, uTime },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 top,mid,hor,sunC,sun; uniform float uNight,uTime; varying vec3 d;
      float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(hor,mid,smoothstep(0.,.17,y)); c=mix(c,top,smoothstep(.12,.6,y));
      float s=max(dot(n,normalize(sun)),0.); c+=sunC*(pow(s,2600.)*9.+pow(s,90.)*.3+pow(s,8.)*.2);
      vec3 g=floor(n*240.); float st=step(.9982,h(g)); vec3 f=fract(n*240.)-.5; c+=st*smoothstep(.45,.0,length(f))*smoothstep(.55,1.,uNight)*smoothstep(.04,.3,n.y)*1.5;
      gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  const seaFrag = `uniform vec3 deep,hor,sunC,sun,color; uniform float uTime; uniform sampler2D tDiffuse; varying vec4 vUv; varying vec3 w;
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=fract(sin(vec4(dot(i,vec2(12.98,78.2)),dot(i+vec2(1,0),vec2(12.98,78.2)),dot(i+vec2(0,1),vec2(12.98,78.2)),dot(i+vec2(1,1),vec2(12.98,78.2))))*43758.5);return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
      float wave(vec2 p){return n2(p*.55+uTime*vec2(.35,.22))*.6+n2(p*1.3-uTime*vec2(.3,.5))*.3+n2(p*3.1+uTime*.7)*.13;}
      void main(){ vec3 v=cameraPosition-w; float dist=length(v); v/=dist; float e=.12; float a=wave(w.xz); float fade=1./(1.+dist*.012);
      vec3 n=normalize(vec3((a-wave(w.xz+vec2(e,0.)))*.9*fade,1.,(a-wave(w.xz+vec2(0.,e)))*.9*fade)*vec3(1.,1.,1.));
      float fr=.06+.94*pow(1.-max(dot(n,v),0.),4.);
      #ifdef MIRROR
        vec4 q=vUv; q.xy+=n.xz*q.w*.085; vec3 refl=texture2DProj(tDiffuse,q).rgb;
      #else
        vec3 refl=hor;
      #endif
      vec3 c=mix(deep,refl,clamp(fr*1.25+.1,0.,1.)); vec3 hv=normalize(v+normalize(sun)); vec3 ng=normalize(vec3(n.x*2.2,1.,n.z*2.2)); c+=sunC*pow(max(dot(ng,hv),0.),220.)*2.2;
      c=mix(c,hor,smoothstep(110.,400.,dist)); gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
  const seaShader = { name: 'sea', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, deep: { value: C('#000') }, hor: { value: C('#000') }, sunC: { value: C('#fff') }, sun: { value: new THREE.Vector3() }, uTime: { value: 0 } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 w; void main(){ vUv=textureMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: (quality.mirror ? '#define MIRROR\n' : '') + seaFrag };
  const seaG = new THREE.CircleGeometry(410, 64); let sea;
  if (quality.mirror) sea = new Reflector(seaG, { textureWidth: quality.mirror, textureHeight: quality.mirror, shader: seaShader, multisample: 0, clipBias: .002 });
  else { seaShader.uniforms.textureMatrix.value = new THREE.Matrix4(); sea = new THREE.Mesh(seaG, new THREE.ShaderMaterial(seaShader)); }
  sea.rotation.x = -Math.PI / 2; sea.position.y = -.75; scene.add(sea);

  const sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.setScalar(quality.shadow); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 150 }); sun.shadow.normalBias = .05; sun.shadow.bias = -.0004; sun.shadow.radius = 3; scene.add(sun, sun.target); sun.target.position.set(0, 0, -7);
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1), fill = new THREE.DirectionalLight('#9fc4ff', .5); fill.position.set(30, 20, 40); scene.add(hemi, fill);
  scene.fog = new THREE.Fog('#fff', 70, 330);

  // time of day palette
  const DAY = [
    { top: '#0f2150', mid: '#3d5f9c', hor: '#f08f62', deep: '#152b4e', sunC: '#ffa868', az: 214.5, el: 1.8, sI: 1.6, sky: '#7fa0dc', gnd: '#5a5f7c', hI: 1.5, fI: .75, night: .8 },
    { top: '#4f8fd0', mid: '#8fc0e6', hor: '#bcdaf2', deep: '#1f5f86', sunC: '#ffdfb5', az: 110, el: 26, sI: 3, sky: '#cfe3ff', gnd: '#a08f80', hI: 1.35, fI: .5, night: .04 },
    { top: '#2f80c8', mid: '#8dc3ea', hor: '#e2f0f8', deep: '#12688c', sunC: '#fff4e0', az: 60, el: 52, sI: 2.9, sky: '#d8ebff', gnd: '#a89c8c', hI: 1.35, fI: .4, night: 0 },
    { top: '#4a78b4', mid: '#c3b7bd', hor: '#ffc184', deep: '#28587a', sunC: '#ffb469', az: -32, el: 13, sI: 4, sky: '#c9d3f0', gnd: '#a5806a', hI: 1.15, fI: .5, night: .3 },
    { top: '#1a2a5c', mid: '#5a659c', hor: '#f0946e', deep: '#1b3056', sunC: '#ff9a62', az: 205, el: 1.5, sI: 1.2, sky: '#8597d6', gnd: '#5e546e', hI: 1.35, fI: .7, night: .85 },
    { top: '#081230', mid: '#142a56', hor: '#33507f', deep: '#0c1d3c', sunC: '#a9c4ff', az: 60, el: 42, sI: .95, sky: '#5f7fc4', gnd: '#2b3350', hI: .95, fI: .45, night: 1 },
  ].map(k => ({ ...k, ...Object.fromEntries(['top', 'mid', 'hor', 'deep', 'sunC', 'sky', 'gnd'].map(n => [n, C(k[n])])), dir: new THREE.Vector3().setFromSphericalCoords(1, (90 - k.el) * Math.PI / 180, k.az * Math.PI / 180) }));
  const dir = new THREE.Vector3(); let sunSize = 1;
  const setDay = t => {
    t = Math.max(0, Math.min(5, t)); const i = Math.min(4, Math.floor(t)), f = t - i, a = DAY[i], b = DAY[i + 1], s = sky.material.uniforms, w = sea.material.uniforms, mix = k => a[k] + (b[k] - a[k]) * f;
    for (const k of ['top', 'mid', 'hor']) s[k].value.copy(a[k]).lerp(b[k], f); w.deep.value.copy(a.deep).lerp(b.deep, f); w.hor.value.copy(s.hor.value); scene.fog.color.copy(s.hor.value).lerp(s.mid.value, .35);
    // swing around the horizon rather than through the zenith
    const el = mix('el') * Math.PI / 180, d0 = ((b.az - a.az + 540) % 360) - 180, az = (a.az + d0 * f) * Math.PI / 180; dir.setFromSphericalCoords(1, Math.PI / 2 - el, az); s.sun.value.copy(dir); w.sun.value.copy(dir);
    const moon = t > 4.4 ? .18 : 1; s.sunC.value.copy(a.sunC).lerp(b.sunC, f).multiplyScalar(moon); w.sunC.value.copy(s.sunC.value).multiplyScalar(t > 4.4 ? .9 : .6);
    sun.color.copy(a.sunC).lerp(b.sunC, f); sun.intensity = mix('sI'); sun.position.copy(dir); sun.position.y = Math.max(dir.y, .12); sun.position.normalize().multiplyScalar(70).add(sun.target.position);
    hemi.color.copy(a.sky).lerp(b.sky, f); hemi.groundColor.copy(a.gnd).lerp(b.gnd, f); hemi.intensity = mix('hI') * .62; scene.environmentIntensity = .75; fill.intensity = mix('fI');
    const n = uNight.value = mix('night'); mats.warm.emissiveIntensity = n * 2.6; mats.glow.emissiveIntensity = .2 + n * .75; markA.emissiveIntensity = .15 + n * .85; markW.emissiveIntensity = .05 + n * .6; pool.opacity = n * .34; scr.material.color.setScalar(.84 - .2 * n);
  };

  let cur = -1, t0 = 0;
  const setStep = (i, t) => { if (i === cur) return; cur = i; t0 = t; arcs.forEach((a, k) => a.visible = k === i && i !== 4); drawPhone(i < 0 ? 0 : i); };
  const update = (t, mode, sel, camAz) => { mark.rotation.y = camAz;
    uTime.value = t; sea.material.uniforms.uTime.value = t; moveCars(t);
    ship.position.y = -.15 + Math.sin(t * .6) * .07; ship.rotation.z = Math.sin(t * .5) * .008;
    const k = (Math.sin(t * .35) + 1) / 2, lo = Math.max(0, Math.sin(t * .7 + 1)); trolley.position.x = -26 + k * 6.3; load.position.y = 3.9 + lo * 1.1; cable.scale.y = 5.7 - load.position.y - .4; cable.position.y = (5.8 + load.position.y + .4) / 2;
    mark.position.y = G + 12.75 + Math.sin(t * .8) * .12;
    hub.forEach(([n, m]) => { m.visible = mode === 'explore' && (sel === n || sel === 'command'); });
    const act = mode === 'step' ? cur : -1, age = t - t0;
    if (mode !== 'step') arcs.forEach(a => a.visible = false); else arcs.forEach((a, i) => a.visible = i === cur && i !== 4);
    orb.visible = act >= 0 && act !== 4; if (orb.visible) { const h = (t * .42 % 1) * 1.25; orb.visible = h < 1; orb.position.copy(arcs[act].userData.curve.getPoint(Math.min(1, h))); }
    // forklift loads the truck while picking; the truck crosses to the branch on delivery
    lift.visible = act === 3 || act === 2; { const u = act === 3 ? (age * .2 % 1) : 0, e = Math.min(1, u * 1.35); forkPath.getPointAt(e, lift.position); forkPath.getTangentAt(Math.min(.999, e), tan); lift.rotation.y = Math.atan2(-tan.z, tan.x); }
    { if (act !== 4) { truck.position.set(-9.4, R, -7.5); truck.rotation.y = -.5; truck.scale.setScalar(1); } else { const go = true, u = go ? (age * .125 % 1) : 0, e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); drive.getPointAt(e, truck.position); drive.getTangentAt(e, tan); truck.rotation.y = Math.atan2(-tan.z, tan.x); truck.scale.setScalar(Math.max(.001, Math.min(1, Math.min(u * 14, (1 - u) * 14)))); } }
    const focus = mode === 'explore' ? sel : act >= 0 ? STEPS[act][1] : null; ring.visible = !!focus; if (focus) { const d = DEPTS[focus].at, p = (t * .5) % 1; ring.position.x = d[0]; ring.position.z = d[1]; ring.scale.setScalar(4.6 + p * 2.6); ring.material.opacity = (1 - p) * .9; }
  };
  // picking volumes
  const hit = Object.entries(DEPTS).map(([k, d]) => { const s = { warehouse: [11, 7], procurement: [13, 8], retail: [8.4, 6], crm: [9, 6], finance: [9, 6], branches: [12, 8], owner: [5.4, 5.4], command: [7, 7] }[k]; const m = new THREE.Mesh(new THREE.BoxGeometry(s[0], d.h, s[1])); m.position.set(d.at[0], d.h / 2, d.at[1]); m.updateMatrixWorld(); m.userData.k = k; return m; });
  drawPhone(0);
  const envScene = new THREE.Scene(), envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), sky.material); envScene.add(envSky); let envAt = -9, envRT = null, pm = null;
  const refreshEnv = (gl, t) => { if (Math.abs(t - envAt) < .09) return; envAt = t; pm ||= new THREE.PMREMGenerator(gl); const n = pm.fromScene(envScene, 0, .1, 100); scene.environment = n.texture; envRT?.dispose(); envRT = n; };
  return { refreshEnv, setDay, setStep, update, hit, redrawPhone: () => drawPhone(Math.max(0, cur)), sun, uNight };
}
