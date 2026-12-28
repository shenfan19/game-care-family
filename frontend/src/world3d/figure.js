/* People for the 3D home: a body cut from round shapes, two-bone arms and legs, and a walk whose steps follow the metres walked.
   figure(look), look.height in metres -> { root, height, eye, pose(name), tick(dt, moved, mood), headAt(v), firstPerson(on) }.  swaddle(look) -> the baby in a blanket. */
import { THREE, clamp, mix, smooth, limb, lathe, roundBox, mat, mesh, paint } from './kit.js';
import { dress } from './wear.js';
const HAIR = { black: '#2b2422', brown: '#5a3d2b', grey: '#b9b4ae', gray: '#b9b4ae', white: '#e4e0da', auburn: '#8a4a2f' };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* the size of an adult of 1.72 m; other people scale it */
const J = { hip: 0.9, hipX: 0.092, thigh: 0.42, shin: 0.41, ankle: 0.075, chest: 0.12, shoulder: 0.45, upper: 0.265, fore: 0.24, neck: 0.55 };
/* a pose: hands and feet as [side, up, forward] from the floor under the body; hip height and shift; lean, neck. wave(t) adds the motion of the work */
const R = (x, y, z) => [-x, y, z], L = (x, y, z) => [x, y, z];
const SEAT = { hip: 0.5, back: 0, feet: [R(0.11, 0, 0.44), L(0.11, 0, 0.44)] };
export const POSES = {
  stand: { hands: [R(0.235, 0.83, 0.05), L(0.235, 0.83, 0.05)] },
  cradle: { hands: [R(0.13, 1.08, 0.27), L(0.17, 1.15, 0.24)], neck: 0.38, wave: (t, o) => { o.side = Math.sin(t * 2.1) * 0.05; o.shift = Math.sin(t * 2.1) * 0.035; o.dip = Math.abs(Math.sin(t * 2.1)) * 0.02; } },
  feed: { ...SEAT, lean: -0.06, hands: [R(0.05, 0.86, 0.36), L(0.2, 0.75, 0.24)], neck: 0.42, wave: (t, o) => { o.hands[0][1] += Math.sin(t * 2.6) * 0.012; o.dip = Math.sin(t * 1.4) * 0.006; } },
  change: { lean: 0.3, hands: [R(0.13, 0.98, 0.42), L(0.13, 0.98, 0.42)], neck: 0.36, wave: (t, o) => { o.hands[0][0] += Math.sin(t * 8) * 0.06; o.hands[0][1] += Math.max(0, Math.cos(t * 8)) * 0.07; o.hands[1][0] += Math.sin(t * 8 + 1.7) * 0.06; o.hands[1][1] += Math.max(0, Math.cos(t * 8 + 1.7)) * 0.07; } },
  cook: { lean: 0.1, hands: [R(0.1, 1.08, 0.42), L(0.22, 1.0, 0.36)], neck: 0.32, wave: (t, o) => { o.hands[0][0] += Math.cos(t * 6) * 0.05; o.hands[0][2] += Math.sin(t * 6) * 0.05; o.twist = Math.sin(t * 6) * 0.04; } },
  wash: { lean: 0.22, hands: [R(0.1, 0.98, 0.4), L(0.1, 0.98, 0.4)], neck: 0.36, wave: (t, o) => { const k = Math.sin(t * 9); o.hands[0][2] += k * 0.05; o.hands[1][2] -= k * 0.05; o.hands[0][1] += k * 0.02; } },
  give: { lean: 0.24, hands: [R(0.05, 1.0, 0.52), L(0.24, 0.9, 0.18)], neck: 0.2, wave: (t, o) => { o.hands[0][1] += Math.sin(t * 3) * 0.015; } },
  tend: { hip: 0.5, back: 0.02, lean: 0.26, feet: [R(0.12, 0.02, -0.4), L(0.12, 0, 0.22)], hands: [R(0.09, 0.78, 0.46), L(0.13, 0.74, 0.44)], neck: 0.25, wave: (t, o) => { o.hands[0][0] += Math.sin(t * 5) * 0.03; } },
  beside: { ...SEAT, lean: 0.14, hands: [R(0.05, 0.72, 0.5), L(0.13, 0.62, 0.32)], neck: 0.02, wave: (t, o) => { o.nod = Math.sin(t * 1.6) * 0.05; } },
  sit: { ...SEAT, hands: [R(0.11, 0.62, 0.28), L(0.11, 0.62, 0.28)], neck: 0.08 },
  type: { ...SEAT, lean: 0.12, hands: [R(0.1, 0.81, 0.45), L(0.1, 0.81, 0.45)], neck: 0.2, wave: (t, o) => { o.hands[0][1] += Math.max(0, Math.sin(t * 17)) * 0.022; o.hands[1][1] += Math.max(0, Math.sin(t * 15 + 2)) * 0.022; } },
  fix: { lean: 0.06, hands: [R(0.12, 1.3, 0.4), L(0.18, 1.12, 0.36)], neck: -0.12, wave: (t, o) => { o.hands[0][1] += Math.sin(t * 7) * 0.05; } },
  bed: { hip: 0.09, back: 0, lean: -0.42, feet: [R(0.1, 0.03, 0.8), L(0.1, 0.03, 0.8)], hands: [R(0.13, 0.27, 0.3), L(0.13, 0.27, 0.3)], neck: 0.3 },
  help: { lean: 0.16, hands: [R(0.08, 0.98, 0.42), L(0.16, 0.94, 0.36)], neck: 0.22, wave: (t, o) => { o.nod = Math.sin(t * 1.8) * 0.04; } },
  teach: { lean: 0.34, hands: [R(0.02, 0.86, 0.5), L(0.24, 0.84, 0.2)], neck: 0.24, wave: (t, o) => { o.hands[0][0] += Math.sin(t * 2.2) * 0.07; } },
  squat: { hip: 0.46, back: -0.06, lean: 0.24, feet: [R(0.14, 0, 0.1), L(0.14, 0, -0.04)], hands: [R(0.14, 0.52, 0.4), L(0.14, 0.52, 0.4)], neck: 0.0, wave: (t, o) => { const k = Math.sin(t * 2.6); o.hands[0][1] += Math.max(0, k) * 0.12; o.hands[1][1] += Math.max(0, k) * 0.12; } },
  cheer: { hands: [R(0.24, 1.2, 0.2), L(0.24, 1.2, 0.2)], neck: -0.05, wave: (t, o) => { const k = Math.abs(Math.sin(t * 5.2)); o.dip = 0.05 - k * 0.05; o.hands[0][1] += k * 0.22; o.hands[1][1] += k * 0.22; } },
  stretch: { hands: [R(0.16, 1.72, 0.06), L(0.16, 1.72, 0.06)], neck: -0.1, wave: (t, o) => { const k = Math.sin(t * 1.3); o.side = k * 0.2; o.shift = -k * 0.03; o.hands[0][0] += -k * 0.24; o.hands[1][0] += -k * 0.24; } },
  hang: { hands: [R(0.16, 1.06, 0.42), L(0.16, 1.06, 0.42)], lean: 0.1, neck: 0.2, wave: (t, o) => { const k = Math.sin(t * 3); o.hands[0][1] += k * 0.07; o.hands[1][1] += k * 0.07; o.twist = Math.sin(t * 1.5) * 0.12; } },
  /* an arm for somebody who walks beside; the hands stay while the feet go */
  armL: { keep: true, hands: [R(0.2, 0.86, 0.1), L(0.33, 0.94, 0.1)], neck: 0.1 }, armR: { keep: true, hands: [R(0.33, 0.94, 0.1), L(0.2, 0.86, 0.1)], neck: 0.1 }, slow: { keep: true, lean: 0.2, hands: [R(0.27, 0.86, 0.12), L(0.27, 0.86, 0.12)], neck: 0.14 },
  lie: { hands: [R(0.12, 1.1, 0.13), L(0.25, 0.86, 0.02)], neck: 0, lids: 1 },
};

