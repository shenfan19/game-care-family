/* 故事关：配置引用都对得上，每关能过也会失败，规则的几条关键约定，每次不一样，停在半周能接着过，译文齐全。
   随机数用固定种子，每次结果一样。章节那一段最慢，可以分开同时跑：node tests/level_test.js part=0/6 到 part=5/6，合起来和整跑一遍查的一样多 */
const { CY, G, mem } = require('./harness.js');
const V = CY.level, I = CY.i18n;
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.error('不通过：' + m); } };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), one = a => a[Math.floor(rnd() * a.length)];
V.rnd = rnd;
/* 替玩家过一周。plan 是玩法：careful 每 0.8 秒看一眼，先应急事；idle 什么也不点 */
/* 开局，第一天的饭当吃过了：早饭提前到七点一刻（逻辑表 R5），快开饭时不急的事要等（R8），会插进只量一件事的检查里 */
const fedStart = (L, s, w) => { const r = V.start(L, s, w); r.well.sat = 23; return r; };   /* const-ok 第一天夜里十一点 */
const think = (L, r, how) => {
  if (r.card) {
    const o = V.options(L, r).filter(x => !x.off);
    if (how.silent && L.id === 'child' && r.card.kind === 'event' && r.w === 1) V.choose(L, r, '0'); else V.choose(L, r, one(o).k);
  }
  if (!how.silent && V.canHelp(L, r) && rnd() < .04) V.askHelp(L, r);
  { const c = V.clock(L, r.t); if (c.fast && !c.away && !r.open.some(CY.levelDay.wakes)) return; }   /* 夜里点了就会起来做（需求规格 L72），用心的人睡觉 */
  if (r.cur) return; const lined = r.q.length > 0;   /* 早应了的做饭等到钟点才下锅（逻辑表 R5），等的时候照样能做别的 */
  /* 没人喊的时候，慢下来了就歇；快见底了，只有照护和红线在喊才不歇 */
  if (lined) { } else if (V.tired(r) ? !r.open.some(o => ['care', 'task', 'meal'].includes(o.kind)) : V.slow(r) > 1 && !r.open.length) { const a = Object.keys(L.me.gain).find(k => V.canOrder(L, r, k)); if (a) { V.order(L, r, a); return; } }
  const list = r.open.map(o => [(o.kind === 'care' ? ({ feed: 9, nappy: 8, meal: 8, wash: 6, pill: 6, wound: 5 }[o.act] || 4) : o.kind === 'task' ? 8 : o.kind === 'meal' ? 7 : o.kind === 'wish' ? (r.n[o.p] < L.people[o.p].up ? 4 : .5) : 1) - (o.until - r.t) * .05, o.act, o.id]);
  for (const m in L.meters) if (L.meters[m].type === 'debt' && r.meters[m] > 0) list.push([(how.lean === m ? 7 : 2) + 7 * r.meters[m] / L.meters[m].limit, L.meters[m].from]);
  const me = V.settle(L, r).state.me; for (const a in L.me.gain) if (r.n[a] < L.me.gain[a]) list.push([L.care ? (V.clock(L, r.t).fast ? 0 : me < 2 ? 8.2 : me < 3 ? 5.5 : 3) : me < 2 ? 6.5 : me < 3 ? 4.2 : 1, a]);
  list.sort((a, b) => b[0] - a[0]); const top = list.find(q => !lined || (q[2] && V.canOrder(L, r, q[1], q[2]))); if (top) V.order(L, r, top[1], top[2]);
};
const week = (L, r, how) => { let k = 0, n = 0; while (!r.over) { if (n++ > 14000) throw new Error(L.id + ' 这一周不结束'); V.tick(L, r, .1); k += .1; if (how && !r.over && k >= .8) { k = 0; think(L, r, how); } } return r; };
const playOut = (L, how) => {
  let s = V.init(L); const days = [];
  for (let w = 0; w < L.weeks.length; w++) { const r = week(L, V.start(L, s, w), how); s = r.over.state; if (r.over.fail) return { fail: r.over.fail, s, days }; days.push({ n: r.n, did: r.did, choice: r.choice, help: r.help }); }
  return { fail: null, s, days };
};
/* 所有给人看的文字路径 */
const TEXT = /^(title|who|intro|ask|night_name|name|far|say|text|lost|unit|label|note|come|bye|yes|late|early|good|beside|\d+)$/, SKIP = ['with', 'near', 'look', 'need', 'needs', 'if', 'quirks', 'id', 'hard', 'card', 'gain', 'cover', 'share', 'did', 'fail', 'over', 'facts', 'by', 'see'];
const paths = (o, p, out) => { for (const k in o) { const up = p[p.length - 1]; if (SKIP.includes(k) || (k === 'who' && (typeof o[k] !== 'string' || up === 'help' || up === 'life'))) continue; const q = [...p, k]; if (typeof o[k] === 'string') { if (TEXT.test(k) || up === 'acts') out.push(q.join('.')); } else if (o[k] && typeof o[k] === 'object') paths(o[k], q, out); } return out; };

