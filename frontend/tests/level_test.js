/* 故事关：配置引用都对得上，每关能过也会失败，规则的几条关键约定，存档只记选择并能重算，译文齐全。
   随机数用固定种子，每次结果一样。 */
const { CY, G, mem } = require('./harness.js');
const V = CY.level, I = CY.i18n;
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), one = a => a[Math.floor(rnd() * a.length)];
const randomPick = (L, s, w) => {
  const p = V.blank(L, s, w), W = L.weeks[w], g = V.lost(L, s);
  p.slots = p.slots.map((_, i) => { const j = V.eventAt(L, w, i); return j >= 0 ? Math.floor(rnd() * W.events[j].opts.length) : g[i] ? null : one(Object.keys(L.acts)); });
  p.side = W.events.map(e => (e.slot === undefined ? Math.floor(rnd() * e.opts.length) : null));
  if (V.nightOn(L, w)) p.night = one(Object.keys(L.nights).filter(k => V.canNight(L, s, k)));
  p.help = V.canHelp(L, s, w) && rnd() < .5;
  if (V.guestOn(L, w)) p.guest = one([...Object.keys(L.people), 'none']);
  return p;
};
const score = (L, r) => (r.fail ? -99 : 0) - Math.max(...Object.keys(L.meters).map(k => r.state.meters[k] / L.meters[k].limit)) * 10 + Math.min(...Object.values(r.state.people), r.state.me);
/* 每周想 n 种排法，挑最稳的；n 为负是挑最糟的 */
const playOut = (L, n) => {
  let s = V.init(L); const picks = [];
  for (let w = 0; w < L.weeks.length; w++) {
    let best = null;
    for (let i = 0; i < Math.abs(n); i++) { const p = randomPick(L, s, w), r = V.step(L, s, w, p), v = score(L, r) * Math.sign(n); if (!best || v > best.v) best = { v, p, r }; }
    picks.push(best.p); s = best.r.state;
    if (best.r.fail) return { picks, fail: best.r.fail, s };
  }
  return { picks, fail: null, s };
};
/* 所有给人看的文字路径 */
const TEXT = /^(title|who|intro|tip|night_name|name|far|say|text|lost|unit|label|note|come|bye|\d+)$/, SKIP = ['look', 'need', 'if', 'quirks', 'id', 'hard', 'card', 'gain'];
const paths = (o, p, out) => { for (const k in o) { if (SKIP.includes(k) || (p[0] === 'help' && k === 'who')) continue; const q = [...p, k]; if (typeof o[k] === 'string') { if (TEXT.test(k) || p[0] === 'acts') out.push(q.join('.')); } else if (o[k] && typeof o[k] === 'object') paths(o[k], q, out); } return out; };

