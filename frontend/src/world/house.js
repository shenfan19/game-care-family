/* 故事关的房子：把 templates/house.yaml 里的户型算成一套实在的房间、墙、门、窗、家具和站位，2D 和 3D 都照它画，走路也按它找路。
   不碰页面，不知道规则。单位米和度，x 向东，z 向南。
   CY.housePlan.of(look) -> { key, w, d, rooms, walls, doors, items, hung, spots, anchors, baby, floors, blocks, acts, ways, room } */
(function (CY) {
  const H = CY.housePlan = {}, PATH = 'templates/house.yaml', RAD = Math.PI / 180;
  let parsed = null;
  H.doc = () => { const x = (CY.game && CY.game.T && CY.game.T()[PATH]) || CY.templatesPacked[PATH]; if (!parsed || parsed.src !== x) parsed = { src: x, doc: jsyaml.load(x) }; return parsed.doc; };
  /* 哪一种户型：look.d3.room 的 size 和 guest 说了算，没写就看家里几个人；有来客的关有客房；study 写成 false 的小房子没有书房，书桌在客厅；sets 让某间改用另一套家具，比如放两张床 */
  H.kind = look => { const D = H.doc(), d3 = look.d3 || {}, R = d3.room || {}, size = R.size || (Object.keys(look.cast).length >= D.three_from ? 'three' : 'two'), guest = R.guest === undefined ? !!d3.guest : R.guest, study = R.study !== false; return { size, guest, study, key: size + (guest ? '_guest' : '') + (study ? '_study' : ''), nursery: !!R.nursery || 'baby' in look.cast, sets: R.sets || {} }; };

  /* 局部坐标转到房间里：先按 side 左右翻，再按朝向转 */
  const turn = (it, [x, z]) => { const a = it.yaw * RAD, X = x * it.side; return [it.x + X * Math.cos(a) + z * Math.sin(a), it.z - X * Math.sin(a) + z * Math.cos(a)]; };
  const spotOf = (it, s) => { const [x, z] = turn(it, s.stand), o = { stand: [x, z], yaw: (s.yaw * it.side + it.yaw) * RAD, room: it.room }; if (s.seat) { const [a, b] = turn(it, [s.seat[0], s.seat[2]]); o.seat = [a, s.seat[1], b]; } if (s.lie) o.lie = true; return o; };
  const named = (x, name) => (typeof x === 'string' ? x.replace('$', name) : Array.isArray(x) ? x.map(q => named(q, name)) : x);
  const inRoom = (r, [x, z]) => [r.x + (x < 0 ? r.w + x : x), r.z + (z < 0 ? r.d + z : z)];

  /* 墙：把各间的四条边收到同一条线上，两边都有房间的是内墙，只有一边的是外墙 */
  function wallsOf(rooms, D) {
    const lines = new Map(), put = (dir, at, from, to, after) => { const k = dir + at.toFixed(3); if (!lines.has(k)) lines.set(k, { dir, at, list: [] }); lines.get(k).list.push([from, to, after]); };
    for (const r of rooms) { put('x', r.z, r.x, r.x + r.w, 1); put('x', r.z + r.d, r.x, r.x + r.w, 0); put('z', r.x, r.z, r.z + r.d, 1); put('z', r.x + r.w, r.z, r.z + r.d, 0); }
    const out = [];
    for (const { dir, at, list } of lines.values()) {
      const cuts = [...new Set(list.flatMap(q => [q[0], q[1]]).map(v => +v.toFixed(3)))].sort((a, b) => a - b); let last = null;
      for (let i = 0; i + 1 < cuts.length; i++) {
        const m = (cuts[i] + cuts[i + 1]) / 2, on = list.filter(q => q[0] < m && q[1] > m); if (!on.length) { last = null; continue; }
        const before = on.some(q => !q[2]), after = on.some(q => q[2]), outer = before && after ? null : dir === 'x' ? (after ? 'n' : 's') : after ? 'w' : 'e';
        if (last && last.outer === outer) last.to = cuts[i + 1]; else out.push(last = { dir, at, from: cuts[i], to: cuts[i + 1], outer, holes: [], thick: D.wall });
      }
    }
    return out;
  }
  /* 房间的一条边：在哪条线上，从这头量多远 */
  const edge = (r, side, at) => { const along = side === 'n' || side === 's', L = along ? r.w : r.d, q = at < 0 ? L + at : at; return along ? { dir: 'x', at: side === 'n' ? r.z : r.z + r.d, mid: r.x + q } : { dir: 'z', at: side === 'w' ? r.x : r.x + r.w, mid: r.z + q }; };

  const made = new Map();
  H.of = look => {
    const D = H.doc(), k = H.kind(look), props = ((look.d3 || {}).room || {}).props || [], id = JSON.stringify([k, props]), hit = made.get(id);
    if (hit && hit.D === D) return Object.assign(Object.create(hit.plan), { room: (look.d3 || {}).room || {} });
    const plan = H.make(k.key, { nursery: k.nursery, props, sets: k.sets }); made.set(id, { D, plan }); return Object.assign(Object.create(plan), { room: (look.d3 || {}).room || {} });
  };
  /* sets：某间改用另一套家具，{ 房间: [套名] }；extra：靠墙另外摆的东西 [{ thing, name, rooms: [先试哪间] }]，一间摆不下试下一间，都摆不下的记在 plan.left 里 */
  H.make = (key, { nursery = false, props = [], sets = {}, extra = [] } = {}) => {
    const D = H.doc(), src = D.houses[key], more = nursery ? D.with_baby.wider : 0, [w0, d] = src.size, w = w0 + more, S0 = src.rooms, BIG = ['bedroom', 'hall', 'living'], rooms = {}, items = [], spots = {}, anchors = {}, baby = {}, hung = [], doors = [], windows = [];
    for (const name in src.rooms) { const [x0, z, w1, rd] = S0[name], x = x0 + (BIG.includes(name) || x0 < (z < S0.hall[1] ? S0.bedroom : S0.living)[0] ? 0 : more), rw = w1 + (BIG.includes(name) ? more : 0); rooms[name] = { name, x, z, w: rw, d: rd, sets: sets[name] || nursery && D.with_baby.sets[name] || (src.sets || {})[name] || [name], open: name === 'balcony' }; }
    const lay = (name, s, it) => { const o = spotOf(it, s); o.use = s.use ? named(s.use, it.name || '') : [name]; o.by = named(it.by || s.by || [], it.name || ''); spots[name] = o; };
    const place = (q, room) => {
      const r = rooms[room], T = D.things[q.thing], [x, z] = inRoom(r, q.at), it = { ...q, name: q.name || null, room, x, z, yaw: q.yaw || 0, side: q.side || 1, size: T.size }, flip = Math.round(it.yaw / 90) % 2; it.w = T.size[flip ? 1 : 0]; it.d = T.size[flip ? 0 : 1]; items.push(it);
      for (const n in T.spots) lay(named(n, it.name || ''), T.spots[n], it);
      for (const n in T.anchors) { const a = T.anchors[n], [ax, az] = turn(it, [a[0], a[2]]); anchors[n] = [ax, a[1], az]; }
      for (const n in T.baby) { const a = T.baby[n], [ax, az] = turn(it, [a[0], a[2]]); baby[n] = [ax, a[1], az]; }
    };
    const walls = wallsOf(Object.values(rooms).filter(r => !r.open), D), wallAt = e => walls.find(q => q.dir === e.dir && Math.abs(q.at - e.at) < 0.01 && q.from < e.mid && q.to > e.mid);
    for (const r of Object.values(rooms)) for (const s of r.sets) {
      const S = D.sets[s];
      for (const q of S.items || []) place(q, r.name);
      for (const n in S.spots) lay(n, { ...S.spots[n], stand: inRoom(r, S.spots[n].stand) }, { x: 0, z: 0, yaw: 0, side: 1, room: r.name });
      for (const q of S.doors || []) {
        const e = edge(r, q.side, q.at), W = wallAt(e), inward = q.side === 'n' || q.side === 'w' ? 1 : -1, o = { id: r.name + '_' + q.side, room: r.name, kind: q.kind, dir: e.dir, x: e.dir === 'x' ? e.mid : e.at, z: e.dir === 'x' ? e.at : e.mid, w: q.w, hinge: q.hinge || 1, into: q.kind === 'front' ? -inward : inward, top: q.kind === 'gap' ? D.door.gap : D.door.height };
        doors.push(o); W.holes.push({ from: e.mid - q.w / 2, to: e.mid + q.w / 2, sill: 0, top: o.top, door: o.id, kind: q.kind });
        if (q.kind === 'front') { const it = { x: o.x, z: o.z, yaw: 0, side: 1, room: r.name }, F = D.things.front.spots; for (const n in F) lay(n, F[n], it); anchors.door = [o.x, 1.75, o.z]; }
      }
      for (const q of S.windows || []) { const e = edge(r, q.side, q.at), W = wallAt(e); if (W.outer !== q.side) continue; const h = { from: e.mid - q.w / 2, to: e.mid + q.w / 2, sill: q.sill, top: q.sill + q.h, window: true, curtain: q.curtain }; W.holes.push(h); windows.push({ ...h, side: q.side, dir: e.dir, at: e.at, room: r.name }); }
      for (const q of S.hung || []) { const e = edge(r, q.side, q.at); hung.push({ ...q, wall: walls.indexOf(wallAt(e)), dir: e.dir, at: e.at, mid: e.mid }); }
    }
    for (const p of props) if (D.props[p]) place({ thing: p, ...D.props[p] }, D.props[p].room);
    for (const q of walls) q.holes.sort((a, b) => a.from - b.from);
    /* 挡路的：家具占的地、门洞以外的墙 */
    const T = D.wall / 2, blocks = items.filter(q => !q.flat).map(q => [q.x - q.w / 2, q.z - q.d / 2, q.x + q.w / 2, q.z + q.d / 2]);
    for (const q of walls) { let at = q.from - T; const cut = (a, b) => { if (b - a > 0.001) blocks.push(q.dir === 'x' ? [a, q.at - T, b, q.at + T] : [q.at - T, a, q.at + T, b]); }; for (const h of q.holes) if (h.door) { cut(at, h.from); at = h.to; } cut(at, q.to + T); }
    /* 推拉门只开左半边，右半边是不动的玻璃 */
    for (const q of doors) if (q.kind === 'slide') blocks.push([q.x, q.z - T, q.x + q.w / 2, q.z + T]);
    const front = doors.find(q => q.kind === 'front'), B = D.body, floors = Object.values(rooms).map(r => (r.open ? [r.x + B, r.z, r.x + r.w - B, r.z + r.d - B] : [r.x, r.z, r.x + r.w, r.z + r.d])); floors.push([front.x - front.w / 2 + B, front.z, front.x + front.w / 2 - B, front.z + D.porch - B]);
    for (const a in D.acts) if (!D.acts[a].at.some(s => spots[s])) throw new Error('house.yaml: ' + a);
    const plan = { key, w, d, full: d + Math.max(D.porch, ...Object.values(rooms).map(r => (r.open ? r.d : 0))), height: D.height, low: D.low, porch: D.porch, timing: D.door, rooms, walls, doors, windows, items, hung, spots, anchors, baby, floors, blocks, body: B, acts: D.acts, props, left: [], room: {} };
    plan.ways = H.ways(plan); for (const q of extra) if (!H.fit(plan, q, { D, place, spots, T })) plan.left.push(q.name || q.thing); return plan;
  };
  /* 靠着墙给一件东西找地方：不压别的家具，不挡门窗前和站的地方，摆下以后每一处都还走得到 */
  H.fit = (plan, q, { D, place, spots, T }) => {
    const [sw, sd] = D.things[q.thing].size, B = D.body, STEP = 0.1, AIR = 0.03, S = Object.values(spots).map(s => s.stand), out = spots.out.stand;   /* const-ok 米 */
    for (const name of q.rooms) {
      const r = plan.rooms[name]; if (!r) continue;
      for (const [side, yaw] of [['n', 0], ['s', 180], ['w', 90], ['e', 270]]) {   /* const-ok 朝向 */
        const along = side === 'n' || side === 's', L = along ? r.w : r.d, rim = T + AIR, off = rim + sd / 2;
        for (let a = rim + sw / 2; a <= L - rim - sw / 2 + 1e-6; a += STEP) {
          const at = along ? [a, side === 'n' ? off : r.d - off] : [side === 'w' ? off : r.w - off, a], x = r.x + at[0], z = r.z + at[1], w = along ? sw : sd, d = along ? sd : sw, box = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
          if (plan.blocks.some(k => k[0] < box[2] + AIR && k[2] > box[0] - AIR && k[1] < box[3] + AIR && k[3] > box[1] - AIR)) continue;
          const gap = (px, pz) => Math.hypot(Math.max(box[0] - px, px - box[2], 0), Math.max(box[1] - pz, pz - box[3], 0));
          if (plan.doors.some(k => gap(k.x, k.z) < k.w / 2 + 0.3) || S.some(k => gap(...k) < B + AIR * 2)) continue;   /* const-ok 门前留的空 */
          if (D.things[q.thing].tall && plan.windows.some(k => k.room === name && k.side === side && k.to > (along ? box[0] : box[1]) && k.from < (along ? box[2] : box[3]))) continue;
          const block = box, was = plan.ways; plan.blocks.push(block); plan.ways = H.ways(plan); const been = plan.ways.from(out), rad = yaw * RAD, front = D.things[q.thing].spots, stand = front && Object.values(front)[0].stand, mine = stand && [x + stand[0] * Math.cos(rad) + stand[1] * Math.sin(rad), z - stand[0] * Math.sin(rad) + stand[1] * Math.cos(rad)];
          if (S.every(k => been(...k)) && (!mine || been(...mine))) { place({ ...q, at, yaw }, name); return true; }
          plan.blocks.pop(); plan.ways = was;
        }
      }
    }
    return false;
  };
  H.roomAt = (plan, x, z) => Object.values(plan.rooms).find(r => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d) || null;
  /* 两点之间的墙：从 (x, z) 沿 (dx, dz) 走 far 米，碰到没有洞的墙就停，返回能走多远 */
  H.reach = (plan, x, z, dx, dz, far, gap = 0) => {
    let out = far; const t2 = plan.walls[0].thick / 2 + gap;
    for (const q of plan.walls) { const [p, v, s, u] = q.dir === 'x' ? [z, dz, x, dx] : [x, dx, z, dz]; if (Math.abs(v) < 1e-6 || (q.at - p) * v < 0) continue; const t = (Math.abs(q.at - p) - t2) / Math.abs(v), at = s + u * Math.max(0, t); if (t >= out || at < q.from - t2 || at > q.to + t2 || q.holes.some(h => h.door && at > h.from + gap && at < h.to - gap)) continue; out = Math.max(0, t); }
    return out;
  };

  /* 找路：10 厘米的格子，能直走就拉直；过门从正中穿过去 */
  H.ways = plan => {
    const C = 0.1, NX = Math.ceil(plan.w / C), NZ = Math.ceil(plan.full / C), B = plan.body, shut = new Uint8Array(NX * NZ).fill(1);
    for (const [a, b, c, d] of plan.floors) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i + 0.5) * C, z = (j + 0.5) * C; if (x > a && x < c && z > b - C && z < d + (d === plan.d ? C : 0)) shut[j * NX + i] = 0; }
    for (const [a, b, c, d] of plan.blocks) for (let j = Math.max(0, Math.floor((b - B) / C) - 1); j < Math.min(NZ, (d + B) / C + 1); j++) for (let i = Math.max(0, Math.floor((a - B) / C) - 1); i < Math.min(NX, (c + B) / C + 1); i++) { const x = (i + 0.5) * C, z = (j + 0.5) * C; if (x > a - B && x < c + B && z > b - B && z < d + B) shut[j * NX + i] = 1; }
    const lim = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v / C))), cell = (x, z) => [lim(x, NX), lim(z, NZ)], free = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && !shut[j * NX + i];
    const near = (x, z) => { const [a, b] = cell(x, z); if (free(a, b)) return [a, b]; for (let r = 1; r < 12; r++) { let best = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (free(a + i, b + j)) { const q = Math.hypot((a + i + 0.5) * C - x, (b + j + 0.5) * C - z); if (q < bd) { bd = q; best = [a + i, b + j]; } } if (best) return best; } return [a, b]; };
    const clear = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (C * 0.5)); for (let i = 1; i < n; i++) if (!free(...cell(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n))) return false; return true; };
    const gates = plan.doors.filter(q => q.kind !== 'gap').map(q => (q.kind === 'slide' ? { ...q, x: q.x - q.w / 4, w: q.w / 2 } : q)), across = (g, x, z) => (g.dir === 'x' ? [z - g.z, x - g.x] : [x - g.x, z - g.z]);
    /* 一段路的拐点；found 是假的时候两处不通 */
    const search = (from, to) => {
      const s = near(...from), g = near(...to), key = c => c[1] * NX + c[0], cost = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), done = new Uint8Array(NX * NZ), heap = [], G = key(g);
      const push = (v, id) => { let i = heap.push([v, id]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
      const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
      cost[key(s)] = 0; push(0, key(s));
      while (heap.length) { const id = pop(); if (done[id]) continue; done[id] = 1; if (id === G) break; const x = id % NX, z = (id - x) / NX; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && free(x + i, z + j) && (!(i && j) || (free(x + i, z) && free(x, z + j)))) { const n = (z + j) * NX + x + i, v = cost[id] + Math.hypot(i, j); if (v < cost[n]) { cost[n] = v; prev[n] = id; push(v + Math.hypot(x + i - g[0], z + j - g[1]), n); } } }
      const out = []; for (let c = G; c >= 0; c = prev[c]) out.unshift([((c % NX) + 0.5) * C, (Math.floor(c / NX) + 0.5) * C]); return { out, found: !!done[G] };
    };
    const pull = (from, pts) => { const out = []; let at = from, i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(at, pts[j])) j--; out.push(pts[j]); at = pts[j]; i = j + 1; } return out; };
    return {
      free: (x, z) => free(...cell(x, z)), clear,
      /* 点在墙里、柜子上时，离它最近的能站的地方 */
      nearest(x, z) { if (free(...cell(x, z))) return [x, z]; const [i, j] = near(x, z); return [(i + 0.5) * C, (j + 0.5) * C]; },
      /* 从一处出发走得到哪些地方：返回一个问 (x, z) 的函数 */
      from(at) { const seen = new Uint8Array(NX * NZ), todo = [near(...at)]; seen[todo[0][1] * NX + todo[0][0]] = 1; while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (free(a, b) && !seen[b * NX + a]) { seen[b * NX + a] = 1; todo.push([a, b]); } } return (x, z) => { const [i, j] = cell(x, z); return !!seen[j * NX + i]; }; },
      open: (a, b) => search(a, b).found,
      path(from, to) {
        const { out } = search(from, to); if (free(...cell(...to))) out.push(to.slice()); const line = [from, ...out], path = []; let start = from, leg = [];
        for (let i = 1; i < line.length; i++) {
          const g = gates.find(q => { const [a, s] = across(q, ...line[i - 1]), [b] = across(q, ...line[i]); return Math.abs(s) < q.w / 2 && a * b <= 0 && a !== b && b !== 0; });
          if (!g) { leg.push(line[i]); continue; }
          const sign = Math.sign(across(g, ...line[i])[0]), pt = k => { const p = g.dir === 'x' ? [g.x, g.z + sign * k] : [g.x + sign * k, g.z]; p.door = g.id; return p; }, D = g.kind === 'slide' ? 0.3 : 0.38, b = pt(D), at = q => { const [n, s] = across(g, ...q); return Math.abs(n) < 0.5 && Math.abs(s) < g.w; };
          while (leg.length && at(leg[leg.length - 1])) leg.pop(); while (i + 1 < line.length && at(line[i])) i++;
          const last = leg[leg.length - 1] || start, [n0, s0] = across(g, ...last); if (Math.abs(n0) > D || Math.abs(s0) > 0.06) leg.push(pt(-Math.min(D, Math.abs(n0)))); path.push(...pull(start, leg), b); start = b; leg = i + 1 < line.length ? [] : [line[i]];
        }
        path.push(...pull(start, leg)); return path;
      },
    };
  };
})(globalThis.CY = globalThis.CY || {});
