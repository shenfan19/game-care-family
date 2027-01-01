/* 每个人这一周怎么过：选得到的作息、套到章里的样子、没有大人不能开始、出门时有人接手、在家办公、存档接得上、主角的称呼 */
const { CY, G } = require('./harness.js');
const V = CY.level, Y = CY.levelWays, I = CY.i18n; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
let seed = 11; V.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; V.save = () => {};
const blank = () => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {} } }; };
(async () => {
  await G.load(); CY.lmSim = await import('../lm/runtime/sim/index.js'); blank();
  const road = Object.keys(V.rules().road), get = (id, w) => V.get(id, undefined, null, w), WAYS = Y.doc().order;
  /* 每章每人每种选法：都套得上，配置引用不断，过得完 */
  for (const id of road) {
    const B = get(id, null); ok(!B.picks, id + ' 原样不该带选过的作息');
    for (const k of Object.keys(B.look.cast)) {
      const O = Y.options(B, k); ok(O.every(w => WAYS.includes(w)), `${id} ${k} 选项 ${O}`); ok(!O.length || O.includes(Y.base(B, k)), `${id} ${k} 选项里没有原来的样子`);
      ok(k !== 'baby' || !O.includes('desk'), id + ' 婴儿不会在家办公'); ok(k !== 'me' || (!O.includes('none') && !O.includes('visit')), id + ' 主角不能不在');
      for (const w of O.filter(q => q !== Y.base(B, k))) {
        const L = get(id, { [k]: w }), at = `${id} ${k}→${w}`; ok(L.picks && L.picks[k] === w, at + ' 没记下'); ok((w === 'none') === !(k in L.look.cast), at + ' 人在不在不对');
        if (w === 'none') { const r = V.start(L, V.init(L), 0); ok(!r.plan.some(p => p.p === k), at + ' 不在的人还开口'); }
        if (k === 'me') ok((w === 'work') === !!L.away, at + ' 主角出门的钟点不对');
        if (Y.unwatched(L)) continue; const r = V.start(L, V.init(L), 0); let n = 0; while (!r.over && n++ < 90000) { V.auto(L, r); V.tick(L, r, 0.1); } ok(r.over, at + ' 过不完');
        if (r.over && k in L.look.cast) V.endText && ok(!/undefined|\{/.test(Y.name(L, k)), at + ' 名字');
      }
    }
  }
  /* 出门：主角出门的时候排不了事，家里人接手；晚上才轮到主角 */
  { const L = get('toddler', { me: 'work' }), r = V.start(L, V.init(L), 0); let out = 0, did = 0, home = 0, cover = 0, last = 0; while (!r.over) { const was = V.clock(L, r.t).away; V.auto(L, r); V.tick(L, r, 0.1); const c = V.clock(L, r.t); for (const e of r.log) if (e.n > last) { last = e.n; if (e.kind === 'meal' && e.hot && c.away) cover++; if (e.kind === 'go') { if (c.away && was) did++; else home++; } } if (c.away) out++; } ok(out > 0 && did === 0, `出门的时候还在家做事 ${did}`); ok(home > 0, '回家以后没接手'); for (let i = 0; i < 9 && !cover; i++) { const q = V.start(L, V.init(L), 0); let n = 0; while (!q.over && !cover) { V.auto(L, q); V.tick(L, q, 0.1); for (const e of q.log) if (e.n > n) { n = e.n; if (e.kind === 'meal' && e.hot && V.clock(L, q.t).away) cover++; } } }   /* 逻辑表 R21：主角不在，家里的午饭有人做，是热的。原先数的是“替你”，现在本来就归在家的人，不再说替你 */ ok(cover > 0, '出门时没有人照应'); }
  /* 在家办公：平日上班的钟点在桌前，中午不在，周末不在 */
  { const L = get('toddler', { ta: 'desk' }), c = (day, hour) => ({ day, hour }); ok(Y.desk(L, 'ta', c(1, 10)) && !Y.desk(L, 'ta', c(1, 12.2)) && !Y.desk(L, 'ta', c(5, 10)) && !Y.desk(L, 'ta', c(1, 20)), '在家办公的钟点不对'); }
  /* 平日白天没有大人，不能开始；留一个就能 */
  { const all = get('toddler', { me: 'work', nai: 'work', ye: 'work' }), one = get('toddler', { me: 'work', nai: 'work', ye: 'stay' }); ok(Y.unwatched(all), '没有大人还能开始'); ok(!Y.unwatched(one), '有大人却不能开始'); }
  /* 选了就记住，停在半路接得上，选回原样就不算改过 */
  { V.setWay('toddler', 'me', 'work'); ok(V.life().ways.toddler.me === 'work' && V.get('toddler').away, '没记住作息'); V.begin(V.get('toddler', undefined, null)); V.setWay('toddler', 'me', 'stay'); ok(V.get('toddler').away, '停在半路的一章作息变了'); ok(!get('toddler', V.life().ways.toddler || null).away, '选回原样还算出门'); }
  /* 章里的过法改过：停在半周的照当时的走完，新开的和重开一周的照现在的 */
  { const old = { solo: { now: { day: {} } }, ward: { now: { day: {} }, ways: { ta: 'stay' } }, expecting: { now: null } }, fresh = { solo: { now: { day: {} }, rev: V.rules().ways.rev } }; V.asWas(old); V.asWas(fresh); ok(old.solo.ways && old.solo.ways.me === 'stay' && old.ward.ways.me === 'stay' && old.ward.ways.ta === 'stay' && !old.expecting.ways && !fresh.solo.ways, '改过过法的章，停在半周的没有照旧'); ok(!(get('solo', old.solo.ways).look.d3.desk || {}).me && get('solo', null).look.d3.desk.me, '照旧的那一周还要坐班');
    V.data.live = {}; V.data.life.ways = {}; V.begin(V.get('solo', undefined, null)); const L = V.get('solo'); V.keep(L, V.start(L, V.init(L), 0)); ok(V.data.live.solo.rev === V.rules().ways.rev, '存下的这一周没有写是哪一版过法'); }
  /* 乱写的存档：认不得的人和作息去掉 */
  ok(!Object.keys(Y.clean(get('toddler', null), { nobody: 'work', me: 'fly', ta: 7 }) || {}).length, '乱写的作息没去掉');
  /* 称呼：九种语言里主角都带着身份 */
  for (const lang of ['zh-CN', 'zh-TW', 'en', 'fr', 'es', 'de', 'ja', 'ko', 'ru']) { I.lang = lang; for (const id of road) { const n = Y.me(get(id, null)); ok(!/undefined|\{|level\./.test(n) && /[（(]/.test(n), `${lang} ${id} 称呼 ${n}`); } }
  if (bad) { console.error('不通过 ' + bad); process.exit(1); } console.log('全部通过');
})();
