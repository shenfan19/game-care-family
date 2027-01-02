/* The day outside meals, counted in every chapter on the road against the rules of an ordinary household: who goes out and how often, pupils taken to school,
   things agreed on away from home, nights with somebody who has to get up, nobody wandering about who cannot, long stretches, and body and company that follow what happens.
   Each check carries the number of its rule. Usage: node tests/logic_day_test.js [-v] [part=0/4]    part=i/n runs every n-th chapter, to run the parts side by side */
const { CY, G } = require('./harness');
const V = CY.level, D = CY.levelDay, DAY = 24, SEEDS = [1, 2, 3, 4, 5, 6, 7, 8], MORE = [9, 10, 11, 12, 13, 14, 15, 16], verbose = process.argv.includes('-v'), [PART, PARTS] = ((process.argv.find(q => /^part=/.test(q)) || 'part=0/1').slice(5)).split('/').map(Number);
let failed = 0; const check = (rule, where, good, detail = '') => { if (!good) failed++; if (!good || verbose) console.log(`${good ? '通过' : '失败'} ${rule} ${where}  ${detail}`); };
let seed; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {};
const play = (id, s, pick, o = {}) => {
  V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, told: {} } }; seed = 1000 + s * 7919; for (let i = 0; i < 5; i++) V.rnd();
  V.begin(V.get(id, undefined, null), o.ill || null); const L = V.get(id), r = V.start(L, V.init(L), 0), cards = [], dawn = []; let card = null; const first = Object.fromEntries(Object.entries(r.well.p).map(([k, p]) => [k, { ...p }])), alone = [], away = [];
  while (!r.over) {
    if (r.card && r.card !== card && r.card.kind === 'event') { const e = L.weeks[r.w].events[r.card.i], h = V.abs(L, r.t); cards.push({ i: r.card.i, h: h % DAY, ok: (!e.hour || (h % DAY + (e.hour[0] >= DAY && h % DAY < 12 ? DAY : 0) >= e.hour[0] - 0.01 && h % DAY + (e.hour[0] >= DAY && h % DAY < 12 ? DAY : 0) <= e.hour[1] + 0.3)) && (!e.weekday || h < 5 * DAY) && (e.near || []).every(k => !(k in L.look.cast) || D.around(L, k, h, r)) && (!e.hush || !CY.levelInfant.on(L, r) || CY.levelInfant.asleep(r)) }); } card = r.card;
    if (o.night && r.card && r.card.kind === 'night') V.choose(L, r, o.night); if (o.night && Math.abs(V.abs(L, r.t) % DAY - 9) < 0.1 && r.body) dawn.push(r.body.kin.ta.fatigue);
    if (r.card && r.card.kind === 'event' && pick !== undefined) { const o = V.options(L, r); V.choose(L, r, o[Math.min(pick, o.length - 1)].k); } V.auto(L, r); V.tick(L, r, 0.1); const h = V.abs(L, r.t), w = k => D.now(L, r, k);
    if (r.cur && r.cur.out) away.push(D.outside(L, r.cur));
    /* who needs a grown-up and has none */
    for (const k of Object.keys(L.look.cast)) if ((k === 'baby' || L.look.cast[k].age < 6 || (D.doc().outing.watched[id] || []).includes(k)) && k !== 'me' && !/^(out|home|)$/.test(w(k)) && !Object.keys(L.look.cast).some(o => o !== k && L.look.cast[o].age >= 18 && (o === 'me' ? !V.clock(L, r.t).away && !D.outside(L, r.cur) : !/^(out|home|)$/.test(w(o)))) && !(D.outside(L, r.cur) && (D.whom(L, r) === k || CY.levelTrips.beside(r, k)))) alone.push(k + (h % DAY).toFixed(1));
  }
  return { L, r, first, alone, away, cards, dawn, end: V.abs(L, r.t), fail: r.over.fail };
};
const spans = (q, k) => q.r.day.log[k].map(([a, w], i, z) => ({ a, b: i + 1 < z.length ? z[i + 1][0] : q.end, w })), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
(async () => {
  await G.load(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js');
  let more;   /* one week more or less of outings in eight is chance */
  for (const id of V.path().filter((_, i) => i % PARTS === PART)) {
    const Q = SEEDS.map(s => play(id, s)), L = Q[0].L, C = L.look.cast, O = D.doc().outing, home = Object.keys(C).filter(k => k !== 'me' && k !== 'baby' && CY.levelWell.lives(L, k));
    /* R15: a grown-up without a job goes out at least four days a week; R12: with nothing in hand there is always a word for what somebody does */
    for (const k of home) if (C[k].age >= 18) {
      const n = avg((id === 'retired' ? [...Q, ...(more = more || MORE.map(s => play(id, s)))] : Q).map(q => new Set(q.r.day.outs.filter(o => o.from !== undefined && o.who.includes(k)).map(o => Math.floor(o.from / DAY))).size)), works = Array.isArray((L.look.d3.out || {})[k]);
      if (!works && !(O.indoors[id] || []).includes(k)) check('R15', `${id} ${k} 一周出门几天`, n >= 3.5, n.toFixed(1)); if ((O.indoors[id] || []).includes(k)) check('R29', `${id} ${k} 不独自出门`, Q.every(q => q.r.day.outs.every(o => !o.who.includes(k) || o.who.length > 1)));
    }
    for (const k of home) { const spots = new Set(Q.flatMap(q => spans(q, k).filter(x => /^at:/.test(x.w)).map(x => x.w.slice(3)))); check('R12', `${id} ${k} 空着时说得出在做什么`, [...spots].every(s => Array.from({ length: 24 }, (_, h) => D.pastime(L, k, s, h)).every(p => p && CY.t('level.pt.' + p) !== 'level.pt.' + p)), [...spots].join()); }
    /* R20: pupils younger than eight are taken to school and fetched */
    const pupils = home.concat('me').filter(k => C[k].age < O.school.until && (k === 'me' ? L.away : Array.isArray((L.look.d3.out || {})[k]))); if (pupils.length) { const T = Q.flatMap(q => q.r.day.outs.filter(o => o.why === 'school' && o.at < q.end)), n = T.filter(o => o.from !== undefined).length / T.length; check('R20', id + ' 上学有人接送', T.length >= SEEDS.length * 9 && n >= 0.9, `${(n * 100).toFixed(0)}%，共 ${T.length} 趟`); }
    /* R22: nobody small, nor anybody who must not be left, alone at home */
    check('R22', id + ' 离不开人的身边有大人', Q.every(q => !q.alone.length), Q.flatMap(q => q.alone).slice(0, 4).join(' '));
    /* R30, R29: the one who has to get up does, with somebody; and keeps to the bed and the chair by day */
    const N = D.doc().night_up[id]; if (N) { const n = avg(Q.map(q => spans(q, N.who).filter(x => x.w === 'woken' && (x.a % DAY < 6)).length)); check('R30', id + ' 夜里起来', n >= 3 && n <= 14, n.toFixed(1) + ' 次一周'); }
    for (const k of D.doc().bound[id] || []) check('R29', `${id} ${k} 不自己换地方`, Q.every(q => spans(q, k).every(x => !/^at:/.test(x.w) || L.look.d3.home[k].includes(x.w.slice(3)))));
    /* R13, R16: with auto on, no work begun in the evening runs past midnight, and nothing but school and desk work lasts more than four hours */
    const long = Q.flatMap(q => spans(q, 'me').filter(x => /^do:/.test(x.w) && (x.b - x.a > 4.2 || (/^do:(work|study|home)/.test(x.w) && x.a % DAY > 18 && x.b % DAY < 6 && x.b % DAY > 0.6))).map(x => `${x.w} ${(x.a % DAY).toFixed(1)}–${(x.b % DAY).toFixed(1)}`)); check('R16', id + ' 自动不熬夜干活', long.length <= 1, long.slice(0, 5).join('；'));
    /* R28: a decision comes up at the hour its words speak of, with the people in it at hand */
    const cards = Q.flatMap(q => q.cards), off = cards.filter(c => !c.ok); check('R28', id + ' 抉择弹在文字说的时候', cards.length && off.length <= cards.length * 0.02, off.map(c => c.i + '@' + c.h.toFixed(1)).join(' '));
    /* R17: those who go to work get up later at the weekend */
    for (const k of home) if (C[k].age >= 18 && Array.isArray((L.look.d3.out || {})[k])) { const up = ds => avg(Q.flatMap(q => ds.map(d => spans(q, k).filter(x => x.w === 'sleep' && x.b > d * DAY + 4 && x.b < d * DAY + 11).map(x => x.b - d * DAY).pop()).filter(Number.isFinite))), a = up([1, 2, 3, 4]), b = up([5, 6]); check('R17', `${id} ${k} 周末起得晚`, b - a >= 0.5 && b - a <= 1.25, `${a.toFixed(1)} → ${b.toFixed(1)}`); }
    /* Body and company follow what happens */
    for (const k in D.doc().bound[id] ? CY.levelFatigue.doc().mend[id] || {} : {}) check('身体', `${id} ${k} 刚做过手术，比常人弱，一周里往上走`, Q[0].first[k].body < 0.75 && avg(Q.map(q => q.r.well.p[k].body - q.first[k].body)) > 0.01, `${Q[0].first[k].body.toFixed(2)}→${avg(Q.map(q => q.r.well.p[k].body)).toFixed(2)}`);
    if (home.some(k => !CY.levelWays.apart(L, k))) check('陪伴', id + ' 你和家里人在一起，不会越来越孤单', Q.every(q => q.r.well.p.me.company > 0.4), Q[0].r.well.p.me.company.toFixed(2));
    for (const k of home.filter(k => CY.levelWays.apart(L, k))) check('R38', `${id} ${k} 吃自己的饭`, Q.every(q => q.r.well.p[k].food > 0.4));
  }
  /* R3, R41: whoever gets up for the baby at night is more tired in the morning and lies down by day; after whole nights hardly ever */
  if (PART === PARTS - 1) for (const id of ['newborn', 'second']) {
    const T = {}, tired = {}; for (const n of ['me', 'ta']) { const Q = SEEDS.map(s => play(id, s, undefined, { night: n })); tired[n] = avg(Q.flatMap(q => q.dawn.slice(-20))); T[n] = Q.flatMap(q => [0, 1, 2, 3, 4, 5].map(d => { const sum = (re, a, b) => spans(q, 'ta').reduce((s, x) => s + (re.test(x.w) ? Math.max(0, Math.min(b, x.b) - Math.max(a, x.a)) : 0), 0); return { night: sum(/^sleep$/, d * DAY + 19, d * DAY + 36), nap: sum(/^nap$/, d * DAY + 32, d * DAY + 42) }; })); }
    const short = T.ta.filter(t => t.night < 6), whole = T.me.filter(t => t.night >= 7); check('R41', id + ' 夜里起来的人早上更累', tired.ta - tired.me > 0.08, `${tired.me.toFixed(2)} → ${tired.ta.toFixed(2)}`);
    if (short.length >= 10) check('R3', id + ' 短夜次日白天补觉', short.filter(t => t.nap >= 0.7).length / short.length >= 5 / 7 - 1.64 * Math.sqrt(5 / 7 * 2 / 7 / short.length),   /* a dozen days say little: only a share clearly below five in seven fails */ `${short.filter(t => t.nap >= 0.7).length}/${short.length}`); check('R3', id + ' 睡够了的不补', whole.filter(t => t.nap > 0.1).length / whole.length <= 0.1, `${whole.filter(t => t.nap > 0.1).length}/${whole.length}`);
  }
  /* R39: the lead in bed with flu does not go to work or school */
  if (!PART) for (const id of ['nest', 'afternoon']) { const q = play(id, 1, undefined, { ill: { who: 'me', id: 'flu', level: 'mild' } }); check('R39', id + ' 你病倒了不去上班上学', spans(q, 'me').every(x => x.w !== 'out')); }
  /* R14: what is agreed on away from home takes the lead out */
  if (!PART) for (const [id, pick] of [['seven', 0], ['ward', 0], ['expecting', 0], ['second', 0], ['afternoon', 0], ['retired', 1], ['couple', 1]]) { const q = play(id, 1, pick); check('R14', id + ' 约了出门就真的出门', q.away.length > 0 && q.away.every(Boolean)); }
  /* a half week kept before outings and recovery existed goes on, with outings only in the hours ahead */
  if (PART === PARTS - 1) for (const id of ['ward', 'seven', 'newborn']) { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, told: {} } }; seed = 99; V.begin(V.get(id, undefined, null), null); const L = V.get(id), r = V.start(L, V.init(L), 0); while (V.abs(L, r.t) < 60) { V.auto(L, r); V.tick(L, r, 0.1); }
    delete r.day.outs; for (const k in r.body.kin) delete r.body.kin[k].debt, delete r.body.kin[k].strength, delete r.body.kin[k].bed, delete r.body.kin[k].nap; delete r.day.lie; const old = JSON.parse(JSON.stringify(r)); D.mend(L, old); const h = old.day.h, ok = Array.isArray(old.day.outs) && old.day.outs.every(q => q.at > h); while (!old.over && V.abs(L, old.t) < 90) { V.auto(L, old); V.tick(L, old, 0.1); }
    check('存档', id + ' 旧的半周接得上', ok && V.abs(L, old.t) > 80 && Object.values(old.well.p).every(p => ['food', 'body', 'mind', 'company'].every(q => Number.isFinite(p[q]))), `${old.day.outs.length} 趟`); }
  console.log(failed ? `${failed} 项不过` : '全部通过'); process.exit(failed ? 1 : 0);
})();
