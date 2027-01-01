/* Tapping a task does it at once, a free hand takes the top of the list, and the lead can get up at night.
   Usage: node tests/tap_test.js */
const { CY, G } = require('./harness'); const V = CY.level, D = CY.levelDay; let seed = 7, failed = 0; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {};
const ok = (v, s) => { if (!v) { failed++; console.log('失败 ' + s); } };
const blank = () => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, told: {} } }; };
const fresh = id => { blank(); V.begin(V.get(id, undefined, null), null); const L = V.get(id); return { L, r: V.start(L, V.init(L), 0) }; };
const sat = (L, r) => { while (V.abs(L, r.t) < 5 * 24 + 14 && !r.over) { V.auto(L, r); V.tick(L, r, .1); } ok(!r.over, '没走到周六'); };   /* lived through, so the body model has slept */
const calm = r => { r.plan = []; r.open = []; r.card = null; r.cur = null; r.q = []; r.well.sat = Infinity; r.well.h = 9999; if (r.care) for (const k in r.care) r.care[k].due = 9999; delete r.infant; };
const acts = r => r.q.map(c => c.act).join(' ');
(async () => {
  await G.load(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js');
  { const { L, r } = fresh('solo'); sat(L, r); calm(r);   /* a Saturday afternoon, nothing on */
    V.order(L, r, 'self'); ok(r.cur && r.cur.act === 'self', '手上空着，点了没有马上做'); for (let i = 0; i < 20; i++) V.tick(L, r, .1);
    const part = V.doneOf(L, r.cur, r.t); ok(part > 0, '没有做进去'); V.order(L, r, 'work'); ok(r.cur.act === 'work' && acts(r) === 'self' && r.q[0].held, '点别的没有马上换过去，或者放下的不在最上面：' + acts(r));
    ok(Math.abs(V.warmth(L, r, 'self') - part) < 1e-6, '放下的没有记住做到几成');
    V.order(L, r, 'rest', null, null, null, true); ok(r.cur.act === 'work' && acts(r) === 'self rest', '选了做完再去，却插了进来：' + acts(r));
    V.order(L, r, 'self'); ok(r.cur.act === 'self' && r.q.filter(c => c.act === 'self').length === 0 && r.cur.had > 0, '放下的再点，没有接着做那一件：' + acts(r));
    const k = r.q.find(c => c.act === 'rest').k; V.now(L, r, k); ok(r.cur.act === 'rest' && r.cur.k === k, '点清单里的一件，没有马上做'); const top = r.q[0].k; V.cancel(L, r, r.cur.k); ok(r.cur && r.cur.k === top, '手上空了，没有取最上面的一件'); }
  { const { L, r } = fresh('solo'); sat(L, r); calm(r); const id = ++r.uid; r.open.push({ kind: 'wish', p: 'pal', line: 0, act: 'pal', id, life: 20, until: r.t + 20 });   /* a call put down keeps its time and its progress */
    ok(V.order(L, r, 'pal', id) && r.cur && r.cur.item === id, '应了喊声没有马上去'); if (r.cur && r.cur.item === id) { for (let i = 0; i < 20; i++) V.tick(L, r, .1); const p = V.doneOf(L, r.cur, r.t); V.order(L, r, 'self'); const c = r.q.find(q => q.item === id), o = r.open.find(q => q.id === id); ok(r.cur.act === 'self' && c && Math.abs(c.part - p) < 1e-6 && o && o.until - r.t > 19, '应着的喊声放下以后，进度或时限丢了'); } }
  for (const id of ['retired', 'solo']) { const { L, r } = fresh(id), act = CY.levelWell.cook(L); let o; while (!r.over && !(o = r.open.find(q => q.act === act && q.from > V.abs(L, r.t) + .5 && !r.cur && !r.card))) V.tick(L, r, .1);   /* a meal called for early goes on the stove with the tap */
    ok(o, id + ' 没有等到提前喊的做饭'); if (!o) continue; const later = JSON.parse(JSON.stringify(r)); V.order(L, r, act, o.id); ok(r.cur && r.cur.item === o.id, id + ' 提前喊的做饭，点了没有马上下锅'); V.order(L, later, act, o.id, null, null, true); ok(!later.cur && later.q.some(q => q.item === o.id && q.at), id + ' 选了晚点再做，却马上下锅'); }
  for (const id of V.path()) { const { L, r } = fresh(id); let n = 0; while (V.abs(L, r.t) < 25.5 && !r.over) { V.auto(L, r); V.tick(L, r, .1); } while (!V.canRise(L, r) && V.abs(L, r.t) < 30 && !r.over) { V.auto(L, r); V.tick(L, r, .1); } if (r.over) { ok(false, id + ' 没走到夜里'); continue; }
    r.q = []; r.open = []; r.plan = []; ok(D.inBed(L, r) && V.rise(L, r) && !D.inBed(L, r) && !D.asleep(L, r), id + ' 夜里起不来'); const z = r.day.z, h0 = V.abs(L, r.t); while (!r.cur && r.day.risen && n++ < 400) { r.open = []; V.tick(L, r, .1); }
    const idle = V.abs(L, r.t) - h0; if (!r.cur) ok(!r.day.risen && D.inBed(L, r) && idle >= D.doc().risen - .2 && idle < D.doc().risen + .5, `${id} 手上空了没有又去睡：${idle.toFixed(2)}`); ok(r.day.z - z < .2, id + ' 起来了还算在睡'); ok(r.day.up >= 1, id + ' 起来没有记一回');
    const own = Object.keys(L.acts).filter(a => !(a in L.people) && V.canOrder(L, r, a) && !V.isPhone(L, a) && D.open(L, r, { act: a }, r.t) <= r.t); if (own.length) { V.order(L, r, own[0]); ok(r.cur && r.cur.act === own[0], `${id} 夜里点 ${own[0]} 没有起来做`); } if (r.cur) { V.rise(L, r); V.lie(L, r); }
    const copy = JSON.parse(JSON.stringify(r)); ok(D.good(L, copy.day), id + ' 夜里起来时存的档读不回来'); }
  /* whatever can be tapped gives an answer: done now, or in the list */
  for (const id of V.path()) { const { L, r } = fresh(id); let next = 8; while (!r.over) { V.auto(L, r); V.tick(L, r, .1); if (V.abs(L, r.t) < next || r.over) continue; next += 3.7; if (next > 160) break;   /* late on Sunday a meal may leave no time; the page then says so */
    for (const a of Object.keys(L.acts)) { if (!V.canOrder(L, r, a)) continue; const q = JSON.parse(JSON.stringify(r)); ok(V.order(L, q, a), `${id} ${a} 第 ${V.abs(L, r.t).toFixed(1)} 小时，点得动却没有反应`); } } }
  console.log(failed ? `失败 ${failed} 项` : '全部通过'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
