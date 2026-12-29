/* 故事关的房子：两种户型乘有无客房都摆得下、走得通，各关引用的名字都在；屋里人走路、开门、按键走动的约定。 */
const { CY } = require('./harness.js');
const V = CY.level, H = CY.housePlan;
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
const D = H.doc(), DT = 0.05;

/* 户型 */
for (const key of Object.keys(D.houses)) for (const nursery of [false, true]) for (const props of [[], ['piano'], ['fan'], ['walker'], ['mat', 'walker', 'reed', 'ball', 'blocks']]) {
  const P = H.make(key, { nursery, props }), say = m => `${key} ${nursery ? '有婴儿' : ''} ${props}：${m}`, out = P.spots.out.stand;
  for (const [n, s] of Object.entries(P.spots)) { ok(P.ways.free(...s.stand), say(n + ' 站的地方被挡住')); ok(P.ways.open(out, s.stand), say(n + ' 走不到')); }
  for (const a of P.items) {
    const r = P.rooms[a.room]; ok(a.x - a.w / 2 > r.x + .04 && a.x + a.w / 2 < r.x + r.w - .04 && a.z - a.d / 2 > r.z + .04 && a.z + a.d / 2 < r.z + r.d - .04, say(`${a.thing} 出了 ${a.room}`));
    for (const b of P.items) if (a !== b && !a.flat && !b.flat) ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - .005 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2 - .005, say(`${a.thing} 和 ${b.thing} 叠在一起`));
  }
  for (const q of P.doors) { const g = .3, thru = o => { const a = q.dir === 'x' ? [q.x + o, q.z - g] : [q.x - g, q.z + o], b = q.dir === 'x' ? [q.x + o, q.z + g] : [q.x + g, q.z + o]; return P.ways.free(...a) && P.ways.free(...b) && P.ways.clear(a, b); }; ok([0, -.25, .25].some(o => thru(o * q.w)), say(q.id + ' 的门洞不通')); }
  for (const [a, A] of Object.entries(P.acts)) ok(A.at.some(k => P.spots[k]), say('动作没有地方做：' + a));
  ok(!!P.rooms.guest === key.includes('guest') && !!P.rooms.study === key.includes('study') && P.spots.work.room === (P.rooms.study ? 'study' : 'living'), say('客房或书房'));
}

