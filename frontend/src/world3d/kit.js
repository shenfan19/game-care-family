/* Shapes, cloth and paint for the 3D home. Knows nothing about the game. Metres, +y up. */
import * as THREE from '../../vendor/three.module.min.js';
export { THREE };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a || 1e-6)); return t * t * (3 - 2 * t); };
export const turnTo = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

/* a box with round edges */
export function roundBox(w, h, d, r = 0.02, s = 2) {
  const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, half = 0.5 / n, p = new THREE.Vector3(), q = new THREE.Vector3();
  r = Math.min(r, w / 2, h / 2, d / 2); const b = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i); q.set(p.x - Math.sign(p.x) * half, p.y - Math.sign(p.y) * half, p.z - Math.sign(p.z) * half).normalize();
    P.setXYZ(i, b.x * Math.sign(p.x) + q.x * r, b.y * Math.sign(p.y) + q.y * r, b.z * Math.sign(p.z) + q.z * r); N.setXYZ(i, q.x, q.y, q.z);
  }
  return g;
}
/* a round limb along +y from 0 to l, r0 thick below and r1 above */
export function limb(r0, r1, l, n = 14) {
  const pts = []; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r1), l + Math.sin(a) * r1)); }
  return new THREE.LatheGeometry(pts, n);
}
export const lathe = (rows, n = 28) => new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r, y)), n);