(async () => {
  await G.load();
  const files = Object.keys(G.T()).filter(p => /^templates\/levels\//.test(p));
  ok(files.length === V.ids().length && V.ids().every(id => files.includes(`templates/levels/${id}.yaml`)), 'levels.yaml 的 order 和文件对不上');
  for (const id of V.ids()) {
    const L = V.get(id), P = k => k in L.people, A = k => k in L.acts, M = k => k in L.meters, say = m => id + '：' + m;
    ok(L.id === id, say('id 和文件名不同'));
    ok(Object.keys(L.people).every(k => L.people[k].say.length === 3 && k in L.look.people) && L.me.say.length === 3, say('每人要三句话和一个颜色'));
    ok(Object.keys(L.me.gain).every(A), say('me.gain 写了没有的行动'));
    ok(Object.values(L.meters).every(m => ['count', 'debt', 'streak'].includes(m.type) && (!m.from || A(m.from)) && (!m.hurt || P(m.hurt)) && (m.type !== 'streak' || m.of === 'me' || P(m.of))), say('红线引用不对'));
    const bag = o => Object.keys(o.add || {}).every(M) && Object.keys(o.sup || {}).every(M) && ['bond', 'miss', 'who', 'cost'].every(f => typeof o[f] !== 'object' || Object.keys(o[f]).every(P)) && (!o.reset || M(o.reset));
    ok([...Object.values(L.nights || {}), ...(L.help ? [L.help] : []), ...(L.quirks || [])].every(bag), say('夜里、开口或特例引用不对'));
    ok(L.net.every(x => P(x.from) && (!x.to || P(x.to)) && bag(x)), say('互相照顾引用不对'));
    ok(L.net.some(x => x.to || x.sup), say('没有家人之间的互相照顾'));
    ok(L.guest && L.guest.week < L.weeks.length && CY.visitors.cards[L.guest.card], say('来客卡不存在'));
    ok(L.weeks.every(w => Object.keys(w.need).every(M) && w.events.every(e => (e.slot !== undefined ? e.slot < L.slots.length : !!e.name) && e.opts.length > 1 && e.opts.every(o => bag(o) && (e.slot === undefined ? !!o.label : A(o.act))))), say('约定引用不对'));
    ok(L.badges.every(b => { const c = b.if, h = c.choice; return Object.keys(c).length && (!c.meter_zero || M(c.meter_zero)) && Object.keys(c.person_min || {}).every(P) && (!c.act_every_week || A(c.act_every_week)) && (!h || h[2] < L.weeks[h[0]].events[h[1]].opts.length); }), say('小成就条件不对'));
    ok(L.fact.sources.length && L.fact.sources.every(s => /^https:/.test(s.url)), say('事实要有出处'));
    /* 能过，也会失败；每个小成就拿得到 */
    let wins = 0, fails = 0; const got = new Set();
    for (let i = 0; i < 60; i++) {
      const r = playOut(L, 40); if (!r.fail) { wins++; V.badges(L, r.s, V.replay(L, r.picks).days).forEach(b => got.add(b.id)); }
      if (playOut(L, -8).fail) fails++;
      for (let k = 0; k < 8; k++) { const q = playOut(L, 6); if (!q.fail) V.badges(L, q.s, V.replay(L, q.picks).days).forEach(b => got.add(b.id)); }
    }
    ok(wins > 20, say('认真排也过不了，60 局过 ' + wins)); ok(fails > 50, say('乱来也不失败')); ok(got.size === L.badges.length, say('有小成就拿不到：' + L.badges.filter(b => !got.has(b.id)).map(b => b.name)));
    /* 译文：英文和繁中齐全，没有多出来的键；其余语言先看英文 */
    const want = new Set(paths(L, [], []).map(p => `level.${id}.${p}`));
    for (const lang of ['en', 'zh-TW']) {
      const have = Object.keys(I.packs[lang]).filter(k => k.startsWith(`level.${id}.`));
      ok([...want].every(k => k in I.packs[lang]) && have.every(k => want.has(k)), say(lang + ' 译文和 YAML 对不上'));
    }
    ok(![...want].some(k => /[\u4e00-\u9fff]/.test(I.packs.en[k])), say('英文里有中文'));
  }
  /* 界面文字九种语言都有 */
  const ui = Object.keys(I.packs['zh-CN']).filter(k => /^level\./.test(k));
  for (const l in I.names) ok(ui.length > 50 && ui.every(k => typeof I.packs[l][k] === 'string'), l + ' 缺故事关的界面文字');
  I.set('fr'); ok(V.text(V.get('teen'), 'title') === 'After School', '没有译文的语言要先回退到英文'); I.set('zh-CN'); ok(V.text(V.get('teen'), 'title') === '放学以后', '中文以 YAML 为准');

  /* 家人互相照顾：够亲近才会动手；招呼客人的那位这周腾不出手 */
  const L = V.get('grandpa'), base = V.init(L), near = { ...base, people: { elder: 4, son: 4, wife: 4 } };
  ok(V.net(L, base).length === 0 && V.net(L, near).length === 3 && V.net(L, near, 'son').length === 2, '互相照顾的条件不对');
  const p1 = V.blank(L, near, 1); p1.slots = p1.slots.map((_, i) => (i === 2 ? 0 : 'rest')); p1.night = 'me';
  ok(!V.ready(L, near, 1, p1), '没选谁招呼客人也能过');
  const rest = V.step(L, near, 1, { ...p1, guest: 'none' }), host = V.step(L, near, 1, { ...p1, guest: 'son' });
  ok(V.ready(L, near, 1, { ...p1, guest: 'son' }) && host.state.people.son === rest.state.people.son + 1 && host.state.meters.walk === rest.state.meters.walk + 1, '招呼客人的得失不对');
  /* 孩子当家：一直不告诉大人，这一关过不了 */
  const C = V.get('child'); let silent = 0;
  for (let i = 0; i < 200; i++) { let s = V.init(C), f = null; for (let w = 0; w < 3 && !f; w++) { const p = randomPick(C, s, w); p.help = false; if (w === 1) p.side[0] = 0; const r = V.step(C, s, w, p); f = r.fail; s = r.state; } if (!f) silent++; }
  ok(silent === 0, '孩子一直不开口也能过');

  /* 存档：只记每周的选择，能重算；坏数据停在坏的那一周；失败可以从本周重来 */
  await V.load(); const world = JSON.stringify([G.world.money, G.world.met, G.world.souvenirs]);
  let win; do { win = playOut(L, 40); } while (win.fail);
  V.begin(L); const r0 = V.play(L, win.picks[0]); ok(r0 && !r0.end && V.run(L).week === 1, '过完一周没有记下来');
  ok(V.play(L, { ...win.picks[1], night: 'nobody' }) === null, '不合规则的选择被收下了');
  await V.load(); ok(V.run(L).week === 1 && JSON.stringify(V.run(L).state) === JSON.stringify(r0.state), '重新载入后接不上');
  const file = G.wpath('levels.yaml'), saved = jsyamlLoad(mem.get(file)); ok(!JSON.stringify(saved.runs).includes('meters'), '存档里写了能重算的局面');
  let lose = null, s1 = V.run(L).state; for (let i = 0; i < 4000 && !lose; i++) { const p = randomPick(L, s1, 1); if (V.step(L, s1, 1, p).fail) lose = p; }
  if (lose) { const r = V.play(L, lose); ok(r.fail && V.run(L).week === 1, '失败以后不能从这一周重来'); }
  V.play(L, win.picks[1]); const end = V.play(L, win.picks[2]);
  ok(end.end && !end.fail && !V.data.runs.grandpa && V.data.pics[V.picKey(end.ending)] && V.data.gifts.grandpa, '过关以后没有收进相册');
  V.data.runs.teen = [{ slots: 'x' }]; V.data.runs.child = [null]; ok(V.run(V.get('teen')).week === 0 && V.run(C).week === 0, '坏存档没有挡住');
  ok(JSON.stringify([G.world.money, G.world.met, G.world.souvenirs]) === world, '故事关动了平常日子的钱或来客');
  /* 存档包带得走、收得回 */
  V.data.runs = {}; await V.save(); const zip = await CY.archive.exportSave(), list = await CY.store.readZip(await zip.blob.arrayBuffer());
  ok(list.some(f => f.name.endsWith(file)), '导出的存档里没有故事关');
  console.log(bad ? `${bad} 项不通过` : '全部通过'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
function jsyamlLoad(t) { return require('../vendor/js-yaml.min.js').load(t); }
