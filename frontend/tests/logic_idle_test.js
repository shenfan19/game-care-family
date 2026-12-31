/* R44 of the household rules: a week in which the player does nothing must not get through, whoever is away. Every chapter on the road as it is and with every
   other pick of one person's week, 30 rounds each, more than one that gets through fails; the pairs of picks that once got through and a sample of the others, 100 rounds
   each, more than three fails. Takes some minutes, so it runs on all cores and stands apart from logic_table_test.js.
   Usage: node tests/logic_idle_test.js [rounds=30] [pair_rounds=100] [sample=2] [only=nest] [pairs=all]    pairs=all goes through every pair, takes about a quarter of an hour on twelve cores */
const { fork } = require('child_process'), os = require('os');
const arg = (k, d) => { const a = process.argv.find(q => q.startsWith(k + '=')); return a ? a.slice(k.length + 1) : d; }, ROUNDS = +arg('rounds', 30), PAIR = +arg('pair_rounds', 100), SAMPLE = +arg('sample', 2), ONLY = arg('only', ''), ALL = arg('pairs', '') === 'all';
/* Pairs that got through while a lead with nothing to do could answer calls by drifting over to somebody */
const ONCE = [['seven', { mom: 'none', dad: 'none' }], ['seven', { gpa: 'none', dad: 'none' }], ['seven', { gran: 'none', dad: 'none' }], ['seven', { gpa: 'none', mom: 'none' }], ['seven', { mom: 'desk', dad: 'none' }], ['seven', { mom: 'stay', dad: 'none' }], ['seven', { gran: 'none', dad: 'stay' }], ['seven', { gpa: 'none', dad: 'stay' }], ['seven', { mom: 'none', dad: 'desk' }], ['nest', { mom: 'desk', dad: 'stay' }], ['seven', { gpa: 'none', mom: 'stay' }], ['seven', { mom: 'none', dad: 'stay' }], ['nest', { me: 'stay', dad: 'none' }]];
const allowed = n => Math.max(1, Math.floor(n * 0.03));   // const-ok one in 30, three in 100
const setup = async () => { const { CY, G } = require('./harness'); await G.load(); CY.lmSim = CY.lmSim || await import('../lm/runtime/sim/index.js'); return CY; };
const worker = async () => {
  const CY = await setup(), V = CY.level; let seed; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {};
  process.on('message', job => {
    let ok = 0; for (let s = 1; s <= job.n; s++) {
      V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, ways: { [job.id]: job.ways } } }; seed = 1000 + s * 7919; for (let i = 0; i < 5; i++) V.rnd();
      V.begin(V.get(job.id, undefined, null), null); const L = V.get(job.id), r = V.start(L, V.init(L), 0); while (!r.over) V.tick(L, r, 0.1); if (!r.over.fail) ok++;
    } process.send({ ...job, ok });
  }); process.send('ready');
};
const show = w => Object.entries(w).map(q => q.join(' ')).join('，') || '照本来的安排';
const main = async () => {
  const CY = await setup(), V = CY.level, W = CY.levelWays, jobs = []; V.save = () => {}; const kinds = { one: 0, two: 0 };
  for (const id of V.path()) {
    if (ONLY && !ONLY.split(',').includes(id)) continue; const L = V.get(id, undefined, null), picks = Object.keys(L.look.cast).flatMap(k => W.options(L, k).filter(w => w !== W.base(L, k)).map(w => [k, w])), pairs = [];
    if (!ALL) { jobs.push({ id, ways: {}, n: ROUNDS }); for (const [k, w] of picks) jobs.push({ id, ways: { [k]: w }, n: ROUNDS }); }
    /* a pair the page does not let start is left out: somebody who must be watched would be alone */
    picks.forEach(([a, x], i) => picks.slice(i + 1).forEach(([b, y]) => { if (a !== b && !W.unwatched(W.lay(L, { [a]: x, [b]: y }))) pairs.push({ [a]: x, [b]: y }); }));
    const same = (p, q) => Object.keys(p).length === Object.keys(q).length && Object.keys(p).every(k => p[k] === q[k]), once = ONCE.filter(q => q[0] === id).map(q => q[1]), rest = pairs.filter(p => !once.some(q => same(p, q)));
    /* the sample is spread evenly over the list and always the same */
    const some = ALL ? pairs : [...once, ...rest.filter((p, i) => Math.floor((i + 1) * SAMPLE / rest.length) > Math.floor(i * SAMPLE / rest.length))]; for (const ways of some) jobs.push({ id, ways, n: PAIR });
  }
  for (const j of jobs) kinds[Object.keys(j.ways).length === 2 ? 'two' : 'one']++;   // const-ok two people
  const all = jobs.length, over = [], near = []; let done = 0, through = 0, rounds = 0; await Promise.all(Array.from({ length: Math.min(all, os.cpus().length) }, () => new Promise((go, no) => {
    const p = fork(__filename, [...process.argv.slice(2), '--worker']); p.on('message', m => { if (m !== 'ready') { done++; through += m.ok; rounds += m.n; if (m.ok > allowed(m.n)) over.push(m); else if (m.ok) near.push(m); } if (jobs.length) p.send(jobs.shift()); else { p.disconnect(); go(); } }); p.on('exit', c => { if (c) no(new Error('worker ' + c)); });
  })));
  const line = m => `${m.id} ${show(m.ways)} 什么都不做，${m.ok}/${m.n} 局过关`, most = (a, b) => b.ok / b.n - a.ok / a.n;
  for (const m of over.sort(most)) console.log(`失败 R44 ${line(m)}`); if (process.argv.includes('-v')) for (const m of near.sort(most)) console.log(`  合格 ${line(m)}`);
  console.log(`一个人改或不改的 ${kinds.one} 种，两个人一起改的 ${kinds.two} 种，共 ${rounds} 局，过了 ${through} 局`); console.log(over.length || done < all || !all ? `失败 ${over.length} 种` : '全部通过'); process.exit(over.length || done < all || !all ? 1 : 0);
};
(process.argv.includes('--worker') ? worker() : main()).catch(e => { console.error(e); process.exit(1); });
