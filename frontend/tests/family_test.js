/* One way of calling everybody in a home, housework on one card, hospital trips that take the patient along, the week's work of a grown-up, and the others waking at night.
   Usage: node tests/family_test.js */
const { CY, G } = require('./harness'); const V = CY.level, D = CY.levelDay, T = CY.levelTrips, K = CY.levelWork; let seed = 7, failed = 0; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {}; const AUTO = V.auto;
const ok = (v, s) => { if (!v) { failed++; console.log('失败 ' + s); } };
const fresh = (id, life) => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, told: {}, ...(life || {}) } }; V.begin(V.get(id, undefined, null), null); const L = V.get(id); return { L, r: V.start(L, V.init(L), 0) }; };
const run = (L, r, h, each) => { while (V.abs(L, r.t) < h && !r.over) { V.auto(L, r); V.tick(L, r, .1); if (each) each(); } };
(async () => {
  await G.load(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js');
  /* names: nobody is left without one, nobody shares one, whatever the answers; the card and the page say the same */
  for (const id of V.path()) for (const me of ['he', 'she']) for (const baby of ['he', 'she']) for (const two of ['he', 'she']) {
    const { L } = fresh(id, { me, baby, two, love: me === 'he' ? 'she' : 'he' }), ks = [...new Set([...Object.keys(L.look.cast), ...Object.keys(L.look.far || {})])], names = ks.map(k => CY.levelWays.name(L, k).replace('（你）', ''));
    ok(names.every(n => n && !/[{}]|level\./.test(n)) && new Set(names).size === names.length, `${id} ${me} ${baby} ${two} 称呼空着或重名：${names}`); for (const k of Object.keys(L.people)) ok(V.text(L, `acts.${k}`) === V.text(L, `people.${k}.name`), `${id} ${k} 两处叫法不一样`);
    if (me === 'he' && baby === 'she' && two === 'he') console.log(id, names.join(' '));
  }
  /* a brother or sister, a second grandchild, the partner of one's own child: everybody has a name, a bed or a visit, and a way through the week */
  for (const id of ['seven', 'nest', 'retired', 'couple']) for (const baby of ['he', 'she']) for (const a of ['he', 'she']) for (const gkid of ['he', 'she']) {
    const { L, r } = fresh(id, { baby, gkid, sib: a, gsib: a }), C = L.look.cast, ks = Object.keys(C), names = ks.map(k => CY.levelWays.name(L, k)), extra = id === 'seven' || id === 'nest' ? 'sib' : 'kidb';
    ok(ks.includes(extra) && C[extra].pronoun === a, `${id} 少了 ${extra}`); ok(names.every(n => n && !/[{}]|level\./.test(n)) && new Set(names).size === names.length, `${id} ${baby} ${a} ${gkid} 称呼空着或重名：${names}`);
    for (const k in L.people) for (const p of ['far', 'ask.0', 'say.0', 'say.2']) { const x = V.text(L, `people.${k}.${p}`); ok(x && !/[{}]/.test(x), `${id} ${k}.${p} 没填好：${x}`); } if (extra === 'kidb') { ok(C.law.pronoun !== C[id === 'retired' ? 'girl' : 'big'].pronoun, id + ' 一对夫妻同一种称呼'); ok(r.day.visits.some(v => ['kid', 'kidb', 'law'].every(k => k in v.in)), id + ' 一家人没有一起来的一天'); }
    else ok(new Set(Object.values(L.look.d3.night)).size === ks.length, id + ' 床不够');
  }
  for (const id of ['seven', 'nest']) ok(!('sib' in fresh(id, {}).L.look.cast), id + ' 没选也多了一个人');
  /* one grown-up takes both children to school; two small ones are never both without a grown-up */
  { const { r } = fresh('seven', { sib: 'he' }), runs = r.day.outs.filter(o => o.why === 'school'); ok(runs.length === 10 && new Set(runs.map(o => Math.floor(o.at))).size === 10, `接送 ${runs.length} 趟`); }
  { let seen = 0, none = 0; for (const s of [3, 5, 9]) { seed = s * 977; const { L, r } = fresh('retired', { gsib: 'she' }); run(L, r, 167, () => { const m = D.minder(L, r); if (m) { seen++; if (!m.by) none++; } }); } ok(seen > 200 && none / seen < 0.05, `两个小的没人看着 ${none}/${seen}`); }
  /* a half week from before these people came goes on without them; old pictures stay in the album */
  for (const [id, gone] of [['retired', ['law']], ['couple', ['big', 'law']]]) { const { L, r } = fresh(id, { ways: { [id]: Object.fromEntries(gone.map(k => [k, 'none'])) } }); ok(gone.every(k => !(k in L.look.cast)), id + ' 去不掉'); run(L, r, 30); const d = V.data.live[id]; d.now = JSON.parse(JSON.stringify(r)); d.state = V.init(L); delete d.ways; d.rev = 1; V.asWas(V.data.live); const M = V.get(id), q = V.run(M); ok(!q.fresh && !!q.now && gone.every(k => !(k in M.look.cast)), id + ' 旧的半周接不上'); if (id === 'couple') ok(CY.levelWays.name(M, 'big') && V.contacts(M).includes('big'), '不来的时候电话也没了'); }
  /* housework */
  for (const id of V.path()) { const { L } = fresh(id); for (const a of ['home', 'cook', 'pot', 'meal', 'wash']) if (a in L.acts) { const on = (L.care && L.care[a] || {}).on; ok(V.cardOf(L, a) === V.HOUSE || on in L.look.cast, `${id} ${a} 不在家务卡里：${V.cardOf(L, a)}`); } }
  /* hospital: the spouse goes, the patient goes too, and both come back */
  { const { L, r } = fresh('ward'); run(L, r, 10); ok(V.canHelp(L, r) && V.askHelp(L, r), '开不了口'); let out = 0, apart = 0; run(L, r, 60, () => { const a = T.out(r, 'sick'), b = T.out(r, 'ta'); if (a && b) { out++; if (D.now(L, r, 'sick') !== 'out') apart++; } else if (a !== b) apart++; }); ok(out > 0 && !apart, `请人陪去医院：一起在外面 ${out}，对不上 ${apart}`); ok(!T.out(r, 'sick'), '病人没有回来'); }
  { let seen = 0; for (let s = 1; s < 9 && !seen; s++) { seed = s * 101; const { L, r } = fresh('ward'); run(L, r, 33); r.open = r.open.filter(o => o.act !== 'run'); r.cur = null; r.card = null; r.q = []; if (V.clock(L, r.t).hour > 17) continue; r.open.push({ kind: 'task', m: 'form', line: 0, act: 'run', id: ++r.uid, life: 200, until: r.t + 200 }); V.order(L, r, 'run', r.uid);
      for (let i = 0; i < 400 && !r.over; i++) { V.tick(L, r, .1); if (r.cur && r.cur.act === 'run') { seen++; ok((r.cur.with || [])[0] === 'sick' && D.outside(L, r.cur) && D.now(L, r, 'sick').startsWith('with'), '要本人到场的那趟，病人没有一起去'); break; } } } ok(seen, '那一趟一直没去成'); }
  /* work: one ledger; what is late takes a cell of the limit, and making it up brings the cell back */
  for (const id of ['solo', 'ward', 'expecting', 'toddler', 'afternoon']) { const { L } = fresh(id); ok(K.who(L).includes('me') && !!K.meter(L) === (id !== 'afternoon'), id + ' 手上的活没接上那条红线'); }
  for (const id of ['solo', 'toddler', 'nest']) {
    const { L, r } = fresh(id), m = K.meter(L), end = id === 'nest' ? 16 : 17.5, u = K.unit(L); r.plan = []; run(L, r, 12); ok(r.meters[m] === 0 && K.owed(L, r) < 0.6, `${id} 中午就算欠了 ${r.meters[m]} ${K.owed(L, r)}`);
    run(L, r, end + 1); if (r.over) continue; r.cur = null; r.q = []; r.card = null; r.pep = 1; K.lose(L, r, 2.5, (q, kind, e) => r.log.push({ kind, ...e })); V.tick(L, r, .01); const n = r.meters[m], owe = K.owed(L, r); ok(n === Math.floor(owe / u + 1e-6) && n >= 2 && r.log.some(e => e.kind === 'worse' && e.m === m), `${id} 积了 ${owe} 小时，掉了 ${n} 格`);
    V.auto = () => {}; r.pep = 1; V.order(L, r, L.meters[m].from); const w0 = K.owed(L, r), t0 = V.abs(L, r.t); let i = 0; while (r.cur || r.q.length || i < 5) { r.card = null; r.open = []; V.tick(L, r, .05); if (++i > 4000 || r.over) break; } const did = w0 - K.owed(L, r); const sit = V.minutesOf(L, L.meters[m].from) / 60; ok(did > sit * .5 && did <= sit * 1.1, `${id} 坐下来做一回，还了 ${did} 小时，一回是 ${sit}`); V.auto = AUTO;
  }
  { const { L, r } = fresh('solo'), m = K.meter(L); run(L, r, 20); const o = r.meters[m], h = K.owed(L, r); K.lose(L, r, 1, () => {}); ok(Math.abs(K.owed(L, r) - h - K.unit(L)) < 1e-6, '误工没记上'); K.spare(L, r, 1, () => {}); ok(Math.abs(K.owed(L, r) - h) < 1e-6 && r.meters[m] === o, '有人替你做了没抵掉'); }
  { const { L, r } = fresh('solo'), m = K.meter(L); run(L, r, 30); delete r.work.lots; r.meters[m] = 1.75; const d = K.owed(L, r); V.tick(L, r, .05); ok(r.meters[m] === 1 && K.owed(L, r) >= 4.5, `旧存档欠着的没接上 ${d} ${K.owed(L, r)}`); }
  for (const bare of [true, false]) { const { L, r } = fresh('solo'), m = K.meter(L); run(L, r, 90); if (bare) delete r.work; else { r.work.done.me = 0; delete r.work.lots; } r.meters[m] = 1; V.tick(L, r, .05); ok(!r.over && Math.abs(K.owed(L, r) - K.unit(L)) < 1, `过了几天的旧半周接上就变了 ${r.meters[m]} ${JSON.stringify(r.over && r.over.fail)}`); }
  /* calls: as long as a talk, longer with the partner, in hours when people can */
  { const len = {}; for (const id of ['solo', 'afternoon', 'couple']) for (let s = 1; s < 7; s++) { seed = s * 517; const { L, r } = fresh(id), seen = new Set(); run(L, r, 160, () => { for (const o of r.open) if (o.who && V.isPhone(L, o.act) && !seen.has(o.id)) { seen.add(o.id); (len[id + o.who] = len[id + o.who] || []).push(o.mins); const c = V.clock(L, r.t); ok(!CY.levelWays.desk(L, 'me', c) && !c.away && c.hour >= 9 && c.hour < 22, `${id} ${o.who} ${c.hour.toFixed(1)} 点打来`); } }); }
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length; ok(len.solota.every(n => n >= 30 && n <= 60) && mean(len.solota) > mean(len.solomom), '和恋人打得不比妈妈久'); ok(Object.values(len).every(a => a.length > 3), '有的人一直没打来'); console.log('电话平均', Object.entries(len).map(([k, a]) => `${k} ${mean(a).toFixed(0)}`).join(' ')); }
  { const { L, r } = fresh('solo'); ok(Math.abs(V.hours(L, { pep: 1 }, 'call', null, { who: 'ta' }) * 60 - 45) < 3, '打给恋人写的时长不对'); }
  for (const id of ['seven', 'nest']) { const { L } = fresh(id); ok(K.who(L).includes('me') && K.lesson(L, 'me') && K.does(L, 'me', 'study'), id + ' 学生没有作业条'); }
  for (const id of ['second', 'retired', 'couple']) { const { L } = fresh(id); ok(!K.who(L).includes('me'), id + ' 不上班也不上学的有了条'); }
  /* nobody calls from home while out, alone or with the lead; the one tick in which they leave is let pass */
  for (const id of ['expecting', 'afternoon', 'retired', 'toddler', 'solo']) { let n = 0, was = new Set(); const { L, r } = fresh(id); run(L, r, 167, () => { const now = new Set(); for (const o of r.open) if (o.kind === 'wish' && !o.far && !o.help && !(r.cur && r.cur.item === o.id) && (['', 'out'].includes(D.now(L, r, o.p)) || T.withMe(L, r, o.p))) { now.add(o.id); if (was.has(o.id)) n++; } was = now; }); ok(!n, `${id} 人不在家，喊声还留着 ${n}`); }
  /* crying and getting up fall on different nights in different numbers */
  { const per = []; for (let s = 1; s < 9; s++) { seed = s * 313; const { L } = fresh('toddler'), q = T.nights(L).filter(o => o.kind === 'cry'); for (let d = 0; d < 6; d++) per.push(q.filter(o => Math.floor((o.at - 12) / 24) === d).length); } const mean = per.reduce((a, b) => a + b, 0) / per.length; ok(per.includes(0) && per.some(n => n > 1) && mean > .8 && mean < 1.7, `夜哭每晚 ${per.join('')}，平均 ${mean}`); }
  /* an older half week without the two new records goes on */
  { const { L, r } = fresh('toddler'); run(L, r, 20); delete r.work; delete r.day.nights; D.mend(L, r); ok(Array.isArray(r.day.nights), '旧的半周没有补上夜里的'); run(L, r, 30); ok(r.work && r.work.h > 0, '旧的半周工作没接上'); }
  /* nights */
  for (const id of ['seven', 'nest', 'expecting', 'toddler', 'retired', 'couple']) { let rise = 0, came = 0, other = 0, alone = 0, cry = 0, n = 0, stuck = 0; for (let s = 1; s < 5; s++) { seed = s * 977; const { L, r } = fresh(id); run(L, r, 160); if (!r.day) continue; n++; for (const q of r.day.nights) { if (q.from === undefined) continue; if (q.kind === 'cry') cry++; else rise++; if (q.came) came++; else if (q.by) other++; else if (q.alone) alone++; if (!q.done && V.abs(L, r.t) > q.at + 3) stuck++; if (q.kind === 'cry' && !q.came && !q.by) stuck++; } } ok(!stuck && rise + cry > 0, `${id} 夜里有没了结的 ${stuck}`); console.log(id, `四周夜里：起夜 ${rise} 哭 ${cry}；你去 ${came} 别人去 ${other} 自己慢慢来 ${alone}`); }
  /* a tap answers the call at once */
  { const { L, r } = fresh('toddler'); run(L, r, 20); r.day.nights = [{ who: 'kid', kind: 'cry', at: 49.5, hours: .25 }]; run(L, r, 49.4); V.auto = () => {}; let o; for (let i = 0; i < 2000 && !(o = r.open.find(q => q.help)); i++) V.tick(L, r, .02); ok(o && !D.asleep(L, r), '宝宝夜里哭，没有喊醒你'); if (o) { V.order(L, r, 'kid', o.id); ok(r.cur && r.cur.act === 'kid', '夜里点了哄宝宝，没有马上去'); } }
  console.log(failed ? `${failed} 处失败` : '全部通过'); process.exit(failed ? 1 : 0);
})();
