/* A person in one piece: the skin, the shirt and the trousers are each one smooth surface that bends with the bones, cut from a distance field.
   dressed(o) -> { meshes, bind } for figure.js; hand(kid), shoe(), hairOf(style, r, kid) are the parts that stay stiff. Metres of a 1.72 m adult. */
import { THREE, clamp, mix, smooth } from './kit.js';

/* ---------- distance fields: each takes x, y, z and gives metres to the surface ---------- */
const ball = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.hypot(a, b, d), g = Math.hypot(a / r[0], b / r[1], d / r[2]); return g < 1e-6 ? -Math.min(...r) : k * (k - 1) / g; };
const rod = (a, b, r0, r1, flat = 1) => { const q = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = q[0] ** 2 + q[1] ** 2 + q[2] ** 2; return (x, y, z) => { const t = clamp(((x - a[0]) * q[0] + (y - a[1]) * q[1] + (z - a[2]) * q[2]) / l); return Math.hypot(x - a[0] - q[0] * t, y - a[1] - q[1] * t, (z - a[2] - q[2] * t) * flat) - mix(r0, r1, t); }; };
const join = (k, ...f) => (x, y, z) => { let a = f[0](x, y, z); for (let i = 1; i < f.length; i++) { const b = f[i](x, y, z), h = Math.max(0, k - Math.abs(a - b)) / k; a = Math.min(a, b) - h * h * k / 4; } return a; };
const cut = (k, f, g) => (x, y, z) => { const a = f(x, y, z), b = g(x, y, z), h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k / 4; };   /* what is inside both */
const trim = (k, ...v) => { let a = v[0]; for (let i = 1; i < v.length; i++) { const h = Math.max(0, k - Math.abs(a - v[i])) / k; a = Math.max(a, v[i]) + h * h * k / 4; } return a; };

/* surface nets: one point per cell the surface passes through, set where the edges cross it */
export function net(f, lo, hi, c) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / c) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  const B = 4, far = c * B * 1.3;   /* blocks of points: one look at the middle tells whether the surface can be near */
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const m = f(lo[0] + (i + 1.5) * c, lo[1] + (j + 1.5) * c, lo[2] + (k + 1.5) * c), skip = Math.abs(m) > far;
    for (let w = k; w < Math.min(nz, k + B); w++) for (let v = j; v < Math.min(ny, j + B); v++) for (let u = i; u < Math.min(nx, i + B); u++) D[u + (v + w * ny) * nx] = skip ? m : f(lo[0] + u * c, lo[1] + v * c, lo[2] + w * c);
  }
  const X = 1, Y = nx, Z = nx * ny, C = [0, X, Y, X + Y, Z, X + Z, Y + Z, X + Y + Z], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * Y + k * Z; let m = 0; for (let e = 0; e < 8; e++) if (D[q + C[e]] < 0) m |= 1 << e; if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, w = 0; for (const [a, b] of E) { const da = D[q + C[a]], db = D[q + C[b]]; if (da < 0 === db < 0) continue; const t = da / (da - db); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); w++; }
    id[q] = P.length / 3; P.push(lo[0] + (i + x / w) * c, lo[1] + (j + y / w) * c, lo[2] + (k + z / w) * c);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = i + j * Y + k * Z, s = D[q] < 0; for (const [a, u, v] of [[X, Y, Z], [Y, Z, X], [Z, X, Y]]) { if (s === D[q + a] < 0) continue; const A = id[q - u - v], B = id[q - v], G = id[q], H = id[q - u]; if (s) I.push(A, B, G, A, G, H); else I.push(A, G, B, A, H, G); }
  }
  const N = new Float32Array(P.length), h = c * 0.6; for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = f(x + h, y, z) - f(x - h, y, z), b = f(x, y + h, z) - f(x, y - h, z), d = f(x, y, z + h) - f(x, y, z - h), l = Math.hypot(a, b, d) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = d / l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I);
  const uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = (P[i * 3] + P[i * 3 + 2]) * 1.1; uv[i * 2 + 1] = P[i * 3 + 1] * 1.1; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
const kept = new Map(), once = (k, f) => { if (!kept.has(k)) { const g = f(); g.userData.kept = true; kept.set(k, g); } return kept.get(k); };

