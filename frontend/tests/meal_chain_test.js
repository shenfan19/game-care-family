/* Cooking, eating and washing up as one chain, a missed meal joined to the next one, and rest by day as sleep. Usage: node tests/meal_chain_test.js [-v] */
const { CY, G } = require('./harness');
const V = CY.level, D = CY.levelDay, W = CY.levelWell; let failed = 0, seed = 7;
const check = (name, ok, detail = '') => { if (!ok) failed++; if (!ok || process.argv.includes('-v')) console.log((ok ? '通过 ' : '失败 ') + name + '  ' + detail); };
V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {};
/* 一个人住的那章，第二天某个钟点，锅是空的，别的事都不来 */
const at = (hour, id = 'solo') => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {} } }; seed = 99; V.begin(V.get(id, undefined, null), null); const L = V.get(id), r = V.start(L, V.init(L), 0); until(L, r, () => V.abs(L, r.t) >= hour); r.well.pot = 0; r.q = []; r.cur = null; r.day.due = r.day.eat = null; return { L, r }; };
const until = (L, r, f, most = 4000) => { let n = 0; while (!r.over && !f() && n++ < most) { r.plan = []; r.card = null; r.open = r.open.filter(o => o.kind === 'meal' || o.kind === 'chore' || o.act === W.cook(L)); for (const m in r.meters) r.meters[m] = 0; V.tick(L, r, 0.05); } return n < most && !r.over; };
const call = (L, r) => r.open.find(o => o.act === W.cook(L)), rows = (L, r) => V.needs(L, r).map(q => q.what).join(), other = (L, r) => ['home', 'self', 'work'].find(a => V.canOrder(L, r, a));
(async () => {
  await G.load(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js');
  { const { L, r } = at(34); check('饭点前喊你做饭', until(L, r, () => call(L, r))); const o = call(L, r); V.order(L, r, o.act, o.id); check('做饭时清单上有吃饭和洗碗', /table.*dishes/.test(rows(L, r)), rows(L, r));
    until(L, r, () => !r.cur); const done = V.abs(L, r.t); check('做完就坐下吃', until(L, r, () => D.eating(r)) && V.abs(L, r.t) - done < 0.25, (V.abs(L, r.t) - done).toFixed(2)); check('吃饭时清单上有洗碗', /dishes/.test(rows(L, r)), rows(L, r));
    const a = other(L, r); V.order(L, r, a); check('吃到一半去做别的，饭留着', r.cur && r.cur.act === a && /eat/.test(rows(L, r)), rows(L, r)); check('做完回来接着吃', until(L, r, () => D.eating(r) && !r.cur)); check('吃完接着洗碗', until(L, r, () => r.cur && r.cur.job === 'dishes'), D.now(L, r, 'me'));
    V.order(L, r, other(L, r)); check('洗到一半去做别的，回来接着洗', r.cur.job !== 'dishes' && until(L, r, () => r.cur && r.cur.job === 'dishes')); until(L, r, () => !r.cur); check('洗完了，水池空了', !r.open.some(q => q.job === 'dishes') && !/table|dishes/.test(rows(L, r)), rows(L, r)); }
  { const { L, r } = at(34); until(L, r, () => call(L, r)); const o = call(L, r); V.order(L, r, o.act, o.id); for (let i = 0; i < 20; i++) V.tick(L, r, 0.02); const c = r.cur, n = V.doneOf(L, c, r.t); V.order(L, r, other(L, r)); check('做饭做到一半去做别的，回来接着做', n > 0 && until(L, r, () => r.cur && r.cur.act === o.act) && V.doneOf(L, r.cur, r.t) >= n * 0.9, n.toFixed(2)); }   /* const-ok */
  /* 做好了没吃，耽误到下一顿：并成一顿，不再喊你做一回 */
  { const { L, r } = at(36.6); r.well.pot = 1; until(L, r, () => D.due(r) || D.eating(r)); D.leave(L, r); r.day.eat = null; r.day.due = { at: V.abs(L, r.t), hot: true, held: true }; const before = r.day.ate.me.slice(), from = V.abs(L, r.t); r.day.due.held = true;
    let pans = 0, was = null, sits = 0, ate = false; until(L, r, () => { if (V.abs(L, r.t) < 41.5 && r.day.due) r.day.due.held = true; const o = call(L, r); if (o && !r.cur) { V.order(L, r, o.act, o.id); } if (r.cur && r.cur.act === W.cook(L) && r.cur !== was) pans++; was = r.cur; const e = !!r.day.eat; if (e && !ate) sits++; ate = e; return V.abs(L, r.t) > 45; });
    check('耽误的那一顿并进下一顿，只坐下一回', sits === 1, `${sits} 回，做了 ${pans} 回，从 ${from.toFixed(1)}`); check('并成一顿，只做一回饭', pans <= 1, String(pans)); }
  /* 每一章用自动过一周：没人吃过的一锅还在，不会又做一锅 */
  for (const id of ['solo', 'couple', 'retired']) { const { L, r } = at(1, id); let cooked = 0, twice = 0, ate = 0, was = null; while (!r.over) { V.auto(L, r); V.tick(L, r, 0.1); if (was && r.cur !== was && was.act === W.cook(L) && !r.open.some(o => o.id === was.item)) { if (cooked && r.day.ate.me.join() === ate) twice++; cooked++; ate = r.day.ate.me.join(); } was = r.cur; } check(id + ' 没吃又做', cooked > 2 && twice === 0, `${cooked} 回里 ${twice} 回`); }
  /* 白天歇着就是补觉 */
  { const { L, r } = at(38); if (r.body && r.body.out) r.body.out.owed = 1; r.day.owe = 1; const o0 = D.short(r); V.order(L, r, 'rest'); V.tick(L, r, 0.05); check('缺觉时歇着就是在睡', D.napping(L, r) && D.now(L, r, 'me') === 'nap', D.now(L, r, 'me')); check('睡的是缺的那些', Math.abs(r.day.lie.me.until - r.day.lie.me.from - Math.min(o0, D.doc().catch.most)) < 0.01); until(L, r, () => !D.napping(L, r)); check('歇完，缺的觉少了', D.short(r) < o0 * 0.5, `${o0.toFixed(2)} 到 ${D.short(r).toFixed(2)}`); }
  { const { L, r } = at(38); if (r.body && r.body.out) r.body.out.owed = 0; r.day.owe = 0; V.order(L, r, 'rest'); check('不缺觉时只是歇着', r.cur && r.cur.act === 'rest' && !D.napping(L, r)); }
  { const { L, r } = at(26); V.stop(L, r); V.tick(L, r, 0.05); const up = !D.inBed(L, r); V.order(L, r, 'rest'); V.tick(L, r, 0.05); check('夜里起来了，点歇着就是回去睡', up && D.inBed(L, r)); }
  console.log(failed ? `失败 ${failed} 项` : '全部通过'); process.exit(failed ? 1 : 0);
})();
