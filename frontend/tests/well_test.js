/* 故事关里每人的身和心、两样病一起、谁一定在谁可选、倒计时。用法：node tests/well_test.js */
const { CY, G } = require('./harness');
const V = CY.level, W = CY.levelWell, Q = CY.levelIll; let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; if (!ok || process.argv.includes('-v')) console.log((ok ? '通过 ' : '失败 ') + name + '  ' + detail); };
let seed = 7; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
V.save = () => {};
const blank = () => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {} } }; };
/* 过一周。红线一直按住不涨，只看身心；cook 说做不做饭 */
const week = (L, s, cook, upto = Infinity, each) => { const r = V.start(L, s, 0); while (!r.over && r.t < upto) { V.tick(L, r, 0.1); for (const m in L.meters) r.meters[m] = 0; if (r.card) V.choose(L, r, V.options(L, r).find(o => !o.off).k); if (cook) for (const o of r.open) if (o.kind === 'meal') V.order(L, r, o.act, o.id); if (each) each(r); } return r; };
(async () => {
  await G.load(); blank(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js'); const D = W.doc();
  check('每一章都写了谁做饭', V.ids().every(id => D.homes[id]) && Object.keys(D.homes).every(id => V.ids().includes(id)));
  for (const id of V.ids()) { const L = V.get(id), a = W.cook(L); check(id + ' 做饭的事和人都在', (a === null || a in L.acts || a in (L.care || {})) && CY.levelWays.duties().homes[id].cook.length > 0 && CY.levelWays.duties().homes[id].cook.every(q => q.who.every(k => k in L.look.cast || V.castOf(id).maybe.includes(k)))); }   /* 归谁在 duty.yaml：逻辑表 R21 */
  /* 忘了做饭：身子一天天往下掉，有人倒下；做了就好好的 */
  const L = V.get('niece'), none = week(L, V.init(L), false), fed = week(L, V.init(L), true);   /* 侄女这章的饭只归你：duty.yaml 里 apart 写着 ta */
  check('七天不做饭，有人撑不住', none.over && ['well', 'worn'].includes(none.over.fail) && none.over.who in L.look.cast && none.well.h / 24 > 3, `${none.over && none.over.who} 第 ${Math.floor(none.well.h / 24) + 1} 天`);
  check('不做饭的每一天身子都更低', none.well.tr.me.every((p, i, a) => i < 6 || p[0] <= a[i - 4][0]), none.well.tr.me.map(p => p[0]).join());
  check('按时做饭，谁也不虚', fed.over && !fed.over.fail && !W.weak(L, fed).length && Object.values(fed.well.p).every(p => p.body > D.bands[1]));
  check('饿着做事更慢', V.slow(none) > V.slow({ ...none, well: fed.well, pep: none.pep })); check('倒下的结局有字', ['title', 'text'].every(k => { const s = V.endText(L, { fail: 'well', who: none.over.who }, k); return s && !/[{}]|level\./.test(s); }));
  const out = (blank(), V.begin(L), V.close(L, none)); check('失败的结局也有每个人的曲线', W.kin(L).every(k => out.curve[k].length > 10) && out.meals[1] > 0 && out.ending.who === none.over.who && !!V.picKey(out.ending));
  /* 陪一会儿当场有用；端一碗要锅里有 */
  { blank(); const r = V.start(L, V.init(L), 0); r.plan = []; const go = act => { V.order(L, r, act); let was = { ...r.well.p.kid }; for (let i = 0; i < 900 && (r.cur || r.q.length); i++) { if (!r.cur) was = { ...r.well.p.kid }; V.tick(L, r, 0.1); }   /* 逻辑表 R8：快开饭了，不急的事等吃完再去 */
      return [was, r.log.filter(e => e.kind === 'done').pop()]; };
    const [, e] = go('kid'); check('陪了侄女，心当场亮一点', e.who === 'kid' && e.mind > 0.02, String(e.mind)); r.well.pot = 0; check('锅空了端不了', !V.canOrder(L, r, 'bring_kid')); r.well.pot = 2; r.t = V.at(L, 0, 19.2); r.well.h = r.well.m = r.day.h = V.abs(L, r.t); r.day.eat = null; r.well.p.kid.food = 0.2; const [, b] = go('bring_kid'); check('端一碗，肚子不空了，锅里少一顿', b.food > 0.3 && r.well.pot < 2, JSON.stringify(b)); }
  /* 不归你做饭的章，做饭的人病了也有人顶上 */
  { const N = V.get('nest', undefined, [{ who: 'mom', id: 'covid', level: 'mild' }]), r = week(N, V.init(N), false, Infinity, q => { for (const o of q.open) if (o.kind === 'ill' && !o.taken && V.canOrder(N, q, o.act, o.id)) V.order(N, q, o.act, o.id); }); check('还在家里：妈妈病了也有饭吃', r.well.cold === 0 && !(r.over && r.over.fail), JSON.stringify([r.well.cold, r.over && r.over.fail, r.over && r.over.who, r.log.filter(e => e.kind === 'meal' && !e.hot).map(e => V.clock(N, r.t).day)])); }
  /* 存档：半周接着走，数一样；没有身心的旧半周、只有一样病的旧半周都打得开 */
  { blank(); V.begin(L); const r = week(L, V.init(L), true, 200); V.data.live.niece.now = JSON.parse(JSON.stringify(r)); const u = V.run(V.get('niece')); check('半周的身心存住了', u.now && JSON.stringify(u.now.well) === JSON.stringify(r.well)); const o = JSON.parse(JSON.stringify(r)); delete o.well; for (const a of Object.keys(o.n)) if (a === 'pot' || W.bringTo(a)) delete o.n[a]; V.data.live.niece.now = o; const v = V.run(V.get('niece')); check('没有身心的旧半周打得开', v.now && v.now.well && v.now.well.h >= Math.floor(V.abs(L, r.t)) && v.now.n.pot === 0); V.data.live.niece.now.well.p.me.body = 'x'; check('坏的身心重新算起', Number.isFinite(V.run(V.get('niece')).now.well.p.me.body)); }
  { blank(); const pick = { who: 'kid', id: 'fever', level: 'mild' }; V.begin(V.get('niece'), [pick]); V.data.live.niece.ill = pick; const X = V.get('niece'), r = week(X, V.init(X), true, 60), q = r.ills[0], b = r.bodies.kid; r.ill = { ...q, snap: b.snap, h: b.h, n: b.n, give: {} }; delete r.ills; delete r.bodies; V.data.live.niece.now = JSON.parse(JSON.stringify(r)); const u = V.run(X); check('只有一样病的旧半周接得上', X.ills.length === 1 && u.now && u.now.ills[0].risk === q.risk && !!u.now.bodies.kid.snap); const t = u.now.t; V.tick(X, u.now, 1); check('接上以后还能走', u.now.t > t); }
  /* 两样病：一个人身上共用一副身体，相同的事只做一回；分在两个人身上各走各的；第三样选不上 */
  { const two = V.get('couple', undefined, [{ who: 'wife', id: 'diabetes', level: 'mild' }, { who: 'wife', id: 'hypertension', level: 'mild' }]); check('同一个人两样病', two.ills.length === 2 && two.meters.ill && two.meters.ill2 && 'ill_pill' in two.acts && !('ill2_pill' in two.acts) && 'ill2_check' in two.acts); const r = week(two, V.init(two), true, 300); check('两样病共用一副身体，都有读数', Object.keys(r.bodies).join() === 'wife' && r.ills.every(q => Number.isFinite(q.risk)) && Q.readouts(two, r).length === 2);
    const split = V.get('niece', undefined, [{ who: 'kid', id: 'fever', level: 'mild' }, { who: 'ta', id: 'covid', level: 'mild' }]), s = week(split, V.init(split), true, 300); check('两个人各病各的', Object.keys(s.bodies).sort().join() === 'kid,ta' && s.log.length > 0); check('两条红线的名字和结局不混', V.text(split, 'meters.ill.end.title') !== V.text(split, 'meters.ill2.end.title') && !/undefined|[{}]/.test(V.text(split, 'acts.ill2_oxygen') + V.text(split, 'ill2.needs.oxygen.ask.0'))); check('病着的人身子更低', s.well.p.ta.body < week(L, V.init(L), true, 300).well.p.ta.body);
    check('同一样重复的不算', !Q.fits(L, [split.ills[0], split.ills[0]])); }
  /* 谁一定在，谁看你选 */
  blank(); V.visit('ward'); { const c = V.castOf('ward'); check('爸妈手术：爷爷奶奶是可选的', ['me', 'sick', 'kin', 'ta'].every(k => c.must.includes(k)) && c.maybe.sort().join() === 'gpa,gran' && !c.here.includes('gran') && !!V.text(c.of.gran, 'people.gran.name'), JSON.stringify([c.must, c.maybe])); }
  check('每一章的人都写得出来', Object.keys(V.nodes()).every(n => { const id = V.visit(n), c = V.castOf(id); return c.must.includes('me') && [...c.must, ...c.maybe].every(k => c.of[k] && k in c.of[k].look.cast) && c.here.every(k => c.of[k]); }));
  /* 倒计时：条长按钟点，快没了才红 */
  { const r = V.start(L, V.init(L), 0), C = V.rules().live.countdown, at = h => V.leftOf(L, r, { until: V.tOf(L, V.abs(L, 0) + h) }); check('长的条长，短的条短', at(5).part > at(2).part && at(9).part === 1 && at(5).tone === '' && at(2).tone === 'warn' && at(1).tone === 'late', JSON.stringify([at(5), at(2), at(1)]) + C.full); }
  console.log(failed ? `失败 ${failed} 项` : '全部通过'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