/* ---------- the body in its first position: arms a little out, legs straight. at: where the joints are ---------- */
export function dressed({ at, she, old, kid, belly, sleeves }) {
  const w = kid ? 0.9 : she ? 0.9 : 1, girl = she && !kid, mirror = (f) => (x, y, z) => f(Math.abs(x), y, z), A = at, key = [she, old, kid, belly, sleeves].join();
  const trunk = (o) => join(0.09,   /* o: how far the cloth stands off */
    ball([0, 1.29, girl ? 0.008 : 0], [0.158 * w + o, 0.2 + o, (kid ? 0.105 : 0.112) + o]), mirror(rod([0.02, 1.462, -0.012], [A.shoulder[0] - 0.016, A.shoulder[1] - 0.004, -0.004], 0.042 + o, 0.047 + o)),
    ball([0, 1.1, 0], [(girl ? 0.124 : 0.142 * w) + (old ? 0.014 : 0) + o, 0.17 + o, (old ? 0.118 : 0.1) + o]), ball([0, 0.92, -0.006], [(girl ? 0.168 : 0.16 * w) + o, 0.13 + o, 0.114 + o]),
    ...(girl ? [mirror(ball([0.062, old ? 1.255 : 1.285, 0.075], [0.058 + o, 0.06 + o, 0.046 + o]))] : []), ...(old ? [ball([0, 1.09, 0.035], [0.11 + o, 0.12 + o, 0.092 + o])] : []), ...(belly ? [ball([0, 1.07, 0.088], [0.136 + o, 0.152 + o, 0.142 + o])] : []));
  const thin = kid ? 0.92 : she ? 0.9 : 1, upper = (o) => rod(A.shoulder, A.elbow, 0.047 * thin + o, 0.0385 * thin + o), fore = (o) => rod(A.elbow, A.wrist, 0.0385 * thin + o, 0.027 * thin + o);
  const thigh = (o) => rod([A.hip[0] - 0.012, A.hip[1], A.hip[2]], A.knee, 0.078 * (kid ? 0.92 : 1) + o, 0.054 + o), shin = (o) => rod(A.knee, A.ankle, 0.054 + o, 0.045 + o);
  /* which bone moves a point: the parts it is nearest to, softened where they meet */
  const bones = [[0, ball([0, 0.94, 0], [0.14, 0.11, 0.1])], [1, join(0.05, ball([0, 1.27, 0], [0.15 * w, 0.21, 0.11]), rod([-0.1, 1.42, 0], [0.1, 1.42, 0], 0.05, 0.05))], [2, rod([0, 1.57, 0], [0, 1.66, 0], 0.045, 0.045)]];
  for (const s of [1, -1]) { const i = s > 0 ? 3 : 7, m = (f) => (x, y, z) => (x * s < -0.01 ? 9 : f(Math.abs(x), y, z)); bones.push([i, m(rod(A.shoulder, A.elbow, 0.046, 0.04))], [i + 1, m(rod(A.elbow, A.wrist, 0.04, 0.03))], [i + 2, m(rod(A.hip, A.knee, 0.08, 0.055))], [i + 3, m(rod(A.knee, A.ankle, 0.054, 0.045))]); }
  const skin = (g, soft = 0.024) => {
    const P = g.attributes.position, si = new Uint16Array(P.count * 4), sw = new Float32Array(P.count * 4);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = bones.map(([b, f]) => [b, f(x, y, z)]).sort((a, b) => a[1] - b[1]).slice(0, 4), e = d.map((q) => Math.exp((d[0][1] - q[1]) / soft)), sum = e.reduce((a, b) => a + b);
      for (let j = 0; j < 4; j++) { si[i * 4 + j] = d[j][0]; sw[i * 4 + j] = e[j] / sum; }
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
  };
  const along = (a, b, x, y, z) => ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) + (z - a[2]) * (b[2] - a[2])) / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), reach = A.wrist[0] + 0.09;
  const shirt = () => {
    const hem = belly ? 0.85 : 0.885, all = join(0.045, trunk(0.013), mirror(join(0.004, upper(0.013), ...(sleeves ? [fore(0.013), rod(A.wrist, A.wrist.map((v, i) => v + (A.wrist[i] - A.elbow[i]) * 0.02), 0.036, 0.036)] : []))));
    const hole = ball([0, 1.545, 0.012], [0.071, 0.078, 0.078]);
    return skin(net((x, y, z) => {
      const X = Math.abs(x), d = all(x, y, z) - 0.01 * smooth(hem + 0.05, hem, y) - (X < 0.13 ? 0.0025 * Math.sin(x * 60 + y * 9) * smooth(1.1, 0.92, y) : 0);   /* small folds towards the hem */
      const end = X > (sleeves ? 0.24 : 0.166) ? (sleeves ? along(A.elbow, A.wrist, X, y, z) - 0.232 : along(A.shoulder, A.elbow, X, y, z) - 0.17) : -1, rim = 0.004 * smooth(0.022, 0.012, Math.min(y - hem, -end));   /* a turned edge at the hem and the cuffs */
      return trim(0.012, d - rim, -hole(x, y, z), hem - y + (belly ? -0.02 * smooth(0, 0.1, z) : 0), end);
    }, [-reach, hem - 0.03, -0.17], [reach, 1.55, 0.27], 0.0135));
  };
  const trousers = () => skin(net((x, y, z) => { const X = Math.abs(x), d = join(0.05, ball([0, 0.93, -0.006], [(girl ? 0.162 : 0.154 * w), 0.115, 0.112]), mirror(join(0.004, thigh(0.009), shin(0.009))))(x, y, z); return trim(0.01, d - 0.004 * smooth(0.12, 0.08, y), y - 1.0, 0.074 - y, y < 0.8 ? 0.007 - X : -1); }, [-0.24, 0.045, -0.16], [0.24, 1.03, 0.19], 0.0125), 0.02);
  const apron = () => { const f = join(0.06, trunk(0.023), ball([0, 0.82, 0], [0.165, 0.2, 0.135])); return skin(net((x, y, z) => trim(0.008, f(x, y, z), 0.03 - z, Math.abs(x) - mix(0.135, 0.08, smooth(1.1, 1.2, y)), y - 1.35, 0.7 - y), [-0.16, 0.67, 0], [0.16, 1.38, 0.28], 0.0125)); };
  const bare = () => skin(net(join(0.03, rod([0, 1.4, -0.006], [0, 1.62, 0.004], 0.05, she || kid ? 0.041 : 0.047), mirror(join(0.004, upper(0), fore(0))), mirror(rod([0.02, 1.44, -0.004], [A.shoulder[0], A.shoulder[1], 0], 0.03, 0.036))), [-reach, A.wrist[1] - 0.06, -0.09], [reach, 1.67, 0.09], 0.0125));
  return { skin: once('skin' + key, bare), shirt: once('shirt' + key, shirt), legs: once('legs' + key, trousers), apron: (on) => on && once('apron' + key, apron) };
}

