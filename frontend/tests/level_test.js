/* 故事关：配置引用都对得上，每关能过也会失败，规则的几条关键约定，每次不一样，停在半周能接着过，译文齐全。
   随机数用固定种子，每次结果一样。 */
const { CY, G, mem } = require('./harness.js');
const V = CY.level, I = CY.i18n;
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), one = a => a[Math.floor(rnd() * a.length)];
V.rnd = rnd;
/* 替玩家过一周。plan 是玩法：careful 每 0.8 秒看一眼，先应急事；idle 什么也不点 */
const think = (L, r, how) => {
  if (r.card) {
    const o = V.options(L, r).filter(x => !x.off);
    if (how.silent && L.id === 'child' && r.card.kind === 'event' && r.w === 1) V.choose(L, r, '0'); else V.choose(L, r, one(o).k);
  }
  if (!how.silent && V.canHelp(L, r) && rnd() < .04) V.askHelp(L, r);
  if (r.cur || r.q.length) return;
  const list = r.open.map(o => [(o.kind === 'care' ? ({ feed: 9, nappy: 8, meal: 8, wash: 6, pill: 6, wound: 5 }[o.act] || 4) : o.kind === 'task' ? 8 : o.kind === 'wish' ? (r.n[o.p] < L.people[o.p].up ? 4 : .5) : 1) - (o.until - r.t) * .05, o.act, o.id]);
  for (const m in L.meters) if (L.meters[m].type === 'debt' && r.meters[m] > 0) list.push([(how.lean === m ? 7 : 2) + 7 * r.meters[m] / L.meters[m].limit, L.meters[m].from]);
  const me = V.settle(L, r).state.me; for (const a in L.me.gain) if (r.n[a] < L.me.gain[a]) list.push([L.care ? (V.clock(L, r.t).fast ? 0 : me < 2 ? 8.2 : me < 3 ? 5.5 : 3) : me < 2 ? 6.5 : me < 3 ? 4.2 : 1, a]);
  list.sort((a, b) => b[0] - a[0]); if (list[0]) V.order(L, r, list[0][1], list[0][2]);
};
const week = (L, r, how) => { let k = 0, n = 0; while (!r.over) { if (n++ > 14000) throw new Error(L.id + ' 这一周不结束'); V.tick(L, r, .1); k += .1; if (how && !r.over && k >= .8) { k = 0; think(L, r, how); } } return r; };
const playOut = (L, how) => {
  let s = V.init(L); const days = [];
  for (let w = 0; w < L.weeks.length; w++) { const r = week(L, V.start(L, s, w), how); s = r.over.state; if (r.over.fail) return { fail: r.over.fail, s, days }; days.push({ n: r.n, did: r.did, choice: r.choice, help: r.help }); }
  return { fail: null, s, days };
};
/* 所有给人看的文字路径 */
const TEXT = /^(title|who|intro|ask|night_name|name|far|say|text|lost|unit|label|note|come|bye|\d+)$/, SKIP = ['look', 'need', 'if', 'quirks', 'id', 'hard', 'card', 'gain', 'cover', 'share'];
const paths = (o, p, out) => { for (const k in o) { if (SKIP.includes(k) || (p[0] === 'help' && k === 'who')) continue; const q = [...p, k]; if (typeof o[k] === 'string') { if (TEXT.test(k) || p[0] === 'acts') out.push(q.join('.')); } else if (o[k] && typeof o[k] === 'object') paths(o[k], q, out); } return out; };