(async () => {
  await G.load();
  const files = Object.keys(G.T()).filter(p => /^templates\/levels\//.test(p));
  ok(files.length === V.ids().length && V.ids().every(id => files.includes(`templates/levels/${id}.yaml`)), 'levels.yaml 的 path、side 和文件对不上');
  /* 一章在不同回答下解析出的每一种样子都要查 */
  const LF = V.rules().life, combos = id => ((V.rules().road[id] || {}).ask || []).map(k => LF.questions.find(q => q.id === k)).reduce((all, q) => all.flatMap(a => q.options.map(o => ({ ...a, [q.id]: o }))), [{}]);
  const oldWays = []; for (const me of ['she', 'he']) for (const love of ['he', 'she', 'none']) for (const child of ['born', 'adopt', 'none']) for (const more of ['one', 'two']) for (const kin of ['both', 'gran', 'mom', 'grand']) oldWays.push({ me, love, child, more, kin });
  const ways = id => { const m = new Map(); for (const a of V.path().includes(id) ? combos(id) : oldWays) { const L = V.get(id, a), k = JSON.stringify(L.over || 0); if (!m.has(k)) m.set(k, L); } return [...m.values()]; };
  const [nPart, parts] = ((process.argv.find(q => /^part=/.test(q)) || 'part=0/1').slice(5).split('/')).map(Number), mine = V.ids().filter((_, i) => i % parts === nPart);
  for (const id of mine) for (const [nth, L] of ways(id).entries()) {
    const P = k => k in L.people, A = k => k in L.acts, M = k => k in L.meters, say = m => id + (nth ? `（${JSON.stringify(L.facts)}）` : '') + '：' + m;
    ok(L.id === id, say('id 和文件名不同'));
    ok(Object.keys(L.people).every(k => L.people[k].say.length === 3 && k in L.look.people) && L.me.say.length === 3, say('每人要三句话和一个颜色'));
    /* 3D 的屋子：每个人都有平时待的地方和睡觉的地方，写到的动作和道具都真的有 */
    const D = L.look.d3, src = f => require('fs').readFileSync(require('path').join(__dirname, '../src/world3d', f), 'utf8'), acts = Object.keys(CY.housePlan.doc().acts), home3 = src('home.js');
    const kin = Object.keys(L.look.cast).filter(k => k !== 'me' && k !== 'baby'), used = [...kin.flatMap(k => D.home[k] || ['?']), ...['me', ...kin].map(k => D.night[k]), ...Object.values(D.called || {}), ...Object.values(D.net || {}), ...Object.values(D.do || {}).flat(), ...(D.help_act ? [D.help_act] : [])];
    ok(used.every(a => a === 'out' || acts.includes(a)), say('3D 里没有这个动作：' + used.filter(a => !acts.includes(a)))); ok((D.room.props || []).every(p => home3.includes(`'${p}'`) || home3.includes(p + ':')), say('3D 里没有这个道具'));
    ok(Object.keys(D.with || {}).every(k => kin.includes(k) && D.with[k].every(w => ['sit', 'walk', 'play', 'teach'].includes(w))) && Object.values(D.beds).every(k => k === 'me' || kin.includes(k)) && Object.keys(D.out || {}).every(k => kin.includes(k)), say('3D 的陪伴、床位或出门写错了')); ok(!L.guest && !D.guest, say('来客没有断开'));
    const X = V.raw(id), XD = X.look.d3;   /* 来客断开了，文件里写的还要对 */
    if (X.guest || XD.guest) { const W = XD.guest.wear || {}, wear3 = src('wear.js'), bits = n => [...wear3.match(new RegExp(`export const ${n} = \\{[\\s\\S]*?\\n\\};`))[0].matchAll(/^  ([a-z]+)\(/gm)].map(m => m[1]);
    ok(XD.guest.wear && bits('COLLARS').includes(W.collar) && (!W.hat || bits('HATS').includes(W.hat)) && (!W.beard || bits('BEARDS').includes(W.beard)) && (W.carry || []).every(k => bits('THINGS').includes(k)), say('时空旅者的衣冠写错了')); }
    ok(Object.keys(L.people).every(k => L.people[k].ask.length > 1 && k in L.look.cast && k in L.acts) && 'me' in L.look.cast, say('每人要有喊你的话和年龄'));
    ok(L.weeks.every(w => Object.keys(w.need).every(m => !L.meters[m].from || (Array.isArray(L.meters[m].ask) && L.meters[m].ask.length > 1)) && Object.keys(w.need).every(m => !L.meters[m].from || Number.isInteger(w.need[m] / V.part(L, m)))), say('要应的红线没有写喊什么'));
    ok(Object.keys(L.me.gain).every(A), say('me.gain 写了没有的行动'));
    /* 时长：每件事写了平常多久，每句喊话写了几分钟，约定也写了；电话写明是谁打来的 */
    if (V.path().includes(id)) { const fine = n => Number.isFinite(n) && n > 0, asks = [...Object.keys(L.people).map(k => [k, L.people[k]]), ...Object.keys(L.meters).map(m => [m, L.meters[m]])].filter(q => Array.isArray(q[1].ask));
      ok(Object.keys(L.acts).every(a => fine(V.hours(L, { pep: 1 }, a) * 60) && (L.minutes[a] || CY.levelWell.bringTo(a) || CY.levelIll.needOf(L, a) || (L.care || {})[a])), say('有的事没写多久')); const off = asks.filter(([k, q]) => (q.mins ? q.mins.length !== q.ask.length || !q.mins.every(fine) : k in L.people)); ok(!off.length, say('喊的话和分钟数对不上：' + off.map(q => q[0])));   /* 红线的喊声没写就是那件事平常的时长 */
      ok(L.weeks.every(w => (w.events || []).every(e => (e.opts || []).every(o => !o.act || fine(o.mins)))), say('约定没写多久')); }
    if (L.phone) { const from = Object.values(L.meters).filter(m => m.from === L.phone.act)[0]; ok(A(L.phone.act) && V.contacts(L).length && L.phone.by.every(k => V.contacts(L).includes(k) || k in V.raw(id).look.cast) && from && from.ask.length === L.phone.by.length, say('电话写错了')); }
    ok(Object.keys(L.acts).every(a => { const k = V.cardOf(L, a); return k === a || k === V.HOUSE || k in L.look.cast; }), say('有的事不知道放进谁的卡')); ok(!['work', 'study', 'rest', 'self'].some(a => A(a) && V.cardOf(L, a) !== 'me'), say('工作和歇着不在自己的卡里'));
    ok(Object.values(L.meters).every(m => ['count', 'debt', 'streak'].includes(m.type) && (!m.from || A(m.from)) && (!m.hurt || P(m.hurt)) && (m.type !== 'streak' || m.of === 'me' || P(m.of))), say('红线引用不对'));
    const bag = o => Object.keys(o.add || {}).every(M) && Object.keys(o.sup || {}).every(M) && ['bond', 'miss', 'who', 'cost'].every(f => typeof o[f] !== 'object' || Object.keys(o[f]).every(P)) && (!o.reset || M(o.reset));
    ok([...Object.values(L.nights || {}), ...(L.help ? [L.help] : []), ...(L.quirks || [])].every(bag), say('夜里、开口或特例引用不对'));
    ok(L.net.every(x => P(x.from) && (!x.to || P(x.to)) && bag(x)), say('互相照顾引用不对'));
    ok(Object.keys(L.people).length < 2 || L.net.some(x => x.to || x.sup) || Object.values(L.care || {}).some(K => K.share), say('没有家人之间的互相照顾'));
    ok(!X.guest || (X.guest.week < X.weeks.length && CY.visitors.cards[X.guest.card]), say('来客卡不存在'));
    ok(L.weeks.every(w => Object.keys(w.need).every(M) && w.events.every(e => (e.slot !== undefined ? e.slot < L.slots.length : !!e.name) && e.opts.length > 1 && e.opts.every(o => bag(o) && (e.slot === undefined ? !!o.label : A(o.act))))), say('约定引用不对'));
    ok(L.badges.every(b => { const c = b.if, h = c.choice; return Object.keys(c).length && (!c.meter_zero || M(c.meter_zero)) && Object.keys(c.meter_max || {}).every(M) && Object.keys(c.person_min || {}).every(P) && (!c.act_every_week || A(c.act_every_week)) && (!h || [].concat(h[2]).every(q => q < L.weeks[h[0]].events[h[1]].opts.length)); }), say('小成就条件不对'));
    /* 独有时刻：路上每章一个，一直点和一直不点都走得完，不到一分钟；点早了只提醒一句 */
    if (V.path().includes(id)) {
      ok(L.weeks.length === 1, say('路上的章不是一周')); ok(L.moment && L.moment.every(b => b.text && (b.dark === undefined || (b.dark >= 0 && b.dark <= 1)) && !b.label === !(b.yes && b.late) && !b.ready === !b.early), say('独有时刻写得不对'));
      for (const tap of [true, false]) { const m = V.moment(L), said = new Set(); let sec = 0; while (!m.over && sec < 200) { V.momentTick(L, m, .1); sec += .1; if (tap && !m.over && m.t > .5) V.momentTap(L, m); if (m.say) said.add(m.say); } ok(m.over && sec < 60 && sec > 10, say(`独有时刻走了 ${sec} 秒`)); ok(said.has('late') === !tap && said.has('early') === (tap && L.moment.some(b => b.ready)) || !L.moment.some(b => b.label), say('独有时刻点了和没点不对：' + [...said])); }
    }
    ok(L.fact.sources.length && L.fact.sources.every(s => /^https:/.test(s.url)), say('事实要有出处'));
    /* 路上的章能过，也会失败；每个小成就拿得到。side 里的旧章不在任何页面上，不要求能过 */
    let wins = 0, close = 0; const total = p => Object.values(p.s.people).reduce((a, b) => a + b, 0), got = new Set(), N = nth ? 12 : 40;
    for (let i = 0; i < N; i++) { const p = playOut(L, {}); if (!p.fail) { wins++; close += total(p); V.badges(L, p.s, p.days).forEach(b => got.add(b.id)); } }
    for (let i = 0; i < 400 && V.path().includes(id) && got.size < L.badges.length; i++) { const p = playOut(L, { lean: Object.keys(L.meters)[i % Object.keys(L.meters).length] }); if (!p.fail) V.badges(L, p.s, p.days).forEach(b => got.add(b.id)); }
    ok(!V.path().includes(id) || wins > N * (nth ? .2 : .35), say(`用心玩也过不了，${N} 局过 ${wins}`)); const alone = Array.from({ length: nth ? 2 : 6 }, () => playOut(L, null)); ok(V.path().includes(id) ? alone.filter(p => p.fail).length >= alone.length - 1 : alone.every(p => p.fail || total(p) < close / Math.max(1, wins)), say('什么也不管也过得去'));   /* 每次抽的喊声不同，至多一局碰巧过去 */ ok(!V.path().includes(id) || got.size === L.badges.length, say('有小成就拿不到：' + L.badges.filter(b => !got.has(b.id)).map(b => b.name)));
    /* 译文：英文和繁中齐全，没有多出来的键；其余语言先看英文；占位都换掉了 */
    if (!nth) {
      const want = new Set(paths(V.raw(id), [], []).map(p => `level.${id}.${p}`));
      for (const lang of ['en', 'zh-TW']) {
        const have = Object.keys(I.packs[lang]).filter(k => k.startsWith(`level.${id}.`)), miss = [...want].filter(k => !(k in I.packs[lang])), more = have.filter(k => !want.has(k));
        ok(!miss.length && !more.length, say(`${lang} 译文和 YAML 对不上：少 ${miss.slice(0, 3)} 多 ${more.slice(0, 3)}`));
      }
      ok(![...want].some(k => /[\u4e00-\u9fff]/.test(I.packs.en[k])), say('英文里有中文'));
    }
    const now = { ...L }; delete now.variants; for (const lang of Object.keys(I.names)) { I.set(lang); const odd = paths(now, [], []).filter(p => { const x = V.text(L, p); return !x || /[{}|]/.test(x); }); ok(!odd.length, say(lang + ' 有空的或没换掉的字：' + odd.slice(0, 3))); } I.set('zh-CN');
  }
  /* 一生：一条路，一站一章，站站打得开；问的几件事改了就算数，不改路，也不改别的回答 */
  const road = V.path(), side = V.rules().side, keptData = V.data, qs = LF.questions, Q = Object.fromEntries(qs.map(q => [q.id, q])), T0 = V.nodes(), knots = Object.keys(T0), fresh = a => { V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {}, ...a } }; };
  fresh(); ok(new Set(V.ids()).size === V.ids().length && V.next() === road[0] && !V.isOpen, '一开始接着过的不是第一章，或者还有锁');
  ok(road.join() === knots.join() && knots.every((n, i) => T0[n].to.join() === (knots[i + 1] || '') && (!i || T0[n].age > T0[knots[i - 1]].age)), '路上的站或去处写错了');
  ok(knots.every(n => T0[n].ask[0] === 'me' && T0[n].ask.length <= 3 && T0[n].ask.every(k => Q[k])) && qs.every(q => q.options.includes(LF.default[q.id]) && knots.some(n => T0[n].ask.includes(q.id))), '问的事写错了，或者有一问没有哪一章问');
  const shape = JSON.stringify(T0);
  if (!nPart) for (const n of knots) for (const a of combos(n)) {
    fresh(a); const id = V.visit(n), L = V.get(id), f = L.facts, at = n + JSON.stringify(a), mate = a.me === 'he' ? 'she' : 'he';
    ok(Object.keys(a).every(k => f[k] === a[k]) && f.love === mate && f.kid && (f.carry === 'me') === (a.me === 'she'), at + ' 回答没有用上');
    ok(L.look.cast.me.age === T0[n].age && L.look.cast.me.pronoun === a.me && Object.values(L.look.cast).every(c => c.pronoun === 'he' || c.pronoun === 'she'), at + ' 家里的人不对'); ok(!L.look.d3.help || ['he', 'she'].includes(L.look.d3.help.pronoun), at + ' 来帮忙的人不对');
    ok(JSON.stringify(V.nodes()) === shape && V.asks(id).map(q => q.id).join() === T0[n].ask.join() && V.asks(id).every(q => V.chosen(q, id) === a[q.id]), at + ' 看一眼就改了路或回答');
    const now = { ...L }; delete now.variants; for (const lang of Object.keys(I.names)) { I.set(lang); const odd = paths(now, [], []).filter(p => { const x = V.text(L, p); return !x || /[{}|]|undefined/.test(x); }); ok(!odd.length, `${at} ${lang} 有空的或没换掉的字：${odd.slice(0, 3)}`); } I.set('zh-CN');
    const c = V.castOf(id); ok(c.must.includes('me') && [...c.must, ...c.maybe].every(k => c.of[k]) && c.here.every(k => c.of[k]), at + ' 写不出家里有谁');
  }
  /* 旧存档里留着的单身、没有孩子，在路上的章里不管用 */
  fresh({ love: 'none', child: 'none', more: 'one', kin: 'mom' }); ok(knots.every(n => { const f = V.get(V.visit(n)).facts; return f.love === 'she' && f.kid && f.more === 'two'; }), '旧回答改了路上的故事');
  /* 人称跟着回答走：每一章主角都能是男是女，写到的人也是 */
  { const say1 = (id, a, p) => { fresh(a); V.visit(id); return V.text(V.get(id), p); };
    ok(say1('ward', { op: 'mom' }, 'title') === '妈妈做了手术' && say1('ward', { op: 'dad' }, 'title') === '爸爸做了手术' && say1('couple', { baby: 'he', gkid: 'she' }, 'acts.kid') === '孙女' && say1('couple', { baby: 'she', gkid: 'he' }, 'acts.kid') === '外孙' && say1('expecting', { me: 'he' }, 'who').includes('她怀孕了') && say1('expecting', { me: 'she' }, 'who').includes('你') && say1('afternoon', { me: 'he' }, 'people.friend.say.1').startsWith('他') && say1('afternoon', { me: 'she' }, 'people.friend.say.1').startsWith('她'), '称呼没有跟着回答走');
    fresh({ old: 'stay' }); ok(!('gran' in V.get('ward').people)); fresh({ old: 'come' }); ok('gran' in V.get('ward').people && 'old' in V.get('ward').meters, '爷爷奶奶没有跟着来'); fresh({ num: 'one' }); ok(!('ye' in V.get('toddler').people), '选了一个人却来了两位'); fresh({ flat: 'alone', date: 'none' }); ok(!('pal' in V.get('solo').people) && !('ta' in V.get('solo').people), '一个人住却有室友或对象'); }
  /* 相册：路上一站一张 */
  { const D = jsyamlLoad(CY.game.T()['templates/album.yaml']), fs = require('fs'), dir = require('path').join(__dirname, '..', D.folder), have = fs.existsSync(dir) ? fs.readdirSync(dir).map(f => f.replace(/\.webp$/, '')) : []; ok(D.ready.every(k => knots.includes(k) && have.includes(k)) && have.every(k => D.ready.includes(k)), '相册的清单和图片对不上'); }
  fresh({ me: 'she' }); ok(!V.answer('me', 'x') && !V.answer('nope', 'he') && V.answer('me', 'he') && V.life().me === 'he', '回答改不了，或者收下了没有的选项');
  V.visit('ward'); V.life().bonds.mom = 2; await V.save(); await V.load(); ok(V.life().me === 'he' && V.life().bonds.mom === 2 && V.life().at === 'ward', '回答没有存住');
  fresh(); await V.begin(V.get(V.visit('second'))); ok(V.life().two === 'he' && V.life().me === 'he' && !('baby' in V.life()), '开始一章没有记下问过的，或者记了没问的'); V.data.live = {};
  /* 接着过：顺着路往后，路边的不算，过完走到头就没有 */
  fresh(); { let n = V.next(), went = []; while (n && went.length < 40) { const L = V.get(V.visit(n)); V.begin(L); V.mark(V.get(L.id), V.init(L), 'done', []); V.data.live = {}; went.push(n); n = V.next(); } ok(went.join() === knots.join(), '一生走成了 ' + went); }
  fresh(); { const L = V.get(V.visit('second')); V.life().seen.newborn = 'fail'; ok(V.recall(L).length === 1, '没撑住过的那一章没有提起'); V.life().did.toddler = ['d']; ok(V.recall(L).length === 2, '做到过的小事没有提起'); }
  { const f = [...mem.keys()].find(k => k.endsWith('levels.yaml')), put = async x => { await CY.store.writeYaml(f, { version: 1, ...x }); await V.load(); };
    await put({ pics: { 'solo:nnn': { level: 'solo', fail: null, people: {}, me: 3 } } }); ok(V.passed('solo') && V.next() === 'ward', '旧存档里过完的章丢了');
    await put({ live: { ward: { week: 1, state: {}, days: [], node: 'ward_1', life: { love: 'none', child: 'none' } } }, life: { love: 'none', child: 'none', last: 'niece_1', seen: { nest: 'done', solo: 'done', alone: 'done', niece_1: 'fail', ward_1: 'done' }, bonds: {}, did: {} } }); ok(V.passed('ward') && !('ward_1' in V.life().seen) && !('niece' in V.life().seen) && V.next() === 'expecting' && V.data.live.ward.node === 'ward' && V.run(V.get('ward')).fresh, '旧路上的存档没有接到现在的路上');
    await put({ life: { me: 7, love: 'x', bonds: { mom: 'a' }, seen: [], at: 'nope', last: 3 } }); ok(!V.life().me && !V.life().love && !V.life().bonds.mom && V.next() === road[0], '坏的回答没有清掉'); }
  /* 亲近往后带：处得近的从近一点开始，远的从远一点开始，没过前面的照原来 */
  fresh(); { const L = V.get('ward'), k = Object.keys(L.people).find(p => L.life.who[p] === 'mom'), n = L.people[k].start, C = V.rules().life.carry; ok(V.startOf(L, k) === n, '没过前面，亲近却变了'); V.life().bonds.mom = 5; ok(V.startOf(L, k) === Math.max(n, Math.min(C.max, n + C.step)), '处得近没有带过来'); V.life().bonds.mom = 1; ok(V.startOf(L, k) === Math.min(n, Math.max(C.min, n - C.step)), '处得远没有带过来'); }
  /* 没撑住也能往下过，不算过完；停在半路的一章不因为改回答换人；从头再过一生只留相册这些 */
  fresh({ me: 'she', op: 'mom' }); { V.visit('ward'); let L = V.get('ward'); V.begin(L); L = V.get('ward'); V.answer('op', 'dad'); ok(V.get('ward').facts.op === 'mom' && V.facts().op === 'dad', '半路上换了人'); V.data.pics.x = { level: 'ward', fail: 'walk', people: {}, me: 1 }; V.carryOn(L, { people: V.init(L).people }); ok(!V.passed('ward') && V.life().seen.ward === 'fail' && V.run(V.get('ward')).fresh && V.after('ward').includes(V.next()), '没撑住往下过不对'); V.newLife(); ok(!Object.keys(V.life().seen).length && !V.answers().me && V.data.pics.x, '从头再过一生清得不对'); }
  for (const id of road) for (const r of V.get(id).life.recall || []) ok(r.fail ? road.indexOf(r.fail) >= 0 && road.indexOf(r.fail) < road.indexOf(id) : road.indexOf(r.did[0]) < road.indexOf(id) && V.get(r.did[0]).badges.some(b => b.id === r.did[1]), id + ' 提到的旧事不存在');
  ok(V.after(side[side.length - 1])[0] === side[0], '别人家的下一家不对'); V.data = keptData;
  for (const l in I.names) ok(qs.every(q => I.packs[l]['level.q.' + q.id] && q.options.every(o => I.packs[l][`level.opt.${q.id}.${o}`])), l + ' 缺问题的文字');
  ok(V.ids().every(id => Object.keys(I.names).every(l => I.packs[l]['level.hard.' + V.get(id).hard])), '轻重没有名字');
  { const L = V.get('cared'), at = (day, hour) => ['aide', 'boy'].map(k => V.isOut(L, k, { day, hour })).join(); ok(at(0, 10) === 'false,true' && at(6, 20) === 'true,true' && at(2, 25 - 24) === 'true,true', '夜里回自己家的人还在屋里'); }
  /* 界面文字九种语言都有 */
  const ui = Object.keys(I.packs['zh-CN']).filter(k => /^level\./.test(k));
  for (const l in I.names) ok(ui.length > 50 && ui.every(k => typeof I.packs[l][k] === 'string'), l + ' 缺故事关的界面文字');
  I.set('fr'); ok(V.text(V.get('teen'), 'title') === 'Après les cours', '法语章名'); { const k = 'level.teen.fact.text', had = I.packs.fr[k]; delete I.packs.fr[k]; ok(CY.tOr(k, '') === I.packs.en[k], '缺译回退到英文'); if (had !== undefined) I.packs.fr[k] = had; } I.set('zh-CN'); ok(V.text(V.get('teen'), 'title') === '放学以后', '中文以 YAML 为准');

  /* 每次开局不一样：同一周两次，喊你的时刻和次序不同；一开头很快就有人喊 */
  ok(V.rules().live.queue === 5, '能排的件数变了'); V.rules().live.queue = 3;   /* 下面查满了以后的规矩，用三件来量 */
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
  const nt = V.start(L, base, 1); nt.plan = [{ at: 0, kind: 'night' }]; nt.t = V.at(L, 2, T.night[1]); nt.well.h = Math.floor(V.abs(L, nt.t));   /* 跳过的两天不补算，不然全家当作两天没吃饭 */ let sec = 0; V.tick(L, nt, .1); while (nt.card && sec < 99) { V.tick(L, nt, .1); sec += .1; if (nt.card) ok(V.clock(L, nt.t).hour < T.day[0], '夜里还没决定天就亮了'); } ok(Math.abs(sec - T.wait.card / T.slow) < 1, '夜里决定的时间和白天不一样长');
  /* 两种模式的速率九种语言都写得出来，数和真的走法一致 */
  for (const l in I.names) { I.set(l); const a = V.pace(L), b = G.paceText(60), c = G.paceText(360); ok(!/pace\.|[{}]/.test(a + b + c) && a.includes('10') && a.includes('20') && b.includes('60') && b.includes('168') && c.includes('10') && c.includes('28'), l + ' 速率写得不对：' + a + ' / ' + b); } I.set('zh-CN');
  /* 快慢：默认就是标准的 10 秒一小时，写作 1 倍；写给玩家看的速率跟着档位走；慢档下倒计时按真实时间算真的更长；规则和存档不知道有快慢 */
  const speeds = V.speeds(), dflt = CY.ini.get({}, 'ui', 'story_speed'), keptUi = G.cfg.ui, setSpeed = k => { G.cfg.ui = { ...keptUi, story_speed: k }; };
  ok(speeds.length > 2 && dflt === 'standard' && V.speedKey() === dflt && T.hour / V.speed() === 10 && speeds.every(k => V.speed(k) > 0) && speeds.map(V.times).join() === '0.5,1,2', '快慢的档位不对');
  for (const l in I.names) ok(speeds.every(k => typeof I.packs[l]['story_speed.' + k] === 'string') && I.packs[l]['set.story_speed'] && I.packs[l]['ini.ui.story_speed'], l + ' 缺快慢的文字');
  const realCard = k => { setSpeed(k); const r = V.start(L, base, 1); r.plan = [{ at: 0, kind: 'event', i: 0 }]; let n = 0; do { V.tick(L, r, .1 * V.speed()); n++; } while (r.card && n < 9999); return n; };
  const realCall = k => { setSpeed(k); seed = 5; const r = V.start(L, base, 1); r.plan = [{ at: 0, kind: 'surprise', id: 'rain' }]; let n = 0; do { V.tick(L, r, .1 * V.speed()); n++; } while (r.open.length && n < 9999); return [n, r.log[0].kind, JSON.stringify(r).includes('speed')]; };
  const cd = Object.fromEntries(['slow', 'standard', 'fast'].map(k => [k, realCard(k)])); ok(Math.abs(cd.slow / cd.standard - 2) < .05 && Math.abs(cd.standard / cd.fast - 2) < .05, '做决定的时间没有跟着快慢变：' + JSON.stringify(cd));
  const cl = Object.fromEntries(['slow', 'fast'].map(k => [k, realCall(k)])); ok(cl.slow[0] > cl.fast[0] * 2.5 && !cl.slow[2], '喊声等的时间没有跟着快慢变：' + JSON.stringify(cl));
  for (const l in I.names) { I.set(l); setSpeed('slow'); const slow = V.pace(L); setSpeed('fast'); const fast = V.pace(L); ok(slow.includes('20') && slow.includes('4') && fast.includes('5') && fast.includes('10') && V.pace(L, 'slow') === slow, l + ' 速率没有跟着档位：' + slow + ' / ' + fast); } I.set('zh-CN');
  setSpeed('没有这一档'); ok(V.times(V.speedKey()) === 1 && V.speedKey() === dflt, '写错的档位没有回到默认'); const back = CY.ini.parse(CY.ini.stringify({ ui: { story_speed: 'slow' } })); ok(back.ui.story_speed === 'slow', '选的快慢没有存进设置'); G.cfg.ui = keptUi;
  /* 这一节只量精力，饭都当吃过了（早饭提前到七点一刻，逻辑表 R5，会打断开头这一小时）。精力：干活掉、歇着和睡觉回；低了一件事更久，歇着不变；见底这一章就失败；年纪大的上限低、回得慢、掉得快；半周存档带着走，坏的补回来 */
  {
    await V.load(); const P = T.pep, bare = (X, pep) => { const r = V.start(X, V.init(X), 0); r.plan = []; r.pep = pep; r.well.sat = Infinity; return r; }, run = (X, r, sec) => { for (let i = 0; i < sec * 10; i++) V.tick(X, r, .1); return r.pep; }, long = (X, r, a) => { V.order(X, r, a); return r.cur.until - r.cur.from; };
    ok(run(L, (r => { V.order(L, r, 'son'); return r; })(bare(L, .6)), 5) < .6 && run(L, (r => { V.order(L, r, 'rest'); return r; })(bare(L, .4)), 5) > .4 + P.rest * .9, '干活不掉精力，或者歇着不回');
    ok(near1(long(L, bare(L, .9), 'son'), T.take) && near1(long(L, bare(L, 0.0001), 'son') / T.take, 1 + P.slow.most * (1 - .0001 / P.slow.from)) && near1(long(L, bare(L, .1), 'rest'), T.take), '累了做事没有变慢，或者歇着也变慢了');
    const w = bare(L, P.floor + .001); V.order(L, w, 'son'); run(L, w, .5); ok(w.over && w.over.fail === 'worn' && w.over.who === 'me' && V.endText(L, w.over, 'title') && V.endText(L, w.over, 'text'), '精力见底了还没有失败'); ok(V.emptied(L, w.over).what === 'body' && V.barPoint([80, 80, 10])[0] < 15 && V.barPoint([30, 80, 90])[0] < 15 && V.emptied(L, { fail: 'owed' }).meter === 'owed' && V.barPoint([20, 22]).join() === '0,0' && V.barPoint([100, 100]).join() === '100,100', '失败页说不出是哪条，或者曲线和条不是一套数');
    const young = V.get('solo'), old = V.get('cared'), sleep = X => { const r = bare(X, .1); r.t = V.at(X, 0, T.day[1]); r.nap = { day: 0, bad: false }; return run(X, r, 6) - .1; };
    ok(V.pepTop(old, V.init(old)) < V.pepTop(young, V.init(young)) && sleep(old) < sleep(young) * .8 && sleep(old) > 0 && V.sleepsBadly(old) && !V.sleepsBadly(young), '上了年纪没有睡得浅、上限低');
    const bad = bare(old, .1), good = bare(old, .1); for (const [r, b] of [[bad, true], [good, false]]) { r.t = V.at(old, 0, T.day[1]); r.nap = { day: 0, bad: b }; run(old, r, 6); } ok(bad.pep < good.pep, '没睡好和睡好了一样');
    ok(P.ages.every((q, i, A) => !i || (q.age > A[i - 1].age && q.top <= A[i - 1].top && q.sleep <= A[i - 1].sleep && q.work >= A[i - 1].work && q.bad >= A[i - 1].bad)), '年纪表不是一路往下');
    await V.begin(L); const h = V.start(L, V.init(L), 0); run(L, h, 30); await V.keep(L, h); const kept = h.pep; await V.load(); ok(near1(V.run(L).now.pep, kept), '精力没有存住'); V.data.live[L.id].now.pep = 'x'; ok(near1(V.run(L).now.pep, V.pepTop(L, V.init(L))), '坏的精力没有补回'); delete V.data.live[L.id].now.pep; ok(V.run(L).now && V.run(L).now.pep > 0, '没有精力的旧存档打不开'); delete V.data.live[L.id]; await V.save();
  }
  /* 取消：手上的和排着的都能放下，后面的顶上来；放下的喊声还在，还能再应；答应了的放不下 */
  const after = (X, r, a, id) => V.order(X, r, a, id, null, null, true);   /* 做完手上的再去 */
  const dr = V.start(L, base, 1); dr.plan = []; dr.well.sat = Infinity;   /* 开头那顿早饭当吃过了，免得它插进来 */
  dr.open = [{ kind: 'wish', p: 'son', line: 0, act: 'son', id: 900, life: 20, until: 20 }];
  V.order(L, dr, 'son', 900); after(L, dr, 'rest'); after(L, dr, 'wife'); const second = dr.q[1]; V.cancel(L, dr, dr.q[0].k); ok(dr.q.length === 1 && dr.q[0] === second && dr.cur.act === 'son', '排着的放不下'); V.cancel(L, dr, dr.cur.k);
  ok(dr.cur === second && !dr.q.length && dr.open.length === 1 && V.order(L, dr, 'son', 900), '放下手上的以后，后面的没有顶上，或者那声喊没了');
  const pr = V.start(L, base, 1); pr.well.sat = Infinity; pr.plan = [{ at: 0, kind: 'event', i: 0 }]; V.tick(L, pr, .1); V.choose(L, pr, '0'); V.cancel(L, pr, pr.cur.k); ok(pr.cur && pr.cur.sure, '答应了的事能放下');
  /* 按真实次数来的关：喊的次数落在写好的范围里，夜里喊了钟就慢下来，没到点的事不用做，坏存档挡得住 */
  for (const N of V.ids().map(V.get).filter(X => X.care)) {
    ok(Object.keys(N.care).every(k => { const K = N.care[k]; return k in N.acts && N.acts[k] && (K.per_day || K.at) && K.minutes > 0 && K.wait > 0 && K.ask.length > 1 && (K.on in N.look.cast || ['cook', 'home'].includes(K.on)) && Object.keys((K.late || {}).add || {}).every(m => m in N.meters) && Object.keys((K.late || {}).miss || {}).every(p => p in N.people); }), N.id + '：照护节律写得不对');
    const sum = {}, W = 12; let secs = 0;
    for (let i = 0; i < W; i++) { const r = V.start(N, V.init(N), 0); let k = 0; r.meters = Object.fromEntries(Object.keys(N.meters).map(m => [m, -99])); while (!r.over) { V.tick(N, r, .1); secs += .1 / W; k += .1; if (!r.over && k >= .8) { k = 0; think(N, r, {}); } } for (const q in r.tally) sum[q] = (sum[q] || 0) + (r.tally[q].you + r.tally[q].other + (N.care[q].keep ? 0 : r.tally[q].late)) / W; }   /* 不会一直喊的，漏了也算喊过一次 */
    for (const q in N.care) { const K = N.care[q], days = 7 - 1 / 3 * !!K.night, [lo, hi] = K.per_day || [K.at.length, K.at.length]; ok(sum[q] >= lo * days * .85 && sum[q] <= hi * days * 1.1 + 1, `${N.id}：${q} 一周 ${sum[q].toFixed(1)} 次，不在一天 ${lo} 到 ${hi} 次里`); }
    ok(Math.abs(secs / 60 - N.week_min) < 1.5, N.id + ' 一周的分钟数写得不对：' + secs / 60);
    const n = V.start(N, V.init(N), 0); delete n.infant; n.plan = []; ok(!V.order(N, n, 'feed'), '没到点也能喂'); for (const q in n.care) n.care[q].due = 999; n.care.feed.due = 25; n.t = V.at(N, 0, 24.9); for (let i = 0; i < 20 && !n.open.length; i++) V.tick(N, n, .1);
    const h0 = V.abs(N, n.t); V.tick(N, n, 1); ok(n.open.some(o => o.act === 'feed') && V.abs(N, n.t) - h0 < .3 && n.wakes === 1 && n.up > 0, '夜里宝宝喊了，钟没有慢下来');
    const late = n.tally.feed.late; for (let i = 0; i < 400 && n.tally.feed.late === late; i++) V.tick(N, n, .1); ok(n.open.some(o => o.act === 'feed') && n.meters.baby > 0, '没喂，宝宝却不喊了');
  }
  /* 一声喊：应了就算数，不应就错过；家务攒着不消失 */
  const until = (r, f) => { for (let i = 0; i < 9000 && !r.over && !f(); i++) { V.tick(L, r, .1); if (r.card && !f()) V.choose(L, r, V.options(L, r)[0].k); } return f(); };
  const a = V.start(L, base, 1); a.well.sat = Infinity; a.plan = [{ at: 1, kind: 'task', m: 'walk' }, { at: 1, kind: 'wish', p: 'son', line: 0 }, { at: 1, kind: 'task', m: 'owed' }];
  until(a, () => a.open.length === 2); const walk = a.open.find(o => o.kind === 'task'), son = a.open.find(o => o.kind === 'wish');
  ok(V.order(L, a, 'elder', walk.id) && a.cur.item === walk.id && !V.order(L, a, 'elder', walk.id), '同一声喊能应两次');
  until(a, () => !a.cur); ok(a.n.elder === T.part && a.meters.walk === 0 && a.meters.owed === T.part, '应了的事没算数');
  until(a, () => !a.open.some(o => o.id === son.id)); ok(a.n.son === 0 && a.log.some(e => e.kind === 'missed' && e.p === 'son'), '没应的喊声没有过去');
  V.order(L, a, 'work'); until(a, () => a.meters.owed === 0 && !a.cur); ok(a.meters.owed === 0, '做了活没有少欠');
  for (let i = 0; i < 6; i++) { V.order(L, a, 'wife'); until(a, () => !a.cur && !a.q.length); } ok(a.n.wife === T.idle_cap, '没人喊也一直去，不该都算数');
  const b = V.start(L, base, 1); b.plan = [{ at: 0, kind: 'task', m: 'walk' }]; week(L, b, null); ok(b.meters.walk === T.part && b.over.state.people.elder < base.people.elder, '漏了的事没有后果');
  const q = V.start(L, base, 1); q.well.sat = Infinity; q.plan = []; for (let i = 0; i < 9; i++) V.order(L, q, 'rest'); ok(q.cur && q.q.length === T.queue, '手上能排的事没有上限'); V.cancel(L, q, q.q[0].k); V.cancel(L, q, q.cur.k); ok(q.q.length === T.queue - 2 && q.cur, '放不下手上的事');
  /* 时间轴：喊声插到自己安排的前面，满了让最后一件自己安排的退回去，全是喊声才点不进 */
  const line = (X = L, w = 1) => { const r = V.start(X, V.init(X), w); r.plan = []; r.open = []; r.well.h = 9999; r.well.sat = Infinity; delete r.infant; if (X.care) for (const k in r.care) r.care[k].due = 9999; return r; };   /* 不开饭，不喊照护，只量排事 */
  const shout = (r, p, life = 20) => { r.open.push({ kind: 'wish', p, line: 0, act: p, id: ++r.uid, life, until: r.t + life }); return r.uid; }, seq = r => r.q.map(c => c.act + (c.item ? '!' : '')).join(' ');
  const keptOut = L.look.d3.out; L.look.d3.out = {};   /* 只量排事，先当大家都在家 */
  const l1 = line(); for (const x of ['rest', 'work', 'wife', 'elder']) after(L, l1, x); ok(seq(l1) === 'work wife elder' && l1.cur.act === 'rest', '选了做完再去，却没有排着：' + seq(l1));
  shout(l1, 'son'); ok(V.canOrder(L, l1, 'son') && V.order(L, l1, 'son') && l1.cur.act === 'son' && seq(l1) === 'rest work wife' && l1.q[0].held && l1.log.some(e => e.kind === 'paused' && e.act === 'rest') && l1.log.some(e => e.kind === 'bump' && e.act === 'elder'), '喊声没有插到手上来，或者放下的没排在最前：' + seq(l1));
  shout(l1, 'son'); after(L, l1, 'son');
  shout(l1, 'wife'); shout(l1, 'elder'); after(L, l1, 'wife'); after(L, l1, 'elder'); ok(seq(l1) === 'son! wife! elder!', '喊声的次序不对：' + seq(l1)); shout(l1, 'son'); ok(!V.order(L, l1, 'son') && l1.q.length === 3, '全是喊声还能再挤');
  /* 编号：每件都有，不重复；排定的钟点没到不开始，后面的也不越过它；空档里放得下的事插进去 */
  ok(new Set([l1.cur, ...l1.q].map(c => c.k)).size === 4 && [l1.cur, ...l1.q].every(c => c.k > 0), '编号不对');
  const l2 = line(); V.order(L, l2, 'rest', null, { at: 12.2 }); const w0 = l2.q[0]; ok(!l2.cur && w0.at === 12, '没有对齐整点：' + JSON.stringify(l2.q)); V.order(L, l2, 'work'); ok(l2.cur.act === 'work' && l2.q[0] === w0, '空档里放得下却没放');
  after(L, l2, 'wife'); after(L, l2, 'son'); ok(seq(l2) === 'wife rest son', '第二件该进空档，放不下的接在最后：' + seq(l2)); for (let i = 0; i < 999 && !(l2.cur && l2.cur.act === 'rest'); i++) V.tick(L, l2, .1);
  ok(l2.t >= V.tOf(L, 12) - 1e-6 && l2.t < V.tOf(L, 12) + .2 && l2.cur.at === undefined, '没在排定的钟点开始：' + V.abs(L, l2.t));
  /* 挪：过了邻块的中点就换，离前一件不到一小时就贴着；喊声挪不过期限；答应了的不能挪也不能挪到它前面；周日过不去 */
  const l3 = line(); V.order(L, l3, 'rest'); after(L, l3, 'work'); after(L, l3, 'wife'); const [a3, b3] = l3.q; V.move(L, l3, a3.k, { at: V.abs(L, V.forecast(L, l3)[1].start) }); ok(seq(l3) === 'wife work' && a3.at === undefined, '拖过中点没有换：' + JSON.stringify(l3.q));
  V.move(L, l3, a3.k, { index: 0 }); ok(l3.q[0] === a3, '往前换不了'); V.move(L, l3, a3.k, { at: V.abs(L, V.forecast(L, l3)[0].start) + .4 }); ok(l3.q[0] === a3 && a3.at === undefined, '不到一小时该贴着');
  const was3 = JSON.stringify(l3.q); ok(!V.move(L, l3, a3.k, { at: 6 * 24 + 23.5 }) && JSON.stringify(l3.q) === was3 && !V.move(L, l3, 99999, { index: 0 }), '过了周日还能放');
  const cid = shout(l3, 'son', 25); V.order(L, l3, 'son', cid, null, null, true); const cs = l3.q.find(c => c.item === cid); V.move(L, l3, cs.k, { at: V.abs(L, l3.t) + 30 }); ok(!V.forecast(L, l3).some(f => f.late) && V.forecast(L, l3).find(f => f.k === cs.k).start < 25, '喊声拖过了期限');
  l3.q.unshift({ k: ++l3.uid, act: 'wife', item: null, sure: true }); const su = l3.q[0]; V.move(L, l3, b3.k, { index: 0 }); ok(l3.q[0] === su && !V.move(L, l3, su.k, { index: 2 }) && !V.cancel(L, l3, su.k) && l3.q[0] === su, '答应了的被挪开或放下了');
  /* 上学时排到放学；周日夜里排不下；有节律的关补觉推到早上；推演和真走的一致 */
  const l4 = line(S1, 0); l4.t = V.at(S1, 0, 7.5); V.order(S1, l4, 'home'); V.order(S1, l4, 'rest'); ok(near1(V.forecast(S1, l4)[0].start, V.at(S1, 0, 16)), '上学时的事没有推到放学'); V.move(S1, l4, l4.q[0].k, { at: 12 }); ok(near1(V.forecast(S1, l4)[0].start, V.at(S1, 0, 16)), '能放到上学的时候');
  l4.t = V.at(S1, 0, 10); l4.cur = null; const kk = l4.q[0].k; ok(!V.order(S1, l4, 'home') && V.cancel(S1, l4, kk) && !l4.q.length, '上学时不能取消，或者能新点');
  const l5 = line(); l5.t = V.length(L) - 5; V.order(L, l5, 'rest'); ok(l5.cur && !after(L, l5, 'work') && !l5.q.length, '周日夜里来不及的事还能排');
  const NB = V.get('newborn'), l6 = line(NB, 0); l6.t = V.at(NB, 0, 21.5); V.order(NB, l6, 'work'); ok(!V.order(NB, l6, 'feed') && after(NB, l6, 'rest') && near1(V.forecast(NB, l6)[0].start, V.at(NB, 1, 7)), '夜里的补觉没有推到早上'); for (let i = 0; i < 2999 && !(l6.cur && l6.cur.act === 'rest'); i++) V.tick(NB, l6, .1); ok(V.clock(NB, l6.t).hour >= 7 && V.clock(NB, l6.t).day === 1, '补觉在夜里就开始了');
  const l7 = line(); V.order(L, l7, 'rest'); after(L, l7, 'work'); V.order(L, l7, 'son', null, { at: 20 }); const F7 = V.forecast(L, l7), got7 = {}; for (let i = 0; i < 999 && Object.keys(got7).length < 2; i++) { V.tick(L, l7, .1); if (l7.cur && F7.some(f => f.k === l7.cur.k)) got7[l7.cur.k] = got7[l7.cur.k] || l7.cur.from; } ok(F7.every(f => Math.abs(got7[f.k] - f.start) < .21), '推演和真走的对不上'); L.look.d3.out = keptOut;
  { const w = line(); w.t = V.at(L, 0, 10); ok(V.order(L, w, 'wife') && !w.cur && near1(V.abs(L, V.forecast(L, w)[0].start), Math.ceil(keptOut.wife[1] * 4) / 4), '人在上班，没有等到回来'); }
  /* 看得见的只有日历上本来就知道的 */
  const mk = V.marks(L, V.start(L, base, 1)); ok(mk.length === L.weeks[1].events.filter(e => e.slot !== undefined).length && mk.every(m => m.kind === 'date' && near1(m.t, V.slotAt(L, L.weeks[1].events[0].slot))) && V.marks(NB, V.start(NB, V.init(NB), 0)).filter(m => m.kind === 'care').every(m => NB.care[m.act].at), '透露了不该知道的事');
  /* 红线末格：还能漏几次、周日前要还几件 */
  const rk = line(); rk.meters.walk = 2; ok(!V.risk(L, rk, 'walk').hot, '还没到红的时候'); rk.meters.walk = 3.25; ok(V.risk(L, rk, 'walk').hot && V.risk(L, rk, 'walk').left === 3, '还能漏几次不对'); rk.meters.owed = L.meters.owed.limit - 1; ok(V.risk(L, rk, 'owed').left > 0, '还能欠几件不对'); { const q = line(); q.t = V.at(L, 0, 10); q.meters.owed = L.meters.owed.limit; V.tick(L, q, .1); ok(q.over && q.over.fail === 'owed', '欠到头了没有失败'); } rk.meters.skin = 3; ok(V.risk(L, rk, 'skin').left === 1, '一次一份的约');
  /* 没事的时候：九关都有得选，只开头，自己点了才算；整周不点，结果和没有这回事一样；有人喊就停；夜里不做 */
  for (const id of V.ids()) { const X = V.get(id), list = V.idleActs(X); ok(list.length > 1 && T.idle.first.some(F => F.acts.includes(V.def(X))) && !list.some(a => (X.care || {})[a] || a === 'baby' || !(a in X.people || X.me.gain[a] || Object.values(X.meters).some(m => m.type === 'debt' && m.from === a))), id + ' 没事的时候可选的不对：' + list); }
  /* 没挑过时按年纪给：孩子玩或写作业，大人干活，老了歇着 */
  for (const [id, a] of [['nest', 'study'], ['solo', 'work'], ['house', 'work'], ['retired', 'rest'], ['cared', 'rest']]) ok(V.def(V.get(id)) === a, id + ' 默认做的不对：' + V.def(V.get(id)));
  const defs = V.data; V.data = { ...(defs || {}), defs: { ...((defs || {}).defs || {}), grandpa: 'rest' } };   /* 下面几条用歇着来量 */
  const lone = after => { const keptAfter = T.idle.after; T.idle.after = after; seed = 99; const r = fedStart(L, base, 1); week(L, r, null); T.idle.after = keptAfter; const { begun, quiet, ...rest } = r; return [JSON.stringify(rest), begun]; }, [on9, wm] = lone(T.idle.after), [off9] = lone(1e9);
  ok(on9 !== off9 && JSON.parse(on9).n.rest > JSON.parse(off9).n.rest, '没事的时候没有真的去做');
  const l8 = line(); for (let i = 0; i < 60; i++) V.tick(L, l8, .1); { let n = 0; while (!(V.idling(L, l8) === 'rest' && l8.begun && l8.begun.rest > .2) && n++ < 999) V.tick(L, l8, .1); } const ahead = l8.begun.rest, full = fedStart(L, base, 1); full.plan = []; full.open = []; full.t = l8.t; V.order(L, full, 'rest'); V.order(L, l8, 'rest'); ok(near1(l8.cur.until - l8.t, (full.cur.until - full.t) * (1 - ahead)) && !l8.begun.rest && l8.log.some(e => e.kind === 'warm'), '开了头却没有变快'); V.cancel(L, l8, l8.cur.k);
  delete l8.begun.rest; { let n = 0; while (!(l8.begun.rest > .1) && n++ < 999) V.tick(L, l8, .1); } shout(l8, 'son'); V.tick(L, l8, .1); ok(l8.begun.rest > 0, '有人喊，开的头丢了'); V.order(L, l8, 'son'); ok(l8.begun.rest > 0, '应喊声也变快了'); const l9 = line(); l9.t = V.at(L, 0, 25); for (let i = 0; i < 40; i++) V.tick(L, l9, .1); ok(!l9.begun, '夜里也在开头'); V.data = defs;
  /* 电话跟着打来的人；打给谁算陪了谁；早先存下的没写是谁，补上 */
  const Y = V.get('solo'), ph = Y.phone.act, p1 = fedStart(Y, V.init(Y), 0); p1.plan = []; p1.open = []; p1.t = V.at(Y, 0, 20); p1.open.push({ id: ++p1.uid, kind: 'task', m: Object.keys(Y.meters).find(m => Y.meters[m].from === ph), line: 1, act: ph, who: 'ta', at: p1.t, until: p1.t + 20, life: 20 });
  ok(V.cardOf(Y, ph, 'ta') === 'ta' && !V.canOrder(Y, p1, ph, null, 'pal') && V.order(Y, p1, ph, null, null, 'mom') && p1.cur.who === 'mom' && p1.cur.item === null && V.order(Y, p1, ph, p1.open[0].id) && p1.cur.who === 'ta' && p1.q[0].who === 'mom' && p1.q[0].held, '电话没有记住是谁'); { let n = 0; while (p1.cur && p1.cur.who === 'ta' && n++ < 200) V.tick(Y, p1, .1); }
  const n0 = p1.well.p.mom.mind; for (let i = 0; i < 200 && p1.cur && p1.cur.who === 'mom'; i++) V.tick(Y, p1, .1); ok(p1.well.p.mom.mind > n0, '打了电话，对方的心没有好一点'); ok(V.cardOf(Y, 'work') === 'me' && V.cardOf(Y, 'home') === 'home', '工作或家务放错了卡');
  /* 短的事也看得见：钟走慢，做完时过去的钟点还是那么多 */
  const lr = fedStart(Y, V.init(Y), 0); lr.plan = []; lr.open = []; lr.t = V.at(Y, 0, 19); V.order(Y, lr, ph, null, null, 'mom'); const long = V.hours(Y, lr, ph), h0 = V.clock(Y, lr.t).hour; let wait = 0; while (lr.cur && wait < 20) { V.tick(Y, lr, .1); wait += .1; } ok(wait >= T.least - .11 && Math.abs(V.clock(Y, lr.t).hour - h0 - long) < .1, '短的事一闪就过，或者走掉的钟点不对');
  /* 自动：最急的先做；玩家排的不碰；要拿主意的先等玩家，过了一半才替 TA 定；开着能走完一周 */
  const au = line(); const late1 = shout(au, 'son', 30), soon1 = shout(au, 'elder', 8); V.auto(L, au); ok(au.cur && au.cur.item === soon1 && late1 !== soon1, '自动没有先做最急的'); const before = JSON.stringify(au.q); V.auto(L, au); ok(JSON.stringify(au.q) === before, '自动动了排着的事');
  const ac = fedStart(L, base, 1); ac.plan = [{ at: 0, kind: 'event', i: 0 }]; V.tick(L, ac, .1); V.auto(L, ac); ok(ac.card, '自动抢着替玩家拿了主意'); let held = 0; while (ac.card && held++ < 999) { V.tick(L, ac, .1); V.auto(L, ac); } ok(ac.choice[0] !== null && ac.choice[0] !== undefined, '自动到了时候没有替玩家定');
  { const la = fedStart(V.get('seven'), V.init(V.get('seven')), 0); la.plan = []; la.open = []; la.uid = 0; la.t = V.at(V.get('seven'), 5, 10); la.well.h = 9999; la.day.h = V.abs(V.get('seven'), la.t); const T_ = V.rules().live; let went = 0; for (let k = 1; k <= 20; k++) { la.uid = k - 1; la.cur = null; la.q = []; la.open = []; la.open.push({ kind: 'wish', p: 'gran', line: 0, act: 'gran', id: ++la.uid, life: 30, until: la.t + 30 }); V.auto(V.get('seven'), la); if (la.cur) went++; } ok(went > 20 * T_.auto.takes - 4 && went < 20 * T_.auto.takes + 4, '自动松着的时候该只应一部分：' + went); }
  /* 自动刚好能过：每章走得完，多数章里有红线走到上限的一半以上 */
  { let near_ = 0; const some = ['seven', 'nest', 'solo', 'couple']; for (const id of some) { const X = V.get(id), ra = fedStart(X, V.init(X), 0); let n = 0, top = 0; while (!ra.over && n++ < 14000) { V.auto(X, ra); V.tick(X, ra, .1); for (const m in X.meters) if (X.meters[m].type !== 'streak') top = Math.max(top, ra.meters[m] / X.meters[m].limit); } ok(ra.over && !ra.over.fail, id + ' 开着自动没有走完这一周'); if (top >= .5) near_++; } ok(near_ >= some.length - 1, '自动过得太轻松'); }
  /* 没应的喊声记进红线；旧的半周没有这一条，补上从零记 */
  { const X = V.get('seven'), r = fedStart(X, V.init(X), 0), p = Object.keys(X.people)[0]; r.plan = []; r.open = [{ kind: 'wish', p, line: 0, act: p, id: ++r.uid, life: 1, until: r.t + .05 }]; V.tick(X, r, .1); ok(r.meters.unheard === V.rules().live.part && V.risk(X, r, 'unheard').left === (X.meters.unheard.limit - V.rules().live.part) / V.rules().live.part, '没应的喊声没有记下'); }
  /* 有事等你决定时走得慢；不决定也会过去；答应了去就一定去 */
  const e = fedStart(L, base, 1); e.plan = [{ at: 0, kind: 'event', i: 0 }]; V.tick(L, e, .1); const t0 = e.t; V.tick(L, e, 1); ok(e.card && Math.abs(e.t - t0 - T.slow) < 1e-9, '做决定时时间没有慢下来');
  ok(!V.choose(L, e, '7') && V.choose(L, e, '0') && e.cur.act === 'wife' && e.bond.wife === 1 && e.meters.owed === 1, '选了没有照做');
  const f = fedStart(L, base, 1); f.plan = [{ at: 0, kind: 'event', i: 0 }]; for (let i = 0; i < 999 && !f.near.wife; i++) V.tick(L, f, .1); ok(!f.card && f.near.wife === -1 && f.choice[0] === null, '一直不决定也没事');
  /* 家人互相照顾：够亲近才会动手，自己发生；招呼客人的那位这周腾不出手 */
  const near = { ...base, people: { elder: 4, son: 4, wife: 4 } };
  ok(V.net(L, base).length === 0 && V.net(L, near).length === 3, '互相照顾的条件不对');
  const LG = { ...L, guest: V.raw(L.id).guest }, g = fedStart(LG, near, 1), nets = g.plan.filter(x => x.kind === 'net'); ok(nets.length === L.net.length && g.plan.some(x => x.kind === 'guest'), '家人互相照顾没有排进这一周');
  g.t = V.at(L, 5, 10); g.well.h = g.day.h = V.abs(L, g.t); g.plan = [{ at: g.t, kind: 'guest' }, ...nets.map(x => ({ ...x, at: g.t + 2 }))]; V.tick(LG, g, .1); V.choose(LG, g, 'son'); for (let i = 0; i < 30; i++) V.tick(LG, g, .1);
  ok(g.did.length === 2 && !g.did.some(i => L.net[i].from === 'son') && g.near.son === V.rules().host_gain + 1, '招呼客人的得失不对');
  /* 孩子当家：一直不告诉大人，多半过不了 */
  const C = V.get('child'); let silent = 0; for (let i = 0; i < 40; i++) if (!playOut(C, { silent: true }).fail) silent++;
  ok(silent === 0, '孩子一直不开口也能过 ' + silent);

  /* 存档：停在半周能接着过；坏数据挡得住；失败从这一周重来；过关进相册 */
  await V.load(); const world = JSON.stringify([G.world.money, G.world.met, G.world.souvenirs]);
  V.begin(L); const r1 = fedStart(L, V.run(L).state, 0); for (let i = 0; i < 300; i++) V.tick(L, r1, .1); await V.keep(L, r1); const half = JSON.stringify(r1);
  await V.load(); ok(V.run(L).now && JSON.stringify(V.run(L).now) === half, '停在半周，重新载入后接不上');
  /* 早先存下的半周没有编号和开头；新字段坏了只清掉它自己 */
  const oldWeek = fedStart(L, V.run(L).state, 0); V.order(L, oldWeek, 'rest'); V.order(L, oldWeek, 'work'); V.order(L, oldWeek, 'wife', null, { at: 20 }); const plain = JSON.parse(JSON.stringify(oldWeek)); for (const c of [plain.cur, ...plain.q]) { delete c.k; delete c.at; } delete plain.begun; delete plain.quiet;
  V.data.live.grandpa.now = plain; const r2 = V.run(L).now; ok(r2 && r2.v === 2 && new Set([r2.cur, ...r2.q].map(c => c.k)).size === 3 && V.cancel(L, r2, r2.q[0].k) && week(L, r2, {}).over, '早先的半周接不上');
  { const st = V.init(Y), w0 = fedStart(Y, st, 0); w0.plan = []; w0.open = []; w0.t = V.at(Y, 0, 20); V.order(Y, w0, ph, null, null, 'mom'); const old = JSON.parse(JSON.stringify(w0)); delete old.cur.who; V.begin(Y); V.data.live.solo.now = old; const back = V.run(Y).now; ok(back && back.cur && back.cur.who === V.contacts(Y)[0], '早先存下的电话没有补上是谁'); delete V.data.live.solo; }
  const odd = JSON.parse(JSON.stringify(oldWeek)); odd.q[0].at = 'x'; odd.q[1].at = 999; odd.begun = { rest: 1e6, nobody: 3, work: -2 }; odd.quiet = 'z'; V.data.live.grandpa.now = odd; const r3 = V.run(L).now; ok(r3 && !r3.q.some(c => 'at' in c) && near1(r3.begun.rest, T.idle.keep) && Object.keys(r3.begun).length === 1 && r3.quiet === undefined, '坏字段没有只清自己');
  await V.setDef(L, 'son'); V.begin(L); await V.load(); ok(V.def(L) === 'son', '选的默认任务没有留下'); V.data.defs.grandpa = 'nobody'; ok(V.def(L) === 'work', '坏的默认任务没有回到照年纪给的'); V.data.defs = {};
  V.data.live.grandpa.now = { v: 1, w: 0 }; ok(V.run(L).now === null && !V.run(L).fresh, '坏掉的半周没有挡住');
  const lose = week(L, fedStart(L, V.run(L).state, 0), null); lose.over.fail = 'owed'; const o1 = V.close(L, lose); ok(o1.end && V.run(L).week === 0 && !V.run(L).fresh && Object.values(V.data.pics).some(e => e.level === 'grandpa' && e.fail === 'owed'), '失败以后不能从这一周重来');
  let out; for (let i = 0; i < 60 && !(out && out.end && !out.fail); i++) { const u = V.run(L); out = V.close(L, week(L, fedStart(L, u.state, u.week), {})); }
  ok(out.end && !out.fail && !V.data.live.grandpa && V.data.pics[V.picKey(out.ending)] && !!V.data.gifts.grandpa === !!L.guest, '过关以后没有收进相册');
  V.data.live.teen = { week: 1, state: {}, days: [] }; V.data.live.child = null; V.data.runs.child = [{ slots: 'x' }]; ok(V.run(V.get('teen')).fresh && V.run(C).fresh, '坏存档没有挡住');
  ok(JSON.stringify([G.world.money, G.world.met, G.world.souvenirs]) === world, '故事关动了平常日子的钱或来客');
  /* 存档包带得走、收得回 */
  V.data.live = {}; await V.save(); const zip = await CY.archive.exportSave(), list = await CY.store.readZip(await zip.blob.arrayBuffer());
  ok(list.some(f => f.name.endsWith(G.wpath('levels.yaml'))), '导出的存档里没有故事关');
  console.log(bad ? `${bad} 项不通过` : '全部通过'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
function jsyamlLoad(t) { return require('../vendor/js-yaml.min.js').load(t); }