/* ---------- hand, shoe ---------- */
/* fingers along +y, thumb to -z, the palm looks to -x; s mirrors it */
export const hand = (s) => once('hand' + s, () => {
  const f = [rod([0, -0.02, 0], [0, 0.02, 0], 0.026, 0.026), ball([-0.002, 0.046, 0.002], [0.0165, 0.042, 0.036])]; for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.0165 + 0.002, l = [0.044, 0.05, 0.046, 0.036][i]; f.push(rod([0, 0.072, z], [-0.006, 0.072 + l * 0.55, z * 1.04], 0.0092, 0.0088), rod([-0.006, 0.072 + l * 0.55, z * 1.04], [-0.02, 0.072 + l, z * 1.02], 0.0088, 0.0075)); }
  f.push(rod([-0.004, 0.028, -0.022], [-0.012, 0.062, -0.045], 0.0125, 0.0105), rod([-0.012, 0.062, -0.045], [-0.018, 0.084, -0.046], 0.0105, 0.0085)); const all = join(0.007, ...f);
  return net((x, y, z) => all(x * s, y, z), [-0.05, -0.05, -0.066], [0.05, 0.145, 0.055], 0.0052);
});
/* the shoe: ankle at the origin, sole 0.035 under it, toe to +z */
export const shoe = (sole) => once('shoe' + sole, () => { const o = sole ? 0.004 : 0, f = join(0.05, ball([0, -0.012, 0.07], [0.044 + o, 0.036 + o, 0.066 + o]), ball([0, -0.004, -0.05], [0.037 + o, 0.042 + o, 0.045 + o]), ball([0, 0.012, -0.03], [0.034 + o, 0.045 + o, 0.05 + o])); return net((x, y, z) => cut(0.008, f, (a, b) => (sole ? Math.max(-0.036 - b, b + 0.021) : Math.max(-0.034 - b, b - 0.046)))(x, y, z), [-0.06, -0.05, -0.11], [0.06, 0.07, 0.155], 0.0062); });

