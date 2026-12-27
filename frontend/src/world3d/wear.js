/* Clothes of other times for the 3D home, cut from a few shared pieces: a robe whose hem follows the legs, a collar, sleeves, a hat, a beard and things carried.
   The level says who wears what (look.d3.guest.wear); docs/traveller_dress.md says where each comes from.  dress(parts, wear) -> tick() */
import { THREE, clamp, mix, smooth, limb, lathe, roundBox, mat, mesh, paint } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, both = { side: THREE.DoubleSide };

/* the outside of the upper body, to lay cloth on: chest metres, front is +z */
const ROWS = [[0.163, -0.115], [0.17, -0.09], [0.158, 0.02], [0.155, 0.12], [0.17, 0.28], [0.172, 0.36], [0.15, 0.43], [0.085, 0.485], [0.058, 0.52]];
const girth = (y) => { let i = 1; while (i < ROWS.length - 1 && ROWS[i][1] < y) i++; const [a, b] = [ROWS[i - 1], ROWS[i]]; return mix(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]))); };
const on = (x, y, wide, up, back = 1) => { const r = girth(y); return V(x, y, back * (0.68 * Math.sqrt(Math.max(0.0004, r * r - (x / wide) ** 2)) + up)); };
/* a band of cloth from a to b over the chest, or over the back */
function band(a, b, w, wide, m, { up = 0.006, back = 1, w2 = w } = {}) {
  m.side = THREE.DoubleSide; const n = 16, pos = [], ix = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { const t = i / n, s = (j / 4 - 0.5) * mix(w, w2, t), p = on(a[0] + dx * t + nx * s, a[1] + dy * t + ny * s, wide, up, back); pos.push(p.x, p.y, p.z); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const q = i * 5 + j; ix.push(q, q + 1, q + 5, q + 1, q + 6, q + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => (i % 3 ? [] : [pos[i] * 3, pos[i + 1] * 3])), 2)); g.setIndex(ix); g.computeVertexNormals();
  return mesh(g, m);
}

