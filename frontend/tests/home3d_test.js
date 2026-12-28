/* 自己的家的 3D：各种大小的一家，每个时辰都有房子住得下，床位对得上 world.js，两个人不占同一处，要去的地方都走得到，每个物种都有模型。 */
const fs = require('fs'), path = require('path');
const { CY, G, root } = require('./harness.js');
const P = CY.homePlan, W = CY.world, H = CY.housePlan, D = H.doc().home;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
const FAMILY = {
  一个人: ['mom'], 一家三口: ['mom', 'dad', 'baby', 'cat', 'dog', 'flower'],
  八口之家: ['mom', 'dad', 'baby', 'son', 'daughter', 'paternal_grandpa', 'paternal_grandma', 'maternal_grandma', 'cat', 'fish'],
  十二口: ['mom', 'dad', 'baby', 'baby', 'toddler_1', 'son', 'daughter', 'teen', 'paternal_grandpa', 'paternal_grandma', 'maternal_grandma', 'older_sister', 'dog', 'cat'],
  养了一屋子: ['mom', 'cat', 'dog', 'rabbit', 'hamster', 'guineapig', 'bird', 'fish', 'turtle', 'snake', 'gecko', 'axolotl', 'ferret', 'hedgehog', 'duck', 'chicken', 'succulent', 'cactus', 'flower', 'tree', 'orchid', 'bamboo'],
};
(async () => {
  await G.load(); await CY.level.load();
  for (const [name, list] of Object.entries(FAMILY)) for (const shop of [false, true]) {
    for (const p of G.people.slice()) await G.deletePerson(p.id); await G.load();
    for (const arch of list) await G.createPerson({ arch, name: arch }); await G.load();
    G.setProtagonist(G.people.find(p => p.person.archetype === 'mom').id); G.world.player = null; G.world.gbeds = shop ? 3 : 1; G.world.owned = shop ? Object.fromEntries(Object.keys(D.goods).map(k => [k, 1])) : {};
    if (shop) for (const id of CY.visitors.order.slice(0, 2)) await G.arrive(id, true);
    const plan = P.make(), seats = {}, say = m => `${name}${shop ? '，买齐了' : ''}：${m}`, people = Object.fromEntries(G.activePeople().map(p => [P.key(p), P.look(p)])), life = CY.houseLife(plan, people), out = plan.spots.out.stand;
    ok(plan.rooms.guest, say('没有客房')); if (list.length < 12) ok(!plan.left.length, say('摆不下 ' + plan.left)); else if (plan.left.length) console.log(say('摆不下 ' + plan.left));
    ok(G.activePeople().every(p => !P.kept(p) || plan.spots[p.id] || plan.left.includes(p.id)), say('盆和缸没有位置'));
    for (const s in plan.spots) ok(plan.ways.free(...plan.spots[s].stand) && plan.ways.open(out, plan.spots[s].stand), say(s + ' 走不到'));
    for (const r in plan.open) for (const q of plan.open[r]) ok(plan.ways.free(...q), say(r + ' 的空地站不住'));
    for (let h = 0; h < 24; h += 1.5) {
      G.setClock(h * 60); G.advance(1, false); W.agents = {}; const S = P.stage(plan, seats), taken = {};
      for (const p of G.activePeople()) {
        const k = P.key(p), t = S.tasks[k], l = W.locationOf(p); if (l.place !== 'home') { ok(!S.here.includes(k), say('不在家的还在屋里')); continue; }
        ok(!!t, say(`${h} 点 ${p.person.name} 没有去处`)); if (!t || P.small(p)) continue;
        if (t.at) { ok(!!plan.spots[t.at], say('没有这个位置 ' + t.at)); for (const u of (plan.spots[t.at] || { use: [] }).use) { ok(!taken[u], say(`${h} 点 ${p.person.name} 和 ${taken[u]} 都在 ${u}`)); taken[u] = p.person.name; } } else if (t.to) { const u = String(t.to); ok(!taken[u] || list.length > 12, say(`${h} 点两个人站在一处 ${u}`)); taken[u] = p.person.name; }
        if (G.isHuman(p) && G.isSleeping(p) && k !== 'me') { const b = W.bedOf(p), want = b && D.beds[b.room][b.i]; if (want && plan.spots[want]) ok(t.at === want, say(`${p.person.name} 没睡在自己的床上 ${t.at} ${want}`)); }
      }
      life.sync(S); for (let i = 0; i < 400; i++) life.step(0.05);
      for (const k in S.tasks) { const p = life.people[k]; ok(p.look.small || (!p.path.length && !p.gone) || p.task.act === 'escort', say(`${h} 点 ${k} 没走到`)); }
    }
  }
  /* 屋里的每一处都对得上 world.js 的一间 */
  const plan = P.make(); for (const s of Object.values(plan.spots)) { const q = P.spotIn(plan, ...s.stand); ok(W.PLACES.home.rooms[q.room], '没有这一间 ' + q.room); }
  ok(P.spotIn(plan, ...plan.spots.work.stand).room === 'study', '书桌旁算书房'); ok(P.spotIn(plan, ...plan.spots.balcony.stand).room === 'yard', '阳台算院子');
  /* 商品和物种不漏 */
  for (const it of G.E('shop') ? G.E('shop').items : []) ok(D.goods[it.id], '商品没有摆法：' + it.id);
  const src = fs.readFileSync(path.join(root, 'src/world3d/pets.js'), 'utf8'); for (const f of fs.readdirSync(path.join(root, 'config/templates/species'))) { const id = f.replace('.yaml', ''); if (id !== 'human') ok(new RegExp(`\\b${id}[:(]`).test(src), '没有模型：' + id); }
  console.log(bad ? `家的 3D：${bad} 处不通过` : '家的 3D：通过'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
