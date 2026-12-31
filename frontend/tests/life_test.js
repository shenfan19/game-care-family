/* 这一生：过完一章会留下那一周的几件真事，和日历对得上；没过完的不记，旧存档没有也不编，坏了的只丢那一条，从头再过就清空；九种语言都有话 */
const { CY, G } = require('./harness.js');
const V = CY.level, D = CY.levelDay, I = CY.i18n;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
let seed = 11; V.rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/* 过一章；auto 真就让自动替着过，假就什么也不点 */
const live = (id, auto) => {
  V.visit(id); V.begin(V.get(id)); const L = V.get(id); let out;
  for (let w = 0; w < L.weeks.length; w++) { const r = V.start(L, V.run(L).state, w); let n = 0; while (!r.over && n++ < 60000) { if (auto) V.auto(L, r); V.tick(L, r, .1); } const slept = r.day.slept, cold = (r.day.ate.me || [])[2] || 0, log = r.day.log; out = V.close(L, r); if (out.end) return { L, out, slept, cold, log }; ok(!out.told, id + '：还没过完就记了'); }
};
(async () => {
  await G.load(); await V.load();
  for (const id of ['seven', 'second', 'couple']) {
    const { L, out, slept, cold } = live(id, true), q = out.told;
    ok(q && q.up === slept.reduce((a, x) => a + x.up, 0) && q.cold === cold, id + '：起夜或凉饭和这一周对不上');
    ok(!q.whom || (q.whom[0] in L.look.cast && q.whom[1] <= q.up), id + '：起夜为了谁写错了'); ok(!q.cold === (q.day === undefined), id + '：哪天吃的凉饭没记');
    ok(!!out.fail === !!q.fail && (out.fail || V.life().told[id]), id + '：过完了没留下');
  }
  const lost = live('newborn', false); ok(lost.out.fail && lost.out.told.fail && !V.life().told.newborn, '没撑住、还没决定往下过，就记了'); V.carryOn(lost.L, lost.out.ending, lost.out.told); ok(V.life().seen.newborn === 'fail' && V.life().told.newborn.fail, '带着往下过，没留下那一周');
  const kept = Object.keys(V.life().told).length; V.data.life.told.nest = { up: 'x' }; V.data.life.told.nobody = { up: 1 }; await V.save(); await V.load(); ok(Object.keys(V.life().told).length === kept, '坏的记录没有丢掉，或者好的丢了');
  V.newLife(); ok(!Object.keys(V.life().told).length && !Object.keys(V.life().seen).length, '从头再过，记录还在');
  delete V.data.life.told; V.data.life.seen.solo = 'done'; await V.save(); await V.load(); ok(V.life().seen.solo === 'done' && V.life().told && !V.life().told.solo, '旧存档读不回来');
  const src = require('fs').readFileSync(require('path').join(__dirname, '../src/ui/level_life.js'), 'utf8'), keys = [...src.matchAll(/\bt\('([a-z_0-9]+)'/g)].map(m => m[1]).concat(V.path().map(id => 'gap.' + id), 'books', 'life_btn');
  for (const l of ['zh-CN', 'zh-TW', 'en', 'fr', 'es', 'de', 'ja', 'ko', 'ru']) { I.lang = l; for (const k of keys) ok(CY.t('level.' + k) !== 'level.' + k, l + ' 没有 ' + k); }
  console.log(bad ? bad + ' 项不通过' : '这一生：全部通过'); process.exit(bad ? 1 : 0);
})();