(async () => {
  await G.load();
  const files = Object.keys(G.T()).filter(p => /^templates\/levels\//.test(p));
  ok(files.length === V.ids().length && V.ids().every(id => files.includes(`templates/levels/${id}.yaml`)), 'levels.yaml 的 order 和文件对不上');
  for (const id of V.ids()) {
    const L = V.get(id), P = k => k in L.people, A = k => k in L.acts, M = k => k in L.meters, say = m => id + '：' + m;
    ok(L.id === id, say('id 和文件名不同'));
    ok(Object.keys(L.people).every(k => L.people[k].say.length === 3 && k in L.look.people) && L.me.say.length === 3, say('每人要三句话和一个颜色'));
    /* 3D 的屋子：每个人都有平时待的地方和睡觉的地方，写到的动作和道具都真的有 */
    const D = L.look.d3, src = f => require('fs').readFileSync(require('path').join(__dirname, '../src/world3d', f), 'utf8'), acts = [...src('room.js').match(/const DO = \{[\s\S]*?\n(?:.*\n)*?.*stroll: .*\};/)[0].matchAll(/([a-z0-9]+): \[\[/g)].map(m => m[1]), home3 = src('home.js');
    const kin = Object.keys(L.look.cast).filter(k => k !== 'me' && k !== 'baby'), used = [...kin.flatMap(k => D.home[k] || ['?']), ...['me', ...kin].map(k => D.night[k]), ...Object.values(D.called || {}), ...Object.values(D.net || {}), ...Object.values(D.do || {}).flat(), ...(D.help_act ? [D.help_act] : [])];
    ok(used.every(a => acts.includes(a)), say('3D 里没有这个动作：' + used.filter(a => !acts.includes(a)))); ok((D.room.props || []).every(p => home3.includes(`'${p}'`) || home3.includes(p + ':')), say('3D 里没有这个道具'));
    ok(Object.keys(D.with || {}).every(k => kin.includes(k) && D.with[k].every(w => ['sit', 'walk', 'play', 'teach'].includes(w))) && Object.values(D.beds).every(k => kin.includes(k)) && Object.keys(D.out || {}).every(k => kin.includes(k)) && !!D.guest, say('3D 的陪伴、床位、出门或来客写错了'));
    const W = D.guest.wear || {}, wear3 = src('wear.js'), bits = n => [...wear3.match(new RegExp(`export const ${n} = \\{[\\s\\S]*?\\n\\};`))[0].matchAll(/^  ([a-z]+)\(/gm)].map(m => m[1]);
    ok(D.guest.wear && bits('COLLARS').includes(W.collar) && (!W.hat || bits('HATS').includes(W.hat)) && (!W.beard || bits('BEARDS').includes(W.beard)) && (W.carry || []).every(k => bits('THINGS').includes(k)), say('时空旅者的衣冠写错了'));
    ok(Object.keys(L.people).every(k => L.people[k].ask.length > 1 && k in L.look.cast && k in L.acts) && 'me' in L.look.cast, say('每人要有喊你的话和年龄'));
    ok(L.weeks.every(w => Object.keys(w.need).every(m => !L.meters[m].from || (Array.isArray(L.meters[m].ask) && L.meters[m].ask.length > 1)) && Object.keys(w.need).every(m => !L.meters[m].from || Number.isInteger(w.need[m] / V.part(L, m)))), say('要应的红线没有写喊什么'));
    ok(Object.keys(L.me.gain).every(A), say('me.gain 写了没有的行动'));
    ok(Object.values(L.meters).every(m => ['count', 'debt', 'streak'].includes(m.type) && (!m.from || A(m.from)) && (!m.hurt || P(m.hurt)) && (m.type !== 'streak' || m.of === 'me' || P(m.of))), say('红线引用不对'));
    const bag = o => Object.keys(o.add || {}).every(M) && Object.keys(o.sup || {}).every(M) && ['bond', 'miss', 'who', 'cost'].every(f => typeof o[f] !== 'object' || Object.keys(o[f]).every(P)) && (!o.reset || M(o.reset));
    ok([...Object.values(L.nights || {}), ...(L.help ? [L.help] : []), ...(L.quirks || [])].every(bag), say('夜里、开口或特例引用不对'));
    ok(L.net.every(x => P(x.from) && (!x.to || P(x.to)) && bag(x)), say('互相照顾引用不对'));
    ok(L.net.some(x => x.to || x.sup) || Object.values(L.care || {}).some(K => K.share), say('没有家人之间的互相照顾'));
    ok(L.guest && L.guest.week < L.weeks.length && CY.visitors.cards[L.guest.card], say('来客卡不存在'));
    ok(L.weeks.every(w => Object.keys(w.need).every(M) && w.events.every(e => (e.slot !== undefined ? e.slot < L.slots.length : !!e.name) && e.opts.length > 1 && e.opts.every(o => bag(o) && (e.slot === undefined ? !!o.label : A(o.act))))), say('约定引用不对'));
    ok(L.badges.every(b => { const c = b.if, h = c.choice; return Object.keys(c).length && (!c.meter_zero || M(c.meter_zero)) && Object.keys(c.meter_max || {}).every(M) && Object.keys(c.person_min || {}).every(P) && (!c.act_every_week || A(c.act_every_week)) && (!h || h[2] < L.weeks[h[0]].events[h[1]].opts.length); }), say('小成就条件不对'));
    ok(L.fact.sources.length && L.fact.sources.every(s => /^https:/.test(s.url)), say('事实要有出处'));
    /* 能过，也会失败；每个小成就拿得到 */
    let wins = 0; const got = new Set(), N = 40;
    for (let i = 0; i < N; i++) { const p = playOut(L, {}); if (!p.fail) { wins++; V.badges(L, p.s, p.days).forEach(b => got.add(b.id)); } }
    for (let i = 0; i < 160 && got.size < L.badges.length; i++) { const p = playOut(L, { lean: one(Object.keys(L.meters)) }); if (!p.fail) V.badges(L, p.s, p.days).forEach(b => got.add(b.id)); }
    ok(wins > N * .35, say(`用心玩也过不了，${N} 局过 ${wins}`)); ok([1, 2, 3, 4, 5].every(() => playOut(L, null).fail), say('什么也不管也过关')); ok(got.size === L.badges.length, say('有小成就拿不到：' + L.badges.filter(b => !got.has(b.id)).map(b => b.name)));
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

  /* 每次开局不一样：同一周两次，喊你的时刻和次序不同；一开头很快就有人喊 */
  const L = V.get('grandpa'), base = V.init(L), T = V.rules().live, W1 = V.start(L, base, 1), W2 = V.start(L, base, 1);
  ok(JSON.stringify(W1.plan) !== JSON.stringify(W2.plan), '两次开局一模一样');
  ok([W1, W2].every(r => r.plan.some(x => ['wish', 'task'].includes(x.kind) && x.at <= T.first[1])), '开头半天没人喊');
  /* 钟点：醒着时一小时 hour 秒，夜里快进；夜里和上学的时候没人喊，上学时也做不了家里的事 */
  const near1 = (x, y) => Math.abs(x - y) < 1e-6, C0 = V.clock(L, 0), hours = T.day[1] - T.day[0], S1 = V.get('teen');
  ok(C0.day === 0 && near1(C0.hour, T.day[0]) && near1(V.at(L, 0, 12) - V.at(L, 0, 11), T.hour) && near1(V.at(L, 0, 25) - V.at(L, 0, 24), T.fast), '钟点走得不对');
  ok(near1(V.length(L), 7 * hours * T.hour + 6 * (24 - hours) * T.fast) && V.length(L) > 540 && V.length(L) < 720, '一周不是十分钟上下：' + V.length(L));
  const s3 = V.clock(L, V.slotAt(L, 3) + 1e-6), s8 = V.clock(L, V.slotAt(L, 8) + 1e-6); ok(s3.day === 3 && Math.floor(s3.hour) === L.weekday && s8.day === 6 && Math.floor(s8.hour) === T.weekend[3][1], '约定没落在写好的那天');
  for (const X of [L, S1]) for (let i = 0; i < 20; i++) { const r = V.start(X, V.init(X), 1); ok(r.plan.filter(x => ['wish', 'task', 'surprise', 'guest', 'net'].includes(x.kind)).every(x => !V.clock(X, x.at - 1e-6).fast || !V.clock(X, x.at + 1e-6).fast), X.id + '：夜里或上学时有人喊'); ok(r.plan.filter(x => x.kind === 'night').every(x => V.clock(X, x.at).hour < 5), X.id + '：夜里的事不在夜里'); }
  const sc = V.start(S1, V.init(S1), 0); sc.plan = []; sc.t = V.at(S1, 0, 10); ok(V.clock(S1, sc.t).away && !V.order(S1, sc, 'home'), '在学校还能做家务');
  ok(V.start(S1, V.init(S1), 0).plan.filter(x => x.m === 'clinic').length === 3, '透析不是一周三次');
  const nt = V.start(L, base, 1); nt.plan = [{ at: 0, kind: 'night' }]; nt.t = V.at(L, 2, T.night[1]); let sec = 0; V.tick(L, nt, .1); while (nt.card && sec < 99) { V.tick(L, nt, .1); sec += .1; if (nt.card) ok(V.clock(L, nt.t).hour < T.day[0], '夜里还没决定天就亮了'); } ok(Math.abs(sec - T.wait.card / T.slow) < 1, '夜里决定的时间和白天不一样长');
  /* 两种模式的速率九种语言都写得出来，数和真的走法一致 */
  for (const l in I.names) { I.set(l); const a = V.pace(L), b = G.paceText(60), c = G.paceText(360); ok(!/pace\.|[{}]/.test(a + b + c) && a.includes('5') && a.includes('10') && b.includes('60') && b.includes('168') && c.includes('10') && c.includes('28'), l + ' 速率写得不对：' + a + ' / ' + b); } I.set('zh-CN');
  /* 按真实次数来的关：喊的次数落在写好的范围里，夜里喊了钟就慢下来，没到点的事不用做，坏存档挡得住 */
  for (const N of V.ids().map(V.get).filter(X => X.care)) {
    ok(Object.keys(N.care).every(k => { const K = N.care[k]; return k in N.acts && N.acts[k] && (K.per_day || K.at) && K.minutes > 0 && K.wait > 0 && K.ask.length > 1 && (K.on in N.look.cast || ['cook', 'home'].includes(K.on)) && Object.keys((K.late || {}).add || {}).every(m => m in N.meters) && Object.keys((K.late || {}).miss || {}).every(p => p in N.people); }), N.id + '：照护节律写得不对');
    const sum = {}, W = 12; let secs = 0;
    for (let i = 0; i < W; i++) { const r = V.start(N, V.init(N), 0); let k = 0; r.meters = Object.fromEntries(Object.keys(N.meters).map(m => [m, -99])); while (!r.over) { V.tick(N, r, .1); secs += .1 / W; k += .1; if (!r.over && k >= .8) { k = 0; think(N, r, {}); } } for (const q in r.tally) sum[q] = (sum[q] || 0) + (r.tally[q].you + r.tally[q].other) / W; }
    for (const q in N.care) { const K = N.care[q], days = 7 - 1 / 3 * !!K.night, [lo, hi] = K.per_day || [K.at.length, K.at.length]; ok(sum[q] >= lo * days * .85 && sum[q] <= hi * days * 1.1, `${N.id}：${q} 一周 ${sum[q].toFixed(1)} 次，不在一天 ${lo} 到 ${hi} 次里`); }
    ok(Math.abs(secs / 60 - N.week_min) < 1.5, N.id + ' 一周的分钟数写得不对：' + secs / 60);
    const n = V.start(N, V.init(N), 0); n.plan = []; ok(!V.order(N, n, 'feed'), '没到点也能喂'); for (const q in n.care) n.care[q].due = 999; n.care.feed.due = 25; n.t = V.at(N, 0, 24.9); for (let i = 0; i < 20 && !n.open.length; i++) V.tick(N, n, .1);
    const h0 = V.abs(N, n.t); V.tick(N, n, 1); ok(n.open.some(o => o.act === 'feed') && V.abs(N, n.t) - h0 < .3 && n.wakes === 1 && n.up > 0, '夜里宝宝喊了，钟没有慢下来');
    const late = n.tally.feed.late; for (let i = 0; i < 400 && n.tally.feed.late === late; i++) V.tick(N, n, .1); ok(n.open.some(o => o.act === 'feed') && n.meters.baby > 0, '没喂，宝宝却不喊了');
  }
  /* 一声喊：应了就算数，不应就错过；家务攒着不消失 */
  const until = (r, f) => { for (let i = 0; i < 9000 && !r.over && !f(); i++) { V.tick(L, r, .1); if (r.card && !f()) V.choose(L, r, V.options(L, r)[0].k); } return f(); };
  const a = V.start(L, base, 1); a.plan = [{ at: 1, kind: 'task', m: 'walk' }, { at: 1, kind: 'wish', p: 'son', line: 0 }, { at: 1, kind: 'task', m: 'owed' }];
  until(a, () => a.open.length === 2); const walk = a.open.find(o => o.kind === 'task'), son = a.open.find(o => o.kind === 'wish');
  ok(V.order(L, a, 'elder', walk.id) && a.cur.item === walk.id && !V.order(L, a, 'elder', walk.id), '同一声喊能应两次');
  until(a, () => !a.cur); ok(a.n.elder === T.part && a.meters.walk === 0 && a.meters.owed === T.part, '应了的事没算数');
  until(a, () => !a.open.some(o => o.id === son.id)); ok(a.n.son === 0 && a.log.some(e => e.kind === 'missed' && e.p === 'son'), '没应的喊声没有过去');
  V.order(L, a, 'work'); until(a, () => !a.cur); ok(a.meters.owed === 0, '做了活没有少欠');
  for (let i = 0; i < 6; i++) { V.order(L, a, 'wife'); until(a, () => !a.cur); } ok(a.n.wife === T.idle_cap, '没人喊也一直去，不该都算数');
  const b = V.start(L, base, 1); b.plan = [{ at: 0, kind: 'task', m: 'walk' }]; week(L, b, null); ok(b.meters.walk === T.part && b.over.state.people.elder < base.people.elder, '漏了的事没有后果');
  const q = V.start(L, base, 1); q.plan = []; for (let i = 0; i < 9; i++) V.order(L, q, 'rest'); ok(q.cur && q.q.length === T.queue, '手上能排的事没有上限'); V.cancel(L, q, 0); V.cancel(L, q, -1); ok(q.q.length === T.queue - 2 && q.cur, '放不下手上的事');
  /* 有事等你决定时走得慢；不决定也会过去；答应了去就一定去 */
  const e = V.start(L, base, 1); e.plan = [{ at: 0, kind: 'event', i: 0 }]; V.tick(L, e, .1); const t0 = e.t; V.tick(L, e, 1); ok(e.card && Math.abs(e.t - t0 - T.slow) < 1e-9, '做决定时时间没有慢下来');
  ok(!V.choose(L, e, '7') && V.choose(L, e, '0') && e.cur.act === 'wife' && e.bond.wife === 1 && e.meters.owed === 1, '选了没有照做');
  const f = V.start(L, base, 1); f.plan = [{ at: 0, kind: 'event', i: 0 }]; for (let i = 0; i < 999 && !f.near.wife; i++) V.tick(L, f, .1); ok(!f.card && f.near.wife === -1 && f.choice[0] === null, '一直不决定也没事');
  /* 家人互相照顾：够亲近才会动手，自己发生；招呼客人的那位这周腾不出手 */
  const near = { ...base, people: { elder: 4, son: 4, wife: 4 } };
  ok(V.net(L, base).length === 0 && V.net(L, near).length === 3, '互相照顾的条件不对');
  const g = V.start(L, near, 1), nets = g.plan.filter(x => x.kind === 'net'); ok(nets.length === 3 && g.plan.some(x => x.kind === 'guest' && nets.every(y => y.at > x.at)), '家人互相照顾没有排进这一周');
  g.plan = [{ at: 0, kind: 'guest' }, ...nets.map(x => ({ ...x, at: 2 }))]; V.tick(L, g, .1); V.choose(L, g, 'son'); for (let i = 0; i < 30; i++) V.tick(L, g, .1);
  ok(g.did.length === 2 && !g.did.some(i => L.net[i].from === 'son') && g.near.son === V.rules().host_gain + 1, '招呼客人的得失不对');
  /* 孩子当家：一直不告诉大人，多半过不了 */
  const C = V.get('child'); let silent = 0; for (let i = 0; i < 40; i++) if (!playOut(C, { silent: true }).fail) silent++;
  ok(silent === 0, '孩子一直不开口也能过 ' + silent);

  /* 存档：停在半周能接着过；坏数据挡得住；失败从这一周重来；过关进相册 */
  await V.load(); const world = JSON.stringify([G.world.money, G.world.met, G.world.souvenirs]);
  V.begin(L); const r1 = V.start(L, V.run(L).state, 0); for (let i = 0; i < 300; i++) V.tick(L, r1, .1); await V.keep(L, r1); const half = JSON.stringify(r1);
  await V.load(); ok(V.run(L).now && JSON.stringify(V.run(L).now) === half, '停在半周，重新载入后接不上');
  V.data.live.grandpa.now = { v: 1, w: 0 }; ok(V.run(L).now === null && !V.run(L).fresh, '坏掉的半周没有挡住');
  const lose = week(L, V.start(L, V.run(L).state, 0), null); lose.over.fail = 'owed'; const o1 = V.close(L, lose); ok(o1.end && V.run(L).week === 0 && !V.run(L).fresh && V.data.pics['grandpa:owed'], '失败以后不能从这一周重来');
  let out; for (let i = 0; i < 60 && !(out && out.end && !out.fail); i++) { const u = V.run(L); out = V.close(L, week(L, V.start(L, u.state, u.week), {})); }
  ok(out.end && !out.fail && !V.data.live.grandpa && V.data.pics[V.picKey(out.ending)] && V.data.gifts.grandpa, '过关以后没有收进相册');
  V.data.live.teen = { week: 1, state: {}, days: [] }; V.data.live.child = null; V.data.runs.child = [{ slots: 'x' }]; ok(V.run(V.get('teen')).fresh && V.run(C).fresh, '坏存档没有挡住');
  ok(JSON.stringify([G.world.money, G.world.met, G.world.souvenirs]) === world, '故事关动了平常日子的钱或来客');
  /* 存档包带得走、收得回 */
  V.data.live = {}; await V.save(); const zip = await CY.archive.exportSave(), list = await CY.store.readZip(await zip.blob.arrayBuffer());
  ok(list.some(f => f.name.endsWith(G.wpath('levels.yaml'))), '导出的存档里没有故事关');
  console.log(bad ? `${bad} 项不通过` : '全部通过'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
function jsyamlLoad(t) { return require('../vendor/js-yaml.min.js').load(t); }