/* 各关 */
(async () => {
  for (const id of V.ids()) {
    const L = V.get(id); if (!L || !L.look || !L.look.d3) continue; const d = L.look.d3, say = m => id + '：' + m, P = H.of(L.look);
    const used = [...Object.values(d.home || {}).flat(), ...Object.values(d.night || {}), ...Object.values(d.called || {}), ...Object.values(d.net || {}), ...Object.values(d.do || {}).flat(), ...(d.help_act ? [d.help_act] : [])];
    ok(used.every(a => a === 'out' || P.acts[a]), say('没有这个动作 ' + used.filter(a => !P.acts[a]))); ok(!d.guest || !!P.rooms.guest || d.room.guest === false, say('来客没有客房'));
    ok(Object.keys(d.beds || {}).every(k => P.spots[k] || P.items.some(i => i.name === k) || k === 'baby'), say('beds 写了没有的床 ' + Object.keys(d.beds || {})));
    ok((d.room.props || []).every(p => D.props[p] || typeof p === 'string'), say('道具'));
  }

  /* 走路：不穿墙，过门时门开着，过后关上，急事几秒内到 */
  const P = H.make('three_guest', {}), cast = { me: { age: 40, she: true }, kid: { age: 9 }, elder: { age: 72 } }, life = CY.houseLife(P, cast), me = life.people.me;
  const sync = (tasks, busy = false, here = ['me', 'kid', 'elder']) => life.sync({ hour: 9, dark: false, crying: false, busy, meFace: null, rate: 1, moods: {}, here, tasks });
  const crossed = (a, b) => P.doors.find(q => q.kind !== 'gap' && (q.dir === 'x' ? (a[1] - q.z) * (b[1] - q.z) < 0 && Math.abs(b[0] - q.x) < q.w / 2 : (a[0] - q.x) * (b[0] - q.x) < 0 && Math.abs(b[1] - q.z) < q.w / 2));
  const go = (tasks, limit, name) => {
    sync(tasks, true); let t = 0, seen = 0, walked = 0; const from = me.gait;
    while (t < limit && !(me.arrived && !me.path.length && !me.wait && t > .1)) { const a = [me.x, me.z]; life.step(DT); t += DT; const b = [me.x, me.z]; walked += Math.hypot(b[0] - a[0], b[1] - a[1]); ok(!P.blocks.some(([x0, z0, x1, z1]) => b[0] > x0 - .1 && b[0] < x1 + .1 && b[1] > z0 - .1 && b[1] < z1 + .1), name + ' 穿过了挡路的东西'); const q = crossed(a, b); if (q) { seen++; ok(life.doorOf[q.id].open > .5, name + ' 过 ' + q.id + ' 时门没开'); } }
    ok(t < limit, name + ' 走得太久'); ok(Math.abs(me.gait - from - walked) < .02, name + ' 步子和路程对不上'); for (let i = 0; i < 60; i++) life.step(DT); return seen;
  };
  const rest = { kid: { id: 'k', act: 'sofa' }, elder: { id: 'e', act: 'chair' } };
  sync({ me: { id: 'a', act: 'lead' }, ...rest }); life.step(DT);
  ok(go({ me: { id: 'b', act: 'guestbed', hurry: true }, ...rest }, 8, '去客房') === 1, '去客房要过一扇门'); ok(life.doors.every(q => q.open === 0), '人过去以后门要关上');
  ok(go({ me: { id: 'c', act: 'balcony', hurry: true }, ...rest }, 8, '客房到阳台') === 2, '客房到阳台要过两扇门');
  const twice = { me: { id: 'd', act: 'lead' }, kid: { id: 'k2', act: 'sofa' }, elder: { id: 'e2', act: 'sofa' } }; go(twice, 9, '回来'); for (let i = 0; i < 200; i++) life.step(DT); ok(life.people.kid.key !== life.people.elder.key, '两个人坐到了一个位置');

  /* 按键走 */
  const idle = { me: { id: 'idle', act: 'lead', soft: 'stay' }, ...rest }; sync(idle); for (let i = 0; i < 200; i++) life.step(DT);
  const press = (dx, dz, s) => { let hit = 0; for (let t = 0; t < s; t += DT) { const a = [me.x, me.z]; life.walk(dx, dz, DT); life.step(DT); const b = [me.x, me.z]; if (!P.ways.free(...b)) hit++; const q = crossed(a, b); if (q && life.doorOf[q.id].open < .7) hit++; } return hit; };
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) ok(press(dx, dz, 6) === 0, `按键走 ${dx},${dz} 穿进了东西`);
  const at = [me.x, me.z]; sync(idle); for (let i = 0; i < 40; i++) life.step(DT); ok(Math.hypot(me.x - at[0], me.z - at[1]) < .01, '走过以后要停在那里');
  /* 从每个门洞前按着键走过去，站偏一点也过得去；大门两边都走得通 */
  for (const q of P.doors) for (const side of [-1, 1]) for (const off of [-.3, 0, .3]) {
    const mid = q.kind === 'slide' ? q.x - q.w / 4 : q.x, w = q.kind === 'slide' ? q.w / 2 : q.w, a = q.dir === 'x' ? [mid + w * off, q.z + side * .8] : [q.x + side * .8, q.z + w * off]; if (!P.ways.free(...a)) continue;
    [me.x, me.z] = a; me.path = []; press(q.dir === 'x' ? 0 : -side, q.dir === 'x' ? -side : 0, 2); ok((q.dir === 'x' ? me.z - q.z : me.x - q.x) * side < 0, `按键过不去 ${q.id} ${side} ${off}`);
  }
  /* 点哪走哪：点在柜子里、墙里也走到最近的地方，走到门外的平台还回得来 */
  sync(idle); for (const to of [P.spots.out.stand, P.spots.hall.stand, [P.items[0].x, P.items[0].z], [0, 0], P.spots.out.stand, P.spots.cook.stand]) { life.stroll(to); const end = me.spot.stand; ok(P.ways.free(...end), '点到了站不了的地方'); for (let t = 0; t < 15 && me.path.length; t += DT) life.step(DT); ok(Math.hypot(me.x - end[0], me.z - end[1]) < .02, '点了走不到 ' + to); }
  sync({ me: { id: 'w', act: 'work' }, ...rest }, true); const x = me.x; ok(life.walk(1, 0, DT) === false && me.x === x, '手上有事时按键不走'); for (let i = 0; i < 200; i++) life.step(DT); ok(me.key === 'work', '来了新任务要自己过去');
  sync(idle, false, ['me', 'elder']); for (let i = 0; i < 400; i++) life.step(DT); ok(life.gone('kid'), '出门的人要走出去'); sync(idle); life.step(DT); ok(!life.gone('kid'), '喊了要回来');
  console.log(bad ? `房子：${bad} 处不通过` : '房子：通过'); process.exit(bad ? 1 : 0);
})();
