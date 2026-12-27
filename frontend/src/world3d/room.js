/* The 3D picture of a story level: people, paths, three cameras. It is told what everybody does and what time it is, and never decides a rule.
   open(canvas, { cast, plan, baby, view, onTap, onFrame }) -> { sync(state), at(k), setView(v), view, pause(on), close() } */
import { THREE, clamp, mix, turnTo } from './kit.js';
import { figure, swaddle } from './figure.js';
import { home, SIZE, BY, SHARE } from './home.js';
export const VIEWS = ['top', 'third', 'first'];
const CELL = 0.1, NX = Math.ceil(SIZE.x / CELL), NZ = Math.ceil(SIZE.z / CELL), BODY = 0.17;

/* paths over a grid of 10 cm, pulled straight where nothing is in between */
function walkways(blocks) {
  const shut = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL; shut[j * NX + i] = x < BODY || z < BODY || x > SIZE.x - BODY || z > SIZE.z - BODY || blocks.some(([a, b, c, d]) => x > a - BODY && x < c + BODY && z > b - BODY && z < d + BODY) ? 1 : 0; }
  const cell = (x, z) => [clamp(Math.floor(x / CELL), 0, NX - 1), clamp(Math.floor(z / CELL), 0, NZ - 1)], free = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && !shut[j * NX + i];
  const near = (x, z) => { const [a, b] = cell(x, z); if (free(a, b)) return [a, b]; for (let r = 1; r < 30; r++) { let best = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (free(a + i, b + j)) { const d = i * i + j * j; if (d < bd) { bd = d; best = [a + i, b + j]; } } if (best) return best; } return [a, b]; };
  const clear = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (CELL * 0.5)); for (let i = 1; i < n; i++) { const [a, b] = cell(mix(p[0], q[0], i / n), mix(p[1], q[1], i / n)); if (!free(a, b)) return false; } return true; };
  return {
    free: (x, z) => free(...cell(x, z)), clear,
    path(from, to) {
      const s = near(...from), g = near(...to), key = (c) => c[1] * NX + c[0], cost = new Map([[key(s), 0]]), prev = new Map(), open = [[0, s]], done = new Set();
      while (open.length) {
        let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, c] = open.splice(k, 1)[0], id = key(c); if (done.has(id)) continue; done.add(id); if (c[0] === g[0] && c[1] === g[1]) break;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) { const n = [c[0] + i, c[1] + j]; if (!free(...n) || (i && j && !(free(c[0] + i, c[1]) && free(c[0], c[1] + j)))) continue; const v = cost.get(id) + Math.hypot(i, j), nk = key(n); if (v < (cost.get(nk) ?? 1e9)) { cost.set(nk, v); prev.set(nk, c); open.push([v + Math.hypot(n[0] - g[0], n[1] - g[1]), n]); } }
      }
      const out = []; for (let c = g; c; c = prev.get(key(c))) out.unshift([(c[0] + 0.5) * CELL, (c[1] + 0.5) * CELL]); if (free(...cell(...to))) out.push(to.slice());
      const pull = []; let at = from.slice(), i = 0; while (i < out.length) { let j = out.length - 1; while (j > i && !clear(at, out[j])) j--; pull.push(out[j]); at = out[j]; i = j + 1; } return pull;
    },
  };
}

/* what each act looks like: the spots it can be done at, the first free one is taken; which pose; where the baby is meanwhile */
const DO = { feed: [['feed'], 'feed', 'arms'], nappy: [['nappy'], 'change', 'pad'], soothe: [['soothe'], 'cradle', 'arms'], pill: [['give'], 'give'], wound: [['tend'], 'tend'], cook: [['cook', 'wash'], 'cook'], home: [['wash', 'cook'], 'wash'], hang: [['hang'], 'hang'],
  work: [['work', 'table', 'table2'], 'type'], study: [['work', 'table2', 'table'], 'type'], rest: [['rest', 'chair', 'table4'], null], self: [['stretch', 'window'], 'stretch'], play: [['play', 'play2'], 'cheer'], door: [['door', 'door2'], 'fix'], leave: [['door'], 'stand'], enter: [['door2', 'door'], 'stand'], lead: [['lead'], 'stand'],
  sofa: [['sofa', 'sofa2', 'table3', 'table4'], 'sit'], chair: [['chair', 'sofa2', 'sofa', 'table3'], 'sit'], window: [['window', 'east'], 'stand'], east: [['east', 'window'], 'stand'], table: [['table', 'table2', 'table3', 'table4'], 'sit'], bed: [['bed'], 'bed'], sleep: [['bedlie'], 'lie'], night: [['mybed'], 'lie'], bed2: [['bed2'], 'bed'], bed2lie: [['bed2lie'], 'lie'], mat: [['mat'], 'lie'], couch: [['rest'], 'lie'], doze: [['chair', 'table3'], 'sit'], stroll: [['lane'], 'slow'] };
