/* 故事关里每个人的一天：几点睡、起夜、吃饭、插进来与排着的、空闲真的在做、日历与睡眠统计、宝宝的一轮。用法：node tests/day_test.js */
const { CY, G } = require('./harness'); globalThis.CY = CY; CY.ui = CY.ui || {}; CY.ui.esc = CY.ui.esc || String; require('vm').runInThisContext(require('fs').readFileSync(require('path').join(__dirname, '../src/ui/level_week.js'), 'utf8'));
const V = CY.level, D = CY.levelDay, B = CY.levelInfant; let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; if (!ok || process.argv.includes('-v')) console.log((ok ? '通过 ' : '失败 ') + name + '  ' + detail); };
let seed = 7; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {};
const blank = life => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, ...life } }; };
const week = (L, act, each) => { const r = V.start(L, V.init(L), 0); while (!r.over) { if (act) act(r); V.tick(L, r, 0.1); if (each) each(r); } return r; };
const empty = (L, day, hour) => { const r = V.start(L, V.init(L), 0); r.plan = []; r.open = []; r.t = V.at(L, day, hour); r.well.h = 9999; r.day.h = V.abs(L, r.t); r.day.nights = []; if (r.infant) r.infant.h = 9999; for (const k in r.care || {}) r.care[k].due = 9999; if (r.body) r.body.h = V.abs(L, r.t); return r; };
(async () => {
  await G.load(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js');
  /* 每一章用自动过一周，自动偶尔过不去，换一周再来，最多四回：日历连得上、每个人都有，夜里大家在睡，一天三顿，主角每晚睡得着 */
  for (const id of V.path()) {
    blank(); V.begin(V.get(id)); const L = V.get(id), heavy = !!L.infant, full = n => { const r = week(L, r => V.auto(L, r)); return r.over.fail && n ? full(n - 1) : r; }, r = full(3), end = V.abs(L, r.t), log = r.day.log;
    check(id + ' 每个人都有日历', D.kin(L).every(k => Array.isArray(log[k]) && log[k].length > (k === 'me' || (L.look.d3.home || {})[k] && (L.look.d3.out || {})[k] !== 'visit' ? 3 : 0)) && Object.keys(L.look.cast).every(k => k in log), Object.keys(log).join());
    check(id + ' 日历按钟点往后走', Object.values(log).every(a => a.every((q, i) => !i || q[0] >= a[i - 1][0])));
    check(id + ' 半夜三点家里人都在睡', D.kin(L).every(k => D.daysOf(log[k], end).slice(1).every(d => { const q = d.find(x => x.from <= 3 && x.to > 3); return !q || !/^(at|eat|idle|with:(?!ill|kid))/.test(q.what) || heavy; })), D.kin(L).map(k => D.daysOf(log[k], end).slice(1).map(d => (d.find(x => x.from <= 3 && x.to > 3) || {}).what).join()).join(' | '));
    const n = D.nights(log.me, end), avg = a => a.reduce((s, q) => s + q.h, 0) / a.length, own = avg(n), more = () => { const q = week(L, z => V.auto(L, z)); return D.nights(q.day.log.me, V.abs(L, q.t)); }, mean = own > 6 || heavy ? own : avg([...n, ...more(), ...more()]);   /* 睡不好的夜是抽出来的，一周偏少时多看两周 */ check(id + ' 主角一晚睡得像样', heavy ? mean > 3 && mean < 8 : mean > 6 && mean <= 11, mean.toFixed(1));
    check(id + ' 一周三顿都记着', (r.day.ate.me || [0]).reduce((a, b) => a + b, 0) >= 19, JSON.stringify(r.day.ate));
    check(id + ' 没有一件事占去四个小时以上', !log.me.some(([a, w], i) => /^(do|idle)/.test(w) && (i + 1 < log.me.length ? log.me[i + 1][0] : end) - a > 5 && !/rest|work|study/.test(w)), JSON.stringify(log.me.filter(([a, w], i) => /^do/.test(w) && !/work|study/.test(w) && (log.me[i + 1] || [end])[0] - a > 5)));
    /* 日历下面每类的合计：一周加起来等于记下的钟点，睡觉跨过半夜也不少算 */
    for (const k of D.kin(L)) { const all = D.daysOf(log[k], end).flat(), h = CY.ui.lifeWeek.hours(all), sum = Object.values(h).reduce((a, b) => a + b, 0), span = all.reduce((a, q) => a + q.to - q.from, 0); check(`${id} ${k} 日历合计对得上`, Math.abs(sum - span) < .01 && Object.values(h).every(q => q > 0) && (k !== 'me' || heavy || h.sleep >= 6 * own - .01 && h.eat > 3.5), JSON.stringify(h)); }
    const c = V.close(L, r); check(id + ' 结局带着日历', c.logs.length === 1 && c.logs[0].log === log && c.logs[0].end === end);
  }
  /* 排着的和插进来的：应一声喊，手上自己安排的先放下，回头接着做；选了做完再去就不打断 */
  { blank(); const L = V.get('expecting'), P = Object.keys(L.people)[0], shout = r => { r.open.push({ kind: 'wish', p: P, line: 0, act: P, id: ++r.uid, life: 40, until: r.t + 40 }); return r.uid; };
    for (const wait of [false, true]) { const r = empty(L, 5, 10); r.day.outs = []; V.order(L, r, 'work'); for (let i = 0; i < 4; i++) V.tick(L, r, 0.1); const id = shout(r); V.order(L, r, P, id, null, null, wait);
      check(wait ? '做完手上的再去' : '应喊插进来', wait ? r.cur.act === 'work' && r.q[0].item === id : r.cur.item === id && r.q[0].act === 'work' && r.q[0].held && r.begun.work > 0, JSON.stringify([r.cur, r.q])); } }
  /* 夜里：平常的喊声等天亮，病和宝宝叫得醒；应完还要一会儿才睡着 */
  { blank({ carry: 'mate', me: 'he' }); const L = V.get('newborn'), r = empty(L, 1, 26); V.tick(L, r, 0.1); check('夜里躺在床上睡着', D.asleep(L, r) && D.now(L, r, 'me') === 'sleep'); r.open.push({ kind: 'care', act: 'feed', line: 0, id: ++r.uid, life: 99, until: r.t + 99 }); check('宝宝哭了就醒', D.now(L, r, 'me') === 'woken'); V.order(L, r, 'feed'); check('起来喂', D.now(L, r, 'me') === 'do:feed'); let n = 0; while (r.cur && n++ < 999) V.tick(L, r, 0.1); V.tick(L, r, 0.1); check('喂完回去躺下', D.settling(L, r) && !D.asleep(L, r)); while (!D.asleep(L, r) && n++ < 1999) V.tick(L, r, 0.1); check('又睡着了', D.asleep(L, r) && r.day.up >= 1);
    check('夜里不能新排家务', !V.canOrder(L, r, 'wash')); }
  /* 队里有等天亮的事，宝宝哭了照样马上起来，玩家点的和自动的都一样 */
  for (const auto of [false, true]) { blank({ carry: 'mate', me: 'he' }); const L = V.get('newborn'), r = empty(L, 1, 26); r.q.push({ k: ++r.uid, act: 'wash', hush: true }); V.tick(L, r, 0.1); r.open.push({ kind: 'care', act: 'feed', line: 0, id: ++r.uid, life: 99, until: r.t + 99 }); if (auto) V.auto(L, r); else V.order(L, r, 'feed', r.uid); check(auto ? '自动：等天亮的事不挡夜里的喊声' : '等天亮的事不挡夜里的喊声', !!r.cur && r.cur.act === 'feed' && r.q.some(q => q.act === 'wash'), JSON.stringify([r.cur, r.q])); }
  /* 夜里应喊声不挤掉排好的；没睡够的时候小卡说得出来，精力不低也一样 */
  { blank({ carry: 'mate', me: 'he' }); const L = V.get('newborn'), r = empty(L, 1, 26), max = V.queueMax(L); for (let i = 0; i < max; i++) r.q.push({ k: ++r.uid, act: 'wash' }); r.open.push({ kind: 'care', act: 'feed', line: 0, id: ++r.uid, life: 99, until: r.t + 99 }); V.order(L, r, 'feed', r.uid); check('夜里应喊声不挤掉排好的', r.cur && r.cur.act === 'feed' && r.q.length === max, JSON.stringify(r.q.length));
    const d = empty(L, 2, 10); d.pep = 0.6; d.body.out.slower = 0.3; check('没睡够的时候说得出来', CY.levelWell.lack(L, d, 'me') === 'drowsy'); d.body.out.slower = 0; check('睡够了不说', CY.levelWell.lack(L, d, 'me') !== 'drowsy'); }
  /* 空闲：真的把事做完，欠着的少下去 */
  { blank(); const L = V.get('solo'), m = Object.keys(L.meters).find(q => L.meters[q].type === 'debt'), r = empty(L, 5, 9); V.data.defs[L.id] = L.meters[m].from; CY.levelWork.lose(L, r, 2, () => {}); const was = r.n[L.meters[m].from]; for (let i = 0; i < 3000 && r.n[L.meters[m].from] === was; i++) V.tick(L, r, 0.1); check('空着的时候真的在做', r.meters[m] < 2 && r.n[L.meters[m].from] > was, `${m} ${r.meters[m]}`); }
  /* 精力听 LM 的照护者小包：醒一整天掉下去，睡一夜回来大半，白天只歇着补不回一夜的觉 */
  { blank(); const L = V.get('toddler'), P = V.rules().live.pep, r = V.start(L, V.init(L), 0), hold = (q, n = 9999) => { q.plan = []; q.open = []; q.well.h = 9999; if (q.infant) q.infant.h = 9999; for (const k in q.care || {}) q.care[k].due = 9999; return n; }; hold(r); V.data.defs[L.id] = 'home'; check('精力由小包推进', CY.levelFatigue.on(r) && r.pep > 0.6 && r.pep <= 1, String(r.pep));
    const am = r.pep; while (!V.clock(L, r.t).fast) V.tick(L, r, 0.1); const pm = r.pep; check('醒一天精力掉下去', pm < am - 0.2 && pm > P.floor, `${am.toFixed(2)} ${pm.toFixed(2)}`); check('累了做事慢', V.slow(r) > 1, String(V.slow(r)));
    CY.levelFatigue.ate(r, 'me', 1); while (V.clock(L, r.t).fast) V.tick(L, r, 0.1); check('睡一夜精力回来', r.pep > pm + 0.2, r.pep.toFixed(2)); const next = r.pep; V.data.defs[L.id] = 'rest'; while (!V.clock(L, r.t).fast) V.tick(L, r, 0.1); check('只歇着补不满', r.pep < next, r.pep.toFixed(2));
    const saved = JSON.parse(JSON.stringify(r)); V.tick(L, r, 0.5); const back = V.mend ? V.mend(L, saved) || saved : saved; check('精力的快照存得下', CY.levelFatigue.good(back) && Number.isFinite(back.pep), String(back.pep)); }
  /* 没吃饭缺的和累另算，加在一起才是精力：顿顿吃饭不缺；只扒几口凉的，几天里越来越少；一口不吃撑不到第四天，吃回来一天就缓过来 */
  { const F = CY.levelFatigue, M = CY.levelWell.doc().meals, cold = M.cold, live = () => { blank(); const L = V.get('solo'), r = V.start(L, V.init(L), 0); return { L, r, go: (n, to) => { while (!r.over && V.abs(L, r.t) < to) { r.plan = []; r.open = []; r.q = []; for (const m in r.meters) r.meters[m] = 0; r.well.p.me.mind = 0.8; r.well.p.me.body = 0.8; r.well.pot = n; V.tick(L, r, 0.1); } return F.parts(r); } }; };
    const a = live(), full = a.go(3, 92); check('顿顿吃饭，精力里没有饿的份', full.hungry < 0.01 && !a.r.over, JSON.stringify(full)); check('精力是两份缺的加起来以后剩的', Math.abs(a.r.pep - Math.max(0, 1 - full.tired - full.hungry)) < 1e-6);
    const b = live(), two = b.go(0, 44).hungry, four = b.go(0, 92).hungry; check('只扒凉的，饿的份一天比一天多', two > 0.04 && four > two * 2, `${two.toFixed(2)} ${four.toFixed(2)}`); const back = b.go(3, 117).hungry; check('好好吃上一天就缓过来', back < 0.05, back.toFixed(2));
    M.cold = 0; const c = live(); c.go(0, 120); M.cold = cold; const h = c.r.over && V.abs(c.L, c.r.t); check('一口不吃，撑不到第四天', c.r.over && c.r.over.fail === 'worn' && h > 48 && h <= 79, String(h)); }
  /* 术后：力气先少一半上下，卡片上不说他好；手臂吊着的少三成左右 */
  for (const [id, k, lo, hi] of [['ward', 'sick', 0.2, 0.5], ['newborn', 'ta', 0.3, 0.5], ['couple', 'me', 0.67, 0.75]]) { blank({ carry: 'mate', me: 'he' }); const L = V.get(id), q = CY.levelFatigue.firstStrength(L, k), r = V.start(L, V.init(L), 0); check(`${id} ${k} 开始时力气剩多少`, q >= lo && q <= hi, q.toFixed(2)); while (V.abs(L, r.t) < 9) V.tick(L, r, 0.1); check(`${id} ${k} 卡片上不说好`, CY.levelWell.frail(r, k) && !CY.levelWell.frail(r, 'nobody')); }
  /* 手臂吊着：手上的活慢三成左右，陪人和打电话不慢；别人不受影响 */
  { const one = id => { blank(); const L = V.get(id), r = V.start(L, V.init(L), 0); while (V.abs(L, r.t) < 9) V.tick(L, r, 0.1); return [L, r]; }, [L, r] = one('couple'), F = CY.levelFatigue, w = r.body.out.weak, at = (act, v) => { const was = r.body.out.weak; r.body.out.weak = v; const h = V.hours(L, r, act); r.body.out.weak = was; return h; };
    check('手臂吊着，慢三成左右', w > 0.25 && w < 0.33, String(w)); check('手上的活更久', at('cook', w) > at('cook', 0) * 1.15, `${at('cook', w)} ${at('cook', 0)}`); for (const a of ['wife', 'call', 'rest']) check(a + ' 不更久', Math.abs(at(a, w) - at(a, 0)) < 1e-9); check('没伤的人不慢', F.weak(one('solo')[1]) === 0); }
  /* 累过了头：手上的会出岔子，同一件只一次；见底这一章就失败 */
  { blank(); const L = V.get('solo'), r = empty(L, 1, 10), keep = V.rnd; V.order(L, r, 'work'); r.body.out.slip = 1; r.body.h = 9999; const was = r.n.work; V.rnd = () => 0; let n = 0; while (r.cur && n++ < 999) V.tick(L, r, 0.1); V.rnd = keep; check('出一次岔子，补完算做好', r.log.filter(e => e.kind === 'botch').length === 1 && r.n.work > was, JSON.stringify(r.log.map(e => e.kind)));
    const z = empty(L, 1, 10); z.pep = 0; z.body.out.fatigue = 1; z.body.h = 9999; V.tick(L, z, 0.1); check('精力见底就失败', z.over && z.over.fail === 'worn' && z.over.who === 'me', JSON.stringify(z.over && z.over.fail)); }
  /* 宝宝：一天七八轮，两个人各担一半上下，哄要半小时左右，睡着以后安静；没人理，指标往上走；存一次再接着，后面一样 */
  for (const carry of ['mate', 'me']) {
    blank({ carry, me: carry === 'me' ? 'she' : 'he' }); const L = V.get('newborn'); check('婴儿小包载入了', B.can(L)); const r = week(L, r => { V.auto(L, r); }), T = r.tally, all = q => T[q].you + T[q].other;
    check('一天喂六到九回', all('feed') / 6.6 > 6 && all('feed') / 6.6 < 9, String(all('feed') / 6.6)); check('一天换六到九回', all('nappy') / 6.6 > 5.5 && all('nappy') / 6.6 < 9, String(all('nappy') / 6.6));
    check('白天另一个人担一半上下', r.infant.count.day[1] / (r.infant.count.day[0] + r.infant.count.day[1]) > 0.42, JSON.stringify(r.infant.count)); check('照顾到了，不进医院', !r.over.fail && r.meters.baby < 1, String(r.meters.baby));
    const sleeps = r.day.log.baby.filter(q => q[1] === 'sleep').map((q, i, a) => { const n = r.day.log.baby.indexOf(q); return (r.day.log.baby[n + 1] || [q[0]])[0] - q[0]; }).filter(h => h > 0.5); check('睡着了能安静一阵', sleeps.sort((a, b) => a - b)[Math.floor(sleeps.length / 2)] > 1, sleeps.map(h => h.toFixed(1)).join(' '));
  }
  { blank(); const L = V.get('newborn'), lone = V.start(L, V.init(L), 0); let n = 0; while (!lone.over && n++ < 99999) { if (lone.card) V.choose(L, lone, 'me') || V.choose(L, lone, '0'); V.tick(L, lone, 0.1); } check('一直不管，过不去', !!lone.over.fail, JSON.stringify(lone.over.state.meters)); }
  { blank(); const L = V.get('second'), a = V.start(L, V.init(L), 0); a.plan = []; for (let i = 0; i < 400; i++) V.tick(L, a, 0.1); const s0 = seed, b = JSON.parse(JSON.stringify(a)); for (let i = 0; i < 300; i++) V.tick(L, a, 0.1); seed = s0; for (let i = 0; i < 300; i++) V.tick(L, b, 0.1); check('存一次再接着，宝宝还是那个宝宝', JSON.stringify(a.infant.out) === JSON.stringify(b.infant.out), JSON.stringify([a.infant.out, b.infant.out])); }
  /* 旧的半周没有日历和宝宝：补上，不重来 */
  { blank(); let L = V.get('newborn'); V.begin(L); L = V.get('newborn'); const r = V.start(L, V.init(L), 0); for (let i = 0; i < 300; i++) V.tick(L, r, 0.1); delete r.infant; delete r.day; V.data.live.newborn.now = r; const u = V.run(L); check('旧半周接得上', !!u.now && !!u.now.day && !!u.now.infant, JSON.stringify([!!u.now, u.now && !!u.now.day, u.now && !!u.now.infant])); }
  console.log(failed ? `失败 ${failed} 项` : '全部通过'); process.exit(failed ? 1 : 0);
})();