function hairShape(r, style) {
  const g = new THREE.SphereGeometry(1, 64, 48), P = g.attributes.position, v = V();
  const low = style === 'short' ? -0.1 : style === 'bun' ? -0.18 : -0.5, brow = style === 'short' ? 0.5 : 0.56;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const front = smooth(0.12, 0.34, v.z - Math.max(0, Math.abs(v.x) - 0.72) * 0.5);
    const line = mix(low - smooth(0.05, -0.5, v.z) * (style === 'short' ? 0.55 : 0.35), brow + Math.sin(v.x * 3.1 + 0.8) * 0.09, front), on = smooth(line - 0.07, line + 0.07, v.y);
    const k = mix(0.9, 1.1 + Math.sin(v.x * 21 + v.y * 5) * 0.008 + (v.y > 0.5 ? 0.03 : 0), on); P.setXYZ(i, v.x * r[0] * k, v.y * r[1] * k, v.z * r[2] * k);
  }
  g.computeVertexNormals(); return g;
}
function face(head, r, { old, kid, lash }) {
  const eyes = [], ink = mat('#2a2020', { roughness: 0.35 }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), brow = mat(old ? '#aaa39b' : '#3a2c26'), k = kid ? 1.2 : 1;
  const on = (x, y) => r[2] * Math.sqrt(Math.max(0, 1 - (x / r[0]) ** 2 - (y / r[1]) ** 2));
  for (const s of [-1, 1]) {
    const x = s * r[0] * 0.38, y = -r[1] * 0.03, e = new THREE.Group(); e.position.set(x, y, on(x, y) - 0.002);
    const ball = mesh(new THREE.SphereGeometry(1, 14, 12), ink, [0, 0, 0], null, false); ball.scale.set(r[0] * 0.105 * k, r[1] * 0.145 * k, 0.007);
    const glint = mesh(new THREE.SphereGeometry(r[0] * 0.032 * k, 8, 8), white, [r[0] * 0.035, r[1] * 0.055, 0.006], null, false); e.add(ball, glint);
    if (lash) { const l = mesh(new THREE.CapsuleGeometry(0.0022, r[0] * 0.15, 3, 6), ink, [s * r[0] * 0.05, r[1] * 0.14, 0.001], [0, 0, Math.PI / 2 - s * 0.35], false); e.add(l); }
    head.add(e); eyes.push(e);
    const by = r[1] * 0.27, b = mesh(new THREE.CapsuleGeometry(0.0042, r[0] * 0.2, 3, 8), brow, [x, by, on(x, by) + 0.001], [0, 0, Math.PI / 2 - s * 0.1], false); head.add(b); eyes.push(b);
    const cx = s * r[0] * 0.56, cy = -r[1] * 0.3, c = mesh(new THREE.CircleGeometry(r[0] * 0.17, 18), new THREE.MeshBasicMaterial({ color: '#ec8f7a', transparent: true, opacity: 0.3, depthWrite: false }), [cx, cy, on(cx, cy) + 0.003], [0.26, s * 0.62, 0], false); c.receiveShadow = false; head.add(c);
  }
  const my = -r[1] * 0.42, smile = mesh(new THREE.TorusGeometry(r[0] * 0.17, 0.0036, 6, 16, Math.PI * 0.72), mat('#a4504a'), [0, my + r[1] * 0.12, on(0, my) - 0.002], [-0.12, 0, Math.PI * 1.14], false); head.add(smile);
  return { eyes: [eyes[0], eyes[2]], brows: [eyes[1], eyes[3]], smile };
}
/* the two bones between a and b; pole: where the joint points */
const d = V(), side = V(), UP = V(0, 1, 0), mid = V(), end = V();
function bend(m1, m2, a, b, l1, l2, pole) {
  d.copy(b).sub(a); const l = clamp(d.length(), Math.abs(l1 - l2) + 0.01, (l1 + l2) * 0.999); d.normalize(); end.copy(a).addScaledVector(d, l);
  side.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); const k = (l1 * l1 - l2 * l2 + l * l) / (2 * l); mid.copy(a).addScaledVector(d, k).addScaledVector(side, Math.sqrt(Math.max(0, l1 * l1 - k * k)));
  m1.position.copy(a); m1.quaternion.setFromUnitVectors(UP, d.copy(mid).sub(a).normalize()); m2.position.copy(mid); m2.quaternion.setFromUnitVectors(UP, d.copy(end).sub(mid).normalize()); return end;
}

