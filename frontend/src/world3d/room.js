/* The 3D picture of a story level: the home, its people and three cameras. Where everybody is comes from src/world/house_life.js; this draws it and reports what was tapped.
   open(canvas, { plan, life, view, onTap, onHover, onStep, onFrame }) -> { at(k), box(k), setView(v), view, heading(), turn(a), pause(on), sleep(on), wake(), close() }
   rest() may say how many milliseconds to leave between two pictures when nothing moves; page: the picture sits in a page that scrolls. */
import { THREE, clamp, mix, turnTo, dispose } from './kit.js';
import { figure, swaddle } from './figure.js';
import { home } from './home.js';
import { pet } from './pets.js';
export const VIEWS = ['top', 'third', 'first'];

export function open(canvas, { plan, life, view = 'top', child = '', rest = null, page = false, onTap, onHover = (hit) => !!hit.who, onStep, onFrame }) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.LinearToneMapping; gl.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), H = home(scene, plan), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 80), people = {}, v = new THREE.Vector3(), w = new THREE.Vector3(), q3 = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const bottle = new THREE.Group(); { const m = (g, c) => { const x = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 })); x.castShadow = true; return x; }, a = m(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 14), '#fbf7ec'), b = m(new THREE.CylinderGeometry(0.009, 0.024, 0.035, 14), '#e4b65c'); b.position.y = 0.065; bottle.add(a, b); scene.add(bottle); bottle.visible = false; }
  const baby = swaddle({ big: child === 'big' }); scene.add(baby.root); baby.root.visible = !!child; let holder = null, frozen = false, once = false, dead = false, hour = 7;
  /* the people of the house as they come and go; somebody who changed clothes is made anew */
  const cot = (look) => { const b = swaddle({ big: true, skin: look.skin }), a = new THREE.Object3D(); a.position.set(0, 0.1, 0); b.root.add(a); return { root: b.root, chest: a, height: 0.24, scale: 1, pose() {}, firstPerson() {}, tick: (dt, crying) => b.tick(dt, crying), headAt: (v) => v.set(0.16, 0.2, 0).applyMatrix4(b.root.matrixWorld) }; };
  const cast = () => {
    for (const [k, p] of Object.entries(life.people)) { const was = people[k]; if (was && was.p === p && was.look === p.look) continue; const f = p.look.small ? cot(p.look) : p.look.pet ? pet(p.look.pet) : figure({ ...p.look, height: p.height }); f.root.traverse((o) => { o.userData.who = k; }); if (was) leave(k); scene.add(f.root); people[k] = { p, f, look: p.look, gaze: 0, fresh: true }; if (k === 'me') { me = people[k]; mp = p; } }
    for (const k of Object.keys(people)) if (!life.people[k]) leave(k);
  }, leave = (k) => { const { f } = people[k]; f.root.removeFromParent(); dispose(f.root); delete people[k]; };
  let me = null, mp = null; cast();
  baby.root.traverse((o) => { o.userData.who = 'baby'; });

  /* the body goes where the person is; the legs follow the metres walked */
  function movePerson(o, dt) {
    const { p, f } = o; f.root.visible = !p.gone; if (p.gone) return; if (p.look.small) return moveSmall(o, dt); const [x, y, z, k] = life.place(p), busy = p.path.length || p.free; f.pose(p.path.length ? (p.task && p.task.act === 'stroll' ? 'slow' : 'stand') : p.pose);
    f.root.position.set(x, y, z); e.set(p.lie ? -Math.PI / 2 * k : 0, p.yaw, 0, 'YXZ'); f.root.quaternion.setFromEuler(e);
    let look = 0; if (p.arrived && !busy && p.face && !p.lie) { const t = p.face === 'baby' ? baby.root.position : people[p.face] && people[p.face].f.root.position; if (t) look = clamp(turnTo(0, Math.atan2(t.x - x, t.z - z) - p.yaw, 1), -0.9, 0.9); } o.gaze = turnTo(o.gaze, look, Math.min(1, dt * 5));
    f.tick(dt, life.paced(p), { look: o.gaze, mood: p.mood || 0, awake: p.look.pet ? p.awake : p.pose !== 'lie' || !p.arrived });
  }
  /* in somebody's arms */
  function carry(r, h, dt) {
    const s = h.f.scale, sit = h.pose === 'feed'; v.set(sit ? 0.05 : 0.02, sit ? 0.77 : 1.13, sit ? 0.29 : 0.25).multiplyScalar(s).applyQuaternion(h.f.root.quaternion).add(h.f.root.position); r.position.lerp(v, Math.min(1, dt * 16)); e.set(0.34, h.yaw, 0.2, 'YXZ'); r.quaternion.slerp(q.setFromEuler(e), Math.min(1, dt * 14));
    if (sit) { bottle.visible = true; w.set(0.095, 0.135, 0.085).applyQuaternion(r.quaternion).add(r.position); bottle.position.copy(w); e.set(-2.3, h.yaw + 0.5, 0, 'YXZ'); bottle.quaternion.setFromEuler(e); }
  }
  /* a baby who is one of the household: lies where it is laid, or is held by whoever has come for it */
  function moveSmall(o, dt) {
    const { p, f } = o, h = p.holder && people[p.holder], r = f.root; if (h && !h.p.gone && h.p.arrived) carry(r, { f: h.f, yaw: h.p.yaw, pose: h.p.pose }, dt);
    else { const k = o.fresh ? 1 : Math.min(1, dt * 14); r.position.lerp(v.set(...p.lies), k); r.quaternion.slerp(q.setFromEuler(e.set(0, p.yaw, 0, 'YXZ')), k); } o.fresh = false; f.tick(dt, p.crying);
  }
  /* the baby is in the cot, on the table, or in somebody's arms */
  function moveBaby(dt) {
    bottle.visible = false; const b = life.baby; if (!b) return; const h = b.by && { ...b.by, f: people[b.by.k].f, yaw: b.by.yaw }, r = baby.root, S = life.state; holder = b.by;
    if (h && b.where === 'arms') carry(r, h, dt);
    else { const t = plan.baby[b.where]; r.position.lerp(v.set(...t), Math.min(1, dt * 14)); e.set(0, h ? 0.1 : Math.PI / 2, 0); r.quaternion.slerp(q.setFromEuler(e), Math.min(1, dt * 12)); }
    baby.tick(dt, !!S && S.crying && !(h && h.since > 0.3));
  }

  /* three cameras over one scene */
  let yaw = canvas.clientWidth > canvas.clientHeight * 1.3 ? 0.4 : 0.72, pitch = canvas.clientWidth > canvas.clientHeight * 1.3 ? 0.68 : 0.78, zoom = 1, spot = null, hand = 0, lookYaw = 0, lookPitch = 0.12, cut = true; const eye = new THREE.Vector3(4.3, 9, 14), aim = new THREE.Vector3(plan.w / 2, 0.5, plan.d / 2), goal = new THREE.Vector3(), mark = new THREE.Vector3(), deck = plan.rooms.balcony, corner = [[0, 0], [plan.w, 0], [0, plan.d + 0.5], [plan.w, plan.d], [deck.x, deck.z + deck.d], [deck.x + deck.w, deck.z + deck.d]].flatMap(([x, z]) => [-0.1, z ? 0.5 : 2.3].map((y) => new THREE.Vector3(x, y, z)));
  function overhead() {
    const dir = goal.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), rt = v.set(Math.cos(yaw), 0, -Math.sin(yaw)), up = w.copy(dir).cross(rt), ty = Math.tan(cam.fov * Math.PI / 360) * 0.98 * Math.max(0.42, 1 - (foot + head) / (canvas._h || 1)), tx = Math.tan(cam.fov * Math.PI / 360) * 0.98 * cam.aspect; let far = 0; const c = mark.set(plan.w / 2, 0.4, plan.d / 2 + 0.3);
    for (const p of corner) { const a = p.clone().sub(c), dd = a.dot(dir); far = Math.max(far, Math.abs(a.dot(rt)) / tx + dd, Math.abs(a.dot(up)) / ty + dd); } far *= zoom;
    if (spot) c.set(spot[0], 0.6, spot[1]); else if (zoom < 0.98) c.lerp(new THREE.Vector3(me.f.root.position.x, 0.8, me.f.root.position.z), clamp((1 - zoom) * 1.9)); return dir.multiplyScalar(far).add(c);
  }
  /* the picture from above goes with the fingers, and stays over the home: the nearer it is, the further it may go. It stays there until the view is chosen again or the whole home is in sight */
  function slide(dx, dy) {
    if (view !== 'top') return; const s = 2 * Math.tan(cam.fov * Math.PI / 360) * eye.distanceTo(aim) / (canvas.clientHeight || 1), up = dy * s / Math.sin(pitch), a = spot || [aim.x, aim.z], k = clamp(0.25 + (1 - zoom) * 1.8, 0.25, 1), in_ = (q, l) => clamp(q, l / 2 * (1 - k), l / 2 * (1 + k));
    spot = [in_(a[0] - dx * s * Math.cos(yaw) - up * Math.sin(yaw), plan.w), in_(a[1] + dx * s * Math.sin(yaw) - up * Math.cos(yaw), plan.d)]; hand = 2.5;
  }
  /* the camera stays on this side of the walls */
  const { reach } = globalThis.CY.housePlan, near3 = (from, to, gap) => { const dx = to.x - from.x, dz = to.z - from.z, l = Math.hypot(dx, dz); return l < 1e-4 ? 1 : reach(plan, from.x, from.z, dx / l, dz / l, l, gap) / l; };
  function camera(dt) {
    const fov = view === 'top' ? 26 : view === 'third' ? 58 : 74; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } hand = Math.max(0, hand - dt);
    if (view === 'top') { overhead(); const deep = Math.max(80, Math.ceil(goal.distanceTo(mark) / 10) * 10 + 40); if (cam.far !== deep) { cam.far = deep; cam.updateProjectionMatrix(); }   /* a short, narrow screen stands far back: the far end of the picture goes with it */
      const k = cut ? 1 : 1 - Math.exp(-9 * dt); eye.lerp(goal, k); aim.lerp(mark, k); }
    else {
      const S = life.state, walking = mp.path.length > 0; if (!hand && !steer && !mp.free) { let want = mp.yaw + (view === 'third' && !walking ? 0.55 : 0); const o = !walking && S && S.meFace && (S.meFace === 'baby' ? baby.root.position : people[S.meFace] && people[S.meFace].f.root.position); if (o && view === 'first') want = Math.atan2(o.x - me.f.root.position.x, o.z - me.f.root.position.z); lookYaw = turnTo(lookYaw, want, Math.min(1, dt * (view === 'first' ? 5 : 2.6))); lookPitch = mix(lookPitch, view === 'first' ? (mp.pose === 'stand' || walking ? 0.1 : ['change', 'cook', 'wash', 'squat', 'teach'].includes(mp.pose) ? 0.66 : 0.42) : 0.26, Math.min(1, dt * 2.5)); }
      const h = me.f.height, lying = mp.lie ? mp.settle : 0; dirOf(goal);
      if (view === 'first') { me.f.headAt(v); mark.copy(v); eye.lerp(mark, cut ? 1 : 1 - Math.exp(-22 * dt)); aim.copy(eye).add(lying > 0.5 ? w.set(goal.x * 0.4, 0.75, goal.z * 0.4 + 0.5) : goal); }
      else {
        mark.set(me.f.root.position.x, Math.max(0.95, h * 0.82 * (1 - lying) + 0.4 * lying + (me.f.root.position.y || 0)), me.f.root.position.z); let far = 2.7 * zoom; const back = w.copy(goal).multiplyScalar(-1);
        v.copy(mark).addScaledVector(back, far); far *= near3(mark, v, 0.14); far = Math.max(0.3, far);
        mark.y += clamp(1.5 - far, 0, 1) * 0.3; v.copy(mark).addScaledVector(back, far); v.y = clamp(v.y + clamp(1.6 - far, 0, 1.3) * 0.45, 0.5, plan.height - 0.12); eye.lerp(v, cut ? 1 : 1 - Math.exp(-7 * dt)); aim.lerp(mark, cut ? 1 : 1 - Math.exp(-10 * dt));
        { const k = near3(mark, eye, 0.1); if (k < 1) { eye.x = mix(mark.x, eye.x, k); eye.z = mix(mark.z, eye.z, k); } if (plan.doors.some((d) => Math.abs((d.dir === 'x' ? eye.z - d.z : eye.x - d.x)) < 0.25)) eye.y = Math.min(eye.y, 1.9); }
      }
    }
    cut = false; cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld();
    const inside = view !== 'top'; for (const x of H.walls) { const show = inside || (x.outer === 'n' ? eye.z > 0 : x.outer === 's' ? eye.z < plan.d : x.outer === 'w' ? eye.x > 0 : x.outer === 'e' ? eye.x < plan.w : false); ghost(x.full, !show); x.low.visible = !show; }
    ghost(H.high, !inside); ghost(H.ceiling, !inside); H.indoors.visible = inside; for (const m of H.lamps) m.visible = inside; me.f.firstPerson(view === 'first');
    for (const d of H.leaves) { d.g.scale.y = inside ? 1 : 0.5; d.g.visible = view !== 'third' || Math.hypot(d.q.x - eye.x, d.q.z - eye.z) > 0.5; }
    /* nobody's face fills the picture */
    for (const o of Object.values(people)) if (!o.p.gone) o.f.root.visible = view !== 'third' || o === me || Math.hypot(o.f.root.position.x - eye.x, o.f.root.position.z - eye.z) > 0.8;
  }
  const dirOf = (o) => o.set(Math.sin(lookYaw) * Math.cos(lookPitch), -Math.sin(lookPitch), Math.cos(lookYaw) * Math.cos(lookPitch));
  /* out of the picture, still in the way of the sun */
  const air = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: THREE.DoubleSide });
  function ghost(g, on) { if (g.userData.ghost === on) return; g.userData.ghost = on; g.traverse((o) => { if (!o.isMesh) return; o.userData.paint = o.userData.paint || o.material; o.material = on ? air : o.userData.paint; o.userData.hidden = on; }); }

  /* the hand: drag looks round, wheel and two fingers go nearer, two fingers together or the right button slide the picture from above, a tap picks */
  const touches = new Map(); let down = null, span = 0, mid = null, pull = false; const ray = new THREE.Raycaster();
  const on = (n, f, o) => { canvas.addEventListener(n, f, o); return () => canvas.removeEventListener(n, f, o); };
  const off = [
    on('pointerdown', (ev) => { touches.set(ev.pointerId, [ev.clientX, ev.clientY]); try { canvas.setPointerCapture(ev.pointerId); } catch { /* a made-up pointer */ } pull = ev.button === 2 || ev.button === 1 || ev.shiftKey; down = touches.size === 1 && !pull ? [ev.clientX, ev.clientY, performance.now()] : null; span = 0; mid = null; }), on('contextmenu', (ev) => ev.preventDefault()),
    on('pointermove', (ev) => { const a = touches.get(ev.pointerId); if (!a) return hover(ev); const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; touches.set(ev.pointerId, [ev.clientX, ev.clientY]); if (touches.size === 2) { const [p, r] = [...touches.values()], l = Math.hypot(p[0] - r[0], p[1] - r[1]); if (span) near(span / l); span = l; const m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]; if (mid) slide(m[0] - mid[0], m[1] - mid[1]); mid = m; return; }
      if (pull) return slide(dx, dy);
      if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 7) return; down = null; hand = 2.5; canvas.style.cursor = ''; if (view === 'top') { yaw -= dx * 0.006; pitch = clamp(pitch + dy * 0.004, 0.42, 1.2); } else { lookYaw -= dx * 0.005; lookPitch = clamp(lookPitch + dy * 0.004, view === 'first' ? -0.9 : -0.1, 1.1); } }),
    on('pointerup', (ev) => { touches.delete(ev.pointerId); if (down && performance.now() - down[2] < 700) pick(ev); down = null; }), on('pointercancel', (ev) => { touches.delete(ev.pointerId); down = null; }),
    on('wheel', (ev) => { if (page && !ev.ctrlKey) return; ev.preventDefault(); near(ev.deltaY > 0 ? 1.08 : 0.926); }, { passive: false }),
  ];
  const near = (k) => { if (zoom < 0.98 && zoom * k >= 0.98) spot = null; zoom = clamp(zoom * k, view === 'top' ? 0.42 : 0.5, view === 'top' ? 1.25 : 1.5); };
  /* walk to a place on the floor, and show where that is */
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.17, 40), new THREE.MeshBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.renderOrder = 5; ring.userData.hidden = true; scene.add(ring);
  const walkTo = (x, z) => { if (onTap({ floor: true })) return; if (!life.idle) return onTap({ busy: true }); life.stroll([x, z]); const to = life.people.me.spot.stand; ring.position.set(to[0], 0.03, to[1]); ring.material.opacity = 0.95; };
  const fade = (dt) => { const go = life.people.me && life.people.me.path.length, m = ring.material; m.opacity = Math.max(0, m.opacity - dt * (go ? 0.12 : 2.5)); ring.visible = m.opacity > 0.01; };
  /* what is under the pointer: somebody, a thing, or a place on the floor; each one is offered to f until it says yes */
  function under(ev, f) {
    const b = canvas.getBoundingClientRect(), px = ev.clientX - b.left, py = ev.clientY - b.top;
    /* a finger is wide: whoever is close to it on the screen counts */
    let best = null, bd = 24; for (const k of [...Object.keys(people).filter((q) => q !== 'me' && !people[q].p.gone), ...(!child || holder && holder.k !== 'me' ? [] : ['baby'])]) { if (k === 'baby') v.copy(baby.root.position); else people[k].f.chest.getWorldPosition(v); v.project(cam); const d = Math.hypot((v.x + 1) / 2 * b.width - px, (1 - v.y) / 2 * b.height - py); if (v.z < 1 && d < bd) { bd = d; best = k; } } if (best) return f({ who: best });
    ray.setFromCamera({ x: (ev.clientX - b.left) / b.width * 2 - 1, y: 1 - (ev.clientY - b.top) / b.height * 2 }, cam);
    for (const h of ray.intersectObjects(scene.children, true)) { let o = h.object; if (o.userData.hidden || !o.visible || (view === 'first' && o.userData.who === 'me')) continue; for (let p = o; p; p = p.parent) if (!p.visible) o = null; if (!o) continue; if (o.userData.who) return f({ who: o.userData.who }); if (o.userData.at && f({ at: o.userData.at }) !== false) return; return f({ floor: [clamp(h.point.x, 0.2, plan.w - 0.2), clamp(h.point.z, 0.2, plan.full - 0.2)] }); }
  }
  const pick = (ev) => under(ev, (hit) => (hit.floor ? walkTo(...hit.floor) : onTap(hit)));
  /* the pointer turns into a hand over whatever a tap does something with */
  let hovered = 0;
  const hover = (ev) => { const now = performance.now(); if (ev.pointerType !== 'mouse' || now - hovered < 60) return; hovered = now; let yes = false; under(ev, (hit) => { yes = !hit.floor && !!onHover(hit); return yes; }); canvas.style.cursor = yes ? 'pointer' : ''; };

  /* the clock of the window the picture is in now; it may have been moved to another one */
  const win = () => canvas.ownerDocument.defaultView || window; let host = null, timer = 0, asleep = false, eased = false;
  const next = (soon) => { host = win(); const gap = !soon && rest && !touches.size && !hand && !steer ? rest() : 0; if (gap) eased = true; if (gap) timer = host.setTimeout(() => { timer = 0; raf = host.requestAnimationFrame(frame); }, gap); else raf = host.requestAnimationFrame(frame); };
  const stop = () => { if (!host) return; host.cancelAnimationFrame(raf); host.clearTimeout(timer); timer = 0; };
  let finest = 2, foot = 0, head = 0;   /* pixels at the bottom and at the top that cards and buttons cover */
  function size() { const b = canvas.getBoundingClientRect(), r = Math.min(win().devicePixelRatio || 1, 2, finest); const f = +canvas.dataset.foot || 0, u = +canvas.dataset.head || 0; if (!b.width || (canvas._w === b.width && canvas._h === b.height && f === foot && u === head)) return; canvas._w = b.width; canvas._h = b.height; gl.setPixelRatio(r); gl.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; foot = f; head = u; cam.setViewOffset(b.width, b.height, 0, (foot - head) / 2, b.width, b.height); cut = true; }
  let last = performance.now(), raf = 0, slow = 0, frames = 0, steer = 0;
  function frame() {
    if (dead || asleep) return; next(); const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now; size(); frames++;
    if (!frozen || once) {
      const jump = once; once = false; if (jump) hour = life.state ? life.state.hour : hour;   /* everybody and the light are put in place at one stroke */
      const S = life.state; let h = hour; if (S) { const gap = ((S.hour - hour) % 24 + 24) % 24; h = hour = gap > 6 ? S.hour : (hour + gap * Math.min(1, dt * 6)) % 24; } steer = Math.max(0, steer - dt); for (let left = dt; left > 1e-4; left -= 0.05) { onStep(Math.min(left, 0.05)); life.step(Math.min(left, 0.05)); }
      cast(); moveBaby(dt); for (const o of Object.values(people)) if (!o.p.look.small) movePerson(o, jump ? 1 : dt); for (const o of Object.values(people)) if (o.p.look.small) movePerson(o, jump ? 1 : dt); const all = Object.values(life.people), doing = (a) => all.some((p) => !p.gone && p.arrived && !p.free && p.task && p.task.act === a), up = all.find((p) => p.step && !p.gone && p.settle > 0.2);
      H.tick(dt, { washing: doing('home'), cooking: doing('cook'), playing: doing('play') }); for (const n in H.loose) H.loose[n].visible = !(S && S.away && S.away[n]); H.step.visible = !!up; if (up) H.step.position.set(up.spot.seat[0], 0.12, up.spot.seat[2]); for (const d of H.leaves) d.set(life.doorOf[d.q.id].open); H.light(h, S && S.dark ? 0.24 : 1, jump ? 9 : dt);
    }
    fade(dt); camera(dt); gl.render(scene, cam); onFrame();
    /* a weak machine draws fewer dots, a very weak one also moves the shadows less often */
    if (eased) eased = false; else slow = mix(slow, (now - (frame.was || now)) / 1000, 0.05); frame.was = now; if (!(frames % 30) && slow > 0.045 && finest > 0.7) { finest = slow > 0.09 ? 0.7 : 1; canvas._w = 0; gl.shadowMap.autoUpdate = finest === 1; slow = 0; }
    if (!gl.shadowMap.autoUpdate) gl.shadowMap.needsUpdate = !(frames % 3);
  }
  size(); H.light(hour, 1, 9); next(true);

  return {
    get view() { return view; },
    setView(n) { if (!VIEWS.includes(n)) return; view = n; zoom = 1; spot = null; cut = true; hand = 0; steer = 0; lookYaw = mp.yaw; lookPitch = n === 'first' ? 0.12 : 0.26; },
    pause(on) { frozen = on; },
    /* opened while it is stopped: one picture with everybody where they are now */
    set() { once = true; },
    /* no pictures at all until it is woken; what is drawn stays */
    sleep(on) { if (on === asleep) return; asleep = on; if (on) stop(); else { last = performance.now(); frame.was = 0; next(true); } },
    /* a picture now, in the window the canvas is in */
    wake() { if (asleep || dead || (!timer && host === win())) return; stop(); next(true); },
    /* which way is up on the screen, in the floor: the camera's yaw */
    heading() { return view === 'top' ? yaw + Math.PI : lookYaw; },
    /* walking by the keys: the camera is turned by the keys, not by the body */
    turn(a) { hand = 0; steer = 0.9; lookYaw += a; lookPitch = mix(lookPitch, view === 'first' ? 0.1 : 0.26, 0.05); },
    /* where a person's or a place's words go: pixels from the corner of the picture; off: it is out of sight on that side; behind: a wall is in between */
    at(k) {
      let room = null; if (people[k] && people[k].p.gone) k = 'door'; if (k === 'baby') v.copy(baby.root.position).add(w.set(0, 0.3, 0)); else if (people[k]) { people[k].f.headAt(v); v.y += people[k].p.lie ? 0.3 : 0.24; } else v.set(...(Array.isArray(k) ? k : plan.anchors[k] || plan.anchors.door)); room = view !== 'top' && near3(eye, v, 0) < 1;
      v.applyMatrix4(cam.matrixWorldInverse); const behind = v.z > -0.05, W = canvas.clientWidth, h = canvas.clientHeight; if (behind) { const s = v.x < 0 ? -1 : 1; return { x: s < 0 ? 0 : W, y: h * 0.45, off: s, behind: room }; } v.applyMatrix4(cam.projectionMatrix); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * h; return { x: clamp(x, 0, W), y: clamp(y, 0, h), off: x < 0 ? -1 : x > W ? 1 : 0, behind: room };
    },
    /* where somebody is on the screen: head, feet and the middle between */
    box(k) {
      const o = people[k]; if (!o || o.p.gone) return null; const W = canvas.clientWidth, h = canvas.clientHeight, a = o.f.headAt(v).clone(), b = w.copy(o.f.root.position), behind = view !== 'top' && near3(eye, a, 0) < 1, near = Math.min(...[a, b].map((p) => -q3.copy(p).applyMatrix4(cam.matrixWorldInverse).z)); if (near < 0.05) return { off: true, behind };
      const pad = 0.1 * h / 2 / Math.tan(cam.fov * Math.PI / 360) / near, [x0, y0, x1, y1] = [a, b].flatMap((p) => { p.project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * h]; }), top = Math.min(y0, y1) - pad, bottom = Math.max(y0, y1) + pad * 0.4;
      return { x: (x0 + x1) / 2, top, bottom, wide: Math.max(Math.abs(x0 - x1) + pad * 2, (bottom - top) * 0.55), near, behind, off: (x0 + x1) / 2 < -20 || (x0 + x1) / 2 > W + 20 || bottom < -10 || top > h + 10 };
    },
    get me() { return me; },
    probe: { get spot() { return spot; }, people, cam, scene, gl, baby, H, look(y, p, z) { yaw = y; pitch = p; if (z) zoom = z; cut = true; } },
    close() { dead = true; stop(); off.forEach((f) => f()); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } }); gl.dispose(); gl.forceContextLoss(); },
  };
}
