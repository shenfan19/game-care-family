/* 故事关的屋里人：谁在哪、走到哪了、哪扇门开着。2D 和 3D 都从这里读位置，自己不画，也不知道规则。
   CY.houseLife(plan, cast, opts) -> { people, doors, baby, sync(state), step(dt), walk(x, z, dt), stroll(to), gone(k), moving }
   cast: { 名字: { age, she, start, gone } }；opts.baby 家里有宝宝。look.pet 是动物和花草，look.fixed 不走动，look.small 是不会走的婴儿，躺在哪由任务的 at 说。
   一个人 p：x z yaw 站的地方和朝向，settle 0 站着 1 坐下或躺好，seat 坐处，pose 姿势，gait 一共走过几米（步子按它迈），path 还没走的拐点 */
(function (CY) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const turnTo = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const LANE = ['lane', 'lane2'], ADULT = 1.72;
  /* 身高，米；3D 的身体和坐高都按它 */
  CY.houseHeight = ({ age = 33, she = false }) => (age < 13 ? 0.86 + age * 0.055 : (she ? 1.62 : 1.74) - (age >= 60 ? 0.06 : 0));

  CY.houseLife = (plan, cast, { baby = false } = {}) => {
    const people = {}, spots = plan.spots, ways = plan.ways, doors = plan.doors.filter(q => q.kind !== 'gap').map(q => ({ ...q, open: 0 })), gates = plan.doors.map(q => (q.kind === 'slide' ? { ...q, x: q.x - q.w / 4 } : q)), doorOf = Object.fromEntries(doors.map(q => [q.id, q]));
    let S = null, rate = 1, now = 0;   /* now 是屋里走过的秒数 */
    const all = () => Object.values(people), use = k => (spots[k] ? spots[k].use : [k]);
    /* 两个人不坐同一个位置 */
    const taken = (p, k) => all().some(o => o !== p && !o.gone && o.key && use(o.key).some(q => use(k).includes(q)));
    const length = p => { let l = 0, a = [p.x, p.z]; for (const b of p.path) { l += far(a, b); a = b; } return l; };

    /* 挨着一个人：他旁边的座位，没有就在他身边找一块空地 */
    function nextTo(p, o) {
      if (!o) return { key: 'lead', spot: spots.lead, pose: 'stand' }; if (o.wait) begin(o, o.wait);
      if (o.look.fixed) { const s = o.spot; return { key: 'by', spot: { stand: s.stand, yaw: Math.atan2(s.seat[0] - s.stand[0], s.seat[2] - s.stand[1]) }, pose: 'help' }; }
      const mid = o.path.length > 0 && !!S && !!S.still && S.still.has(o.k);   /* 他走到一半被叫住，站在原地等：去他站的地方，不去他本来要去的地方 */
      if (!mid) for (const [k, pose] of (spots[o.key] || {}).by || []) if (spots[k] && !taken(p, k)) return { key: k, spot: spots[k], pose };
      const c = mid ? [o.x, o.z] : o.spot.stand; let best = null, bd = 1e9;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = c[0] + Math.sin(a) * 0.62, z = c[1] + Math.cos(a) * 0.62; if (!ways.free(x, z) || !ways.clear([x, z], c) || all().some(q => q !== p && q !== o && !q.gone && Math.hypot(q.x - x, q.z - z) < 0.45)) continue; const l = Math.hypot(x - p.x, z - p.z); if (l < bd) { bd = l; best = [x, z]; } }
      const at = best || c, t = mid ? c : o.spot.seat || c; return { key: 'by', spot: { stand: at, yaw: Math.atan2(t[0] - at[0], t[t.length - 1] - at[1]) }, pose: o.look.small || o.look.pet ? 'squat' : o.look.age >= 60 ? 'help' : 'stand' };
    }
    /* 小孩坐椅子要垫高，进厨房要踩小凳 */
    function lift(p) {
      const small = 1 - p.scale, s = p.spot; p.step = false; if (p.look.pet) return;
      if (s.seat && !s.lie && p.pose !== 'bed') p.spot = { ...s, seat: [s.seat[0], s.seat[1] + 0.47 * small, s.seat[2]] };
      else if (small > 0.15 && (p.key === 'cook' || p.key === 'wash')) { p.spot = { ...s, seat: [s.stand[0], 0.24, s.stand[1] - 0.12] }; p.step = true; }
    }
    function begin(p, task) {
      const A = task.at ? { at: [task.at], pose: task.pose } : plan.acts[task.act] || plan.acts.lead, list = A.at.filter(k => spots[k]); p.task = task; p.wait = null;
      let key = list.find(k => !taken(p, k)) || list[list.length - 1], pose = A.pose; p.spot = spots[key]; if (p.spot.lie) pose = 'lie'; else if (!pose || pose === 'lie') pose = p.spot.seat ? 'sit' : 'stand'; else if (pose === 'bed' && !/bed/.test(key)) pose = 'sit';
      if (task.act === 'with') { const w = nextTo(p, people[task.face]); key = w.key; p.spot = w.spot; pose = task.pose || w.pose; }
      if (task.act === 'escort') { key = 'by'; pose = 'stand'; p.spot = { stand: [p.x, p.z], yaw: null }; }
      p.key = key; p.pose = pose; lift(p); p.hold = A.baby || null; p.arrived = false; p.since = 0; p.free = false;
      const to = task.to || p.spot.stand; p.path = far(to, [p.x, p.z]) < 0.05 ? [] : ways.path([p.x, p.z], to); const l = length(p);
      p.speed = task.act === 'stroll' ? 0.62 : task.hurry ? clamp(l * rate / 0.8, 2, 3.8) : clamp(l / 2.4, 1.5, 3);
      if (task.to) { p.spot = { stand: to, yaw: task.yaw ?? null }; p.key = 'to'; if (task.pose) p.pose = task.pose; }
    }
    /* 新的一件马上接；上一件刚到手的先让人看见 */
    function give(p, task) {
      if (p.task && p.task.id === task.id) { p.wait = null; return; } if (p.wait && p.wait.id === task.id) return;
      if (p.task && p.task.hurry && p.task.id !== 'start' && (!p.arrived || p.since < 0.45)) p.wait = task; else begin(p, task);
    }
    const rest = p => { p.arrived = true; p.since = 0; p.seat = p.spot && p.spot.seat || null; p.lie = !!(p.spot && p.spot.lie); };
    /* 一上来就在该在的地方，不从门口走进来 */
    const settle = p => { if (p.task.act !== 'escort') { [p.x, p.z] = p.spot.stand; p.path = []; rest(p); p.settle = p.seat ? 1 : 0; if (typeof p.spot.yaw === 'number') p.yaw = p.spot.yaw; } };
    const vanish = p => { p.gone = true; p.key = null; p.path = []; p.task = p.wait = null; };

    const enter = (k, look) => {
      const p = people[k] = { k, look, height: look.height || CY.houseHeight(look), x: 0, z: 0, yaw: 0, path: [], task: null, wait: null, arrived: true, since: 9, speed: 1.2, settle: 0, seat: null, gait: 0, gone: !!look.gone }; p.scale = p.height / ADULT;
      if (p.gone) [p.x, p.z] = spots.out.stand; else { begin(p, { id: 'start', act: look.start || 'lead' }); settle(p); }
    };
    for (const [k, look] of Object.entries(cast)) enter(k, look);

    function step1(p, dt) {
      if (p.gone || p.look.small) return; p.since += dt; if (p.path.length && S && S.still && S.still.has(p.k) && !p.strolled) return; const px = p.x, pz = p.z; if (p.task.act === 'escort') alongside(p, dt);
      if (p.path.length) {
        p.settle = Math.max(0, p.settle - dt * 5);
        if (p.settle <= 0.001) { let left = p.speed * dt; while (left > 0 && p.path.length) { const [x, z] = p.path[0], l = Math.hypot(x - p.x, z - p.z); if (l <= left) { p.x = x; p.z = z; left -= l; p.path.shift(); } else { p.yaw = turnTo(p.yaw, Math.atan2(x - p.x, z - p.z), Math.min(1, dt * 14)); p.x += (x - p.x) / l * left; p.z += (z - p.z) / l * left; left = 0; } } }
        if (!p.path.length) { rest(p); if (p.task.act === 'stroll') { p.leg = (p.leg || 0) + 1; p.path = ways.path([p.x, p.z], spots[LANE[p.leg % 2]].stand); } if (p.task.act === 'leave') vanish(p); }
      } else {
        if (!p.arrived) rest(p); p.settle = p.free ? Math.max(0, p.settle - dt * 5) : Math.min(p.seat ? 1 : 0, p.settle + dt * 5);
        if (p.spot && typeof p.spot.yaw === 'number') p.yaw = turnTo(p.yaw, p.spot.yaw, Math.min(1, dt * 11));
      }
      p.moved = Math.hypot(p.x - px, p.z - pz); p.gait += p.moved; if (p.wait && p.arrived && p.since >= 0.45) begin(p, p.wait);
    }
    /* 挽着走：走在另一个人的南边，步子跟着他 */
    function alongside(p, dt) {
      const o = people[p.task.face]; if (!o || o.gone) return; const x = o.x, z = ways.free(o.x, o.z + 0.44) ? o.z + 0.44 : o.z - 0.44, l = Math.hypot(x - p.x, z - p.z); p.turn = (p.turn || 0) - dt;
      if (l > 0.5) { if (p.turn <= 0) { p.turn = 0.3; p.path = ways.path([p.x, p.z], [x, z]); p.speed = clamp(length(p) / 0.7, 1.5, 3.8); } return; }
      p.path = []; if (p.settle < 0.01) { const m = Math.min(l, 1.4 * dt); if (l > 1e-4) { p.x += (x - p.x) / l * m; p.z += (z - p.z) / l * m; } }
      p.spot = { stand: [p.x, p.z], yaw: o.yaw }; p.seat = null; p.pose = Math.sin(o.yaw) > 0 === z > o.z ? 'armL' : 'armR';
    }
    /* 门：有人要从这里过、走近了就开；过去了、门边没有人就关 */
    function swing(dt) {
      for (const q of doors) {
        const want = all().some(p => { if (p.gone) return false; const dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz), [n, s] = q.dir === 'x' ? [dz * q.into, dx] : [dx * q.into, dz]; return (l < 0.95 + p.speed * 0.3 && p.path.some(b => b.door === q.id)) || (Math.abs(s) < q.w * 0.6 && n > -0.45 && n < 1) || (p.free && l < 1.15); });
        q.open = clamp(q.open + (want ? dt / plan.timing.open : -dt / plan.timing.close));
      }
    }

    const life = {
      plan, people, doors, doorOf, get baby() { if (!baby) return null; let h = null; for (const p of all()) if (p.hold && p.arrived && !p.gone && (!h || p.k === 'me')) h = p; return { by: h, where: h ? h.hold : 'cot' }; },
      gone: k => !!people[k] && people[k].gone,
      /* state: { hour, dark, crying, busy, meFace, rate, tasks: { 谁: { id, act, hurry, face, soft } }, moods, here: [在家的人] }；不在 here 里的从大门出去 */
      sync(s) {
        const first = !S; S = s; rate = s.rate || 1;
        for (const k of Object.keys(people).sort((a, b) => (a === 'me') - (b === 'me'))) {
          const p = people[k], stay = s.here.includes(k), t = s.tasks[k]; p.mood = s.moods[k] || 0; p.awake = !(s.asleep && s.asleep.has(k));
          if (p.look.small) { p.gone = !stay; if (!stay) { p.spot = p.lies = null; continue; } p.lies = t.at; p.yaw = t.yaw; p.holder = t.by || null; p.crying = !!t.crying; p.spot = { stand: t.stand, seat: t.at, yaw: t.yaw }; [p.x, p.z] = t.stand; p.task = t; continue; }
          if (!stay) { if (!p.gone) { if (first) vanish(p); else give(p, { id: 'leave', act: 'leave' }); } continue; }
          if (p.gone) { p.gone = false; [p.x, p.z] = spots.out.stand; p.yaw = Math.PI; p.settle = 0; p.seat = null; p.task = null; p.key = null; }
          if (!t) { if (!p.task) begin(p, { id: 'in', act: 'lead' }); continue; } p.face = t.face || null;
          if (p.strolled && t.soft && (t.soft === 'stay' || now < p.strolled)) continue; p.strolled = 0; give(p, t); if (first) settle(p);
        }
      },
      get state() { return S; },
      /* 有人来了、走了、换了样子；画面看见 people 里多了谁少了谁就跟着添减 */
      enter(k, look, gone) { const o = people[k]; if (o) { o.look = look; o.height = look.height || CY.houseHeight(look); o.scale = o.height / ADULT; return; } enter(k, { ...look, gone }); people[k].look = look; },
      drop(k) { delete people[k]; },
      /* 停画了一阵再接着画：人已经在要去的地方了 */
      snap() { for (const p of all()) if (!p.gone && !p.look.small && p.path.length) { if (p.task.act === 'leave') vanish(p); else if (p.task.act !== 'stroll') settle(p); } },
      get moving() { return all().some(p => !p.gone && (p.path.length > 0 || p.moved > 0 || p.pushed > 0 || (p.settle > 0 && p.settle < 1))) || doors.some(q => q.open > 0 && q.open < 1); },
      step(dt) { now += dt; for (const p of all()) step1(p, dt); swing(dt); },
      /* 自己走到点的地方；手上有事时不走 */
      get idle() { const p = people.me; return !!p && !p.gone && !(S && S.busy); },
      stroll(to) { if (!life.idle) return; begin(people.me, { id: 'walk' + now, act: 'lead', to: ways.nearest(...to) }); const p = people.me; p.strolled = now + 20; p.speed = clamp(p.speed, 2, 3); },
      /* 按着方向键走：dx dz 是方向，碰到墙和家具贴着滑过去；大门外只有门口那一小块，出得去也回得来 */
      walk(dx, dz, dt) {
        const p = people.me, l = Math.hypot(dx, dz); if (!l || !life.idle) return false;
        if (!p.free) { p.task = { id: 'free', act: 'lead' }; p.wait = null; p.key = 'free'; p.pose = 'stand'; p.hold = null; p.path = []; p.free = true; p.arrived = true; p.step = false; p.speed = 2.4; }
        p.strolled = now + 20; p.spot = { stand: [p.x, p.z], yaw: null }; if (p.settle > 0.001) return true;
        p.seat = null; p.lie = false; const m = p.speed * dt, ux = dx / l, uz = dz / l, go = (x, z) => { if (Math.hypot(x - p.x, z - p.z) < m * 0.2) return false; /* 没挪动不算走成，不然轮不到往门中间让 */ if (!ways.free(x, z) && ways.free(p.x, p.z)) return false; const q = doors.find(o => o.open < 0.75 && ((n, a, b) => Math.abs(b) < o.w / 2 && n * a <= 0)(...(o.dir === 'x' ? [p.z - o.z, z - o.z, x - o.x] : [p.x - o.x, x - o.x, z - o.z]))); if (q) return false; const w = Math.hypot(x - p.x, z - p.z); p.x = x; p.z = z; p.gait += w; p.pushed = (p.pushed || 0) + w; return true; };
        p.yaw = turnTo(p.yaw, Math.atan2(ux, uz), Math.min(1, dt * 14));
        if (!go(p.x + ux * m, p.z + uz * m)) { const a = Math.abs(ux) >= Math.abs(uz); if (!(a ? go(p.x + ux * m, p.z) || go(p.x, p.z + uz * m) : go(p.x, p.z + uz * m) || go(p.x + ux * m, p.z))) { /* 正对着门框时往门中间让一点 */ const q = gates.find(o => Math.hypot(o.x - p.x, o.z - p.z) < 0.85); if (q) { const side = q.dir === 'x' ? Math.sign(q.x - p.x) * Math.min(m, Math.abs(q.x - p.x)) : Math.sign(q.z - p.z) * Math.min(m, Math.abs(q.z - p.z)); if (q.dir === 'x' && Math.abs(uz) > 0.6) go(p.x + side, p.z); else if (q.dir === 'z' && Math.abs(ux) > 0.6) go(p.x, p.z + side); } } }
        return true;
      },
      /* 身子现在在哪：坐下时滑到座位上 */
      place(p) { const k = p.settle * p.settle * (3 - 2 * p.settle), t = p.seat || [p.x, 0, p.z]; return [mix(p.x, t[0], k), mix(0, t[1], k), mix(p.z, t[2], k), k]; },
      /* 这一帧身子走了几米：找路走的加按键走的 */
      paced(p) { const m = (p.moved || 0) + (p.pushed || 0); p.moved = p.pushed = 0; return m; },
    };
    return life;
  };
})(globalThis.CY = globalThis.CY || {});