export function figure({ age = 33, she = false, hair = 'black', hairStyle, top = '#4d6b63', bottom, skin = '#f0c8a4', apron = null, wear = null, belly = false, glasses = false, beard = false, height } = {}) {
  const old = age >= 60, kid = age < 13, h = height || 1.72, S = h / 1.72, root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(S);
  const skinM = mat(skin, { roughness: 0.62 }), topM = mat(top, { map: paint.cloth([5, 5]) }), legM = mat(bottom || (she ? '#c9b3a4' : '#6d7a90'), { map: paint.cloth([4, 4]) }), hairM = mat(HAIR[hair] || hair, { roughness: 0.55 }), shoeM = mat((wear && wear.shoe) || (she ? '#e3c2b4' : '#8a7a6c')), sleeves = old || !she || !!wear;
  const wide = she ? 0.9 : 1, hipG = new THREE.Group(), chest = new THREE.Group(), head = new THREE.Group(); body.add(hipG); hipG.add(chest); chest.add(head); chest.position.y = J.chest; head.position.y = J.neck;
  const seat = mesh(lathe([[0, -0.1], [0.1, -0.095], [0.148, -0.05], [0.15, 0.02], [0.13, 0.08], [0.1, 0.1]]), legM); seat.scale.set(she ? 1.03 : 0.98, 1, 0.74); hipG.add(seat);
  const torso = mesh(lathe([[0.1, -0.12], [0.163, -0.115], [0.17, -0.09], [0.158, 0.02], [0.155, 0.12], [0.17, 0.28], [0.172, 0.36], [0.15, 0.43], [0.085, 0.485], [0.058, 0.5], [0.05, 0.49]]), topM); torso.scale.set(wide, 1, 0.68); chest.add(torso);
  if (belly) { const b = mesh(new THREE.SphereGeometry(1, 28, 22), topM, [0, 0.03, 0.085]); b.scale.set(0.138, 0.165, 0.135); chest.add(b); }
  if (apron) { const a = mesh(lathe([[0.176, -0.2], [0.172, -0.05], [0.166, 0.1], [0.17, 0.24]], 28), mat(apron, { side: THREE.DoubleSide, map: paint.cloth([4, 4]) })); a.geometry = new THREE.LatheGeometry([[0.186, -0.24], [0.178, -0.05], [0.168, 0.1], [0.178, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)), 16, -1.05, 2.1); a.scale.set(wide * 1.02, 1, 0.72); chest.add(a); }
  chest.add(mesh(limb(0.05, 0.046, 0.1), skinM, [0, 0.46, 0]));
  const r = kid ? [0.142, 0.15, 0.142] : [0.128, 0.152, 0.134], skull = mesh(new THREE.SphereGeometry(1, 32, 26), skinM, [0, 0.15, 0.012]);
  { const P = skull.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), jaw = y < 0 ? 1 + y * 0.17 : 1; P.setXYZ(i, P.getX(i) * r[0] * jaw, y * r[1], P.getZ(i) * r[2] * (y < 0 ? 1 + y * 0.04 : 1)); } skull.geometry.computeVertexNormals(); }
  head.add(skull); const f = face(skull, r, { old, kid, lash: she });
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.026, 12, 10), skinM, [s * r[0] * 0.98, -0.012, -0.004]); e.scale.set(0.5, 1, 0.75); skull.add(e); }
  skull.add(mesh(new THREE.SphereGeometry(0.0125, 10, 8), skinM, [0, -0.028, r[2] * 0.985]));
  const style = hairStyle || (she ? (old ? 'bun' : 'long') : 'short'), cap = mesh(hairShape(r, style === 'up' ? 'bun' : style), hairM); if (style !== 'bald') skull.add(cap);
  if (style === 'bun') skull.add(mesh(new THREE.SphereGeometry(0.058, 16, 12), hairM, [0, 0.085, -0.15]));
  if (style === 'curly') { const g = new THREE.SphereGeometry(1, 10, 8); for (let i = 0; i < 70; i++) { const a = i * 2.39996, y = 1 - (i + 0.5) / 70 * 1.25, q = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.sin(a) * q; if (z > 0.35 && y < 0.55) continue; const m = mesh(g, hairM, [Math.cos(a) * q * r[0] * 1.08, y * r[1] * 1.08, z * r[2] * 1.08]); m.scale.setScalar(0.034 + (i % 3) * 0.004); skull.add(m); } }
  if (beard) { const g = new THREE.SphereGeometry(1, 40, 28), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), on = z > -0.15 && y < -0.32 - 0.12 * (1 - Math.abs(x)) + Math.max(0, Math.abs(x) - 0.62) * 0.9 && !(Math.abs(x) < 0.2 && y > -0.5), k = on ? 1.075 : 0.9, jaw = y < 0 ? 1 + y * 0.17 : 1; P.setXYZ(i, x * r[0] * jaw * k, y * r[1] * k, z * r[2] * k); } g.computeVertexNormals(); skull.add(mesh(g, hairM)); }
  if (glasses) { const m = mat('#3e3a36', { roughness: 0.35 }), box = glasses === 'square', y = -r[1] * 0.03, x = r[0] * 0.38, z = r[2] * 0.985; for (const s of [-1, 1]) { const o = mesh(new THREE.TorusGeometry(r[0] * (box ? 0.34 : 0.27), 0.0032, 6, box ? 4 : 26), m, [s * x, y, z], [0, s * 0.28, 0], false); if (box) { o.geometry.rotateZ(Math.PI / 4); o.scale.y = 0.8; } skull.add(o, mesh(new THREE.CylinderGeometry(0.0026, 0.0026, r[2] * 0.95, 5), m, [s * r[0] * 0.92, y + 0.006, r[2] * 0.4], [Math.PI / 2, 0, s * 0.12], false)); } skull.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, r[0] * 0.24, 5), m, [0, y + 0.004, z + 0.006], [0, 0, Math.PI / 2], false)); }
  if (style === 'long' || style === 'ponytail') { const t = mesh(lathe([[0, -0.25], [0.022, -0.23], [0.042, -0.14], [0.046, -0.05], [0.03, 0.03], [0, 0.05]], 14), hairM, [0, -0.09, -0.148], [0.12, 0, 0]); skull.add(t, mesh(new THREE.TorusGeometry(0.03, 0.01, 8, 16), mat('#d98d66'), [0, -0.062, -0.146], [Math.PI / 2, 0, 0])); }
  const limbs = [-1, 1].map((s) => {
    const o = { s, upper: mesh(limb(0.05 * wide + 0.003, 0.041, J.upper), topM), fore: mesh(limb(0.043, 0.031, J.fore), sleeves ? topM : skinM), hand: new THREE.Group(), thigh: mesh(limb(0.082, 0.06, J.thigh), legM), shin: mesh(limb(0.06, 0.043, J.shin), legM), foot: mesh(roundBox(0.094, 0.07, 0.235, 0.034, 3), shoeM) };
    o.hand.add(mesh(new THREE.SphereGeometry(0.037, 14, 12), skinM, [0, 0.03, 0]), mesh(limb(0.012, 0.011, 0.035, 8), skinM, [-s * 0.022, 0.022, 0.016], [0.5, 0, s * 0.7])); o.hand.children[0].scale.set(0.82, 1.2, 0.62);
    if (!sleeves) o.upper.add(mesh(lathe([[0.045, 0.19], [0.05, 0.2], [0.05, 0.255], [0.044, 0.268]], 14), topM));
    body.add(o.upper, o.fore, o.hand, o.thigh, o.shin, o.foot); return o;
  });
  const drapes = wear ? dress({ body, hip: hipG, chest, skull, r, hair: cap, limbs, wide, topM, hairM }, wear) : null;
  root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });

  /* what the body holds now eases toward what the pose asks for */
  const flat = (p) => ({ hip: p.hip ?? J.hip + 0.0, back: p.back ?? 0, lean: p.lean ?? 0.02, neck: p.neck ?? 0.04, lids: p.lids ?? 0, side: 0, shift: 0, dip: 0, twist: 0, nod: 0, hands: p.hands.map((q) => q.slice()), feet: (p.feet || [R(0.1, 0, 0.02), L(0.1, 0, 0.02)]).map((q) => q.slice()) });
  let name = 'stand', want = POSES.stand, cur = flat(want), t = Math.random() * 9, phase = 0, pace = 0, going = 0, run = 0, blink = 2, first = false;
  const from = V(), to = V(), pole = V(), M = new THREE.Matrix4(), I = new THREE.Matrix4();
  function step(s) {   /* the foot on the ground goes back exactly as far as the body goes forward */
    const u = ((phase + (s > 0 ? 0.5 : 0)) % 1 + 1) % 1, on = mix(0.6, 0.42, run), A = mix(0.3, 0.46, run);
    if (u < on) { const k = u / on; return [0, A * (1 - 2 * k), smooth(0.62, 1, k) * 0.55]; }
    const k = (u - on) / (1 - on), e = k * k * (3 - 2 * k); return [Math.sin(Math.PI * k) * mix(0.07, 0.17, run), A * (2 * e - 1), 0.55 * (1 - smooth(0, 0.6, k)) - 0.28 * smooth(0.6, 1, k)];
  }
  const api = {
    root, body, head, chest, height: h, scale: S, limbs, get name() { return name; }, get phase() { return phase; }, get feet() { return limbs.map((o) => o.foot); },
    pose(n) { if (n !== name) { name = n; want = POSES[n]; } },
    firstPerson(on) { if (on === first) return; first = on; head.visible = !on; torso.visible = !on; seat.visible = !on; },
    headAt(v) { return head.localToWorld(v.set(0, 0.17, 0.02)); },
    /* a mood under 0 bows the head */
    tick(dt, moved = 0, { look = 0, mood = 0, awake = true } = {}) {
      t += dt; const e = 1 - Math.exp(-11 * dt), g = flat(want), m = moved / S;
      pace = mix(pace, dt > 0 ? m / dt : 0, 1 - Math.exp(-14 * dt)); going = mix(going, pace > 0.15 ? 1 : 0, 1 - Math.exp(-14 * dt)); run = mix(run, smooth(1.9, 3.2, pace), 1 - Math.exp(-9 * dt));
      phase += m / (2 * mix(0.3, 0.46, run) / mix(0.6, 0.42, run));
      if (want.wave && going < 0.3) want.wave(t, g);
      for (const k of ['hip', 'back', 'lean', 'neck', 'lids', 'side', 'shift', 'dip', 'twist', 'nod']) cur[k] += (g[k] - cur[k]) * e;
      for (const k of ['hands', 'feet']) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) cur[k][i][j] += (g[k][i][j] - cur[k][i][j]) * e;
      const b = Math.sin(t * 1.7) * 0.004, beat = Math.cos(phase * Math.PI * 4), w = going;
      hipG.position.set(cur.shift, cur.hip - cur.dip - w * (0.035 + run * 0.045) + w * beat * mix(0.012, 0.035, run), cur.back); hipG.rotation.set(cur.lean * 0.3 + w * run * 0.06, -Math.sin(phase * Math.PI * 2) * 0.1 * w, cur.side * 0.5);
      chest.rotation.set(cur.lean * 0.8 + w * mix(0.05, 0.2, run), cur.twist + Math.sin(phase * Math.PI * 2) * 0.17 * w, cur.side); torso.scale.z = 0.68 + b;
      head.rotation.set(cur.neck - cur.lean * 0.5 + cur.nod + Math.max(0, -mood) * 0.3 - w * run * 0.12, clamp(look, -1.1, 1.1) * (1 - w * 0.6), cur.side * 0.6);
      blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3.4; const shut = !awake || cur.lids > 0.5 ? 0.12 : blink < 0.12 ? 0.12 : 1; for (const q of f.eyes) q.scale.y = shut;
      f.smile.rotation.z = Math.PI * (mood < -0.2 ? 0.14 : 1.14); f.smile.position.y = -r[1] * (mood < -0.2 ? 0.5 : 0.3); for (let i = 0; i < 2; i++) f.brows[i].rotation.z = Math.PI / 2 + (i ? -1 : 1) * (mood < -0.2 ? -0.3 : 0.1);
      root.updateMatrixWorld(true); I.copy(body.matrixWorld).invert();
      for (let i = 0; i < 2; i++) {
        const o = limbs[i], s = o.s, st = step(s), foot = cur.feet[i], free = !want.keep && (want === POSES.stand || w > 0.5);
        from.set(s * J.hipX, -0.02, 0).applyMatrix4(M.multiplyMatrices(I, hipG.matrixWorld));
        to.set(mix(foot[0], s * 0.075, w), mix(foot[1], st[0], w) + J.ankle + (w > 0.05 ? Math.max(0, st[2]) * 0.09 * w : 0), mix(foot[2], st[1], w));
        const a = bend(o.thigh, o.shin, from, to, J.thigh, J.shin, pole.set(s * 0.12, 0.05, 1)); o.foot.position.set(a.x, a.y - 0.038, a.z).add(V(0, 0, 0.045)); o.foot.rotation.set(st[2] * w + (name === 'bed' ? -1.2 : 0), s * 0.12, 0);
        from.set(s * 0.158 * wide, J.shoulder - 0.045, 0).applyMatrix4(M.multiplyMatrices(I, chest.matrixWorld)); const q = cur.hands[i], sw = -st[1] / 0.38;
        if (free && w > 0) to.set(mix(q[0], s * mix(0.22, 0.17, run), w), mix(q[1], mix(0.86, 1.06, run) + Math.abs(sw) * 0.05, w), mix(q[2], 0.05 + run * 0.13 + sw * mix(0.17, 0.24, run), w)); else to.set(q[0], q[1], q[2]);
        const c = bend(o.upper, o.fore, from, to, J.upper, J.fore, pole.set(s * 0.45, -0.35, -1)); o.hand.position.copy(c); o.hand.quaternion.copy(o.fore.quaternion);
      }
      if (drapes) drapes();
    },
  };
  api.tick(0.4); return api;
}