/* the robe below the belt: rings along the two legs, laid again each frame */
const RINGS = 22, SEG = 44;
function skirt(w, m, front) {
  const g = new THREE.BufferGeometry(), P = new Float32Array((RINGS + 1) * (SEG + 1) * 3), uv = [], a = [], b = [];
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SEG; j++) uv.push(j / SEG * 5, i / RINGS * 5);
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const q = i * (SEG + 1) + j, t = ((j + 0.5) / SEG) * TAU, open = front && Math.abs(Math.atan2(Math.sin(t - Math.PI / 2), Math.cos(t - Math.PI / 2))) < front.wide; (open ? b : a).push(q, q + SEG + 1, q + 1, q + 1, q + SEG + 1, q + SEG + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([...a, ...b]); g.addGroup(0, a.length, 0); g.addGroup(a.length, b.length, 1);
  const o = mesh(g, [m, front ? front.m : m]), line = [0, 1].map(() => Array.from({ length: RINGS + 1 }, () => V())), key = Array.from({ length: 5 }, () => V()), d = V(), n = V(), X = V(1, 0, 0), c = V(), s = V(), old = V();
  const top = w.top ?? 0.05, len = w.len ?? 1, flare = w.flare ?? 0.06, folds = w.folds ?? 0.012, waist = w.waist ?? girth(clamp(top, -0.09, 0.4)) + 0.008;
  o.tick = (body, hip, chest, limbs, wide) => {
    const sit = 1 - smooth(0.55, 0.85, hip.position.y);
    limbs.forEach((q, i) => {   /* waist, hip, knee, ankle, measured along the way */
      key[0].set(0, top, 0).applyEuler(chest.rotation).add(chest.position).applyEuler(hip.rotation).add(hip.position); key[1].copy(q.thigh.position); key[2].copy(q.shin.position); key[3].copy(q.foot.position); key[3].z -= 0.045; key[3].y += 0.02; c.addVectors(key[1], key[3]).multiplyScalar(0.5); key[2].lerp(c, (1 - sit) * 0.45);
      let all = 0; const L = [0, 1, 2].map((k) => { const l = key[k].distanceTo(key[k + 1]); all += l; return l; }), first = L[0] / all;
      for (let r = 0; r <= RINGS; r++) { let u = r / RINGS * mix(first, 1, len) * all, k = 0; while (k < 2 && u > L[k]) { u -= L[k]; k++; } line[i][r].lerpVectors(key[k], key[k + 1], L[k] ? u / L[k] : 0); }
      for (let pass = 0; pass < 4; pass++) { old.copy(line[i][0]); for (let r = 1; r < RINGS; r++) { c.copy(line[i][r]); line[i][r].multiplyScalar(2).add(old).add(line[i][r + 1]).multiplyScalar(0.25); old.copy(c); } }
    });
    for (let r = 0; r <= RINGS; r++) {
      const u = r / RINGS, lo = Math.max(0, r - 1), hi = Math.min(RINGS, r + 1); c.addVectors(line[0][r], line[1][r]).multiplyScalar(0.5); d.addVectors(line[0][hi], line[1][hi]).sub(line[0][lo]).sub(line[1][lo]).normalize(); n.crossVectors(d, X).normalize(); s.subVectors(line[1][r], line[0][r]);
      const apart = Math.abs(s.x) / 2, deep = Math.abs(s.dot(n)) / 2, body0 = smooth(0, 0.22, u), R = mix(waist, 0.108, body0) + flare * mix(1, 0.4, sit) * u ** 0.8, D = mix(waist * 0.7, 0.112, body0) + flare * mix(1, 0.3, sit) * u ** 0.8 + sit * 0.03 * smooth(0.2, 0.4, u) * (1 - smooth(0.6, 0.85, u));
      for (let j = 0; j <= SEG; j++) { const t = j / SEG * TAU, f = 1 + Math.cos(t * 9 + 0.6) * folds / 0.12 * smooth(0.1, 0.9, u) * mix(1, 0.5, sit), x = Math.cos(t) * (apart + R * wide) * f, z = Math.sin(t) * (deep + D) * f, k = (r * (SEG + 1) + j) * 3; P[k] = c.x + x; P[k + 1] = Math.max(0.012, c.y + n.y * z); P[k + 2] = c.z + n.z * z; }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal; for (let r = 0; r <= RINGS; r++) { const p = r * (SEG + 1), q = p + SEG; d.set(N.getX(p) + N.getX(q), N.getY(p) + N.getY(q), N.getZ(p) + N.getZ(q)).normalize(); N.setXYZ(p, d.x, d.y, d.z); N.setXYZ(q, d.x, d.y, d.z); } N.needsUpdate = true;
  };
  return o;
}

/* shell of cloth round the head and neck, open in front by gap radians */
const drape = (rows, gap, m, n = 36) => mesh(new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r, y)), n, gap / 2, TAU - gap), m);
/* a cap set back on the head: covers the crown and the back, the face stays free */
const dome = (r, k, tilt, cut, m) => { const o = new THREE.Group(), s = mesh(new THREE.SphereGeometry(1, 40, 24, 0, TAU, 0, Math.PI * cut), m); o.add(s); o.scale.set(r[0] * k, r[1] * k, r[2] * k); o.rotation.x = -tilt; return o; };
/* the frill on the edge of that cap */
const frill = (cut, m, waves = 34) => {
  const g = new THREE.LatheGeometry([[0.98, 0.05], [1.03, -0.03], [1.09, -0.1], [1.13, -0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 272), P = g.attributes.position, R = Math.sin(Math.PI * cut);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), out = clamp((0.05 - P.getY(i)) / 0.22), k = R * (1 + Math.sin(a * waves) * 0.045 * out); P.setXYZ(i, x * k, P.getY(i) + Math.cos(a * waves * 0.5) * 0.02 * out, z * k); }
  g.computeVertexNormals(); return mesh(g, m, [0, Math.cos(Math.PI * cut), 0]);
};
const bow = (m, k = 1) => { const o = new THREE.Group(); for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(1, 14, 10), m, [s * 0.026 * k, 0.002, 0]); l.scale.set(0.026 * k, 0.015 * k, 0.009 * k); l.rotation.z = s * 0.3; const t = mesh(roundBox(0.013 * k, 0.075 * k, 0.004, 0.002, 1), m, [s * 0.013 * k, -0.042 * k, 0], [0, 0, s * 0.2]); o.add(l, t); } o.add(mesh(new THREE.SphereGeometry(0.01 * k, 10, 8), m)); return o; };
/* ribbons from the hat down the cheeks, tied under the chin */
const ties = (r, m) => { const o = new THREE.Group(); for (const s of [-1, 1]) { const p = new THREE.CatmullRomCurve3([V(s * r[0] * 1.08, r[1] * 0.1, 0.02), V(s * r[0] * 0.98, -r[1] * 0.55, 0.045), V(s * r[0] * 0.42, -r[1] * 1.02, 0.07), V(0, -r[1] * 1.12, 0.082)]), t = mesh(new THREE.TubeGeometry(p, 20, 0.0065, 6), m); o.add(t); } const b = bow(m); b.position.set(0, -r[1] * 1.13, 0.094); o.add(b); return o; };

