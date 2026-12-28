/* 故事关里家人生病：谁能得什么病，照顾和不管各是什么结果，存档接着走，没有小包时不出现。用法：node tests/ill_test.js */
const { CY } = require('./harness');
const V = CY.level, Q = CY.levelIll; let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; if (!ok || process.argv.includes('-v')) console.log((ok ? '通过 ' : '失败 ') + name + '  ' + detail); };
let seed = 7; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
V.save = () => {};
const blank = () => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {} } }; };
/* 只管病里的事和抉择；answer 为 false 时病里的事一概不应。half 为真时每两百步把这一周写成 JSON 再读回来 */
const week = (L, answer, half) => {
  const u = V.run(L); let r = V.start(L, u.state, u.week), top = 0, calls = 0, night = 0, k = 0; const seen = new Set();
  while (!r.over && r.t < V.length(L)) {
    V.tick(L, r, 0.1); top = Math.max(top, ...r.ills.map(q => q.risk)); for (const m in L.meters) if (!/^ill/.test(m)) r.meters[m] = 0;
    if (r.card) V.choose(L, r, V.options(L, r).find(o => !o.off).k);
    for (const o of r.open) if (o.kind === 'meal') V.order(L, r, o.act, o.id); else if (o.kind === 'ill') { if (!seen.has(o.id)) { seen.add(o.id); calls++; if (o.night) night++; } if (answer) V.order(L, r, o.act, o.id); }
    if (half && ++k % 200 === 0) r = JSON.parse(JSON.stringify(r));
  }
  return { r, top, calls, night };
};
(async () => {
  blank(); const D = Q.doc(), had = CY.lmSim; CY.lmSim = null;
  check('没有小包时谁也不能选病', Q.who(V.get('niece')).length === 0 && !Q.fits(V.get('niece'), { who: 'kid', id: 'fever', level: 'mild' }));
  CY.lmSim = had || await import('../lm/runtime/sim/index.js');
  check('每种病要的开关、输出和输入小包里都有', Object.keys(D.list).every(Q.can), Object.keys(D.list).filter(id => !Q.can(id)).join());
  const S = CY.packs.load().find(s => s.slot === D.slot); check('每种病的轻重预设都在', Object.values(D.list).every(d => D.levels.every(l => S.people[`${d.preset}_${l}`])));
  for (const id in D.list) { const d = D.list[id]; check(`${id} 有征兆和出处`, d.signs.length >= 3 && d.sources.length > 0 && d.sources.every(s => /^https:/.test(s.url))); }
  for (const id of D.closed) check(`${id} 不开放`, V.ids().includes(id) && Q.who(V.get(id)).length === 0);
  const who = (id, k) => (Q.who(V.get(id)).find(w => w.k === k) || { ids: [] }).ids;
  check('孩子能发烧，不会得老人的病', who('niece', 'kid').includes('fever') && !who('niece', 'kid').includes('diabetes')); check('老伴能得糖尿病，不选发烧', who('couple', 'wife').includes('diabetes') && !who('couple', 'wife').includes('fever')); check('来串门的不能选', !who('couple', 'kid').length);
  /* 每一章每个能选的组合都套得上，文字里不留占位 */
  let n = 0; for (const id of V.ids()) for (const w of Q.who(V.get(id))) for (const ill of w.ids) {
    n++; const L = V.get(id, undefined, { who: w.k, id: ill, level: D.levels[0] }), at = `list.${ill}.`, all = [...Object.keys(L.ills[0].paths).map(p => V.text(L, p)), Q.text(L, at + 'about'), Q.text(L, at + 'sign'), V.text(L, 'title')];
    check(`${id} ${w.k} ${ill} 文字完整`, all.every(s => typeof s === 'string' && s && !/[{}]|undefined/.test(s)), all.filter(s => !s || /[{}]/.test(s)).join(' / '));
  }
  check('至少有十种组合', n >= 10, String(n));
  const picked = process.argv.find(a => /^only=/.test(a)), list = picked ? picked.slice(5).split(',') : Object.keys(D.list).filter(Q.can);
  for (const ill of list) {
    const id = V.ids().find(i => Q.who(V.get(i)).some(w => w.ids.includes(ill))), w = Q.who(V.get(id)).find(x => x.ids.includes(ill)), run = (level, a, h) => { blank(); V.begin(V.get(id), [{ who: w.k, id: ill, level }]); return week(V.get(id), a, h); };
    const good = run('mild', true, true), chance = D.share.chance; D.share.chance = 0; const none = run('advanced', false); D.share.chance = chance;   /* 家里谁都不管 */
    check(`${ill} 轻，都照顾到，不进医院`, good.r.over ? !good.r.over.fail : true, good.top.toFixed(2)); check(`${ill} 重，一直不管，进医院`, none.r.over && none.r.over.fail === 'ill', none.top.toFixed(2));
    check(`${ill} 一天喊不到七次，夜里不到三次`, good.calls / 7 <= 7 && good.night / 7 <= 3, `${good.calls} ${good.night}`); check(`${ill} 量过才有读数`, good.r.ills[0].seen && Object.values(good.r.ills[0].seen.v).every(Number.isFinite));
    if (none.r.over && none.r.over.fail === 'ill') { const L = V.get(id), out = V.close(L, none.r); check(`${ill} 住院的结局进相册，按当时的病还能画出来`, out.ending.ill[0].id === ill && !!V.get(id, out.ending.life, out.ending.ill).meters.ill && V.run(L).week === 0); }
  }
  blank(); V.begin(V.get('niece'), { who: 'kid', id: 'fever', level: 'mild' }); const L = V.get('niece'), a = week(L, true); while (!a.r.over) V.tick(L, a.r, 0.1); V.close(L, a.r);
  const next = V.run(L); check('下一周从上一周末的身体接着走', next.week === 1 && !!next.state.bodies.kid && V.start(L, next.state, 1).ills[0].risk < 0.5);
  V.begin(V.get('niece'), null); check('都好好的时候和以前一样', !V.get('niece').ills && !('ill' in V.get('niece').meters));
  console.log(failed ? `失败 ${failed} 项` : '全部通过'); process.exit(failed ? 1 : 0);
})();