const LIE = { rest: 'lie' }, LANE = ['lane', 'lane2'];

export function open(canvas, { cast, plan = {}, baby: child = false, view = 'top', onTap, onFrame }) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), H = home(scene, plan), ways = walkways(H.blocks), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 60), people = {}, v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const bottle = new THREE.Group(); { const m = (g, c) => { const x = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 })); x.castShadow = true; return x; }, a = m(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 14), '#fbf7ec'), b = m(new THREE.CylinderGeometry(0.009, 0.024, 0.035, 14), '#e4b65c'); b.position.y = 0.065; bottle.add(a, b); scene.add(bottle); bottle.visible = false; }
  const baby = swaddle({ big: child === 'big' }); scene.add(baby.root); baby.root.visible = !!child; let holder = null, crying = false, S = null, frozen = false, dead = false, hour = 7;

  /* two people do not sit on one chair */
  const same = (a, b) => a === b || (SHARE[a] || []).includes(b) || (SHARE[b] || []).includes(a);
  const taken = (p, k) => Object.values(people).some((o) => o !== p && !o.gone && o.key && same(o.key, k));
  for (const [k, look] of Object.entries(cast)) {
    const f = figure(look), at = look.start || 'lead', s = H.spots[DO[at][0][0]], p = { k, f, look, x: s.stand[0], z: s.stand[1], y: 0, yaw: s.yaw, path: [], task: null, wait: null, arrived: true, since: 9, speed: 1.2, settle: 0, gone: !!look.gone };
    f.root.traverse((o) => { o.userData.who = k; }); f.root.visible = !p.gone; scene.add(f.root); people[k] = p; begin(p, { id: 'start', act: at }); p.path = []; p.x = p.spot.stand[0]; p.z = p.spot.stand[1];
  }
  baby.root.traverse((o) => { o.userData.who = 'baby'; });

  /* a place beside somebody: the chair next to them, or the nearest free floor */
  function nextTo(p, o) {
    if (!o) return { key: 'lead', spot: H.spots.lead, pose: 'stand' }; if (o.wait) begin(o, o.wait);
    for (const [k, pose] of BY[o.key] || []) if (!taken(p, k)) return { key: k, spot: H.spots[k], pose };
    const c = o.spot.stand; let best = null, bd = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = c[0] + Math.sin(a) * 0.62, z = c[1] + Math.cos(a) * 0.62; if (!ways.free(x, z) || Object.values(people).some((q) => q !== p && q !== o && !q.gone && Math.hypot(q.x - x, q.z - z) < 0.45)) continue; const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = [x, z]; } }
    const at = best || c, t = o.spot.seat || c; return { key: 'by', spot: { stand: at, yaw: Math.atan2(t[0] - at[0], t[t.length - 1] - at[1]) }, pose: o.look.age >= 60 ? 'help' : 'stand' };
  }
  /* small people sit higher on a chair, and stand on a step in the kitchen */
  function lift(p) {
    const small = 1 - p.f.scale, s = p.spot; p.step = false; if (s.seat && !s.lie && p.pose !== 'bed') p.spot = { ...s, seat: [s.seat[0], s.seat[1] + 0.47 * small, s.seat[2]] };
    else if (small > 0.15 && (p.key === 'cook' || p.key === 'wash')) { p.spot = { ...s, seat: [s.stand[0], 0.24, s.stand[1] - 0.12] }; p.step = true; }
  }
  /* a task is adopted at once, unless the last one has only just been reached: quick jobs must still be seen */
  function begin(p, task) {
    const [spots, pose, hold] = DO[task.act] || DO.lead; p.task = task; p.wait = null; let key = spots.find((k) => !taken(p, k)) || spots[spots.length - 1], how = pose || LIE[key] || 'sit'; p.spot = H.spots[key];
    if (task.act === 'with') { const w = nextTo(p, people[task.face]); key = w.key; p.spot = w.spot; how = w.pose; } if (task.act === 'escort') { key = 'by'; how = 'stand'; p.spot = { stand: [p.x, p.z], yaw: null }; } p.key = key; p.pose = how; lift(p); p.hold = hold || null; p.arrived = false; p.since = 0;
    const to = task.to || p.spot.stand; p.path = Math.hypot(to[0] - p.x, to[1] - p.z) < 0.05 ? [] : ways.path([p.x, p.z], to); let l = 0, a = [p.x, p.z]; for (const b of p.path) { l += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } p.speed = task.hurry ? clamp(l / 0.7, 1.5, 4.4) : task.act === 'stroll' ? 0.62 : 1.15; if (task.to) p.spot = { stand: to, yaw: task.yaw ?? null };
  }
  function give(p, task) {
    if (!p || p.task && p.task.id === task.id) { if (p) p.wait = null; return; }
    if (p.wait && p.wait.id === task.id) return; const busy = p.task && p.task.hurry && p.task.id !== 'start' && (!p.arrived || p.since < 0.45); if (busy) p.wait = task; else begin(p, task);
  }
  function movePerson(p, dt) {
    if (p.gone) return; const px = p.x, pz = p.z, f = p.f, seat = p.spot && p.spot.seat; p.since += dt;
    if (p.task.act === 'escort') alongside(p, dt); let sat = p.settle; if (p.path.length) {
      p.settle = Math.max(0, p.settle - dt * 5); if (p.settle <= 0.001) {
        let left = p.speed * dt; while (left > 0 && p.path.length) { const [x, z] = p.path[0], d = Math.hypot(x - p.x, z - p.z); if (d <= left) { p.x = x; p.z = z; left -= d; p.path.shift(); } else { p.yaw = turnTo(p.yaw, Math.atan2(x - p.x, z - p.z), Math.min(1, dt * 14)); p.x += (x - p.x) / d * left; p.z += (z - p.z) / d * left; left = 0; } }
      }
      if (!p.path.length) { p.arrived = true; p.since = 0; p.seat = seat; p.lie = !!(p.spot && p.spot.lie); if (p.task.act === 'stroll') { p.leg = (p.leg || 0) + 1; p.path = [H.spots[LANE[p.leg % 2]].stand.slice()]; } if (p.task.act === 'leave') { p.gone = true; p.key = null; f.root.visible = false; } } f.pose(p.task.act === 'stroll' ? 'slow' : 'stand');
    } else {
      if (!p.arrived) { p.arrived = true; p.since = 0; p.seat = seat; p.lie = !!(p.spot && p.spot.lie); }
      p.settle = Math.min(p.seat ? 1 : 0, p.settle + dt * 5); if (p.spot && p.spot.yaw !== null && p.spot.yaw !== undefined) p.yaw = turnTo(p.yaw, p.spot.yaw, Math.min(1, dt * 11)); f.pose(p.pose);
    }
    const k = p.settle * p.settle * (3 - 2 * p.settle), t = p.seat || [p.x, 0, p.z]; f.root.position.set(mix(p.x, t[0], k), mix(0, t[1], k), mix(p.z, t[2], k)); e.set(p.lie ? -Math.PI / 2 * k : 0, p.yaw, 0, 'YXZ'); f.root.quaternion.setFromEuler(e);
    let look = 0; if (p.arrived && p.face && !p.lie) { const o = p.face === 'baby' ? baby.root.position : people[p.face] && people[p.face].f.root.position; if (o) look = clamp(turnTo(0, Math.atan2(o.x - f.root.position.x, o.z - f.root.position.z) - p.yaw, 1), -0.9, 0.9); } p.gaze = turnTo(p.gaze || 0, look, Math.min(1, dt * 5));
    f.tick(dt, sat > 0.001 ? 0 : Math.hypot(p.x - px, p.z - pz), { look: p.gaze, mood: p.mood || 0, awake: p.pose !== 'lie' || !p.arrived });
    if (p.wait && p.arrived && p.since >= 0.45) begin(p, p.wait);
  }
  /* walking arm in arm: keep to the south side of the other one, at their pace */
  function alongside(p, dt) {
    const o = people[p.task.face]; if (!o || o.gone) return; const x = o.x, z = o.z + 0.44, d = Math.hypot(x - p.x, z - p.z); p.turn = (p.turn || 0) - dt;
    if (d > 0.5) { if (p.turn <= 0) { p.turn = 0.3; p.path = ways.path([p.x, p.z], [x, z]); p.speed = clamp(d / 0.6, 1.5, 4.4); } return; }
    p.path = []; if (p.settle < 0.01) { const m = Math.min(d, 1.4 * dt); if (d > 1e-4) { p.x += (x - p.x) / d * m; p.z += (z - p.z) / d * m; } } p.spot = { stand: [p.x, p.z], yaw: o.yaw }; p.seat = null; p.pose = Math.sin(o.yaw) > 0 ? 'armL' : 'armR';
  }
  /* the baby is in the cot, on the table, or in somebody's arms */
  function moveBaby(dt) {
    if (!child) return;
    let h = null; for (const p of Object.values(people)) if (p.hold && p.arrived && !p.gone && (!h || p.k === 'me')) h = p; holder = h; const r = baby.root; bottle.visible = false;
    if (h && h.hold === 'arms') {
      const s = h.f.scale, sit = h.pose === 'feed'; v.set(sit ? 0.05 : 0.02, sit ? 0.77 : 1.13, sit ? 0.29 : 0.25).multiplyScalar(s).applyQuaternion(h.f.root.quaternion).add(h.f.root.position); r.position.lerp(v, Math.min(1, dt * 16)); e.set(0.34, h.yaw, 0.2, 'YXZ'); r.quaternion.slerp(q.setFromEuler(e), Math.min(1, dt * 14));
      if (sit) { bottle.visible = true; w.set(0.095, 0.135, 0.085).applyQuaternion(r.quaternion).add(r.position); bottle.position.copy(w); e.set(-2.3, h.yaw + 0.5, 0, 'YXZ'); bottle.quaternion.setFromEuler(e); }
    } else { const t = h ? H.pad : H.cot; r.position.lerp(v.set(...t), Math.min(1, dt * 14)); e.set(0, h ? 0.1 : Math.PI / 2, 0); r.quaternion.slerp(q.setFromEuler(e), Math.min(1, dt * 12)); }
    baby.tick(dt, crying && !(h && h.since > 0.3));
  }

  /* three cameras over one scene */
  let yaw = canvas.clientWidth > canvas.clientHeight * 1.3 ? 0.4 : 0.72, pitch = canvas.clientWidth > canvas.clientHeight * 1.3 ? 0.68 : 0.78, zoom = 1, hand = 0, lookYaw = 0, lookPitch = 0.12, cut = true; const me = people.me, eye = new THREE.Vector3(4.3, 9, 14), aim = new THREE.Vector3(SIZE.x / 2, 0.5, SIZE.z / 2), goal = new THREE.Vector3(), mark = new THREE.Vector3(), corner = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? SIZE.x + 0.1 : -0.1, i & 2 ? 2.05 : -0.1, i & 4 ? SIZE.z + 0.1 : -0.1));
  function overhead() {
    const dir = goal.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), rt = v.set(Math.cos(yaw), 0, -Math.sin(yaw)), up = w.copy(dir).cross(rt), ty = Math.tan(cam.fov * Math.PI / 360) * 0.98 * (1 - foot / (canvas._h || 1)), tx = Math.tan(cam.fov * Math.PI / 360) * 0.98 * cam.aspect; let far = 0; const c = mark.set(SIZE.x / 2, 0.62, SIZE.z / 2);
    for (const p of corner) { const a = p.clone().sub(c), dd = a.dot(dir); far = Math.max(far, Math.abs(a.dot(rt)) / tx + dd, Math.abs(a.dot(up)) / ty + dd); } far *= zoom;
    if (zoom < 0.98) c.lerp(new THREE.Vector3(me.f.root.position.x, 0.8, me.f.root.position.z), clamp((1 - zoom) * 1.9)); return dir.multiplyScalar(far).add(c);
  }
  function camera(dt) {
    const fov = view === 'top' ? 26 : view === 'third' ? 58 : 74; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } hand = Math.max(0, hand - dt);
    if (view === 'top') { overhead(); const k = cut ? 1 : 1 - Math.exp(-9 * dt); eye.lerp(goal, k); aim.lerp(mark, k); }
    else {
      if (!hand) { let want = me.yaw + (view === 'third' && !me.path.length ? 0.55 : 0); const o = !me.path.length && S && S.meFace && (S.meFace === 'baby' ? baby.root.position : people[S.meFace] && people[S.meFace].f.root.position); if (o && view === 'first') want = Math.atan2(o.x - me.f.root.position.x, o.z - me.f.root.position.z); lookYaw = turnTo(lookYaw, want, Math.min(1, dt * (view === 'first' ? 5 : 2.6))); lookPitch = mix(lookPitch, view === 'first' ? (me.pose === 'stand' || me.path.length ? 0.1 : ['change', 'cook', 'wash', 'squat', 'teach'].includes(me.pose) ? 0.66 : 0.42) : 0.26, Math.min(1, dt * 2.5)); }
      const h = me.f.height, lying = me.lie ? me.settle : 0; dirOf(goal); 
      if (view === 'first') { me.f.headAt(v); mark.copy(v); eye.lerp(mark, cut ? 1 : 1 - Math.exp(-22 * dt)); aim.copy(eye).add(lying > 0.5 ? w.set(goal.x * 0.4, 0.75, goal.z * 0.4 + 0.5) : goal); }
      else {
        mark.set(me.f.root.position.x, Math.max(0.95, h * 0.82 * (1 - lying) + 0.4 * lying + (me.f.root.position.y || 0)), me.f.root.position.z); let far = 2.7 * zoom; const back = w.copy(goal).multiplyScalar(-1);
        for (const [a, max] of [['x', SIZE.x], ['z', SIZE.z]]) { const m = 0.16; if (back[a] > 1e-4) far = Math.min(far, (max - m - mark[a]) / back[a]); else if (back[a] < -1e-4) far = Math.min(far, (m - mark[a]) / back[a]); } far = Math.max(0.35, far);
        mark.y += clamp(1.5 - far, 0, 1) * 0.3; v.copy(mark).addScaledVector(back, far); v.y = clamp(v.y + clamp(1.6 - far, 0, 1.3) * 0.45, 0.5, SIZE.y - 0.12); eye.lerp(v, cut ? 1 : 1 - Math.exp(-7 * dt)); eye.x = clamp(eye.x, 0.14, SIZE.x - 0.14); eye.z = clamp(eye.z, 0.14, SIZE.z - 0.14); aim.lerp(mark, cut ? 1 : 1 - Math.exp(-10 * dt));
      }
    }
    cut = false; cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld();
    const inside = view !== 'top'; for (const x of H.walls) { const show = inside || (x.dir === 'n' ? eye.z > 0 : x.dir === 's' ? eye.z < SIZE.z : x.dir === 'w' ? eye.x > 0 : eye.x < SIZE.x); ghost(x.g, !show); } ghost(H.ceiling, !inside); for (const m of H.lamps) m.visible = view === 'first' || (inside && Math.hypot(eye.x - 6.75, eye.z - 3.25) > 1.7); me.f.firstPerson(view === 'first');
    /* nobody's face fills the picture */
    for (const p of Object.values(people)) if (!p.gone) p.f.root.visible = view !== 'third' || p === me || Math.hypot(p.f.root.position.x - eye.x, p.f.root.position.z - eye.z) > 0.8;
  }
  const dirOf = (o) => o.set(Math.sin(lookYaw) * Math.cos(lookPitch), -Math.sin(lookPitch), Math.cos(lookYaw) * Math.cos(lookPitch));
  /* out of the picture, still in the way of the sun */