/* ---------- hair: a thick cap with a hairline, a parting and locks that fall from the crown ---------- */
export const hairOf = (style, r, old) => once(['hair', style, r[0], old].join(), () => {
  const short = style === 'short', bob = style === 'bob', tail = !short && !bob, t = short ? 0.02 : 0.021, cap = ball([0, 0.012, -0.006], [r[0] + t, r[1] + t, r[2] + t]), back = bob ? join(0.06, cap, ball([0, -0.075, -0.05], [r[0] + 0.02, 0.105, r[2] * 0.72])) : short ? cap : join(0.04, cap, ball([0, -0.06, -0.075], [r[0] * 0.72, 0.075, 0.062]));
  const line = (z) => { const side = short ? 0.005 : bob ? -0.15 : -0.05; return mix(short ? -0.085 : bob ? -0.165 : -0.12, side, smooth(-0.075, 0.0, z)); };   /* how low it goes round the back and at the ears */
  const face = (x, y, z) => { const part = 0.026, u = x - part, brow = r[1] * (old ? 0.58 : 0.5) + 0.03 * Math.exp(-((u / 0.02) ** 2)) - Math.min(0.03, Math.abs(u) * 0.2); return Math.max(y - brow, Math.abs(x) - r[0] * (short ? 0.93 : 0.86) - 0.012 * smooth(0.02, -0.04, y), 0.012 - z + (short ? 0.012 : 0)); };
  return net((x, y, z) => {
    const a = Math.atan2(x, z + 0.02), lock = (1 - Math.abs(Math.sin(a * 6.5 + y * 7))) * 0.0062 - 0.003 + Math.sin(a * 17 - y * 12) * 0.0013, d = back(x, y, z) - lock * smooth(0.16, 0.09, y) - 0.008 * smooth(0.02, 0.1, y), low = line(z) - y + lock * 2, f = -face(x, y, z), k = 0.014, h = Math.max(0, k - Math.abs(d - f)) / k;
    const e = Math.max(d, f) + h * h * k / 4, n = Math.max(0, 0.02 - Math.abs(e - low)) / 0.02; return Math.max(e, low) + n * n * 0.005;
  }, [-r[0] - 0.045, bob ? -0.2 : -0.15, -r[2] - 0.05], [r[0] + 0.045, r[1] + 0.05, r[2] + 0.045], 0.0084);
});
/* the head: a round brow, soft cheeks, a chin, a small nose and ears, one surface */
export const headOf = (r, { kid, she, old }) => once(['head', r[0], kid, she, old].join(), () => {
  const chin = kid ? 0.6 : she ? 0.56 : 0.66, f = join(0.05, ball([0, 0.022, -0.004], [r[0], r[1] * 0.86, r[2]]), ball([0, -r[1] * 0.36, r[2] * 0.12], [r[0] * (chin + 0.2), r[1] * 0.6, r[2] * 0.82]), ball([0, -r[1] * 0.74, r[2] * 0.42], [r[0] * chin * 0.62, r[1] * 0.24, r[2] * 0.42])), nose = join(0.012, ball([0, -r[1] * 0.2, r[2] * 0.985], [0.0115, 0.0115, 0.0135]), rod([0, r[1] * 0.02, r[2] * 0.93], [0, -r[1] * 0.17, r[2] * 0.985], 0.006, 0.0085));
  const ear = cut(0.008, ball([r[0] * 0.985, -0.008, -0.012], [0.0135, 0.031, 0.022]), (x, y, z) => 0.012 - Math.hypot(x - r[0] - 0.014, y + 0.006, (z + 0.006) * 1.2)), all = join(0.016, f, nose), s = join(0.01, all, (x, y, z) => ear(Math.abs(x), y, z));
  return net((x, y, z) => s(x, y, z) + 0.0035 * Math.exp(-(((Math.abs(x) - r[0] * 0.4) / 0.026) ** 2 + ((y - r[1] * 0.02) / 0.022) ** 2)) * smooth(0.04, 0.09, z), [-r[0] - 0.03, -r[1] - 0.02, -r[2] - 0.02], [r[0] + 0.03, r[1] + 0.015, r[2] + 0.035], 0.0082);
});