/* the baby: on the back along +x, head at +x, face up */
export function swaddle({ skin = '#f3cdb0', cloth = '#dfe9ee', big = false } = {}) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); const wrap = mat(cloth, { map: paint.stripes('#ffffff', '#dbe8ee', [3, 1]) });
  const bodyM = mesh(lathe([[0, -0.2], [0.04, -0.195], [0.075, -0.15], [0.094, -0.05], [0.096, 0.05], [0.082, 0.13], [0.05, 0.165], [0, 0.17]], 24), wrap, [-0.06, 0.085, 0], [0, 0, -Math.PI / 2]); bodyM.scale.x = 0.86; g.add(bodyM);
  const fold = mesh(new THREE.TorusGeometry(0.068, 0.016, 10, 24), mat('#c7dbe4'), [0.085, 0.09, 0], [0, Math.PI / 2, 0]); g.add(fold);
  const head = new THREE.Group(); head.position.set(0.165, 0.088, 0); g.add(head); const skinM = mat(skin, { roughness: 0.6 }), r = [0.076, 0.08, 0.073], skull = mesh(new THREE.SphereGeometry(1, 24, 20), skinM); skull.scale.set(r[1], r[2], r[0]); head.add(skull);
  const up = new THREE.Group(); up.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); head.add(up); const f = face(up, r, { kid: true }); f.brows.forEach((b) => { b.visible = false; });
  /* half a year old: out of the blanket, arms and legs free */
  const free = []; if (big) { root.scale.setScalar(1.22); fold.visible = false; const suit = mat('#e6c06a', { map: paint.cloth([3, 3]) }); bodyM.material = suit; for (const s of [-1, 1]) { const arm = new THREE.Group(), leg = new THREE.Group(); arm.position.set(0.05, 0.1, s * 0.07); leg.position.set(-0.2, 0.08, s * 0.045); arm.add(mesh(limb(0.026, 0.021, 0.1, 10), suit), mesh(new THREE.SphereGeometry(0.023, 10, 8), skinM, [0, 0.125, 0])); leg.add(mesh(limb(0.034, 0.026, 0.12, 10), suit), mesh(new THREE.SphereGeometry(0.028, 10, 8), suit, [0, 0.14, 0])); g.add(arm, leg); free.push([arm, s, 0], [leg, s, 1]); } }
  const hat = mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), mat('#cfe0e8'), [0.006, -0.004, 0], [0, 0, -Math.PI / 2 + 0.35]); hat.scale.set(0.085, 0.088, 0.083); hat.visible = !big; head.add(hat); if (big) { const h = mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), mat('#3a2c26'), [0.004, -0.004, 0], [0, 0, -Math.PI / 2 + 0.3]); h.scale.set(0.083, 0.086, 0.08); head.add(h); }
  const cry = mesh(new THREE.SphereGeometry(1, 14, 10), mat('#8f3a38'), [-0.032, 0.062, 0], null, false); cry.scale.set(0.017, 0.008, 0.017); head.add(cry); let t = 0;
  root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  return { root, tick(dt, crying) { t += dt; for (const [o, s, leg] of free) o.rotation.set(s * (leg ? 0.35 : 0.9), 0, (leg ? 0.9 : -0.3) + Math.sin(t * (crying ? 9 : 2.4) + s * 1.4 + leg) * (crying ? 0.4 : 0.2)); cry.visible = crying; f.smile.visible = !crying; for (const e of f.eyes) e.scale.y = crying ? 0.16 : t % 7 < 4 ? 0.14 : 1; g.rotation.x = crying ? Math.sin(t * 11) * 0.07 : 0; head.rotation.y = crying ? Math.sin(t * 7) * 0.12 : 0; g.position.y = Math.abs(Math.sin(t * (crying ? 9 : 1.6))) * (crying ? 0.008 : 0.002); } };
}