const air = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  function ghost(g, on) { if (g.userData.ghost === on) return; g.userData.ghost = on; g.traverse((o) => { if (!o.isMesh) return; o.userData.paint = o.userData.paint || o.material; o.material = on ? air : o.userData.paint; o.userData.hidden = on; }); }

  /* the hand: drag looks round, wheel and two fingers go nearer, a tap picks */
  const touches = new Map(); let down = null, span = 0; const ray = new THREE.Raycaster();
  const on = (n, f, o) => { canvas.addEventListener(n, f, o); return () => canvas.removeEventListener(n, f, o); };
  const off = [
    on('pointerdown', (ev) => { touches.set(ev.pointerId, [ev.clientX, ev.clientY]); try { canvas.setPointerCapture(ev.pointerId); } catch { /* a made-up pointer */ } down = touches.size === 1 ? [ev.clientX, ev.clientY, performance.now()] : null; span = 0; }),
    on('pointermove', (ev) => { const a = touches.get(ev.pointerId); if (!a) return; const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; touches.set(ev.pointerId, [ev.clientX, ev.clientY]); if (touches.size === 2) { const [p, r] = [...touches.values()], l = Math.hypot(p[0] - r[0], p[1] - r[1]); if (span) near(span / l); span = l; return; }
      if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 7) return; down = null; hand = 2.5; if (view === 'top') { yaw -= dx * 0.006; pitch = clamp(pitch + dy * 0.004, 0.42, 1.2); } else { lookYaw -= dx * 0.005; lookPitch = clamp(lookPitch + dy * 0.004, view === 'first' ? -0.9 : -0.1, 1.1); } }),
    on('pointerup', (ev) => { touches.delete(ev.pointerId); if (down && performance.now() - down[2] < 700) pick(ev); down = null; }), on('pointercancel', (ev) => { touches.delete(ev.pointerId); down = null; }),
    on('wheel', (ev) => { ev.preventDefault(); near(ev.deltaY > 0 ? 1.08 : 0.926); }, { passive: false }),
  ];
  const near = (k) => { zoom = clamp(zoom * k, view === 'top' ? 0.42 : 0.5, view === 'top' ? 1.25 : 1.5); };
  function pick(ev) {
    const b = canvas.getBoundingClientRect(), px = ev.clientX - b.left, py = ev.clientY - b.top;
    /* a finger is wide: whoever is close to it on the screen counts */
    let best = null, bd = 24; for (const k of [...Object.keys(people).filter((q) => q !== 'me' && !people[q].gone), ...(!child || holder && holder.k !== 'me' ? [] : ['baby'])]) { if (k === 'baby') v.copy(baby.root.position); else people[k].f.chest.getWorldPosition(v); v.project(cam); const d = Math.hypot((v.x + 1) / 2 * b.width - px, (1 - v.y) / 2 * b.height - py); if (v.z < 1 && d < bd) { bd = d; best = k; } } if (best) return onTap({ who: best });
    ray.setFromCamera({ x: (ev.clientX - b.left) / b.width * 2 - 1, y: 1 - (ev.clientY - b.top) / b.height * 2 }, cam);
    for (const h of ray.intersectObjects(scene.children, true)) { let o = h.object; if (o.userData.hidden || !o.visible || (view === 'first' && o.userData.who === 'me')) continue; for (let p = o; p; p = p.parent) if (!p.visible) o = null; if (!o) continue; if (o.userData.who) return onTap({ who: o.userData.who }); if (o.userData.at) return onTap(o.userData.at in cast || o.userData.at === 'baby' ? { who: o.userData.at } : { at: o.userData.at }); if (o.userData.floor) { if (!S || !S.meBusy) { give(me, { id: 'walk' + performance.now(), act: 'lead', to: [clamp(h.point.x, 0.2, SIZE.x - 0.2), clamp(h.point.z, 0.2, SIZE.z - 0.2)] }); me.strolled = true; } return; } return; }
  }

  let foot = 0;   /* pixels at the bottom that the task cards cover */
  function size() { const b = canvas.getBoundingClientRect(), r = Math.min(window.devicePixelRatio || 1, 2); if (!b.width || (canvas._w === b.width && canvas._h === b.height)) return; canvas._w = b.width; canvas._h = b.height; gl.setPixelRatio(r); gl.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; foot = +canvas.dataset.foot || 0; cam.setViewOffset(b.width, b.height, 0, foot / 2, b.width, b.height); cut = true; }
  let last = performance.now(), raf = 0, slow = 0, frames = 0;
  function frame() {
    if (dead) return; raf = requestAnimationFrame(frame); const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; size(); frames++;
    if (!frozen) { let h = hour; if (S) { const gap = ((S.hour - hour) % 24 + 24) % 24; h = hour = gap > 6 ? S.hour : (hour + gap * Math.min(1, dt * 6)) % 24; } for (const p of Object.values(people)) movePerson(p, dt); moveBaby(dt); const doing = (a) => Object.values(people).some((p) => !p.gone && p.arrived && p.task && p.task.act === a); H.tick(dt, { washing: doing('home'), cooking: doing('cook'), playing: doing('play') }); const up = Object.values(people).find((p) => p.step && !p.gone); H.step.visible = !!up; if (up) H.step.position.set(up.spot.seat[0], 0.12, up.spot.seat[2]); H.light(h, S && S.dark ? 0.24 : 1, dt); }
    camera(dt); gl.render(scene, cam); onFrame();
    /* a weak machine draws fewer dots */
    slow = mix(slow, (now - (frame.was || now)) / 1000, 0.05); frame.was = now; if (frames === 150 && slow > 0.045) { gl.setPixelRatio(1); canvas._w = 0; gl.shadowMap.autoUpdate = true; }
  }
  size(); H.light(hour, 1, 9); raf = requestAnimationFrame(frame);

  return {
    get view() { return view; },
    setView(n) { if (!VIEWS.includes(n)) return; view = n; zoom = 1; cut = true; hand = 0; lookYaw = me.yaw; lookPitch = n === 'first' ? 0.12 : 0.26; },
    pause(on) { frozen = on; },
    /* state: { hour, dark, crying, meBusy, meFace, tasks: { who: { id, act, hurry, face } }, moods: { who }, here: [who] }. here: everybody who is at home; the others go out by the door */
    sync(s) {
      const S0 = S; S = s; crying = s.crying; for (const k of Object.keys(people).sort((a, b) => (a === 'me') - (b === 'me'))) { const p = people[k], stay = s.here.includes(k); if (p.gone && stay) { p.gone = false; p.f.root.visible = true; const d = H.spots.door.stand; p.x = d[0]; p.z = d[1]; p.settle = 0; p.seat = null; p.task = null; } else if (!p.gone && !stay) { p.mood = 0; if (S0) { give(p, { id: 'leave', act: 'leave' }); continue; } p.gone = true; p.key = null; p.f.root.visible = false; }
        p.mood = s.moods[k] || 0; const t = s.tasks[k]; if (t) { p.face = t.face || null; if (k === 'me' && p.strolled && t.act === 'lead') continue; p.strolled = false; give(p, t); } }
    },
    /* where a person's or a place's words go: pixels from the corner of the picture; off: it is out of sight on that side */
    at(k) {
      if (people[k] && people[k].gone) k = 'door'; if (k === 'baby') v.copy(baby.root.position).add(w.set(0, 0.3, 0)); else if (people[k]) { people[k].f.headAt(v); v.y += people[k].lie ? 0.3 : 0.24; } else v.set(...(H.anchors[k] || H.anchors.door));
      v.applyMatrix4(cam.matrixWorldInverse); const behind = v.z > -0.05, W = canvas.clientWidth, h = canvas.clientHeight; if (behind) { const s = v.x < 0 ? -1 : 1; return { x: s < 0 ? 0 : W, y: h * 0.45, off: s }; } v.applyMatrix4(cam.projectionMatrix); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * h; return { x: clamp(x, 0, W), y: clamp(y, 0, h), off: x < 0 ? -1 : x > W ? 1 : 0 };
    },
    gone: (k) => !!people[k] && people[k].gone,
    probe: { people, cam, scene, gl, baby, ways, H, look(y, p, z) { yaw = y; pitch = p; if (z) zoom = z; cut = true; } },
    close() { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } }); gl.dispose(); gl.forceContextLoss(); },
  };
}