/* paint: small canvases, drawn once */
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cache = {};
function canvas(key, w, h, draw, repeat = [1, 1]) {
  if (!cache[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); cache[key] = c; }
  const t = new THREE.CanvasTexture(cache[key]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
}
const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '60,40,25'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
export const paint = {
  planks: (rep) => canvas('planks', 1024, 1024, (g, w, h) => {
    const rows = 8, tone = ['#c99f72', '#d1a97d', '#c4986a', '#d6b086', '#cba377'];
    for (let r = 0; r < rows; r++) {
      const y = r * h / rows, H = h / rows; let x = -rnd() * 300;
      while (x < w) {
        const L = 380 + rnd() * 260; g.fillStyle = tone[Math.floor(rnd() * tone.length)]; g.fillRect(x, y, L, H);
        g.save(); g.beginPath(); g.rect(x, y, L, H); g.clip();
        for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(110,70,35,${0.05 + rnd() * 0.1})`; g.lineWidth = 1 + rnd() * 1.5; const k = y + rnd() * H, b = rnd() * 9 - 4; g.beginPath(); g.moveTo(x, k); g.bezierCurveTo(x + L * 0.3, k + b, x + L * 0.6, k - b, x + L, k + b * 0.5); g.stroke(); }
        g.restore(); g.fillStyle = 'rgba(80,48,24,.42)'; g.fillRect(x, y, 2, H); x += L;
      }
      g.fillStyle = 'rgba(80,48,24,.42)'; g.fillRect(0, y, w, 2);
    }
  }, rep),
  cloth: (rep) => canvas('cloth', 128, 128, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(0,0,0,${((x + y) / 4) % 2 ? 0.075 : 0.02 + rnd() * 0.03})`; g.fillRect(x, y, 4, 4); } }, rep),
  wood: (rep) => canvas('wood', 256, 256, (g, w, h) => { g.fillStyle = '#f2ece4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const y = rnd() * h, b = rnd() * 12 - 6; g.strokeStyle = `rgba(90,55,25,${0.04 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + b, w * 0.7, y - b, w, y); g.stroke(); } }, rep),
  wall: () => canvas('wall', 256, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#f0ece6'); d.addColorStop(0.25, '#ffffff'); d.addColorStop(0.86, '#fbf8f4'); d.addColorStop(1, '#cfc4b8'); g.fillStyle = d; g.fillRect(0, 0, w, h); }),
  tiles: (rep) => canvas('tiles', 256, 256, (g, w, h) => { g.fillStyle = '#d5d9d4'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = -1; x < 2; x++) { g.fillStyle = ['#f7f8f4', '#f1f4ef', '#fbfbf8'][Math.floor(rnd() * 3)]; g.fillRect(x * 128 + (y % 2) * 64 + 2, y * 64 + 2, 124, 60); } }, rep),
  rug: (tone = ['#c98a70', '#8fa595', '#d9ab84']) => canvas('rug' + tone, 512, 512, (g, w, h) => {
    g.fillStyle = '#e9dcc8'; g.fillRect(0, 0, w, h); for (const [k, c] of [[226, tone[0]], [206, '#e9dcc8'], [150, tone[1]], [136, '#e9dcc8'], [72, tone[2]]]) { g.fillStyle = c; g.beginPath(); g.arc(w / 2, h / 2, k, 0, 7); g.fill(); }
    for (let i = 0; i < 9000; i++) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '255,250,240' : '80,55,40'},${rnd() * 0.13})`; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 5 - 2, y + rnd() * 5 - 2); g.stroke(); }
  }),
  stripes: (a, b, rep) => canvas('st' + a + b, 128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 11, h); }, rep),
  /* a woven leaf, scattered; white ground, the cloth gives the colour */
  sprig: (c, rep) => canvas('sprig' + c, 256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = c; for (let i = 0; i < 8; i++) { const x = (i % 4) * 64 + (i > 3 ? 48 : 16), y = i > 3 ? 180 : 52; g.save(); g.translate(x, y); g.rotate(i * 0.9); for (const [a, b, r] of [[0, -14, 7], [-7, -5, 6], [7, -5, 6], [-6, 6, 5], [6, 6, 5], [0, 2, 7]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.fillRect(-1.5, 8, 3, 13); g.restore(); } }, rep),
  shade: () => canvas('shade', 128, 128, (g, w, h) => { const d = g.createRadialGradient(64, 64, 8, 64, 64, 64); d.addColorStop(0, 'rgba(48,28,16,.62)'); d.addColorStop(0.55, 'rgba(48,28,16,.32)'); d.addColorStop(1, 'rgba(48,28,16,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }),
  view: (kind = 'city') => canvas('view' + kind, 256, 256, (g, w, h) => {   /* what the windows show */
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#bfe0f4'); d.addColorStop(0.62, '#f3f7f4'); d.addColorStop(1, '#e7eedd'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    if (kind === 'snow') {
      g.fillStyle = 'rgba(214,224,234,.8)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = i * 70 - 14, k = 70 + rnd() * 24; g.fillStyle = '#c3a48c'; g.fillRect(x, h - k, 52, k); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 9, h - k + 4); g.lineTo(x + 26, h - k - 24); g.lineTo(x + 61, h - k + 4); g.fill(); g.fillStyle = '#f3d28a'; g.fillRect(x + 18, h - k + 20, 14, 16); }
      g.fillStyle = '#ffffff'; g.fillRect(0, h - 26, w, 26); for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 2, 0, 7); g.fill(); } return;
    }
    if (kind === 'yard') {
      g.fillStyle = '#a9c98f'; g.fillRect(0, h * 0.72, w, h); g.fillStyle = '#9cc7d8'; g.fillRect(0, h * 0.74, w, 13); for (let i = 0; i < 7; i++) { const x = i * 42 + rnd() * 16, y = h * (0.5 + rnd() * 0.12); g.fillStyle = '#8a6a4c'; g.fillRect(x - 3, y, 6, h * 0.36); g.fillStyle = ['#6f9d63', '#83ad6c', '#5d8c5b'][i % 3]; for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(x + rnd() * 40 - 20, y + rnd() * 34 - 24, 16 + rnd() * 9, 0, 7); g.fill(); } } return;
    }
    for (let i = 0; i < 46; i++) { const x = rnd() * w, r = 16 + rnd() * 26; g.fillStyle = ['rgba(140,175,130,.5)', 'rgba(165,195,145,.5)', 'rgba(118,158,122,.45)'][i % 3]; g.beginPath(); g.arc(x, h * 0.94 - rnd() * 46, r, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(214,190,168,.75)'; const x = i * 58 - 10, k = 60 + rnd() * 50; g.fillRect(x, h - k, 34, k); g.fillStyle = 'rgba(150,130,120,.5)'; for (let j = 0; j < 4; j++) g.fillRect(x + 6 + (j % 2) * 14, h - k + 10 + Math.floor(j / 2) * 18, 8, 9); }
  }),
  picture: (n) => canvas('pic' + n, 128, 160, (g, w, h) => {
    g.fillStyle = ['#efe3d0', '#dfe7e2'][n % 2]; g.fillRect(0, 0, w, h); g.fillStyle = '#d98d66'; g.beginPath(); g.arc(w * 0.62, h * 0.32, 20, 0, 7); g.fill();
    g.fillStyle = '#86a08d'; g.beginPath(); g.moveTo(0, h * 0.7); g.quadraticCurveTo(w * 0.3, h * 0.42, w * 0.6, h * 0.66); g.quadraticCurveTo(w * 0.85, h * 0.52, w, h * 0.62); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#5f7d6f'; g.beginPath(); g.moveTo(0, h * 0.86); g.quadraticCurveTo(w * 0.5, h * 0.66, w, h * 0.84); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  }),
};
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });
export function mesh(geo, material, [x, y, z] = [0, 0, 0], rot = null, cast = true) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); m.castShadow = cast; m.receiveShadow = true; return m;
}
/* joins the still shapes under root that look alike into one each. Anything with userData.live, and all below it, stays as it is */
export function bake(root) {
  root.updateWorldMatrix(true, true); const home = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), sets = new Map(), gone = [];
  const sign = (o) => { const m = o.material, t = m.map; return [m.userData.live ? m.uuid : [m.type, m.color.getHex(), m.roughness, m.metalness, m.side, m.opacity, m.transparent, m.emissive && m.emissive.getHex(), t && t.image && (t.image.key = t.image.key || THREE.MathUtils.generateUUID()), t && t.repeat.x, t && t.repeat.y].join(), o.castShadow, o.receiveShadow, o.renderOrder, o.userData.at, o.userData.floor].join('|'); };
  (function walk(o) { if (o.userData.live) return; if (o.isMesh) { const k = sign(o); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); } o.children.forEach(walk); })(root);
  for (const list of sets.values()) {
    const geos = list.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return g.applyMatrix4(M.multiplyMatrices(home, o.matrixWorld)); }), n = geos.reduce((s, g) => s + g.attributes.position.count, 0), all = new THREE.BufferGeometry();
    for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * w); let at = 0; for (const g of geos) { a.set(g.attributes[k].array, at); at += g.attributes[k].array.length; } all.setAttribute(k, new THREE.BufferAttribute(a, w)); }
    const first = list[0], m = new THREE.Mesh(all, first.material); m.castShadow = first.castShadow; m.receiveShadow = first.receiveShadow; m.renderOrder = first.renderOrder; m.userData = { at: first.userData.at, floor: first.userData.floor }; gone.push(...list); root.add(m);
  }
  for (const o of gone) { o.removeFromParent(); o.geometry.dispose(); }
}
export function dispose(root) {
  root.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } });
}