export const HATS = {
  /* black gauze over a round lining, two soft ribbons behind */
  futou(r, c) { const o = new THREE.Group(), m = mat(c || '#33333a', { roughness: 0.6, ...both }), low = dome(r, 1.23, 0.2, 0.47, m); o.add(low); for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(1, 20, 16), m, [s * 0.026, r[1] * 1.02, -0.035]); b.scale.set(0.05, 0.062, 0.058); o.add(b); const p = new THREE.CatmullRomCurve3([V(s * 0.02, 0.02, -r[2] * 1.12), V(s * 0.04, -0.06, -r[2] * 1.3), V(s * 0.052, -0.19, -r[2] * 1.22)]), t = mesh(new THREE.TubeGeometry(p, 14, 0.013, 8), m); t.scale.z = 1; o.add(t); }
    const knot = mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), m, [0, r[1] * 0.42, -0.004], [Math.PI / 2 - 0.2, 0, 0]); knot.scale.set(r[0] * 1.15, r[2] * 1.15, 0.14); o.add(knot, mesh(new THREE.SphereGeometry(0.014, 10, 8), m, [0, 0.03, -r[2] * 1.18])); return o; },
  /* a tall square of black gauze with a lower wall round it, one corner over the brow */
  dongpo(r, c) { const o = new THREE.Group(), m = mat(c || '#34343c', { roughness: 0.7, flatShading: true, ...both }), y = r[1] * 0.36, wall = (R, h, k) => mesh(new THREE.CylinderGeometry(R * k, R, h, 4, 1, false), m, [0, y + h / 2, -0.012]); o.add(wall(0.172, 0.215, 0.95)); const outer = wall(0.187, 0.125, 1.02); o.add(outer); return o; },
  /* the soft flat cap of a tea master */
  chajin(r, c) { const m = mat(c || '#2b2a2c', { map: paint.cloth([3, 3]), ...both }), o = mesh(lathe([[1.05, 0.3], [1.1, 0.36], [1.1, 0.72], [1.06, 0.98], [0.94, 1.08], [0, 1.1]], 36), m, [0, 0, -0.006], [-0.1, 0, 0]); o.scale.set(r[0], r[1], r[2]); return o; },
  /* white linen, frilled round the face */
  cap(r, c, tie) { const o = new THREE.Group(), m = mat(c || '#f7f4ec', { ...both }), d = dome(r, 1.21, 0.64, 0.52, m); d.add(frill(0.52, m)); o.add(d); if (tie) o.add(ties(r, mat(tie))); return o; },
  bonnet(r, c, tie) { const o = new THREE.Group(), m = mat(c || '#4f79ab', { map: paint.cloth([5, 5]), ...both }), t = mat(tie || '#b8402f'), d = dome(r, 1.3, 0.8, 0.5, m); const brim = mesh(new THREE.LatheGeometry([[1, 0], [1.1, -0.2], [1.24, -0.42], [1.3, -0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 48, Math.PI * 0.18, Math.PI * 1.64), m); d.add(brim); const rib = mesh(new THREE.TorusGeometry(1.01, 0.045, 8, 60), t, [0, 0.03, 0], [Math.PI / 2, 0, 0]); d.add(rib); o.add(d, ties(r, t)); const b = bow(t, 1.1); b.position.set(r[0] * 1.12, r[1] * 0.5, -0.02); b.rotation.y = 1.2; o.add(b); return o; },
  /* a cloth over the hair that falls on the shoulders, and a fillet to hold it */
  veil(r, c, tie) { const o = new THREE.Group(), m = mat(c || '#e7d9bd', { map: paint.cloth([5, 5]), ...both }); o.add(dome(r, 1.22, 0.5, 0.52, m)); const f = drape([[0.2, -0.36], [0.186, -0.3], [0.163, -0.22], [0.155, -0.12], [0.158, 0], [0.153, 0.07]], 2.1, m); f.scale.z = 0.98; f.position.z = -0.012; o.add(f); const t = mesh(new THREE.TorusGeometry(1, 0.035, 8, 60), mat(tie || '#c79a3e', { roughness: 0.4, metalness: 0.3 }), [0, r[1] * 0.56, 0], [Math.PI / 2 - 0.16, 0, 0]); t.scale.set(r[0] * 1.13, r[2] * 1.14, 0.5); o.add(t); return o; },
};
export const BEARDS = {
  moustache(r, m) { const o = new THREE.Group(); for (const s of [-1, 1]) { const q = mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 4, 8), m, [s * 0.019, -r[1] * 0.335, r[2] * 0.955], [0, 0, s * 1.2], false); o.add(q); } return o; },
  thin(r, m) { const o = BEARDS.moustache(r, m); const b = mesh(lathe([[0, -0.15], [0.009, -0.12], [0.017, -0.06], [0.021, 0], [0.012, 0.02], [0, 0.022]], 14), m, [0, -r[1] * 0.92, r[2] * 0.72], [-0.12, 0, 0]); b.scale.z = 0.6; o.add(b); return o; },
  full(r, m) { const o = BEARDS.moustache(r, m); const b = mesh(lathe([[0, -0.2], [0.025, -0.18], [0.055, -0.1], [0.08, -0.01], [0.09, 0.05], [0.075, 0.085], [0, 0.09]], 24), m, [0, -r[1] * 0.86, r[2] * 0.42], [-0.16, 0, 0]); b.scale.set(1.05, 1, 0.72); o.add(b); return o; },
};
export const THINGS = {
  /* a sedge hat slung on the back */
  kasa(p) { const m = mat('#cdb27a', { map: paint.stripes('#ffffff', '#e2d3ae', [10, 1]), ...both }); p.chest.add(mesh(new THREE.ConeGeometry(0.25, 0.11, 40, 1, true), m, [0, 0.24, -0.19], [-Math.PI / 2 - 0.1, 0, 0])); },
  /* a bag on a strap across the body */
  satchel(p, wide, c) { const m = mat(c || '#8a6242', { map: paint.cloth([3, 3]) }), b = mesh(roundBox(0.2, 0.15, 0.075, 0.028, 3), m, [-0.17 * wide, -0.1, 0.075], [0, -0.75, 0]); b.add(mesh(roundBox(0.206, 0.07, 0.082, 0.02, 2), mat('#6f4c32'), [0, 0.042, 0])); p.chest.add(b); for (const s of [1, -1]) p.chest.add(band([0.085 * wide, 0.435], [-0.135 * wide, -0.06], 0.026, wide, m, { up: 0.016, back: s })); },
  /* a pilgrim's bag hung from the neck */
  zuda(p, wide, c) { const m = mat(c || '#d9cfb4', { map: paint.cloth([3, 3]) }); for (const s of [1, -1]) p.chest.add(band([s * 0.07, 0.44], [s * 0.06, 0.12], 0.014, wide, m, { up: 0.014 })); p.chest.add(mesh(roundBox(0.17, 0.14, 0.035, 0.014, 2), m, [0, 0.07, 0.135], [0.05, 0, 0])); },
  /* a small oil lamp in the hand, always upright */
  lamp(p) { const o = new THREE.Group(), m = mat('#a8763c', { roughness: 0.4, metalness: 0.5 }), fire = mesh(new THREE.SphereGeometry(0.012, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffd27a' }), [0, 0.052, 0.074], null, false); fire.scale.y = 1.9; o.add(mesh(lathe([[0, 0], [0.026, 0.001], [0.03, 0.006], [0.05, 0.022], [0.046, 0.036], [0.016, 0.042], [0, 0.044]], 20), m), mesh(new THREE.CapsuleGeometry(0.011, 0.04, 4, 8), m, [0, 0.027, 0.056], [1.3, 0, 0]), fire); p.body.add(o); return () => { const h = p.limbs[0].hand.position; o.position.set(h.x, h.y + 0.02, h.z + 0.035); }; },
};
export const COLLARS = {
  /* the left side over the right, a band along the edge */
  cross(p, wide, w, { top, trim, inner }) { const g = (q, s, up, k) => p.chest.add(band([s * 0.062, 0.462], [-s * 0.095 * wide, 0.05], k, wide, q, { up })); g(inner, 1, 0.004, 0.066); p.chest.add(band([-0.062, 0.462], [-0.004, 0.31], 0.066, wide, inner, { up: 0.003, w2: 0.03 })); p.chest.add(band([-0.062, 0.462], [0.0, 0.292], 0.034, wide, trim, { up: 0.007 })); g(trim, 1, 0.011, 0.034); ring(p, trim); },
  /* closed to the neck, fastened at the side */
  round(p, wide, w, { trim, inner }) { ring(p, trim, 0.012); p.chest.add(band([0.05, 0.455], [0.125 * wide, 0.385], 0.012, wide, trim, { up: 0.006 })); },
  /* a turned-down white collar and a row of buttons */
  white(p, wide, w, { inner, trim }) { const c = mesh(lathe([[0.104, -0.036], [0.082, -0.006], [0.06, 0.012], [0.055, 0.02]], 30), inner, [0, 0.462, 0]); c.scale.set(1.12, 1, 0.92); p.chest.add(c); for (let i = 0; i < 5; i++) { const b = on(0, 0.38 - i * 0.07, wide, 0.004); p.chest.add(mesh(new THREE.SphereGeometry(0.0065, 8, 8), trim, [b.x, b.y, b.z])); } },
  /* the low neck of a high-waisted gown under an open pelisse */
  gown(p, wide, w, { inner, trim }) { p.chest.add(band([0, 0.44], [0, w.top ?? 0.2], 0.12, wide, inner, { up: 0.005, w2: 0.09 })); for (const s of [-1, 1]) p.chest.add(band([s * 0.066, 0.45], [s * 0.046, w.top ?? 0.2], 0.022, wide, trim, { up: 0.009 })); ring(p, trim, 0.01); },
  /* a loose robe open at the throat over a white shirt */
  open(p, wide, w, { inner, trim }) { p.chest.add(band([0, 0.46], [0, 0.1], 0.1, wide, inner, { up: 0.004, w2: 0.03 })); for (const s of [-1, 1]) p.chest.add(band([s * 0.06, 0.462], [s * 0.012, 0.02], 0.026, wide, trim, { up: 0.008 })); ring(p, trim, 0.01); },
  /* jacket, waistcoat, stiff collar and tie */
  suit(p, wide, w, { top, inner, trim }) { p.chest.add(band([0, 0.46], [0, 0.17], 0.13, wide, inner, { up: 0.003, w2: 0.012 })); p.chest.add(band([0, 0.445], [0, 0.2], 0.024, wide, trim, { up: 0.007, w2: 0.03 })); const c = mesh(lathe([[0.062, 0], [0.059, 0.036]], 30), inner, [0, 0.462, 0]); p.chest.add(c); for (const s of [-1, 1]) p.chest.add(band([s * 0.075, 0.445], [s * 0.012, 0.15], 0.046, wide, top, { up: 0.01, w2: 0.022 })); for (const y of [0.1, 0.02]) { const b = on(0.012, y, wide, 0.004); p.chest.add(mesh(new THREE.SphereGeometry(0.008, 8, 8), mat('#2a2522'), [b.x, b.y, b.z])); } },
};
const ring = (p, m, k = 0.015) => { const o = mesh(new THREE.TorusGeometry(0.068, k, 10, 36), m, [0, 0.472, -0.004], [Math.PI / 2 + 0.18, 0, 0]); o.scale.set(1.08, 0.92, 1); p.chest.add(o); };

/* p: { body, hip, chest, skull, r, hair, limbs, wide, topM, hairM } */
export function dress(p, w) {
  const cloth = (c, o) => mat(c, { map: paint.cloth([5, 5]), ...both, ...o }), top = p.topM, inner = cloth(w.inner || '#f3efe4'), trim = cloth(w.trim || w.inner || '#e9e2d0'), wide = p.wide, ticks = []; top.side = THREE.DoubleSide;
  if (w.sprig) top.map = paint.sprig(w.sprig, [2, 2]);
  if (w.collar) COLLARS[w.collar](p, wide, w, { top, inner, trim });
  if (w.belt) { const y = w.top ?? 0.05, r = girth(y), b = mesh(lathe([[r + 0.006, -0.024], [r + 0.015, -0.018], [r + 0.015, 0.018], [r + 0.006, 0.024]], 40), cloth(w.belt), [0, y, 0]); b.scale.set(wide * 1.02, 1, 0.71); p.chest.add(b); }
  const s = skirt(w, top, w.front ? { m: cloth(w.front), wide: w.apron ? 0.8 : 0.36 } : null); p.body.add(s); ticks.push(() => s.tick(p.body, p.hip, p.chest, p.limbs, wide));
  /* a leg the robe covers is not drawn; under a shorter one only the calf is */
  if ((w.len ?? 1) > 0.5) for (const q of p.limbs) { q.thigh.visible = false; if ((w.len ?? 1) > 0.9) q.shin.visible = false; else { q.shin.geometry.dispose(); q.shin.geometry = limb(0.05, 0.043, 0.19); q.shin.geometry.translate(0, 0.22, 0); } }
  if (w.sleeve > 0) for (const q of p.limbs) { const k = w.sleeve, e = mesh(lathe([[0.046, 0.0], [0.052 + k * 0.2, 0.09], [0.05 + k * 0.6, 0.19], [0.046 + k, 0.262], [0.04 + k, 0.262], [0.04, 0.2]], 24), top, [0, -0.012, k * 0.62]); e.scale.set(0.62, 1, 1.12); q.fore.add(e); }
  if (w.cuff) for (const q of p.limbs) q.fore.add(mesh(lathe([[0.037, 0.185], [0.044, 0.19], [0.042, 0.232], [0.034, 0.236]], 18), inner));
  if (['futou', 'cap', 'bonnet', 'veil'].includes(w.hat)) p.hair.scale.setScalar(0.94);   /* hair lies flat under a close hat */
  if (w.hat) p.skull.add(HATS[w.hat](p.r, w.hat_color, w.tie));
  if (w.curls) for (let i = -3; i <= 3; i++) if (i) { const x = i * 0.027, y = p.r[1] * 0.56 - Math.abs(i) * 0.011, z = p.r[2] * Math.sqrt(Math.max(0, 1 - (x / p.r[0]) ** 2 - (y / p.r[1]) ** 2)); p.skull.add(mesh(new THREE.TorusGeometry(0.0115, 0.0068, 8, 14), p.hairM, [x, y, z + 0.006], [0, x * 6, 0])); }
  if (w.flow) { const f = drape([[0.075, -0.225], [0.112, -0.215], [0.13, -0.18], [0.136, -0.1], [0.139, 0], [0.13, 0.06]], 2.6, p.hairM); p.hairM.side = THREE.DoubleSide; f.position.z = -0.01; p.skull.add(f); }
  if (w.beard) p.skull.add(BEARDS[w.beard](p.r, p.hairM));
  for (const k of w.carry || []) { const t = THINGS[k](p, wide); if (t) ticks.push(t); }
  return () => { for (const t of ticks) t(); };
}
