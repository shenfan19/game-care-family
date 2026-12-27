/* 故事关：时间自己往前走，家人随时会喊你，点了就去；一关三四周，每周一段。规则只有这一份，数和中文都在 templates/levels.yaml 与
   templates/levels/<关>.yaml，其他语言在 locales/level_<语言>.js 里按路径覆盖。和「平常日子」互不相通：不读家里的钱和来客，也不写回去。
   正在过的一周 r 是一个普通对象，不含函数和引用，可以原样存档。界面只调 V.tick、V.order、V.cancel、V.choose、V.askHelp，看 r 画图 */
(function (CY) {
  const G = CY.game, store = CY.store;
  const V = CY.level = {};
  const parsed = {};
  const read = p => { const x = G.T()[p]; if (x === undefined) throw new Error('缺少配置 ' + p); const hit = parsed[p]; return (hit && hit.src === x ? hit : (parsed[p] = { src: x, doc: jsyaml.load(x) })).doc; };
  V.rules = () => read('templates/levels.yaml');
  V.ids = () => V.rules().order;
  V.get = id => read(`templates/levels/${id}.yaml`);
  /* 关卡文字：当前语言有就用，没有就用 YAML 里的中文 */
  V.text = (L, path) => CY.tOr(`level.${L.id}.${path}`, path.split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), L));
  V.guestText = (L, k) => CY.t(`visitor.${L.guest.card}.${k}`);

  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const clamp = x => { const c = V.rules().scale; return Math.max(c.min, Math.min(c.max, x)); };
  const plus = (o, x, sign) => { for (const k in x || {}) o[k] = (o[k] || 0) + (sign || 1) * x[k]; };
  V.band = n => { const m = V.rules().mood; return n <= m.low ? 0 : n <= m.mid ? 1 : 2; };

  V.init = L => {
    const s = { people: {}, meters: {}, me: L.me.start, helped: false };
    for (const k in L.people) s.people[k] = L.people[k].start;
    for (const k in L.meters) s.meters[k] = 0;
    return s;
  };
  V.canHelp = (L, r) => !!L.help && !r.help && !r.out && r.w >= (L.help.from || 0) && !(L.help.once && r.s.helped) && (!L.help.who || r.s.people[L.help.who] >= V.rules().ask_min);
  V.canNight = (L, s, k) => { const n = L.nights[k]; return !n.need || s.people[n.need] >= V.rules().ask_min; };
  V.nightOn = (L, w) => !!L.nights && !L.weeks[w].quiet;
  V.guestOn = (L, w) => !!L.guest && L.guest.week === w;
  /* 家里谁够亲近，谁就自己去照顾别人；招呼客人的那位这周腾不出手。返回 net 的下标 */
  V.net = (L, s, host) => L.net.map((x, i) => i).filter(i => { const x = L.net[i]; return s.people[x.from] >= (x.min || V.rules().net_min) && x.from !== host; });
  const quirkOn = (q, s, w) => (q.from_week === undefined || w >= q.from_week) && (!q.helped || s.helped) && Object.keys(q.person_max || {}).every(k => s.people[k] <= q.person_max[k]);

  /* ---------- 过一周 ---------- */
  V.rnd = () => Math.random();
  const between = a => a[0] + V.rnd() * (a[1] - a[0]), any = a => a[Math.floor(V.rnd() * a.length)];
  /* 钟点和秒数的换算：从周一早上到周日夜里，醒着在家时一小时 hour 秒；夜里、出门上学的时候一小时 fast 秒，快快过去 */
  const spans = L => {
    const T = V.rules().live, [up, bed] = T.day, out = []; let t = 0;
    const add = (day, from, to, fast, away) => { const sec = (to - from) * (fast ? T.fast : T.hour); out.push({ day, from, to, fast, away: !!away, t, end: t + sec }); t += sec; };
    for (let d = 0; d < 7; d++) {   /* const-ok 一周七天 */
      if (L.away && d < 5) { add(d, up, L.away[0], false); add(d, ...L.away, true, true); add(d, L.away[1], bed, false); } else add(d, up, bed, false);   /* const-ok 周一到周五 */
      if (d < 6) add(d, bed, up + 24, true);   /* const-ok 周日夜里就结束；一天 24 小时 */
    }
    return out;
  };
  const memo = new Map(), week = L => { const T = V.rules().live, key = L.id + T.hour + '/' + T.fast; if (!memo.has(key)) memo.set(key, spans(L)); return memo.get(key); };
  V.length = L => week(L)[week(L).length - 1].end;
  /* 写给玩家看的速率，和平常日子同一种写法；不给关就用第一关 */
  V.pace = L => { const x = L || V.get(V.ids()[0]), min = x.week_min || Math.round(V.length(x) / 60);   /* const-ok 单位换算；夜里会被叫醒的关比日历长，写在 YAML */
     return [CY.t('pace.hour', { s: V.rules().live.hour }), CY.t('pace.night'), CY.t('pace.week', { m: min })].join(' · '); };   /* const-ok 单位换算 */
  /* 第 t 秒是星期几几点；fast 是正在快进，away 是你在学校，家里的事做不了 */
  V.clock = (L, t) => { const x = week(L).find(q => t < q.end) || week(L)[week(L).length - 1], h = x.from + Math.min(1, (t - x.t) / (x.end - x.t)) * (x.to - x.from); return { day: (x.day + (h >= 24 ? 1 : 0)) % 7, hour: h % 24, fast: x.fast && t < x.end, away: x.away }; };   /* const-ok 日历 */
  V.at = (L, day, hour) => { const x = week(L).find(q => q.day === day && hour >= q.from && hour < q.to); return x.t + (hour - x.from) / (x.to - x.from) * (x.end - x.t); };
  /* 从周一零点数起过了几小时，和它的反算。照护节律按钟点排，时长也按真实的小时算 */
  const abs = (L, t) => { const x = week(L).find(q => t < q.end) || week(L)[week(L).length - 1]; return x.day * 24 + x.from + Math.min(1, (t - x.t) / (x.end - x.t)) * (x.to - x.from); };   /* const-ok 一天 24 小时 */
  const tOf = (L, h) => { const x = week(L).find(q => h < q.day * 24 + q.to); return x ? x.t + Math.max(0, h - x.day * 24 - x.from) / (x.to - x.from) * (x.end - x.t) : V.length(L) + (h - abs(L, V.length(L))) * V.rules().live.hour; };   /* const-ok 一天 24 小时 */
  V.abs = abs;
  /* 约定写在日历的第几格，换成那一格的钟点 */
  V.slotAt = (L, i) => { const W = V.rules().live.weekend; return i < 5 ? V.at(L, i, L.weekday) : V.at(L, ...W[i - 5]); };   /* const-ok 前五格是周一到周五 */
  /* 醒着在家的时间过到 f 时是第几秒：喊你的事只在这些时候来 */
  const awake = (L, f) => { const on = week(L).filter(q => !q.fast); let left = Math.max(0, Math.min(1, f)) * on.reduce((s, q) => s + q.end - q.t, 0); for (const q of on) { if (left <= q.end - q.t) return q.t + left; left -= q.end - q.t; } return on[on.length - 1].end; };
  const say = (r, kind, x) => { r.log.push(Object.assign({ n: ++r.uid, kind }, x)); if (r.log.length > 24) r.log.shift(); };   /* const-ok 只留最近的几条，够界面显示 */
  /* 同一类事在一周里均匀散开，每段里随机挑时刻，不会全挤在一起 */
  const scatter = (L, n, range) => Array.from({ length: n }, (_, i) => awake(L, between([range[0] + (range[1] - range[0]) * i / n, range[0] + (range[1] - range[0]) * (i + 1) / n])));
  /* 洗好的一叠下标，用完再洗，同一句话不会接连出现 */
  const deck = n => { let left = [], last = -1; return () => { if (!left.length) left = Array.from({ length: n }, (_, i) => i); const can = left.filter(i => i !== last || n === 1), pick = any(can.length ? can : left); left.splice(left.indexOf(pick), 1); last = pick; return pick; }; };
  /* 一件平常的事只算 part 份，几件合起来才是 YAML 里写的一份；meter 写了 whole 的一件就是一份 */
  const part = (L, m) => (m && L.meters[m].whole ? 1 : V.rules().live.part);
  V.part = part;

  /* ---------- 照护节律：L.care 里每样事一天几次、一次几分钟、能等几小时，次数按文献 ----------
     到点就喊；家里别人顶上的不喊你；没人应，宝宝的事会一直喊下去，妈妈的家务她自己去做 */
  const isNight = (L, h) => { const [up, bed] = V.rules().live.day, x = h % 24; return x < up || x >= bed; };   /* const-ok 一天 24 小时 */
  const nextDue = (L, r, k, from) => {
    const K = L.care[k], c = r.care[k], T = V.rules().live, up = T.day[0], awakeHours = T.day[1] - up;
    if (K.at) { const i = c.i++; return Math.floor(i / K.at.length) * 24 + K.at[i % K.at.length] + between(T.care.jitter_at); }   /* const-ok 一天 24 小时 */
    const h = from + (K.night ? 24 : awakeHours) / c.rate * between(T.care.jitter);   /* const-ok 一天 24 小时 */
    return !K.night && isNight(L, h) ? Math.floor((h + 24 - up) / 24) * 24 + up + between(T.care.morning) : h;   /* const-ok 一天 24 小时 */
  };
  const careStart = (L, r) => {
    r.care = {}; r.tally = {}; r.cover = []; r.watch = null; r.up = 0; r.wakes = 0;
    for (const k in L.care) { const K = L.care[k], c = r.care[k] = { rate: K.per_day ? between(K.per_day) : 0, i: 0, due: 0, line: 0 }; r.tally[k] = { you: 0, other: 0, late: 0 }; c.due = K.at ? nextDue(L, r, k, 0) : V.rules().live.day[0] + V.rnd() * (V.rules().live.day[1] - V.rules().live.day[0]) / c.rate; }
  };
  /* 这一次家里有没有别人顶上：来帮忙的人先算，夜里看说好谁起，白天看妈妈撑不撑得住 */
  const covered = (L, r, k, h) => {
    const K = L.care[k]; if (r.cover.some(c => h < c.until && c.items.includes(k))) return 'help';
    const by = K.share; if (!by) return null;
    const p = isNight(L, h) ? (r.watch ? L.nights[r.watch].cover || 0 : 0) : by.base + by.step * r.s.people[by.who];
    return V.rnd() < p ? by.who : null;
  };
  /* 夜里喂奶时顺手把尿布换了，不分两次叫醒：pull 写着能提前几小时 */
  const pull = (L, r, k, h) => { const x = L.care[k].pull; if (x && isNight(L, h)) for (const q in x) if (r.care[q].due < h + x[q]) r.care[q].due = Math.min(r.care[q].due, h); };
  const careCall = (L, r, k, h) => {
    const K = L.care[k], c = r.care[k], until = tOf(L, h + K.wait);
    c.line = (c.line + 1 + Math.floor(V.rnd() * (K.ask.length - 1))) % K.ask.length;
    r.open.push({ kind: 'care', act: k, line: c.line, id: ++r.uid, life: until - r.t, until, night: isNight(L, h) }); say(r, 'call', { item: r.uid, act: k });
    if (isNight(L, h) && !r.cur && r.open.filter(o => o.kind === 'care').length === 1) r.wakes++;
  };
  const careTick = (L, r) => {
    const h = abs(L, r.t);
    for (const k in L.care) {
      const c = r.care[k]; if (c.due > h || r.open.some(o => o.act === k)) continue;
      c.due = Math.max(nextDue(L, r, k, c.due), L.care[k].at ? 0 : h + V.rules().live.care.gap);
      pull(L, r, k, h); const who = covered(L, r, k, h); if (who) { r.tally[k].other++; say(r, 'cover', { act: k, who }); } else careCall(L, r, k, h);
    }
  };
  /* 等过了头：记一次耽误。keep 的事还在，接着喊；不 keep 的，她自己撑着去做了 */
  const careLate = (L, r, o) => {
    const K = L.care[o.act], x = K.late || {}; r.tally[o.act].late++;
    for (const m in x.add || {}) worse(L, r, m, x.add[m]);
    plus(r.near, x.miss, -1); r.me -= x.me || 0;
    say(r, 'late', { act: o.act });
    if (K.keep) { o.until = tOf(L, abs(L, r.t) + K.wait); o.life = o.until - r.t; return true; }
    return false;
  };
  /* 夜里有人在喊、或者你还在忙，钟就按白天的快慢走：这就是被叫醒 */
  const upAtNight = (L, r) => !!L.care && V.clock(L, r.t).fast && (!!r.cur && !L.me.gain[r.cur.act] || r.open.some(o => o.kind === 'care'));
  /* 写给玩家看的频率表 */
  V.freq = L => Object.keys(L.care || {}).map(k => { const K = L.care[k], [a, b] = K.per_day || [K.at.length, K.at.length]; return { k, n: a === b ? String(a) : a + '–' + b, min: K.minutes, guess: !!K.guess }; });
  /* 一件事要多少秒：写了分钟数的按钟点换算，其余按统一的 take */
  const takes = (L, r, act, o) => {
    const T = V.rules().live; if (act[0] === '!') return T.errand;
    const min = L.care && L.care[act] ? L.care[act].minutes : (L.minutes || {})[act];
    return min ? tOf(L, abs(L, r.t) + min / 60) - r.t : (o && o.m && L.meters[o.m].take) || T.take;   /* const-ok 一小时 60 分钟 */
  };
  V.queueMax = L => L.queue || V.rules().live.queue;

  /* 排出这一周会发生什么。什么时候、谁先开口、说哪句，每次都不一样 */
  V.start = (L, s, w) => {
    const R = V.rules(), T = R.live, W = L.weeks[w], plan = [], put = (at, kind, x) => plan.push(Object.assign({ at, kind }, x)), once = range => awake(L, between(range));
    const r = { v: 2, w, t: 0, s: JSON.parse(JSON.stringify(s)), meters: { ...s.meters }, n: {}, idle: {}, bond: {}, near: {}, bank: {}, me: 0, reset: [], choice: W.events.map(() => null), did: [], host: null, help: false, out: null, open: [], q: [], cur: null, card: null, log: [], uid: 0, over: null };   /* const-ok 半周存档的格式号，见 goodWeek */
    for (const k in L.acts) r.n[k] = 0;
    for (const m in W.need) { const M = L.meters[m]; if (M.from) { const line = deck(M.ask.length); for (const at of scatter(L, Math.round(W.need[m] / part(L, m)), T.when[M.type])) put(at, 'task', { m, line: line() }); } }
    for (const p in L.people) {
      const own = Object.keys(W.need).filter(m => L.meters[m].from === p).reduce((a, m) => a + W.need[m], 0), line = deck(L.people[p].ask.length);
      for (const at of scatter(L, Math.max(1, Math.round((L.people[p].up - own + V.rnd() * T.extra) / T.part)), T.when.wish)) put(at, 'wish', { p, line: line() });
    }
    W.events.forEach((e, i) => put(e.slot === undefined ? once(T.when.side) : V.slotAt(L, e.slot), 'event', { i }));
    if (V.nightOn(L, w)) put(L.care ? V.at(L, 0, T.care.ask_night) : V.at(L, Math.floor(between(T.when.night)), between(T.night)), 'night');   /* 有节律的关，周一晚上先说好这周夜里谁起 */
    if (V.guestOn(L, w)) put(once(T.when.guest), 'guest');
    for (const i of V.net(L, s)) put(once(T.when.net), 'net', { i });
    (L.quirks || []).forEach((q, i) => { if (quirkOn(q.when, s, w)) put(0, 'quirk', { i }); });
    const small = deck(R.surprises.length);
    for (const at of scatter(L, T.surprises.min + Math.floor(V.rnd() * (T.surprises.max - T.surprises.min + 1)), T.when.surprise)) put(at, 'surprise', { id: R.surprises[small()].id });
    for (const k in L.people) { const x = L.people[k].low; if (x && s.people[k] <= R.mood.low) put(V.slotAt(L, x.slot), 'lost', { text: `people.${k}.low.text` }); }
    if (s.me <= R.lost.at) for (const i of R.lost.slots) put(V.slotAt(L, i), 'lost', { text: 'me.lost' });
    const calls = plan.filter(x => x.kind === 'wish' || (x.kind === 'task' && L.meters[x.m].type === 'count')).sort((a, b) => a.at - b.at)[0];
    if (calls) calls.at = Math.min(calls.at, between(T.first));
    if (L.care) careStart(L, r);
    r.plan = plan.sort((a, b) => a.at - b.at);
    return r;
  };

  /* 红线：漏一次加一；有人顶上就先消掉最早的一件，没有就留着抵下一件 */
  const worse = (L, r, m, n) => { const old = r.meters[m]; r.meters[m] = Math.max(0, old + n); if (Math.floor(r.meters[m]) > Math.floor(old)) say(r, 'worse', { m }); else if (n > 0) say(r, 'slip', { m }); };
  const give = (L, r, m, n) => {
    if (L.meters[m].type === 'debt') { const k = Math.min(n, r.meters[m]); r.meters[m] -= k; n -= k; }
    else for (let at; n > 0 && (at = r.open.findIndex(o => o.m === m && !(r.cur && r.cur.item === o.id))) >= 0;) { r.open.splice(at, 1); n -= part(L, m); }
    if (n > 0) r.bank[m] = (r.bank[m] || 0) + n;
  };
  const apply = (L, r, o) => {
    plus(r.bond, o.bond); plus(r.near, o.miss, -1); plus(r.near, o.cost, -1);
    for (const m in o.add || {}) worse(L, r, m, o.add[m]);
    for (const m in o.sup || {}) give(L, r, m, o.sup[m]);
    if (o.reset) r.reset.push(o.reset);
    if (o.cover) r.cover.push({ items: o.cover.items, until: abs(L, r.t) + o.cover.hours });
  };
  const surprise = id => V.rules().surprises.find(x => x.id === id);

  const SPAWN = {
    task(L, r, x) {
      const M = L.meters[x.m], k = part(L, x.m);
      if (r.bank[x.m] >= k) { r.bank[x.m] -= k; return; }
      if (M.type === 'debt') { r.meters[x.m] += k; say(r, 'more', { m: x.m, line: x.line }); return; }
      call(r, { kind: 'task', m: x.m, line: x.line, act: M.from }, V.rules().live.wait.task);
    },
    wish(L, r, x) { call(r, { kind: 'wish', p: x.p, line: x.line, act: x.p }, V.rules().live.wait.wish); },
    surprise(L, r, x) { call(r, { kind: 'surprise', s: x.id, act: '!' + x.id }, V.rules().live.wait.surprise); },
    event(L, r, x) { card(L, r, { kind: 'event', i: x.i }); },
    night(L, r) { card(L, r, { kind: 'night' }); },
    guest(L, r) { card(L, r, { kind: 'guest' }); },
    quirk(L, r, x) { const q = L.quirks[x.i]; apply(L, r, q); r.me += q.me || 0; },
    net(L, r, x) {
      const n = L.net[x.i]; if (n.from === r.host) return;
      if (n.to) r.near[n.to] = (r.near[n.to] || 0) + 1;
      apply(L, r, { sup: n.sup }); r.me += n.me || 0; r.did.push(x.i); say(r, 'net', { i: x.i, from: n.from, to: n.to || null });
    },
    /* 撑不住了：手上的事放下，这段时间什么也做不了 */
    lost(L, r, x) { r.out = { until: x.at + V.rules().live.out, text: x.text }; r.cur = null; r.q = r.q.filter(o => o.sure); say(r, 'lost', { text: x.text }); },
  };
  const call = (r, o, wait) => { const life = between(wait); r.open.push(Object.assign(o, { id: ++r.uid, life, until: r.t + life })); say(r, 'call', { item: r.uid, act: o.act }); };
  /* 夜里在快进，等你决定的那会儿钟要跟着慢下来，想的时间和白天一样长 */
  const drag = (L, r) => { const T = V.rules().live; return V.clock(L, r.t).fast ? T.fast / T.hour : 1; };
  const card = (L, r, o) => { const k = drag(L, r), life = V.rules().live.wait.card * k; r.card = Object.assign(o, { life, k, until: r.t + life }); say(r, 'card', { of: o.kind }); };
  const CARDS = ['event', 'night', 'guest'];

  /* 没人应的事 */
  const gone = (L, r, o) => {
    if (o.kind === 'care') return;
    if (o.kind === 'task') worse(L, r, o.m, part(L, o.m));
    else if (o.kind === 'wish') say(r, 'missed', { p: o.p });
    else { r.me += surprise(o.s).miss || 0; say(r, 'passed', { s: o.s }); }
  };
  const unanswered = (L, r) => {
    const c = r.card; r.card = null; say(r, 'silent', { of: c.kind });
    if (c.kind === 'night') return settleNight(L, r, Object.keys(L.nights)[0]);
    if (c.kind === 'guest') return;
    const lost = {}; for (const o of L.weeks[r.w].events[c.i].opts) for (const k in o.miss || {}) lost[k] = Math.max(lost[k] || 0, o.miss[k]);
    if (Object.keys(lost).length) plus(r.near, lost, -1); else r.me -= V.rules().live.silent;
  };
  const settleNight = (L, r, k) => { const x = L.nights[k]; r.watch = k; r.me -= x.me || 0; plus(r.near, x.who, -1); apply(L, r, { add: x.add }); };

  /* 点了一件事：去陪某人、做一件活、歇着，或去应某一声喊。item 是喊声的编号，不给就应同一类里最急的 */
  V.order = (L, r, act, item) => {
    if (r.over || r.out || V.clock(L, r.t).away || r.q.length >= V.queueMax(L) || !(act in L.acts || (act[0] === '!' && surprise(act.slice(1))))) return false;
    const taken = [r.cur, ...r.q].filter(Boolean).map(o => o.item);
    if (item !== undefined && item !== null && (taken.includes(item) || !r.open.some(o => o.id === item && o.act === act))) return false;
    const hit = r.open.filter(o => o.act === act && !taken.includes(o.id)).sort((a, b) => (b.kind === 'task') - (a.kind === 'task') || a.until - b.until)[0];
    if (!item && (act[0] === '!' || (L.care && L.care[act])) && !hit) return false;
    if (L.care && L.me.gain[act] && V.clock(L, r.t).fast) return false;   /* 夜里没人喊本来就在睡，不用再点歇着 */
    r.q.push({ act, item: item || (hit ? hit.id : null) }); if (!r.cur) next(L, r);
    return true;
  };
  /* i 为 -1 是放下手上的事 */
  V.cancel = (L, r, i) => { if (i < 0) { if (r.cur && !r.cur.sure) { r.cur = null; next(L, r); } } else if (r.q[i] && !r.q[i].sure) r.q.splice(i, 1); };
  const next = (L, r) => {
    if (r.out || r.cur || V.clock(L, r.t).away) return;
    const i = r.t >= V.length(L) ? r.q.findIndex(o => o.sure) : 0, c = r.q.splice(i < 0 ? r.q.length : i, 1)[0];
    if (!c) return;
    const take = takes(L, r, c.act, r.open.find(x => x.id === c.item));
    r.cur = Object.assign(c, { from: r.t, until: r.t + take }); say(r, 'go', { act: c.act });
  };
  const finish = (L, r) => {
    const c = r.cur, at = r.open.findIndex(o => o.id === c.item), o = at >= 0 ? r.open.splice(at, 1)[0] : null; r.cur = null;
    if (c.act[0] === '!') { r.me += surprise(c.act.slice(1)).ok || 0; say(r, 'done', { act: c.act }); return; }
    if (r.tally && c.act in r.tally) r.tally[c.act].you++;
    const person = c.act in L.people, k = c.sure ? 1 : part(L, o && o.m);
    if (person && !o && !c.sure) { r.idle[c.act] = (r.idle[c.act] || 0) + k; if (r.idle[c.act] <= V.rules().live.idle_cap) r.n[c.act] += k; }
    else r.n[c.act] += k;
    for (const m in L.meters) if (L.meters[m].from === c.act && !(o && o.m === m) && !(L.meters[m].whole && k < 1)) give(L, r, m, k);
    say(r, 'done', { act: c.act });
  };
  V.askHelp = (L, r) => { if (!V.canHelp(L, r)) return false; r.help = true; apply(L, r, L.help); r.me -= L.help.me || 0; say(r, 'help', {}); return true; };
  /* 眼前这件事能选什么 */
  V.options = (L, r) => {
    const c = r.card; if (!c) return [];
    if (c.kind === 'night') return Object.keys(L.nights).map(k => ({ k, off: !V.canNight(L, r.s, k) }));
    if (c.kind === 'guest') return [...Object.keys(L.people), 'none'].map(k => ({ k }));
    return L.weeks[r.w].events[c.i].opts.map((o, i) => ({ k: String(i) }));
  };
  V.choose = (L, r, k) => {
    if (r.over || !V.options(L, r).some(o => o.k === k && !o.off)) return false;
    const c = r.card; r.card = null;
    if (c.kind === 'night') settleNight(L, r, k);
    else if (c.kind === 'guest') { if (k !== 'none') { r.host = k; r.near[k] = (r.near[k] || 0) + V.rules().host_gain; } }
    else {
      const o = L.weeks[r.w].events[c.i].opts[+k]; r.choice[c.i] = +k; apply(L, r, o); r.me += o.me || 0;
      if (o.act) { r.q.unshift({ act: o.act, item: null, sure: true }); next(L, r); }   /* 答应了去，就一定去 */
    }
    say(r, 'chose', { of: c.kind, k });
    return true;
  };

  /* 如果这一周停在这里会怎样。界面拿它显示谁在走近、谁在走远 */
  V.settle = (L, r) => {
    const R = V.rules(), W = L.weeks[r.w], s = r.s, state = { people: {}, meters: { ...r.meters }, me: 0, helped: s.helped || (r.help && !!L.help.once) }, delta = {};
    for (const m in W.need) if (!L.meters[m].from) state.meters[m] += Math.max(0, W.need[m] - (r.bank[m] || 0));
    for (const k in L.people) { const p = L.people[k], c = r.n[k] + (r.bond[k] || 0); state.people[k] = s.people[k] + (c >= p.up ? 1 : c >= p.hold ? 0 : -1) + (r.near[k] || 0); }
    let gain = 0; for (const k in L.me.gain) gain += Math.min(L.me.gain[k], r.n[k]);
    state.me = clamp(s.me - L.me.tire + Math.min(R.gain_cap, gain) + r.me - (r.up || 0) * R.live.care.awake);
    for (const m in L.meters) { delta[m] = state.meters[m] - s.meters[m]; if (L.meters[m].hurt && delta[m] > 0) state.people[L.meters[m].hurt] -= Math.min(R.hurt_cap, delta[m]); }
    for (const k in L.people) state.people[k] = clamp(state.people[k]);
    for (const m in L.meters) { const M = L.meters[m]; if (M.type === 'streak') { state.meters[m] = r.reset.includes(m) || (M.of === 'me' ? state.me : state.people[M.of]) > M.at ? 0 : s.meters[m] + 1; delta[m] = state.meters[m] - s.meters[m]; } }
    return { state, delta };
  };
  const over = (L, r, fail) => { r.over = Object.assign(V.settle(L, r), { fail }); };
  /* 时间走 dt 秒。有事等你决定时走得慢；没决定完、答应的事没做完，这一周不结束 */
  V.tick = (L, r, dt) => {
    if (r.over) return;
    const up = !r.card && upAtNight(L, r), was = up ? abs(L, r.t) : 0;
    r.t += dt * (r.card ? V.rules().live.slow * r.card.k : up ? drag(L, r) : 1);
    if (up) r.up += abs(L, r.t) - was;
    if (r.card && r.card.until <= r.t) unanswered(L, r);
    if (r.out && r.out.until <= r.t) r.out = null;
    if (r.cur && r.cur.until <= r.t) finish(L, r);
    for (const o of r.open.filter(o => o.until <= r.t && !(r.cur && r.cur.item === o.id))) { if (o.kind === 'care' && careLate(L, r, o)) continue; r.open.splice(r.open.indexOf(o), 1); r.q = r.q.filter(c => c.item !== o.id); gone(L, r, o); }
    for (let i = 0; i < r.plan.length && r.plan[i].at <= r.t;) { if (CARDS.includes(r.plan[i].kind) && r.card) { i++; continue; } const x = r.plan.splice(i, 1)[0]; SPAWN[x.kind](L, r, x); }
    if (L.care && r.t < V.length(L)) careTick(L, r);
    next(L, r);
    const full = Object.keys(L.meters).find(m => L.meters[m].type === 'count' && r.meters[m] >= L.meters[m].limit);
    if (full) return over(L, r, full);
    if (r.t < V.length(L) || r.card || r.cur || r.plan.length || r.q.some(o => o.sure)) return;
    for (const o of r.open.splice(0)) gone(L, r, o);
    over(L, r, null); r.over.fail = Object.keys(L.meters).find(m => r.over.state.meters[m] >= L.meters[m].limit) || null;
  };
  /* 做到的小事：条件写在 YAML 的 if 里，几条都满足才算 */
  V.badges = (L, s, days) => L.badges.filter(b => {
    const c = b.if;
    return (c.meter_zero === undefined || s.meters[c.meter_zero] === 0) && Object.keys(c.meter_max || {}).every(k => s.meters[k] <= c.meter_max[k]) && (c.me_min === undefined || s.me >= c.me_min)
      && Object.keys(c.person_min || {}).every(k => s.people[k] >= c.person_min[k]) && (!c.helped || days.some(d => d.help))
      && (!c.act_every_week || days.every(d => d.n[c.act_every_week] > 0)) && (!c.choice || days[c.choice[0]].choice[c.choice[1]] === c.choice[2]);
  });

  /* ---------- 存档：world/<世界>/levels.yaml ----------
     live 里每关记到了第几周、开周时的局面、过完的每周做了什么，还有正在过的这一周 */
  const file = () => G.wpath('levels.yaml');
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  V.load = async () => { const d = obj(await store.readYaml(file())); V.data = Object.assign({}, d, { version: 1, runs: obj(d.runs), live: obj(d.live), pics: obj(d.pics), badges: obj(d.badges), gifts: obj(d.gifts) }); return V.data; };
  V.save = () => store.writeYaml(file(), V.data);
  const fits = (want, have) => Object.keys(want).every(k => Number.isFinite(obj(have)[k]));
  const goodState = (L, s) => fits(L.people, obj(s).people) && fits(L.meters, obj(s).meters) && Number.isFinite(s.me);
  const goodWeek = (L, r, w) => {
    try { const q = JSON.parse(JSON.stringify(r)); if (q.v !== 2 || q.w !== w || q.over || !goodState(L, q.s) || !fits(L.acts, q.n) || !fits(L.meters, q.meters) || (L.care && (!Object.keys(L.care).every(k => obj(q.care)[k] && obj(q.tally)[k]) || !Array.isArray(q.cover)))) return false; V.settle(L, q); V.options(L, q); return ['open', 'q', 'plan', 'log', 'did', 'choice', 'reset'].every(k => Array.isArray(q[k])) && q.plan.every(x => SPAWN[x.kind]) && [...q.open, ...q.q].every(o => o.act in L.acts || surprise(o.act.slice(1))); } catch (e) { return false; }
  };
  /* 正在玩的一关走到哪了；规则改过、存档对不上时，这一周重来，局面也对不上就整关重来 */
  V.run = L => {
    const d = V.data.live[L.id];
    if (!d || !Number.isInteger(d.week) || d.week < 0 || d.week >= L.weeks.length || !goodState(L, d.state) || !Array.isArray(d.days) || d.days.length !== d.week) return { week: 0, state: V.init(L), days: [], now: null, fresh: true };
    return { week: d.week, state: d.state, days: d.days, now: goodWeek(L, d.now, d.week) ? d.now : null, fresh: false };
  };
  V.begin = L => { V.data.live[L.id] = { week: 0, state: V.init(L), days: [], now: null }; return V.save(); };
  V.keep = (L, r) => { const d = V.data.live[L.id]; if (d) d.now = r; return V.save(); };
  /* 这一周过完了，记下来。失败时回到这一周的开头，可以再来一次；结局进相册 */
  V.close = (L, r) => {
    const d = V.data.live[L.id], { state, delta, fail } = r.over, last = r.w === L.weeks.length - 1;
    const out = { state, delta, fail, week: r.w, before: r.s, did: r.did, host: r.host, tally: r.tally || null, wakes: r.wakes || 0, up: r.up || 0, end: !!fail || last, badges: [], bonds: [] };
    const days = fail ? d.days : [...d.days, { n: r.n, did: r.did, choice: r.choice, help: r.help }];
    out.bonds = [...new Set([...days.flatMap(x => x.did), ...r.did])];
    if (L.guest && r.w >= L.guest.week && !(fail && r.w === L.guest.week)) V.data.gifts[L.id] = true;
    d.now = null;
    if (!out.end) Object.assign(d, { week: r.w + 1, state, days });
    else {
      const e = { level: L.id, fail, people: state.people, me: state.me };
      out.ending = e; V.data.pics[V.picKey(e)] = e;
      if (!fail) { delete V.data.live[L.id]; out.badges = V.badges(L, state, days); V.data.badges[L.id] = [...new Set([...(V.data.badges[L.id] || []), ...out.badges.map(b => b.id)])]; }
    }
    V.save();
    return out;
  };
  const close = n => V.band(n) > 0;
  V.isClose = close;
  /* 同一关里，同样的人站在近处算同一张画面 */
  V.picKey = e => e.level + ':' + (e.fail || Object.values(e.people).map(x => (close(x) ? 'n' : 'f')).join('') + (close(e.me) ? 'n' : 'f'));
})(globalThis.CY = globalThis.CY || {});
