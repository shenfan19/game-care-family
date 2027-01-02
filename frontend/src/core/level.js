/* 故事关：时间自己往前走，家人随时会喊你，点了就去；路上的章一章一周，不在路上的旧章两三周。规则只有这一份，数和中文都在 templates/levels.yaml 与
   templates/levels/<关>.yaml，其他语言在 locales/level_<语言>.js 里按路径覆盖。和「平常日子」互不相通：不读家里的钱和来客，也不写回去。
   正在过的一周 r 是一个普通对象，不含函数和引用，可以原样存档。界面只调 V.tick、V.order、V.move、V.cancel、V.choose、V.askHelp、V.setDef，看 r 和 V.forecast 画图 */
(function (CY) {
  const G = CY.game, store = CY.store;
  const V = CY.level = {};
  const parsed = {};
  const read = p => { const x = G.T()[p]; if (x === undefined) throw new Error('缺少配置 ' + p); const hit = parsed[p]; return (hit && hit.src === x ? hit : (parsed[p] = { src: x, doc: jsyaml.load(x) })).doc; };
  V.rules = () => read('templates/levels.yaml');
  /* 自由模式开没开：关着时只有「一生」，家里的时钟不走 */
  V.free = () => V.rules().free;
  V.path = () => V.rules().path.flatMap(c => c.levels);
  V.ids = () => [...V.path(), ...V.rules().side];
  /* ---------- 一生 ----------
     一条路，levels.yaml 的 road：一站是一章，ask 是这一站要问玩家的几件事。回答记在 V.data.life，下次就是默认；没答过的按 life.default。V.data.life.at 是正看着的一站。
     规则和界面只看 facts：每条回答，加上 mate 有没有伴侣，kid 有没有孩子，carry 谁怀孕。love、child、more、kin 不再问，只有不在路上的旧章还用，相册里从前的画要靠它们。
     一章的 variants 按 facts 套在原文上：映射逐层合并，列表整个换，写成 {0: …} 只改列表里那一项，null 是去掉。
     文字里的 {me:他|她}、{baby:儿子|女儿} 按回答取一段，次序照 questions 里的选项；{baby+me:爷爷|奶奶|外公|外婆} 先按前一条再按后一条；{mate:他|她|老同学} 按伴侣取，单身而没写第三段的取第一段，那时说的是老同学，他是男的 */
  const OLD = ['love', 'child', 'more', 'kin'], qsOf = () => V.rules().life.questions, QS = () => [...qsOf().map(q => q.id), ...OLD];
  V.life = () => (V.data && V.data.life) || {};
  V.nodes = () => V.rules().road;
  V.levelOf = n => n;
  /* 这一章现在算哪个结：正看着的那个，不是它就取和它同名的 */
  V.nodeOf = id => (V.levelOf(V.life().at) === id && V.nodes()[V.life().at] ? V.life().at : id);
  V.visit = n => { V.life().at = V.nodes()[n] ? n : null; return V.levelOf(n); };
  V.answers = () => Object.fromEntries(qsOf().map(q => [q.id, V.life()[q.id]]).filter(x => x[1]));
  const carrier = q => (q.me === 'she' ? 'me' : q.love === 'she' ? 'mate' : null);
  /* needs 是这一章要的回答；和现在的回答不合，就按这一章的来，不改玩家的回答 */
  const suit = (q, needs) => {
    const d = V.rules().life.default, o = { ...q }; o.me = o.me || d.me;
    const other = o.me === 'he' ? 'she' : 'he'; o.love = o.love || (d.love === 'other' ? other : d.love); for (const k of QS()) o[k] = o[k] || d[k]; for (const q of qsOf()) if (!q.options.includes(o[q.id])) o[q.id] = d[q.id];   /* 从前存下、现在没有的答案（合租分过男女） */
    const n = { ...needs }; if (n.mate) { n.love = n.mate[0] ? ['he', 'she'] : ['none']; delete n.mate; } if (n.kid) { n.child = n.kid[0] ? ['born', 'adopt'] : ['none']; delete n.kid; }
    for (const k in n) if (!n[k].includes(o[k])) o[k] = n[k].includes(d[k]) ? d[k] : k === 'love' && n[k].includes(other) ? other : n[k][0];
    if (o.child === 'born' && !carrier(o)) { if (n.child && !n.child.includes('adopt')) o.love = 'she'; else o.child = 'adopt'; }
    return o;
  };
  V.facts = (q, needs) => { const o = suit(q || V.answers(), needs); return { ...o, mate: o.love !== 'none', kid: o.child !== 'none', carry: o.child === 'born' ? carrier(o) : null, inlaw: o.baby === 'he' ? 'she' : 'he' }; };   /* inlaw 是自己孩子的伴侣 */
  const meets = (want, f) => Object.keys(want || {}).every(k => [].concat(want[k]).includes(f[k]));
  const isMap = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const lay = (base, over) => { const o = Array.isArray(base) ? [...base] : { ...base }; for (const k in over) { if (over[k] === null) delete o[k]; else o[k] = isMap(over[k]) && o[k] && typeof o[k] === 'object' ? lay(o[k], over[k]) : over[k]; } return o; };
  const made = {}, bare = {};
  /* 文件里写的原样，来客也在 */
  V.raw = id => read(`templates/levels/${id}.yaml`);
  /* 不要来客时把他从这一章里拿掉 */
  const plain = id => {
    const src = V.raw(id); if (V.rules().travellers || !src.guest) return src; if (bare[id] && bare[id].src === src) return bare[id].L;
    const { guest, ...L } = src, { guest: _, ...d3 } = src.look.d3; L.look = { ...src.look, d3 }; bare[id] = { src, L }; return L;
  };
  const make = (id, q) => {
    const src = plain(id); if (!src.life) return src;
    const facts = V.facts(q, src.life.needs), key = id + JSON.stringify(facts), hit = made[key]; if (hit && hit.src === src) return hit.L;
    const on = (src.variants || []).map((v, i) => (meets(v.if, facts) ? i : -1)).filter(i => i >= 0);
    let L = on.reduce((o, i) => lay(o, src.variants[i].set), src); const cast = {}, sex = p => (p === 'mate' ? (facts.mate ? facts.love : 'he') : facts[p] || p);
    for (const k in L.look.cast) cast[k] = { ...L.look.cast[k], pronoun: sex(L.look.cast[k].pronoun) };
    const help = L.look.d3.help, d3 = help ? { ...L.look.d3, help: { ...help, pronoun: sex(help.pronoun) } } : L.look.d3;
    const far = {}; for (const k in L.look.far) far[k] = { ...L.look.far[k], pronoun: sex(L.look.far[k].pronoun) };
    L = { ...L, look: { ...L.look, d3, cast, far }, facts, over: on }; made[key] = { src, L }; return L;
  };
  /* 停在半路的那一章按开始时的回答走；相册里的画按画下来时的 */
  const liveOf = id => { const d = V.data && V.data.live[id]; return d && (d.node || id) === V.nodeOf(id) ? d : null; };   /* 同一章在别的枝上停着的不算 */
  V.get = (id, q, ill, ways) => { const d = liveOf(id), x = ill !== undefined ? ill : !q && d && d.ill, w = ways !== undefined ? ways : q ? null : d ? d.ways : (V.life().ways || {})[id], L = CY.levelWell.lay(CY.levelWays.lay(make(id, q || (d && d.life) || V.answers()), w)); return x ? CY.levelIll.lay(L, x) : L; };   /* 给了 ill 就按它，null 是没人生病；不给就按停在半路的那一章。ways 是每个人怎么过这一周，也是这样，没停在半路就按上次选的 */
  /* 关卡文字：当前语言有就用，没有就用 YAML 里的中文 */
  const dig = (o, path) => path.split('.').reduce((x, k) => (x === undefined || x === null ? undefined : x[k]), o);
  const LOVE = ['he', 'she', 'none'], pickOf = (f, k) => { const list = k === 'mate' ? LOVE : qsOf().find(q => q.id === k).options; return [list.indexOf(f[k === 'mate' ? 'love' : k]), list.length]; };
  /* 话里的 {哪一问:几种说法} 换成这一家的那一种 */
  V.fill = (L, s) => (L.facts && typeof s === 'string' ? s.replace(/\{([a-z+]+):([^{}]*)\}/g, (m, k, list) => { const c = list.split('|'); return c[k.split('+').map(q => pickOf(L.facts, q)).reduce((n, [i, len]) => n * len + i, 0)] ?? c[0]; }) : s);
  /* 这一处写的是哪个人的名字 */
  const whoseName = (L, path) => { const [a, b, c, d] = path.split('.'); return a === 'acts' && b in L.people ? b : a === 'people' && c === 'name' ? b : a === 'phone' && b === 'far' && d === 'name' ? c : null; };
  V.text = (L, path) => {
    { const k = whoseName(L, path), name = k && CY.levelWays.called(L, k); if (name) return name; }
    { const m = path.startsWith('acts.') && Object.keys(L.meters).find(q => 'acts.' + L.meters[q].from === path && L.meters[q].beside && V.beside(L, q)); if (m) path = `meters.${m}.beside`; }
    if (CY.levelIll.owns(L, path)) return CY.levelIll.text(L, path); if (CY.levelWell.owns(path)) return CY.levelWell.text(path); if (CY.levelChores.owns(L, path)) return CY.levelChores.text(path);
    const i = [...(L.over || [])].reverse().find(n => dig(L.variants[n].set, path) !== undefined), s = CY.tOr(`level.${L.id}.${i === undefined ? '' : `variants.${i}.set.`}${path}`, dig(L, path));
    return V.fill(L, s);
  };
  V.guestText = (L, k) => CY.t(`visitor.${V.raw(L.id).guest.card}.${k}`);

  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const clamp = x => { const c = V.rules().scale; return Math.max(c.min, Math.min(c.max, x)); };
  const plus = (o, x, sign) => { for (const k in x || {}) o[k] = (o[k] || 0) + (sign || 1) * x[k]; };
  V.band = n => { const m = V.rules().mood; return n <= m.low ? 0 : n <= m.mid ? 1 : 2; };

  /* 前面几章处得近还是远，下一章从近一点或远一点开始 */
  V.startOf = (L, k) => {
    const n = L.people[k].start, p = L.life && (L.life.who || {})[k], b = p && (V.life().bonds || {})[p], c = V.rules().life.carry; if (!b) return n;
    return b >= c.close ? Math.max(n, Math.min(c.max, n + c.step)) : b <= c.far ? Math.min(n, Math.max(c.min, n - c.step)) : n;
  };
  V.init = L => {
    const s = { people: {}, meters: {}, me: L.me.start, helped: false };
    for (const k in L.people) s.people[k] = V.startOf(L, k);
    for (const k in L.meters) s.meters[k] = 0;
    return s;
  };
  V.canHelp = (L, r) => !!L.help && !r.help && !r.out && r.w >= (L.help.from || 0) && !(L.help.once && r.s.helped) && (!L.help.who || (r.s.people[L.help.who] >= V.rules().ask_min && CY.levelIll.fit(L, r, L.help.who)));
  V.canNight = (L, s, k) => { const n = L.nights[k]; return !n.need || s.people[n.need] >= V.rules().ask_min; };
  V.nightOn = (L, w) => !!L.nights && !L.weeks[w].quiet;
  V.guestOn = (L, w) => !!L.guest && L.guest.week === w;
  /* 家里谁够亲近，谁就自己去照顾别人；招呼客人的那位这周腾不出手。返回 net 的下标 */
  V.net = (L, s, host) => L.net.map((x, i) => i).filter(i => { const x = L.net[i]; return !x.skip && s.people[x.from] >= (x.min || V.rules().net_min) && x.from !== host; });
  const quirkOn = (q, s, w) => (q.from_week === undefined || w >= q.from_week) && (!q.helped || s.helped) && Object.keys(q.person_max || {}).every(k => s.people[k] <= q.person_max[k]);

  /* ---------- 过一周 ---------- */
  V.rnd = () => Math.random();
  const between = a => a[0] + V.rnd() * (a[1] - a[0]), any = a => a[Math.floor(V.rnd() * a.length)];
  /* 钟点和秒数的换算：从周一早上到周日夜里，醒着在家时一小时 hour 秒；夜里、出门上学的时候一小时 fast 秒，快快过去 */
  V.dayOf = L => CY.levelDay.hours(L);
  const spans = L => {
    const T = V.rules().live, [up, bed] = V.dayOf(L), out = []; let t = 0;
    const add = (day, from, to, fast, away) => { const sec = (to - from) * (away ? L.awayPace || T.fast : fast ? T.fast : T.hour); out.push({ day, from, to, fast, away: !!away, t, end: t + sec }); t += sec; };
    for (let d = 0; d < 7; d++) {   /* const-ok 一周七天 */
      if (L.away && d < 5) { add(d, up, L.away[0], false); add(d, ...L.away, true, true); add(d, L.away[1], bed, false); } else add(d, up, bed, false);   /* const-ok 周一到周五 */
      if (d < 6) add(d, bed, up + 24, true);   /* const-ok 周日夜里就结束；一天 24 小时 */
    }
    return out;
  };
  const memo = new Map(), week = L => { const T = V.rules().live, key = L.id + T.hour + '/' + T.fast + V.dayOf(L) + '/' + (L.away || '') + '/' + (L.awayPace || ''); if (!memo.has(key)) memo.set(key, spans(L)); return memo.get(key); };
  V.length = L => week(L)[week(L).length - 1].end;
  /* 玩家选的快慢，是真实秒数进 V.tick 之前乘的倍数。规则里的秒和存档都不知道它；设置里写了没有的档位就按默认的 */
  V.speeds = () => Object.keys(V.rules().live.speeds);
  V.speedKey = () => [CY.ini.get(G.cfg, 'ui', 'story_speed'), CY.ini.get({}, 'ui', 'story_speed')].find(k => has(V.rules().live.speeds, k));
  V.speed = k => V.rules().live.speeds[k || V.speedKey()];
  /* 写在按钮上的倍数，标准那档算一倍 */
  V.times = k => V.speed(k) / V.speed('standard');
  /* 第 t 秒是星期几几点；fast 是正在快进，away 是你在学校，家里的事做不了 */
  V.clock = (L, t) => { const x = week(L).find(q => t < q.end) || week(L)[week(L).length - 1], h = x.from + Math.min(1, (t - x.t) / (x.end - x.t)) * (x.to - x.from); return { day: (x.day + (h >= 24 ? 1 : 0)) % 7, hour: h % 24, fast: x.fast && t < x.end, away: x.away }; };   /* const-ok 日历 */
  V.at = (L, day, hour) => { const x = week(L).find(q => q.day === day && hour >= q.from && hour < q.to); return x.t + (hour - x.from) / (x.to - x.from) * (x.end - x.t); };
  /* 从周一零点数起过了几小时，和它的反算。照护节律按钟点排，时长也按真实的小时算 */
  const abs = (L, t) => { const x = week(L).find(q => t < q.end) || week(L)[week(L).length - 1]; return x.day * 24 + x.from + Math.min(1, (t - x.t) / (x.end - x.t)) * (x.to - x.from); };   /* const-ok 一天 24 小时 */
  const tOf = (L, h) => { const x = week(L).find(q => h < q.day * 24 + q.to); return x ? x.t + Math.max(0, h - x.day * 24 - x.from) / (x.to - x.from) * (x.end - x.t) : V.length(L) + (h - abs(L, V.length(L))) * V.rules().live.hour; };   /* const-ok 一天 24 小时 */
  V.abs = abs; V.tOf = tOf; V.spans = L => week(L);
  /* 约定写在日历的第几格，换成那一格的钟点 */
  /* 写了日子的约：没写 at 就是这一章平日的钟点，写了就在那个钟点，避开饭点 */
  V.dateAt = (L, e) => (e.at === undefined ? V.slotAt(L, e.slot) : V.at(L, V.clock(L, V.slotAt(L, e.slot)).day, e.at));
  V.slotAt = (L, i) => { const W = V.rules().live.weekend; return i < 5 ? V.at(L, i, L.weekday) : V.at(L, ...W[i - 5]); };   /* const-ok 前五格是周一到周五 */
  /* 醒着在家的时间过到 f 时是第几秒：喊你的事只在这些时候来 */
  const awake = (L, f) => { const on = week(L).filter(q => !q.fast); let left = Math.max(0, Math.min(1, f)) * on.reduce((s, q) => s + q.end - q.t, 0); for (const q of on) { if (left <= q.end - q.t) return q.t + left; left -= q.end - q.t; } return on[on.length - 1].end; };
  const say = (r, kind, x) => { r.log.push(Object.assign({ n: ++r.uid, kind }, x)); if (r.log.length > 24) r.log.shift(); };   /* const-ok 只留最近的几条，够界面显示 */
  /* 同一类事在一周里均匀散开，每段里随机挑时刻，不会全挤在一起 */
  const scatter = (L, n, range) => Array.from({ length: n }, (_, i) => awake(L, between([range[0] + (range[1] - range[0]) * i / n, range[0] + (range[1] - range[0]) * (i + 1) / n])));
  /* 洗好的一叠下标，用完再洗，同一句话不会接连出现 */
  const deck = n => { let left = [], last = -1; return () => { if (!left.length) left = Array.from({ length: n }, (_, i) => i); const can = left.filter(i => i !== last || n === 1), pick = any(can.length ? can : left); left.splice(left.indexOf(pick), 1); last = pick; return pick; }; };
  /* 一件平常的事只算 part 份，几件合起来才是 YAML 里写的一份；meter 写了 whole 的一件就是一份 */
  const part = (L, m) => (m && (L.meters[m].whole || CY.levelWork.is(L, m)) ? 1 : V.rules().live.part);
  V.part = part;
  /* see 写着哪一句话里看得见谁：他不在跟前、躺着，就换后面合适的一句；都不合适就照原来的 */
  const seen = (L, r, by, line) => {
    const S = by.see; if (!S || !S[line]) return line; const n = by.ask.length, afar = by.remote || [];
    for (let j = 0; j < n; j++) { const i = (line + j) % n; if (afar.includes(i) === afar.includes(line) && (!S[i] || CY.levelDay.upright(L, r, S[i]))) return i; } return line;
  };
  /* 正餐有别人掌勺，这条喊声只是另做一口 TA 吃得下的：写了 fed 的，只剩平常的那么多 */
  V.beside = (L, m) => !!L.meters[m].fed && L.meters[m].from === CY.levelWell.cook(L) && !CY.levelWell.mine(L);

  /* ---------- 照护节律：L.care 里每样事一天几次、一次几分钟、能等几小时，次数按文献 ----------
     到点就喊；家里别人顶上的不喊你；没人应，宝宝的事会一直喊下去，妈妈的家务她自己去做 */
  const isNight = (L, h) => { const [up, bed] = V.dayOf(L), x = h % 24; return x < up || x >= bed; };   /* const-ok 一天 24 小时 */
  const nextDue = (L, r, k, from) => {
    const K = L.care[k], c = r.care[k], T = V.rules().live, [up, bed] = V.dayOf(L), awakeHours = bed - up;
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
    const K = L.care[k], by_ = K.share && K.share.who; if (r.cover.some(c => h < c.until && c.items.includes(k))) return 'help';
    const by = K.share; if (by && CY.levelWays.laidUp(L, r, 'me') && by_ in L.look.cast && !CY.levelWays.busy(L, by_, V.clock(L, r.t)) && !CY.levelWays.laidUp(L, r, by_)) return by_;   /* 你病着，别人先动手 */
    if (!by || (by_ in L.look.cast && (CY.levelWays.busy(L, by_, V.clock(L, r.t)) || !CY.levelIll.fit(L, r, by_) || (K.on !== 'baby' && !CY.levelDay.idleHands(L, r, by_))))) return null;   /* 手上正做着饭、抱着孩子的，不能同时又去洗涮 */
    if (!isNight(L, h)) { const yes = CY.levelChores.shares(L, r, k, by_); if (yes !== null) return yes ? by_ : null; }   /* 带孩子的家里那盆洗涮：另一位接不接，看 TA 此刻的身体 */
    const p = isNight(L, h) ? (r.watch ? L.nights[r.watch].cover || 0 : 0) : by.base + by.step * r.s.people[by.who];
    return V.rnd() < p ? by.who : null;
  };
  /* 夜里喂奶时顺手把尿布换了，不分两次叫醒：pull 写着能提前几小时 */
  const pull = (L, r, k, h) => { const x = L.care[k].pull; if (x && isNight(L, h)) for (const q in x) if (r.care[q].due < h + x[q]) r.care[q].due = Math.min(r.care[q].due, h); };
  const careCall = (L, r, k, h) => {
    const K = L.care[k], c = r.care[k], until = tOf(L, h + K.wait);
    c.line = (c.line + 1 + Math.floor(V.rnd() * (K.ask.length - 1))) % K.ask.length;
    r.open.push({ kind: 'care', act: k, line: seen(L, r, K, c.line), id: ++r.uid, life: until - r.t, until, night: isNight(L, h), ...(K.night ? {} : { hush: true }) }); say(r, 'call', { item: r.uid, act: k });
    if (isNight(L, h) && !r.cur && r.open.filter(o => o.kind === 'care').length === 1) r.wakes++;
  };
  const careTick = (L, r) => {
    const h = abs(L, r.t), model = CY.levelInfant.on(L, r), stand = V.clock(L, r.t).away && CY.levelWays.standIn(L, r);
    if (stand) for (const o of r.open.filter(q => q.kind === 'care' && q.act !== CY.levelWell.cook(L) && !(model && CY.levelInfant.mine(q.act)))) { if (!CY.levelDay.idleHands(L, r, stand)) break; r.open.splice(r.open.indexOf(o), 1); r.tally[o.act].other++; CY.levelWell.cooked(L, r, o.act); CY.levelDay.turn(L, r, stand, o.act); say(r, 'cover', { act: o.act, who: stand }); }   /* 你出门了，还没做的交给家里的人，他腾出手来一件一件做 */
    if (model) CY.levelInfant.tick(L, r, { say, call: (k, at) => careCall(L, r, k, at) });
    for (const k in L.care) {
      if ((model && CY.levelInfant.mine(k)) || k === CY.levelWell.cook(L)) continue;   /* 做饭归 level_well.js 的 kitchen 排 */
      const c = r.care[k]; if (c.due > h || r.open.some(o => o.act === k)) continue;
      c.due = Math.max(nextDue(L, r, k, c.due), L.care[k].at ? 0 : h + V.rules().live.care.gap);
      pull(L, r, k, h); if (V.clock(L, r.t).away && !CY.levelWays.standIn(L, r)) { c.due = h + V.rules().live.care.gap; continue; }   /* 你在外面、家里也没有别的大人，等你回来 */
      const who = V.clock(L, r.t).away ? (CY.levelDay.idleHands(L, r, stand) ? stand : null) : covered(L, r, k, h); if (who) { r.tally[k].other++; CY.levelWell.cooked(L, r, k); CY.levelDay.turn(L, r, who, k); if (L.care[k].on === 'baby') CY.levelDay.turn(L, r, 'baby', k); say(r, 'cover', { act: k, who }); } else careCall(L, r, k, h);
    }
  };
  /* 等过了头：记一次耽误。keep 的事还在，接着喊；不 keep 的，她自己撑着去做了 */
  const careLate = (L, r, o) => {
    const K = L.care[o.act], x = K.late || {}; r.tally[o.act].late++;
    for (const m in x.add || {}) if (!(CY.levelInfant.on(L, r) && L.infant.meter === m)) worse(L, r, m, x.add[m]);
    plus(r.near, x.miss, -1); r.me -= x.me || 0;
    if (CY.levelInfant.on(L, r)) CY.levelInfant.missed(L, r, o.act);
    say(r, 'late', { act: o.act });
    if (K.keep) { o.until = tOf(L, abs(L, r.t) + K.wait); o.life = o.until - r.t; return true; }
    return false;
  };
  /* 病里的事：身体到了门槛就喊；家里别的大人够亲近，有时替你去；没人应，过一阵再喊，拖着的后果由身体自己算 */
  const illTick = (L, r) => {
    const Q = CY.levelIll, h = abs(L, r.t); Q.step(L, r, h);
    for (const q of Q.calls(L, r, h, isNight(L, h))) {
      const act = q.act; if (r.open.some(o => o.act === act) || (r.cur && r.cur.act === act)) continue; r.ills[q.j].next[q.n] = h + q.def.gap; if (CY.levelTrips.tended(L, r, q.x.who)) { Q.done(L, r, act, h); continue; }
      const near = Object.keys(L.people).filter(k => L.look.cast[k] && r.s.people[k] >= V.rules().ask_min && !CY.levelWays.busy(L, k, V.clock(L, r.t))), away = !!L.awayPace && V.clock(L, r.t).away, who = (away && (CY.levelWays.standIn(L, r, q.x.who) || (q.x.who !== 'me' && L.look.cast[q.x.who].age >= Q.doc().share.own && q.x.who))) || Q.cover(L, r, q, isNight(L, h), near);
      if (who) { Q.done(L, r, act, h); if (who !== 'me') CY.levelDay.turn(L, r, who, act); if (who !== 'me') say(r, 'cover', { act, who }); continue; }
      const until = tOf(L, h + q.def.wait); r.open.push({ kind: 'ill', act, line: Q.ask(r, q), id: ++r.uid, life: until - r.t, until, night: isNight(L, h) }); say(r, 'call', { item: r.uid, act });
    }
  };
  /* 锅空了，快到饭点：喊你做饭。until 是等到几点，from 是几点下锅正好；早应了，也到 from 才开始。care 是这一章把做饭算进照护的 */
  const ring = (L, r, act, x, m, care) => {
    const until = tOf(L, x.until); if (until <= r.t) return; const c = care && r.care[act]; if (c) c.line = (c.line + 1 + Math.floor(V.rnd() * (care.ask.length - 1))) % care.ask.length;
    r.open.push({ ...(care ? { kind: 'care', line: seen(L, r, care, c.line), hush: true, night: false } : m ? { kind: 'task', m, line: seen(L, r, L.meters[m], Math.floor(V.rnd() * L.meters[m].ask.length)) } : { kind: 'meal' }), act, from: x.from, ...(x.quick ? { quick: true, mins: x.mins } : {}), id: ++r.uid, life: until - r.t, until }); say(r, 'call', { item: r.uid, act });
  };
  /* 夜里有人在喊、或者你还在忙，钟就按白天的快慢走：这就是被叫醒 */
  const upAtNight = (L, r) => V.clock(L, r.t).fast && ((!!r.day && !!r.day.risen) || (!!r.cur && !!r.cur.now) || (!!r.day && !!r.day.roused && CY.levelDay.settling(L, r)) || (!!(L.care || L.ills) && (!!r.cur && (L.care ? !L.me.gain[r.cur.act] : !!CY.levelIll.needOf(L, r.cur.act)) || CY.levelDay.settling(L, r) || r.open.some(CY.levelDay.wakes))));
  /* 写给玩家看的频率表 */
  V.nightAt = isNight;
  V.freq = L => Object.keys(L.care || {}).map(k => { const K = L.care[k], [a, b] = K.per_day || [K.at.length, K.at.length]; return { k, n: a === b ? String(a) : a + '–' + b, min: K.minutes, guess: !!K.guess }; });
  /* ---------- 精力 ----------
     r.pep 从 0 到 1，只管这一周：干活、陪人、夜里起来用掉，歇着和睡觉补回。低了做什么都慢、容易出错，见底这一章就失败。精力由 LM 小包推进，见 level_fatigue.js；下面按小时算的只在小包没载入时用。
     上限看开周时的状态和年纪；上了年纪上限低、睡得浅、干活更费力。r.nap 是今晚睡得怎样，每晚入睡时定一次 */
  const byAge = L => {
    const A = V.rules().live.pep.ages, n = L.look.cast.me.age, i = A.findIndex(q => q.age >= n); if (i === 0) return A[0]; if (i < 0) return A[A.length - 1];
    const a = A[i - 1], b = A[i], k = (n - a.age) / (b.age - a.age), out = {}; for (const q in a) out[q] = a[q] + (b[q] - a[q]) * k; return out;
  };
  V.pepTop = (L, s) => { const P = V.rules().live.pep.top; return Math.min(1, P.base + P.step * s.me) * byAge(L).top; };
  V.slow = r => { const P = V.rules().live.pep.slow; return 1 + (CY.levelFatigue.on(r) ? CY.levelFatigue.slower(r) : P.most * Math.max(0, 1 - r.pep / P.from)) + (CY.levelWell.hungry(r) ? CY.levelWell.doc().hungry.slow : 0) + 1 / CY.levelIll.able(r, 'me') - 1 + CY.levelFatigue.weak(r); };   /* 你自己病着，做事也慢 */
  V.sleepsBadly = L => byAge(L).bad > 0;
  V.tired = r => r.pep < V.rules().live.pep.warn;
  V.resting = (L, act) => act in L.me.gain;
  /* 不受快慢影响的：歇着，和病里照顾你自己的那几样 */
  const easy = (L, act) => V.resting(L, act) || ((CY.levelIll.needOf(L, act) || { x: {} }).x.who === 'me');
  /* 这件事现在慢几倍：陪着人、打电话不用使力气，伤了手臂也不慢 */
  const slowAt = (L, r, act) => (easy(L, act) ? 1 : V.slow(r) - (act in L.people || (L.phone && act === L.phone.act) ? CY.levelFatigue.weak(r) : 0));
  const pepTick = (L, r, h0) => {
    const P = V.rules().live.pep, h = abs(L, r.t) - h0, A = byAge(L), c = V.clock(L, r.t), night = c.fast && !c.away, top = V.pepTop(L, r.s), day = Math.floor((abs(L, r.t) - V.dayOf(L)[1]) / 24); if (!(h > 0)) return;   /* const-ok 一天 24 小时 */
    if (night && (!r.nap || r.nap.day !== day)) r.nap = { day, bad: V.rnd() < A.bad };
    if (!night && r.nap && r.nap.bad && !r.nap.told) { r.nap.told = true; say(r, 'badnight', {}); }
    if (CY.levelFatigue.on(r)) CY.levelFatigue.tick(L, r); else {
    const watch = L.care || !r.watch ? 0 : Math.max(0, L.nights[r.watch].me || 0) * P.watch, act = r.cur && r.cur.act;
    const lazy = act ? null : V.idling(L, r), pace = V.rules().live.idle.pace, ease = r.pep < top * P.rest_top ? P.rest : 0, use = a => (a === 'rest' ? ease : -(V.resting(L, a) ? P.sit : a in L.people ? P.visit : L.care && L.care[a] && L.care[a].on === 'baby' ? P.baby : P.work) * A.work);
    const rate = r.out ? (r.out.text ? P.rest : P.worn.back) : act ? use(act)
      : night ? (upAtNight(L, r) ? -P.work * A.work : CY.levelDay.asleep(L, r) ? P.sleep * A.sleep * Math.max(0, 1 - watch) : 0) : c.away ? -P.visit * A.work : CY.levelDay.eating(r) ? 0 : CY.levelWays.desk(L, 'me', c) ? -P.visit * A.work : lazy === 'rest' ? ease * pace : lazy ? use(lazy) : -P.sit * A.work;
    r.pep = Math.max(0, Math.min(Math.max(top, r.pep), r.pep + rate * h)); }
    return r.pep <= P.floor;
  };
  /* 一件事几分钟：约定自己写了的，喊的那句话写了的，照护的，最后是平常做一回的。没写的是不在路上的旧章 */
  const minsOf = (L, act, o, c) => {
    if (act[0] === '!') return surprise(act.slice(1)).mins; if (c && c.mins) return c.mins; if (o && o.mins) return o.mins;
    const by = !o ? null : o.kind === 'task' ? L.meters[o.m] : o.help ? { mins: [o.mins] } : o.kind === 'wish' ? L.people[o.p] : null; if (by && by.mins) return by.mins[o.line || 0]; if (c && c.who && V.isPhone(L, act)) return V.talk(L, c.who);
    return L.care && L.care[act] ? L.care[act].minutes : (L.minutes || {})[act];
  };
  V.minutesOf = (L, act, other) => (L.care && L.care[act] ? L.care[act].minutes : (L.minutes || {})[act]) || other;
  /* 换成多少秒，按钟点算；没有分钟数的按统一的 take。精力低了要更久，歇着不会 */
  const takes = (L, r, act, o, t = r.t, c = null, left = 1) => {
    const T = V.rules().live, min = minsOf(L, act, o, c) || ((o && o.m && L.meters[o.m].take) || T.take) / T.hour * 60;   /* const-ok 一小时 60 分钟；跨过熄灯，占的还是那么多钟点 */
    const slow = slowAt(L, r, act); return tOf(L, abs(L, t) + CY.levelFatigue.stretch(L, r, act, min * slow / 60 * left, Math.max(0, abs(L, t) - abs(L, r.t)))) - t;   /* const-ok 一小时 60 分钟 */
  };
  /* 现在去做这件事要几个小时，照表上走的算 */
  V.hours = (L, r, act, o, c) => { const s = takes(L, r, act, o, r.t, c), min = minsOf(L, act, o, c); return min ? CY.levelFatigue.stretch(L, r, act, min * slowAt(L, r, act) / 60) : s / V.rules().live.hour; };   /* const-ok 一小时 60 分钟 */
  /* 一声喊还剩几个小时，画成条有多长，到了哪一档 */
  V.leftOf = (L, r, o) => { const C = V.rules().live.countdown, h = Math.max(0, abs(L, o.until) - abs(L, r.t)); return { h, part: Math.min(1, h / C.full), tone: h <= C.late ? 'late' : h <= C.warn ? 'warn' : '' }; };
  /* 占着名额的有几件；夜里等天亮的不占 */
  const inLine = (L, r) => { const c = V.clock(L, r.t); return c.fast && !c.away ? r.q.filter(q => ready(L, r, q, r.t) <= r.t).length : r.q.length; };
  V.queueMax = L => L.queue || V.rules().live.queue;

  /* 排出这一周会发生什么。什么时候、谁先开口、说哪句，每次都不一样 */
  V.start = (L, s, w) => {
    const R = V.rules(), T = R.live, W = L.weeks[w], plan = [], backAt = at => { const x = week(L).find(q => q.away && at >= q.t && at < q.end); return x ? x.end + V.rnd() * T.hour : at; }, put = (at, kind, x) => plan.push(Object.assign({ at: backAt(at), kind }, x)), load = L.load || 1, once = range => awake(L, between(range));
    const r = { v: 2, w, t: 0, s: JSON.parse(JSON.stringify(s)), meters: { ...s.meters }, n: {}, idle: {}, bond: {}, near: {}, bank: {}, me: 0, reset: [], choice: W.events.map(() => null), did: [], host: null, help: false, out: null, open: [], q: [], cur: null, card: null, log: [], uid: 0, over: null };   /* const-ok 半周存档的格式号，见 goodWeek */
    for (const k in L.acts) r.n[k] = 0; r.day = CY.levelDay.start(L, V.dayOf(L)[0]);
    for (const m in W.need) { const M = L.meters[m]; if (M.from && m !== CY.levelWell.meter(L) && m !== CY.levelChores.meter(L)) { let i = 0; const line = deck(M.ask.length), busy = !!L.load && ['desk', 'work'].includes(L.picks.me), mine = CY.levelWork.is(L, m), full = mine && !CY.levelWork.share(L) ? 5 /* const-ok 平日五天 */ : Math.round(W.need[m] / (mine ? CY.levelWork.share(L) : part(L, m))), side = V.beside(L, m), few = Math.round(full * load * (side ? M.fed : 1) * (L.load && L.away && CY.levelWays.deskAct(M.from) ? R.ways.office : 1)), floor = side ? 1 : M.type === 'count' ? Math.ceil(M.limit / part(L, m) * (busy ? R.ways.least : 1)) : 1; for (const at of scatter(L, (busy && !side ? Math.max(few, floor) : Math.min(full, Math.max(few, floor))) || 1, T.when[M.type])) { const x = { m, line: line() }, h = mine ? CY.levelWork.askAt(L, abs(L, at), i++) : V.isPhone(L, M.from) ? CY.levelDay.ring(L, abs(L, at), x.line) : M.from in L.people ? CY.levelDay.fit(L, M.from, abs(L, at), r) : CY.levelDay.errand(L, M.from, abs(L, at)); if (h !== null) { if (mine) plan.push({ at: tOf(L, h), kind: 'task', ...x }); else put(tOf(L, h), 'task', x); } } } }
    /* 每个人想见你几回。有「没应的喊声」这条红线、又改过作息的，人少了就由在的人多喊几声，总数不少于上限的 enough 倍 */
    const wish = Object.keys(L.people).map(p => { const own = Object.keys(W.need).filter(m => L.meters[m].from === p).reduce((a, m) => a + W.need[m], 0); return { p, n: Math.max(1, Math.round((L.people[p].up - own + V.rnd() * T.extra) / T.part * load)) }; }), heard = L.picks && unheard(L);
    const come = wish.filter(({ p }) => !CY.levelVisit.is(L, p) || (L.people[p].remote || []).length || CY.levelVisit.spans(r, p, 0).length);   /* 这一周见得到、说得上话的人 */
    if (heard && come.length) { const least = Math.ceil(L.meters[heard].limit / T.part * R.ways.enough); let short = least - wish.reduce((a, q) => a + q.n, 0); for (let i = 0; short > 0; i++, short--) come[i % come.length].n++; }
    /* 这一周不在的人，他要喊你的那几声由在家的人喊：家里的事没有少。全家加起来不少于人都在时的 whole 倍 */
    if (L.gone && come.length) { const all = L.gone.reduce((a, up) => a + Math.max(1, Math.round((up + V.rnd() * T.extra) / T.part * load)), wish.reduce((a, q) => a + q.n, 0)); let n = Math.ceil(all * R.ways.whole) - wish.reduce((a, q) => a + q.n, 0); for (let i = 0; n > 0; i++, n--) come[i % come.length].n++; }
    /* 来串门的，当面的话等他来了说，电话里的话白天哪会儿都行 */
    for (const { p, n } of wish) {
      const line = deck(L.people[p].ask.length), far = CY.levelVisit.is(L, p) ? L.people[p].remote || [] : null, lines = Array.from({ length: n }, line), near = far ? CY.levelVisit.spread(r, p, lines.filter(q => !far.includes(q)).length) : [];
      scatter(L, n, T.when.wish).forEach((at, i) => { const x = { p, line: lines[i] }; if (!far) return put(tOf(L, CY.levelDay.fit(L, p, abs(L, at), r)), 'wish', x); if (far.includes(x.line)) return put(tOf(L, CY.levelDay.ring(L, abs(L, at))), 'wish', { ...x, far: true }); const h = near.shift(); if (h !== undefined) put(tOf(L, h), 'wish', x); });
    }
    W.events.forEach((e, i) => e.skip || put(e.slot !== undefined ? V.dateAt(L, e) : e.hour ? V.at(L, Math.min(V.clock(L, once(e.when || T.when.side)).day, e.weekday ? 4 : 6), between(e.hour)) : once(e.when || T.when.side), 'event', { i }));   /* const-ok 周五，周日 */
    if (V.nightOn(L, w)) put(L.care || CY.levelDay.doc().night_up[L.id] ? V.at(L, 0, T.care.ask_night) : V.at(L, Math.floor(between(T.when.night)), between(T.night)), 'night');   /* 有节律的关、有人夜里要起来的关，周一晚上先说好这周夜里谁起 */
    if (V.guestOn(L, w)) put(once(T.when.guest), 'guest');
    L.net.forEach((n, i) => { if (n.skip) return; const guest = [n.from, n.to].find(k => k && CY.levelVisit.is(L, k)), h = guest ? CY.levelVisit.spread(r, guest, 1)[0] : undefined; put(h === undefined ? once(T.when.net) : tOf(L, h), 'net', { i }); });   /* 来串门的，等他来了才帮得上 */
    (L.quirks || []).forEach((q, i) => { if (quirkOn(q.when, s, w)) put(0, 'quirk', { i }); });
    const age = L.look.cast.me.age, can = R.surprises.filter(x => age >= (x.from || 0)), day1 = can.filter(x => !x.until), small = deck(can.length), late = deck(day1.length);   /* 孩子不去开门接快递，太晚也没有人来 */
    for (const at of scatter(L, T.surprises.min + Math.floor(V.rnd() * (T.surprises.max - T.surprises.min + 1)), T.when.surprise)) { const x = can[small()]; put(at, 'surprise', { id: x.until && V.clock(L, at).hour > x.until ? day1[late()].id : x.id }); }
    for (const k in L.people) { const x = L.people[k].low; if (x && s.people[k] <= R.mood.low) put(V.slotAt(L, x.slot), 'lost', { text: `people.${k}.low.text` }); }
    if (s.me <= R.lost.at) for (const i of R.lost.slots) put(V.slotAt(L, i), 'lost', { text: 'me.lost' });
    const calls = plan.filter(x => (x.kind === 'wish' && CY.levelDay.around(L, x.p, V.dayOf(L)[0] + V.rules().live.first_call, r)) || (x.kind === 'task' && L.meters[x.m].type === 'count' && !V.isPhone(L, L.meters[x.m].from))).sort((a, b) => a.at - b.at)[0];
    if (calls) calls.at = Math.min(calls.at, between(T.first));
    if (L.care) careStart(L, r); if (L.infant) r.infant = CY.levelInfant.start(L);
    r.well = CY.levelWell.start(L, s); if (L.ills) { Object.assign(r, CY.levelIll.start(L, s)); r.up = r.up || 0; CY.levelIll.step(L, r, V.rules().live.day[0]); }
    r.plan = plan.sort((a, b) => a.at - b.at); r.pep = V.pepTop(L, s); CY.levelFatigue.start(L, r, V.rules().live.day[0]); CY.levelChores.start(L, r, V.rules().live.day[0]); CY.levelWell.first(r); CY.levelMind.start(L, r, V.rules().live.day[0]);
    return r;
  };

  /* 红线：漏一次加一；有人顶上就先消掉最早的一件，没有就留着抵下一件 */
  const worse = (L, r, m, n) => { if (CY.levelWork.is(L, m)) return CY.levelWork.lose(L, r, n, say); const old = r.meters[m]; r.meters[m] = Math.max(0, old + n); if (Math.floor(r.meters[m]) > Math.floor(old)) say(r, 'worse', { m }); else if (n > 0) say(r, 'slip', { m }); };
  const give = (L, r, m, n) => {
    if (CY.levelWork.is(L, m)) return CY.levelWork.spare(L, r, n, say);
    if (L.meters[m].type === 'debt') { const k = Math.min(n, r.meters[m]); if (m === CY.levelChores.meter(L)) CY.levelChores.less(L, r, m, k); r.meters[m] -= k; n -= k; }
    else for (let at; n > 0 && (at = r.open.findIndex(o => o.m === m && !(r.cur && r.cur.item === o.id))) >= 0;) { r.open.splice(at, 1); n -= part(L, m); }
    if (n > 0) r.bank[m] = (r.bank[m] || 0) + n;
  };
  const apply = (L, r, o) => {
    plus(r.bond, o.bond); plus(r.near, o.miss, -1); plus(r.near, o.cost, -1);
    for (const m in o.add || {}) worse(L, r, m, o.add[m]);
    for (const m in o.sup || {}) { give(L, r, m, o.sup[m]); CY.levelWell.cooked(L, r, L.meters[m].from, o.sup[m]); }
    for (const [f, sign] of [['bond', 1], ['miss', -1], ['cost', -1]]) for (const k in o[f] || {}) CY.levelWell.shift(r, k, sign * o[f][k]);
    if (o.reset) r.reset.push(o.reset);
    if (o.cover) r.cover.push({ items: o.cover.items, until: abs(L, r.t) + o.cover.hours });
  };
  const surprise = id => V.rules().surprises.find(x => x.id === id);

  /* 此刻有多亲近：开周时的，和这几天处下来的，取高的那个 */
  const warmest = (L, r) => { const now = V.settle(L, r).state; return { ...now, people: Object.fromEntries(Object.keys(L.people).map(k => [k, Math.max(r.s.people[k], now.people[k])])) }; };
  const SPAWN = {
    task(L, r, x) {
      const M = L.meters[x.m], k = part(L, x.m); if (CY.levelWork.is(L, x.m)) { CY.levelWork.extra(L, r); return say(r, 'more', { m: x.m, line: seen(L, r, M, x.line) }); }
      if (M.from === CY.levelWell.cook(L) && CY.levelWays.laidUp(L, r, 'me')) { const c = V.clock(L, r.t), who = CY.levelWays.order(L, 'cook', c.day, c.hour, false, r).find(q => q !== 'me' && CY.levelDay.idleHands(L, r, q)); if (who) { CY.levelDay.turn(L, r, who, M.from); return say(r, 'cover', { act: M.from, who }); } if (CY.levelWays.order(L, 'cook', c.day, c.hour).length > 1 && abs(L, r.t) + 2 < abs(L, V.length(L))) { r.plan.push({ ...x, at: tOf(L, abs(L, r.t) + 1) }); return r.plan.sort((a, b) => a.at - b.at); } }   /* 你病着，这一顿家里别人做 */
      if (M.from in L.look.cast && (CY.levelTrips.out(r, M.from) || CY.levelTrips.withMe(L, r, M.from))) { const h = abs(L, r.t) + 1; if (h < abs(L, V.length(L)) - 1) { r.plan.push({ ...x, at: tOf(L, h) }); r.plan.sort((a, b) => a.at - b.at); } return; }   /* 人出门了，回来再说 */
      if (M.from === CY.levelWell.cook(L) && (r.well.cooked || r.open.some(o => isPan(L, o)) || (r.cur && r.cur.act === M.from))) return;   /* 正要做、刚做好的这一顿里就有，不另做一回 */
      if (r.bank[x.m] >= k) { r.bank[x.m] -= k; return; }
      const far = V.isPhone(L, M.from) && L.phone.by[x.line], h = V.isPhone(L, M.from) ? CY.levelDay.ring(L, abs(L, r.t) + 1, x.line, true) : 0; if (far && CY.levelDay.now(L, r, far) === 'here') { if (h < abs(L, V.length(L)) - 1) { r.plan.push({ ...x, at: tOf(L, h) }); r.plan.sort((a, b) => a.at - b.at); } return; }   /* 人就在你家，过一会儿再打 */
      if (M.type === 'debt') { r.meters[x.m] += k; say(r, 'more', { m: x.m, line: seen(L, r, M, x.line) }); return; }
      call(r, { kind: 'task', m: x.m, line: seen(L, r, M, x.line), act: M.from, ...(V.isPhone(L, M.from) ? (who => ({ who, mins: ringing(L, who, x.line) }))(L.phone.by[x.line] in L.look.cast || L.phone.by[x.line] in L.look.far ? L.phone.by[x.line] : V.contacts(L)[0]) : {}) }, V.rules().live.wait.task);
    },
    wish(L, r, x) {
      if (CY.levelVisit.is(L, x.p) && !x.far && !CY.levelVisit.here(r, x.p)) { const h = CY.levelVisit.next(r, x.p, abs(L, r.t) + CY.levelDay.doc().visit.margin); if (h !== null) { r.plan.push({ ...x, at: tOf(L, h + CY.levelDay.doc().visit.margin) }); r.plan.sort((a, b) => a.at - b.at); } return; }   /* 人还没到，等他来；这周不来了就算了 */
      if (!x.far && CY.levelTrips.leaving(r, x.p, abs(L, r.t))) { r.plan.push({ ...x, at: tOf(L, abs(L, r.t) + CY.levelDay.doc().outing.late_school + CY.levelDay.doc().outing.ready) }); r.plan.sort((a, b) => a.at - b.at); return; }   /* 正要送孩子出门，回来再说 */
      call(r, { kind: 'wish', p: x.p, line: x.far ? x.line : seen(L, r, L.people[x.p], x.line), act: x.p, ...(x.far ? { far: true } : {}) }, V.rules().live.wait.wish);
    },
    surprise(L, r, x) { call(r, { kind: 'surprise', s: x.id, act: '!' + x.id }, V.rules().live.wait.surprise); },
    /* 文字里在跟前的人要在家、醒着，说宝宝睡着了就要睡着；不是的话等一等，今天等不到就改天同一个钟点，再等不到才照样弹 */
    event(L, r, x) {
      const e = L.weeks[r.w].events[x.i], W = V.rules().live.card_wait, h = abs(L, r.t), fine = !(e.near || []).some(k => k in L.look.cast && !CY.levelDay.around(L, k, h, r)) && !(e.hush && CY.levelInfant.on(L, r) && !CY.levelInfant.asleep(r)); if (fine) return card(L, r, { kind: 'event', i: x.i });
      const day = Math.floor(h / 24), last = x.last || (e.hour ? day * 24 + e.hour[1] : h + W.most), again = at => { r.plan.push({ ...x, last, at: tOf(L, at) }); r.plan.sort((a, b) => a.at - b.at); }; if (h + W.step < last) return again(h + W.step);   /* const-ok 一天 24 小时 */
      if (e.hour && day < (e.weekday ? 4 : 6)) { delete x.last; r.plan.push({ kind: 'event', i: x.i, at: tOf(L, (day + 1) * 24 + e.hour[0]) }); return r.plan.sort((a, b) => a.at - b.at); } for (const k of e.near || []) CY.levelDay.stirred(r, k, h); card(L, r, { kind: 'event', i: x.i });   /* const-ok 周五，周日，一天 24 小时 */
    },
    night(L, r) { card(L, r, { kind: 'night' }); },
    guest(L, r) { card(L, r, { kind: 'guest' }); },
    quirk(L, r, x) { const q = L.quirks[x.i]; apply(L, r, q); r.me += q.me || 0; },
    net(L, r, x) {
      const n = L.net[x.i]; if (n.from === r.host || !V.net(L, warmest(L, r)).includes(x.i) || !CY.levelDay.free(L, r, n.from) || (n.to && !CY.levelDay.free(L, r, n.to))) return;
      if (n.to) r.near[n.to] = (r.near[n.to] || 0) + 1;
      apply(L, r, { sup: n.sup }); r.me += n.me || 0; r.did.push(x.i); if (n.pot) CY.levelWell.add(r, n.pot); const job = n.to || Object.keys(n.sup || {}).map(m => (L.meters[m] || {}).from).find(Boolean); if (job) CY.levelDay.turn(L, r, n.from, job); say(r, 'net', { i: x.i, from: n.from, to: n.to || null });
    },
    /* 撑不住了：手上的事放下，这段时间什么也做不了 */
    lost(L, r, x) { r.out = { until: x.at + V.rules().live.out, text: x.text }; r.cur = null; r.q = r.q.filter(o => o.sure); say(r, 'lost', { text: x.text }); },
  };
  const call = (r, o, wait) => { const life = between(wait); r.open.push(Object.assign(o, { id: ++r.uid, life, until: r.t + life })); say(r, 'call', { item: r.uid, act: o.act }); };
  /* 夜里在快进，等你决定的那会儿钟要跟着慢下来，想的时间和白天一样长 */
  /* 夜里没事时快进。有人起来了、宝宝哭了，钟回到白天的快慢；喊着你、你还没应的，再慢到这一声至少响 call 秒，来得及点 */
  V.stirring = (L, r) => { const c = V.clock(L, r.t); return c.fast && !c.away && (!!r.cur || upAtNight(L, r) || r.open.some(CY.levelDay.wakes) || CY.levelDay.stirs(L, r) !== null || CY.levelTrips.astir(L, r)); };
  const nightly = (L, r) => { if (!V.stirring(L, r)) return 1; const life = r.open.filter(o => CY.levelDay.wakes(o) && !(r.cur && r.cur.item === o.id)).reduce((m, o) => Math.min(m, o.life || Infinity), Infinity); return Math.min(drag(L, r), life / V.rules().live.call_night); };
  const drag = (L, r) => { const T = V.rules().live; return V.clock(L, r.t).fast ? T.fast / T.hour : 1; };
  /* 等你拿主意时，夜里的钟几乎停着：想的时间和白天一样长，钟只走 card_night 小时 */
  const still = (L, r) => { const T = V.rules().live; return V.clock(L, r.t).fast ? T.wait.card_night * T.fast / T.wait.card : 1; };
  const card = (L, r, o) => { const k = still(L, r), life = V.rules().live.wait.card * k; r.card = Object.assign(o, { life, k, until: r.t + life }); say(r, 'card', { of: o.kind }); };
  const CARDS = ['event', 'night', 'guest'];

  /* 有的章里，没应的喊声也记一条红线，写 of: calls */
  const unheard = L => Object.keys(L.meters).find(m => L.meters[m].of === 'calls');
  /* 喊你做全家这一顿的那一声。过了头先不记：别人接手做成了热的，就没有人将就；真吃了凉的，开饭时才记，见 level_well.js 的 eat */
  const isPan = (L, o) => o.act === CY.levelWell.cook(L) && o.from !== undefined;
  const unfed = (L, r, x) => (x.kind === 'care' ? careLate(L, r, { act: x.act }) : x.m && worse(L, r, x.m, part(L, x.m)));
  /* 锅里给躺着的人留了饭，等你端进去 */
  const bring = (L, r, k) => { const act = 'bring_' + k, h = CY.levelWell.doc().kitchen.bring_wait; if (r.open.some(o => o.act === act) || (r.cur && r.cur.act === act)) return; const until = tOf(L, abs(L, r.t) + h); r.open.push({ kind: 'bring', act, id: ++r.uid, life: until - r.t, until }); say(r, 'call', { item: r.uid, act }); };
  /* 没人应的事 */
  const gone = (L, r, o) => {
    if (o.kind === 'care' || o.kind === 'meal' || o.kind === 'chore' || isPan(L, o)) return;
    if (o.kind === 'ill' || o.kind === 'bring') return say(r, 'late', { act: o.act });
    if (o.help) return;   /* 夜里没叫醒你：别的大人去了，或者自己慢慢来，见 level_trips.js */
    if (o.kind === 'task') worse(L, r, o.m, part(L, o.m));
    else if (o.kind === 'wish') { say(r, 'missed', { p: o.p, ...(CY.levelDay.beside(L, r) === o.p && !o.far ? { near: true } : {}) }); const m = unheard(L); if (m) worse(L, r, m, V.rules().live.part); }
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

  /* ---------- 排好的事 ----------
     r.q 按先后排，每件有自己的编号 k；item 是它应的那声喊，sure 是答应了的，两样都没有就是自己安排的。
     at 是从周一零点数起的钟点，意思是不早于这时开始；没有 at 就接着前一件做 */
  const own = c => !c.item && !c.sure;
  /* 你亲手点的（mine）是强任务：开着自动，只有等不得的喊声能插到前面，做完接着做它；别的都等你排的做完，也不把它挤出清单 */
  const loose = q => own(q) && !(byAuto && q.mine);
  /* 从第 t 秒起，这件事最早什么时候能开始：没到排定的钟点、人在学校、有节律的关夜里补觉，都要等 */
  const ready = (L, r, c, t) => {
    if (c.at !== undefined) t = Math.max(t, tOf(L, c.at));
    if (!c.sure) t = CY.levelDay.open(L, r, c, t);   /* 等人回来、醒来；出门办事等到上班 */
    { const a = abs(L, t); if (own(c) && !c.tap && !CY.levelWays.deskAct(c.act) && CY.levelWays.desk(L, 'me', { day: Math.floor(a / 24), hour: a % 24 })) t = tOf(L, CY.levelWays.deskEnd(L, a)); }   /* 在家办公，自己排的事等歇下来；const-ok 一天 24 小时 */
    const x = week(L).find(q => t < q.end); const upNow = !!r.day && !!r.day.risen && !!x && r.t >= x.t && !c.who && !c.far;   /* 夜里自己起来了，清单照常往下做；电话还是等天亮 */
    return x && (x.away || (x.fast && !c.sure && !c.now && !upNow && (own(c) || c.hush))) ? x.end : t;
  };
  const free = r => Math.max(r.cur ? r.cur.until : r.t, r.out ? r.out.until : 0);
  /* 照现在这样排，每件几时开始、几时做完；late 是轮到时喊声已经过去了，over 是这周来不及做 */
  V.forecast = (L, r) => {
    const warm = Object.assign({}, r.begun); let t = CY.levelDay.napping(L, r) ? Math.max(free(r), tOf(L, r.day.lie.me.until)) : free(r);
    return r.q.map(c => {
      const start = ready(L, r, c, t), o = c.item && r.open.find(x => x.id === c.item), done = own(c) ? warm[c.act] || 0 : c.part || 0; if (done && own(c)) warm[c.act] = 0; const later = c.hush ? week(L).filter(q => q.fast && !q.away).reduce((s, q) => s + Math.max(0, Math.min(q.end, start) - Math.max(q.t, r.t)), 0) : 0;
      t = start + takes(L, r, c.act, o, start, c, 1 - done); if (own(c)) for (const q of week(L)) if (q.away && start < q.t && t > q.t) t += q.end - q.t; return { k: c.k, act: c.act, start, end: t, late: !!o && o.until + later <= start, over: start >= V.length(L) && !c.sure };
    });
  };
  /* ---------- 电话 ----------
     L.phone 写着哪件事是接电话、每句话是谁打来的；far 是住在别处、只在电话里的人。喊声和排着的事用 who 记住是谁 */
  V.isPhone = (L, act) => !!L.phone && L.phone.act === act;
  /* 和谁打电话大概几分钟：打出去的按中间算，打来的每回不一样，说好是急事的那句很短 */
  const talks = (L, who) => (L.phone.talk || {})[who] || [V.minutesOf(L, L.phone.act), V.minutesOf(L, L.phone.act)], five = n => Math.round(n / 5) * 5;   /* const-ok 五分钟一档 */
  V.talk = (L, who) => five((talks(L, who)[0] + talks(L, who)[1]) / 2); const ringing = (L, who, line) => (L.phone.brief || {})[line] || five(between(talks(L, who)));
  /* 这句话一般说几分钟，没写是哪句的按平常 */
  V.talkOf = (L, line) => (L.phone && line !== undefined && line !== null ? (L.phone.brief || {})[line] || V.talk(L, L.phone.by[line]) : V.minutesOf(L, L.phone ? L.phone.act : '', 0));
  V.contacts = L => (L.phone ? [...new Set(L.phone.by)].filter(k => k in L.look.cast || k in L.look.far) : []);
  /* 一件事在谁的头像里：做饭、洗碗、洗衣、打扫、晾衣都在「家务」一张卡里，其余跟着人；说不出是谁的都是你自己的，工作也是 */
  V.HOUSE = 'home';
  V.cardOf = (L, act, who) => {
    if (who) return who; const on = CY.levelWell.bringTo(act) || (L.care && L.care[act] ? L.care[act].on : (CY.levelIll.needOf(L, act) || { x: {} }).x.who) || (L.of || {})[act]; if (on in L.look.cast) return on;
    return act in L.look.cast ? act : V.rules().live.chores.includes(act) || ['home', 'cook'].includes(on) ? V.HOUSE : on ? act : 'me';
  };
  /* 能不能点。满了还能点喊声，条件是有一件自己安排的可以让出来 */
  /* 夜里你自己点的：办得成就此刻起来做，不等天亮；对方睡着就叫醒 TA。在电话那头、办事的地方没开门，还是等天亮。替你走的自动不为这些起夜 */
  let byAuto = false;
  const rousing = (L, r, act, item, who) => { const c = V.clock(L, r.t); if (byAuto || !c.fast || c.away || act === 'rest' || who || V.isPhone(L, act)) return false; const o = item && r.open.find(q => q.id === item); if ((o && o.far) || (act in L.people && CY.levelVisit.is(L, act))) return false; return CY.levelDay.open(L, r, { act, rouse: true }, r.t) <= r.t; };
  const claim = (L, r, act, item, who, lazy) => {
    if (r.over || r.out || V.clock(L, r.t).away || !(act in L.acts || (act[0] === '!' && surprise(act.slice(1))))) return null;
    const taken = [r.cur, ...r.q].filter(Boolean).map(o => o.item);
    if (item !== undefined && item !== null && (taken.includes(item) || !r.open.some(o => o.id === item && o.act === act))) return null;
    const hit = !(lazy && act in L.people) && r.open.filter(o => o.act === act && !taken.includes(o.id) && !CY.levelChores.busy(o) && !(lazy && CY.levelChores.is(o) && o.owner !== 'me') && (!who || o.who === who)).sort((a, b) => (b.owner === 'me') - (a.owner === 'me') || (b.kind === 'task') - (a.kind === 'task') || a.until - b.until)[0], id = item || (hit ? hit.id : null);
    { const o = id && r.open.find(q => q.id === id); if (o && CY.levelChores.is(o) && (o.by || !CY.levelChores.can(L, 'me', o.job))) return null; }   /* 别人正做着，或者这活你做不了 */
    if (!id && act === 'home' && CY.levelChores.on(L, r) && !(CY.levelChores.meter(L) && r.meters[CY.levelChores.meter(L)] > 0)) return null;   /* 屋里没有活等着 */
    if (!id && (act[0] === '!' || (L.care && L.care[act] && (byAuto || lazy || !CY.levelInfant.free(L, r, act))) || CY.levelIll.needOf(L, act))) return null;
    if (who && !V.contacts(L).includes(who)) return null;
    const c = V.clock(L, r.t); if (id && c.fast && !c.away && !CY.levelDay.wakes(r.open.find(o => o.id === id)) && !rousing(L, r, act, id, who)) return null;   /* 夜里别的事等天亮，除非你自己点了起来做 */
    if (CY.levelWell.bringTo(act) && !CY.levelWell.canBring(L, r, act)) return null; if (CY.levelWell.barred(L, r, act)) return null; if (!item && r.cur && r.cur.meal && r.cur.act === act) return null;   /* 这一顿正在做 */
    if (!id && act === CY.levelWell.cook(L) && r.well.pot >= 1) return null;   /* 锅里还有，先吃，不接着再做一顿 */
    if (L.me.gain[act] && c.fast && !r.day.risen && !rousing(L, r, act, id, who)) return null;   /* 夜里没人喊本来就在睡，不用再点歇着 */
    return inLine(L, r) < V.queueMax(L) || ((id || (!byAuto && !lazy)) && r.q.some(loose)) || (id && CY.levelDay.presses(L, r.open.find(o => o.id === id))) ? { id } : null;   /* 等不得的喊声，清单满了也接 */
  };
  /* 应了的那顿饭还没下锅：再点做饭，是把它提前，不另加一件 */
  const meant = (L, r, act) => (!r.over && !r.out && !V.clock(L, r.t).away && !CY.levelWell.barred(L, r, act) && act === CY.levelWell.cook(L) && r.q.find(q => q.act === act && q.meal)) || null;
  /* 这周再也等不到了：他不再来，或者那个地方不再开门 */
  V.tooLate = (L, r, act, who) => ready(L, r, { act, ...(who ? { who } : {}), ...(act in L.people && CY.levelDay.phoned(L, act) && !CY.levelVisit.here(r, act) ? { far: true } : {}) }, r.t) >= V.length(L);
  V.canOrder = (L, r, act, item, who, lazy) => { const got = claim(L, r, act, item, who, lazy); return got ? !!got.id || !!lazy || !V.tooLate(L, r, act, who) : !item && !lazy && !!meant(L, r, act); };
  /* 点了一件事：去陪某人、做一件活、歇着，或去应某一声喊。item 是喊声的编号，不给就应同一类里最急的。
     喊声排在自己安排的前面，满了就让最后一件自己安排的退回去；自己安排的放进最早够长的空处，没有就接在最后；给了 to 就放到那里，写法和 V.move 一样；who 是打给谁。
     应一声喊是插进来：手上那件是自己安排的，先放下，做到哪记着，应完回来接着做；wait 是做完手上的再去 */
  /* 一件事做到几成，按钟点算；had 是接着做之前已经有的 */
  V.doneOf = (L, c, t) => { const had = c.had || 0, a = abs(L, c.from), b = abs(L, c.until); return Math.min(1, had + (1 - had) * (b > a ? CY.levelFatigue.done(c.ramp, Math.max(0, Math.min(b - a, abs(L, t) - a)), b - a) : 1)); };   /* 刚上手的那一截走得慢 */
  /* 手上这件事此刻的快慢，1 是全速 */
  V.paceOf = (L, r) => (r.cur ? CY.levelFatigue.pace(r.cur.ramp, Math.max(0, abs(L, r.t) - abs(L, r.cur.from))) : 1);
  const leave = (L, r) => { const p = r.cur; r.begun = r.begun || {}; r.begun[p.act] = Math.min(V.rules().live.idle.keep, V.doneOf(L, p, r.t)); r.cur = null; return p; };
  /* top 是你点了别的：放下的排到最上面，做完那件就接着做它。应着的喊声也放得下：做到几成记在它自己身上，剩下的时限跟拿起来那时一样多 */
  const putBy = (L, r, top) => { const mine = own(r.cur) || r.cur.lazy, part = mine ? 0 : V.doneOf(L, r.cur, r.t), p = mine ? leave(L, r) : r.cur; r.cur = null; if (p.lazy) return; if (!mine) { p.part = part; const o = r.open.find(q => q.id === p.item); if (o) o.until = Math.max(o.until, r.t + (p.spare || 0)); } delete p.spare; delete p.tap; delete p.over; const j = r.q.findIndex(top ? q => !q.sure : own); delete p.from; delete p.until; delete p.ramp; delete p.had; delete p.full; p.held = true; r.q.splice(j < 0 ? r.q.length : j, 0, p); say(r, 'paused', { act: p.act }); };
  V.order = (L, r, act, item, to, who, wait, lazy) => {
    const atOnce = (!byAuto || rushing) && !wait && !lazy && !to;   /* 你点的，马上就做；自动排的、选了「做完手上的再去」的，照先后 */
    { const q = atOnce && item && r.q.find(o => o.item === item && o.act === act); if (q) { const was = q.hush; delete q.hush; if (grab(L, r, q)) return true; if (was) q.hush = was; } }   /* 已经排着等天亮的那一声，又点了它：现在就去 */
    { const q = !item && !lazy && !to && meant(L, r, act); if (q && atOnce && grab(L, r, q)) return true; if (q) { delete q.at; r.q = [...r.q.filter(o => o.sure), q, ...r.q.filter(o => o !== q && !o.sure)]; if (r.cur && own(r.cur)) putBy(L, r); next(L, r); return true; } }
    { const q = atOnce && !item && !r.open.some(o => o.act === act) && r.q.find(o => o.held && own(o) && o.act === act && (!who || o.who === who)); if (q && grab(L, r, q)) return true; }   /* 刚才放下的那件：接着做它，不另加 */
    const got = claim(L, r, act, item, who, lazy); if (!got) return false;
    const call = got.id && r.open.find(o => o.id === got.id), whom = V.isPhone(L, act) ? (call ? call.who : who || V.contacts(L)[0]) : null, up = !to && rousing(L, r, act, got.id, whom), c = { k: ++r.uid, act, item: got.id, ...(byAuto || lazy ? {} : { mine: true }), ...((!byAuto || (call && call.help)) && !lazy && !to && CY.levelDay.abed(L, r, act) ? { rouse: true } : {}), ...(up && !(call && CY.levelDay.wakes(call)) ? { now: true } : {}), ...(call && call.job ? { job: call.job } : {}), ...(call && (call.part || (isPan(L, call) && r.well.prep)) ? { part: call.part || r.well.prep } : {}), ...(whom ? { who: whom } : {}), ...(call && !CY.levelDay.wakes(call) && !up ? { hush: true } : {}), ...((call && call.far) || (act in L.people && CY.levelDay.phoned(L, act) && !CY.levelVisit.here(r, act)) ? { far: true } : {}), ...(call && call.from ? { meal: true, ...(call.from > abs(L, r.t) ? { at: call.from } : {}) } : {}) };
    const full = () => { while (inLine(L, r) > V.queueMax(L)) { const it = q => loose(q) && q !== c, k = r.q.findLastIndex(q => it(q) && !q.mine), j = k < 0 ? r.q.findLastIndex(it) : k; if (j < 0) return; say(r, 'bump', { act: r.q.splice(j, 1)[0].act }); } };
    const again = !c.item && !!r.cur && own(r.cur) && r.cur.act === act && (r.cur.who || null) === whom;   /* 手上正是这件，再点是再排一件 */
    if (atOnce && !again && grab(L, r, c)) { full(); return true; }   /* 早应了的做饭也是点了就下锅 */
    if (call && !wait && r.cur && own(r.cur) && !c.at && ready(L, r, c, r.t) <= r.t) putBy(L, r);   /* 那个人还没回来的，手上的接着做 */
    const i = r.q.findIndex(q => loose(q) || (!c.hush && ready(L, r, q, r.t) > r.t));   /* 夜里叫醒人的，排在等天亮的前面 */
    if (c.now) { const j = r.q.findIndex(q => ready(L, r, q, r.t) > r.t); r.q.splice(j < 0 ? r.q.length : j, 0, c); delete c.at; r.day.roused = true; }   /* 起来做的，排在等天亮的前面 */
    else if (c.at) { const j = V.forecast(L, r).findIndex(f => f.end > tOf(L, c.at)); r.q.splice(j < 0 ? r.q.length : j, 0, c); }   /* 早应了的做饭：到了钟点才下锅，前面放得下的先做 */
    else if (c.item) { r.q.splice(i < 0 ? r.q.length : i, 0, c); full(); }
    else {
      const F = V.forecast(L, r); let t = free(r), j = F.findIndex(f => { const s = ready(L, r, c, t); if (s + takes(L, r, act, null, s) <= f.start) return true; t = f.end; return false; });
      r.q.splice(j < 0 ? r.q.length : j, 0, c); full();
    }
    if ((to && !V.move(L, r, c.k, to)) || (own(c) && V.forecast(L, r).some(f => f.k === c.k && f.over))) { r.q = r.q.filter(q => q !== c); return r.cur === c; }
    next(L, r); return true;
  };
  /* 挪一件排好的：给 index 就换先后，接着前一件做；给 at 就放到那个钟点，离前一件不到 snap 小时就贴着它；两样都给，先后听 index。
     答应了的不能挪，也不能挪到它前面；喊声不能挪到它过去以后；这周做不完的不放。放不下返回 false，什么也不变 */
  V.move = (L, r, k, to) => {
    const c = r.q.find(q => q.k === k); if (!c || c.sure || r.over || r.out) return false;
    const T = V.rules().live.line, was = r.q, had = c.at, rest = was.filter(q => q !== c), low = rest.filter(q => q.sure).length, o = r.open.find(q => q.id === c.item), last = o ? o.until - T.margin : V.length(L);
    const put = (j, at) => { if (at === undefined) delete c.at; else c.at = at; r.q = [...rest.slice(0, j), c, ...rest.slice(j)]; return V.forecast(L, r)[j]; };
    let j, at;
    if (to.at === undefined) j = Math.max(low, Math.min(rest.length, to.index));
    else {
      r.q = rest; const F = V.forecast(L, r), t = ready(L, r, { act: c.act }, Math.max(r.t, Math.min(last, tOf(L, to.at)))); j = Math.max(low, to.index === undefined ? F.filter(f => (f.start + f.end) / 2 < t).length : Math.min(rest.length, to.index));   /* const-ok 过了那件的中点才算排在它后面 */
      if (abs(L, t) - abs(L, j ? F[j - 1].end : free(r)) >= T.snap - 1e-6) { at = Math.round(abs(L, t) / T.snap) * T.snap; if (o) at = Math.min(at, abs(L, last)); }   /* const-ok 浮点误差 */
    }
    let f = put(j, at); while (f.late && j > low) f = put(--j);
    if (f.over) { r.q = was; if (had === undefined) delete c.at; else c.at = had; return false; }
    next(L, r); return true;
  };
  /* 点排着的一件：现在就做它，手上的放下 */
  V.now = (L, r, k) => { const c = r.q.find(q => q.k === k); return !!c && grab(L, r, c); };
  /* ---------- 吃饭、睡觉、洗漱、空着自己找的事 ----------
     和别的事一样看得见、停得下。停下的吃饭和没睡够的觉列在清单上（V.needs），点了就去，见 V.self */
  V.canRise = (L, r) => !r.over && !r.out && !r.cur && !r.day.risen && V.clock(L, r.t).fast && !V.clock(L, r.t).away;
  V.rise = (L, r) => { if (!V.canRise(L, r)) return false; r.day.risen = abs(L, r.t); r.day.roused = true; next(L, r); return true; };
  /* 停下睡觉就是起来了，清单照常往下做；手上空了 day.yaml 的 risen 小时，就又去睡了。手上有事时去睡：自己的留到早上，应着的那声还在喊 */
  V.lie = (L, r) => { const c = r.cur; if (!V.clock(L, r.t).fast || V.clock(L, r.t).away || r.out || r.card || !(r.day.risen || c) || (c && (c.sure || c.fetch))) return false; if (c) { putBy(L, r, true); delete c.now; if (c.item) r.q = r.q.filter(q => q !== c); } delete r.day.risen; r.day.back = abs(L, r.t) + CY.levelDay.doc().again; return true; };
  const canLie = (L, r) => { const c = V.clock(L, r.t); return !r.over && !r.out && !r.card && !c.fast && !c.away && !(r.cur && (r.cur.sure || r.cur.fetch)) && !CY.levelDay.napping(L, r); };
  V.canNap = (L, r) => canLie(L, r) && CY.levelDay.owes(r) > 0;
  /* 白天歇着和补觉是一回事：还缺觉，歇着就是睡，睡掉多少还多少；不缺了才是醒着歇。n 是睡几小时，不给就照缺的 */
  V.nap = (L, r, n = CY.levelDay.owes(r)) => { if (!canLie(L, r) || !(n > 0)) return false; if (r.cur) putBy(L, r, true); if (r.day.eat) { CY.levelDay.leave(L, r); if (r.day.due) delete r.day.due.held; } CY.levelDay.nap(L, r, n); return true; };
  /* 睡着的这 n 小时也算歇过了 */
  V.rested = (L, r, n) => { if (r.n && r.n.rest !== undefined) r.n.rest += V.rules().live.part * n / (V.minutesOf(L, 'rest', V.rules().live.take) / 60); };   /* const-ok 一小时 60 分钟 */
  const sit = (L, r) => { const d = r.day; if (r.out || (!d.due && !d.eat) || V.clock(L, r.t).away || (r.cur && (r.cur.sure || r.cur.fetch))) return false; if (r.cur) putBy(L, r, true); CY.levelDay.getUp(L, r); if (d.due) { delete d.due.held; delete d.due.join; } return true; };
  /* 你做的这一顿还没走完的几步：做完就吃（table，at 是几点开饭），吃完碗归你就洗（dishes） */
  const meal = (L, r, eating) => {
    const w = r.well, pan = !!r.cur && !!r.cur.meal, C = CY.levelChores, n = CY.levelWell.toEat(L, r, abs(L, r.t)), out = [];
    if (!eating && (pan || (w.fresh && w.pot >= 1))) out.push({ what: 'table', pan, at: pan || w.table || !Number.isFinite(n) ? null : (abs(L, r.t) + n) % 24 });   /* const-ok 一天 24 小时 */
    if (C.on(L, r) && C.owner(L, r, 'dishes') === 'me' && (pan || (w.chain && (out.length || eating || r.chores.sink)))) out.push({ what: 'dishes' }); return out;
  };
  /* 清单上属于你自己的几样：{ what, n }。夜里起来了就有「睡觉」；白天缺的觉还差几个小时；桌上的饭还剩几成 */
  V.needs = (L, r) => {
    if (r.over || r.out) return []; const D = CY.levelDay, c = V.clock(L, r.t), night = c.fast && !c.away, out = [], left = c.away || night ? null : D.plateLeft(L, r);
    if (left !== null) out.push({ what: 'eat', n: left, ...(r.day.due && r.day.due.join ? { join: true } : {}) });
    if (!night && !c.away) out.push(...meal(L, r, left !== null || !!r.day.eat)); if (night && r.cur) out.push({ what: 'sleep', n: 0 }); else if (!night && !c.away && D.owes(r) && !D.napping(L, r) && c.hour < D.doc().catch.last) out.push({ what: 'sleep', n: D.owes(r) }); return out;
  };
  V.self = (L, r, what) => (what === 'eat' ? sit(L, r) : V.clock(L, r.t).fast ? V.lie(L, r) : V.nap(L, r));
  /* 不补了、不吃了 */
  V.forgo = (L, r, what) => { const d = r.day; if (V.clock(L, r.t).fast) return false; if (what === 'eat') { d.due = d.eat = null; return true; } d.owe = 0; d.nope = Math.floor(d.h / 24); return true; };   /* const-ok 一天 24 小时 */
  /* 此刻没有排、自己在做的那一样；停不下的（出门、累倒）不在里面 */
  V.doing = (L, r) => { const w = CY.levelDay.now(L, r, 'me'); return r.cur || r.card ? null : ['sleep', 'woken', 'nap', 'eat', 'wash', 'tobed'].includes(w) ? w : V.idling(L, r) ? 'idle' : null; };
  V.stop = (L, r) => {
    const D = CY.levelDay, w = V.doing(L, r); if (!w && r.day.risen && !r.cur && !r.over) return V.lie(L, r); if (!w || r.over) return false; if (w === 'sleep' || w === 'woken') return V.rise(L, r);
    if (w === 'nap') { D.getUp(L, r); V.forgo(L, r, 'sleep'); } else if (w === 'eat') { D.leave(L, r); r.still = true; r.quiet = 0; } else if (w === 'idle') { r.still = true; r.quiet = 0; } else D.skip(L, r); next(L, r); return true;
  };
  V.goOn = r => { delete r.still; };
  /* 放下一件，手上的或排着的，认编号 */
  V.cancel = (L, r, k) => { const c = [r.cur, ...r.q].find(q => q && q.k === k); if (!c || c.sure) return false; { const o = c.item && r.open.find(q => q.id === c.item), n = c === r.cur ? V.doneOf(L, c, r.t) : c.part || 0; if (o) { o.passed = true; if (n > 0 && n < 1) o.part = n; } }   /* 做到一半放下的，回头接着做 */ if (c === r.cur) { if (own(c)) leave(L, r); else r.cur = null; } else r.q = r.q.filter(q => q !== c); next(L, r); return true; };
  /* 快开饭了，这件不急的又赶不完：等吃完再去 */
  const left = (L, r, c, o) => V.hours(L, r, c.act, o) * (1 - (own(c) ? (r.begun && r.begun[c.act]) || 0 : c.part || 0));   /* 做到一半的，只算剩下的 */
  const waits = (L, r, c) => { const o = r.open.find(q => q.id === c.item); if (c.sure || c.meal || CY.levelDay.presses(L, o)) return false; if (CY.levelDay.eating(r) || CY.levelDay.due(r) || r.well.table) return true; const n = CY.levelWell.toEat(L, r, abs(L, r.t)), K = CY.levelWell.doc().kitchen; return (n < K.gather || (!!r.well.fresh && r.well.pot >= 1 && n <= K.early)) && left(L, r, c, o) > n + K.slack; };
  V.waits = waits;
  /* 一声喊此刻停没停着：夜里喊不醒人的等天亮（night），不急的等吃完饭（meal）。停着的，时限不往下走 */
  V.stands = (L, r, o) => {
    const c = V.clock(L, r.t); if (c.fast && !c.away && !CY.levelDay.wakes(o)) return 'night';
    return o.act !== CY.levelWell.cook(L) && !CY.levelDay.presses(L, o) && (CY.levelDay.eating(r) || CY.levelDay.due(r) || r.q.some(q => q.item === o.id && waits(L, r, q))) ? 'meal' : null;
  };
  const next = (L, r) => {
    if (r.out || r.cur) return; if (CY.levelDay.napping(L, r) || (r.t < V.length(L) && CY.levelChores.clearing(L, r, abs(L, r.t)))) { const c = r.q.find(q => (q.sure || CY.levelDay.presses(L, r.open.find(o => o.id === q.item))) && ready(L, r, q, r.t) <= r.t); if (c) begin(L, r, c); return; }   /* 补着觉、碗马上就要洗：只有等不得的才叫得动 */
    const soon = q => q.meal && ready(L, r, q, r.t) > r.t, can = q => !soon(q) && !waits(L, r, q);   /* 该吃饭了：先坐下吃，等着人的才先去 */
    const K = CY.levelWell.doc().kitchen, now = abs(L, r.t), pan = r.q.find(q => q.meal && soon(q) && q.at - now < K.start), of = q => r.open.find(o => o.id === q.item);
    let c = r.t >= V.length(L) ? r.q.find(o => o.sure) : r.q.find(q => q.meal && can(q)) || r.q.find((q, i) => can(q) && ready(L, r, q, r.t) <= r.t && r.q.slice(0, i).every(p => p.at === undefined || p.meal || p.at <= now || now + left(L, r, q, of(q)) <= p.at));   /* 还得等的先跳过，做下面做得了的；排定了钟点的，赶得回来才先做别的 */
    if (pan && c && !c.sure && !CY.levelDay.presses(L, of(c)) && now + left(L, r, c, of(c)) > pan.at + K.slack) { c = pan; delete c.at; }   /* 快该做饭了，这件又长：先把饭做了 */
    if (!c || ready(L, r, c, r.t) > r.t) return;
    begin(L, r, c);
  };
  /* 点了就做，吃着饭、睡着觉也一样：手上的先放下，做完回来接着吃、接着睡。答应了的和正在接送的放不下。对方睡着、没开门的，此刻做不成，返回 false，照旧排着 */
  const grab = (L, r, c) => {
    if (r.over || r.out || r.t >= V.length(L) || (r.cur && (r.cur.sure || r.cur.fetch))) return false;
    const c0 = { at: c.at, now: c.now, tap: c.tap, rouse: c.rouse }, k = V.clock(L, r.t), night = k.fast && !k.away; delete c.at; c.tap = true; if (CY.levelDay.abed(L, r, c.act)) c.rouse = true; if (night) c.now = !!c.now || (!!c.item && !c.hush) || rousing(L, r, c.act, c.item, c.who); if (!c.now) delete c.now;
    if (ready(L, r, c, r.t) > r.t) { for (const f in c0) if (c0[f] === undefined) delete c[f]; else c[f] = c0[f]; return false; }
    if (r.cur) putBy(L, r, true); if (!atDesk(L, r)) delete c.tap;   /* 坐班时点的，不因为该坐下又放回去 */
    if (night && c.now) r.day.roused = true; if (CY.levelDay.eating(r) || CY.levelDay.due(r) || r.well.table || r.day.eat) c.over = true; begin(L, r, c); return true;   /* 吃着饭时点的，不因为饭在桌上又放下；饭前就在做的，开饭照样先放一放 */
  };
  /* 人还没走到：画面每一步来说一声，这件事的开头和结尾往后挪，走到了才算开始。没有画面的时候当作一步就到 */
  V.onWay = (L, r, dt) => { const c = r.cur; if (!c || c.there || !(dt > 0)) return; const n = abs(L, r.t + dt) - abs(L, r.t), long = abs(L, c.until) - abs(L, c.from); c.from = tOf(L, abs(L, c.from) + n); c.until = tOf(L, abs(L, c.from) + long); };
  V.there = r => { if (r.cur) r.cur.there = true; };
  const begin = (L, r, c) => {
    if (c.act === 'rest' && !c.item && !c.sure) {   /* 歇着：夜里就是回去睡，白天缺觉就是补觉 */
      const was = r.q.indexOf(c), n = CY.levelDay.short(r), M = CY.levelDay.doc().catch, k = V.clock(L, r.t); if (was >= 0) r.q.splice(was, 1);
      if (k.fast && !k.away ? V.lie(L, r) : n > 0 && V.nap(L, r, Math.max(n, M.short))) return say(r, 'go', { act: c.act }); if (was >= 0) r.q.splice(was, 0, c);
    }
    delete c.there;
    delete r.still; const i = r.q.indexOf(c), call = r.open.find(x => x.id === c.item); if (i >= 0) r.q.splice(i, 1); if (call) c.spare = Math.max(0, call.until - r.t);
    const done = own(c) ? (r.begun && r.begun[c.act]) || 0 : c.part || 0, take = takes(L, r, c.act, r.open.find(x => x.id === c.item), r.t, c, 1 - done); delete c.part; if (done && own(c)) { r.begun[c.act] = 0; if (!c.held) say(r, 'warm', { act: c.act }); }
    if (c.fetch) CY.levelVisit.go(L, r, c.fetch); else if (c.sure && !c.out) CY.levelVisit.fetch(L, r, c.act);   /* 答应去接的，动身了才算接来 */
    { const k = CY.levelTrips.company(L, r, c); if (k.length) c.with = k; }
    delete c.at; delete c.held; r.cur = Object.assign(c, { from: r.t, until: r.t + take, ramp: CY.levelFatigue.ramp(L, r, c.act), ...(done ? { had: done, full: takes(L, r, c.act, null, r.t, c) } : {}) }); say(r, 'go', { act: c.act });
  };
  /* ---------- 没事的时候 ----------
     手上没事、没有抉择、白天在家，过了 after 秒，自己去做选好的那件事，比专门去做慢，是平常的 pace 倍；做满了照样算一次。
     做到一半去忙别的，做到哪都记着，回头接着做 */
  V.idleActs = L => Object.keys(L.acts).filter(a => (a in L.people ? (outOf(L)[a] !== 'visit') : !(L.care && L.care[a]) && (Object.values(L.meters).some(m => m.type === 'debt' && m.from === a) || (L.me.gain[a] && !Object.values(L.meters).some(m => m.from === a)))));
  /* 没挑过时按年纪：孩子先玩，大人先干活，老了先歇着 */
  const first = L => { const age = L.look.cast.me.age, F = V.rules().live.idle.first; return F.find(q => q.until === undefined || age < q.until).acts; };
  V.def = L => { const all = V.idleActs(L), mine = V.data && V.data.defs[L.id]; return all.includes(mine) ? mine : first(L).find(a => all.includes(a)) || all[0]; };
  /* 自己挑过的就一直做那件；没挑过、或者挑了「换着来」，就隔一阵换一样：按年纪那几样，和在家的人 */
  V.picked = L => { const mine = V.data && V.data.defs[L.id]; return V.idleActs(L).includes(mine) ? mine : null; };
  /* 挑了「什么都不做」：空着就空着；上班的钟点照样干活 */
  V.OFF = 'none'; V.idleOff = L => !!V.data && V.data.defs[L.id] === V.OFF;
  V.setDef = (L, a) => { if (a) V.data.defs[L.id] = a; else delete V.data.defs[L.id]; return V.save(); };
  /* 一条红线欠了几份：你的活按攒在手上的钟点算，别的就是条上写的 */
  const debt = (L, r, m) => (CY.levelWork.is(L, m) ? CY.levelWork.pieces(L, r) : r.meters[m]);
  const owed = (L, r) => { const all = V.idleActs(L), m = Object.keys(L.meters).filter(q => L.meters[q].type === 'debt' && all.includes(L.meters[q].from) && !(L.meters[q].from === CY.levelWell.cook(L) && r.well.pot >= 1) && (CY.levelWork.is(L, q) ? CY.levelWork.wants(L, r) : r.meters[q] >= L.meters[q].limit * V.rules().live.idle.due)).sort((a, b) => debt(L, r, b) / L.meters[b].limit - debt(L, r, a) / L.meters[a].limit)[0]; return m ? L.meters[m].from : null; };
  /* 小的身边没有别的大人，你就看着。看着不等于陪，不攒成一份 */
  const watching = (L, r) => { const m = !V.picked(L) && !owed(L, r) && CY.levelDay.minder(L, r); return m && !m.by && m.small in L.acts ? m.small : null; };
  const turns = (L, r) => {
    const all = V.idleActs(L), h = abs(L, r.t), W = CY.levelWell, due = owed(L, r); if (due) return due;   /* 欠得多的先还 */
    const small = watching(L, r); if (small) return small;
    if (V.tired(r) && all.includes('rest')) return 'rest';   /* 累了，空着就歇 */
    /* 小的有别人带着，你空着就不去抢 */
    const own_ = first(L).filter(a => all.includes(a) && !(a === W.cook(L) && (!W.mine(L) || r.well.pot >= 1 || W.toEat(L, r, h) > W.doc().kitchen.call))), mind = CY.levelDay.minder(L, r), folk = Object.keys(L.people).filter(k => all.includes(k) && !(mind && mind.by && mind.by !== 'me' && mind.small === k) && CY.levelDay.free(L, r, k) && CY.levelDay.around(L, k, h, r));
    const list = own_.flatMap((a, i) => (folk[i] ? [a, folk[i]] : [a])); if (!list.length) return V.def(L); return list[(Math.floor(h / CY.levelDay.doc().block) + V.clock(L, r.t).day) % list.length];
  };
  /* 谁白天出门几点到几点，写在 look.d3.out；visit 是不住在这里的 */
  const outOf = L => (L.look.d3 && L.look.d3.out) || {};
  /* [从, 到] 是平日不在的钟点；从比到大，是每天夜里回自己家 */
  V.isOut = (L, k, c) => { const o = outOf(L)[k]; return !!o && (o === 'visit' || (o[0] > o[1] ? c.hour >= o[0] || c.hour < o[1] : c.day < 5 && c.hour >= o[0] && c.hour < o[1])); };   /* const-ok 周一到周五 */
  const quiet = (L, r) => !r.over && !r.cur && !r.card && !r.out && !r.still && !CY.levelDay.eating(r) && !CY.levelDay.napping(L, r) && !CY.levelDay.late(L, r) && !CY.levelDay.bathing(L, r) && r.t < V.length(L) && !V.clock(L, r.t).fast;
  /* 正在给哪件事开头，没有就是 null */
  const atDesk = (L, r) => CY.levelWays.desk(L, 'me', V.clock(L, r.t)), owing = (L, r) => CY.levelWays.doc().desk_acts.find(a => a in L.acts && Object.keys(L.meters).some(m => L.meters[m].type === 'debt' && !CY.levelWork.is(L, m) && L.meters[m].from === a && r.meters[m] > 0)) || null;   /* 在家办公的钟点只做欠着的工作 */
  const chosen = (L, r) => { const a = V.picked(L); return a && a === CY.levelWell.cook(L) && r.well.pot >= 1 ? null : a; };   /* 锅里还有，就不接着做下一顿 */
  V.idling = (L, r) => (quiet(L, r) && r.quiet >= V.rules().live.idle.after ? (atDesk(L, r) ? owing(L, r) : V.idleOff(L) ? null : chosen(L, r) || turns(L, r)) : null);
  V.warmth = (L, r, a) => (r.begun && r.begun[a]) || 0;
  /* 手空着、昨夜缺觉，就自己去躺一会儿：没人喊你，不在上班，小的有人看，饭点、出门、上班之前睡得完，也不太晚。选了「什么都不做」的不去 */
  const dozes = (L, r, resting) => {
    const D = CY.levelDay, M = D.doc().catch, c = V.clock(L, r.t), h = abs(L, r.t); if (!canLie(L, r) || r.q.length || atDesk(L, r) || V.idleOff(L) || r.well.fresh || r.well.table || (!resting && c.hour >= M.last)) return 0;
    const n = Math.min(resting ? D.short(r) : D.owes(r), M.most, CY.levelWell.toEat(L, r, h) - CY.levelWell.doc().kitchen.slack, D.toBed(L, 'me', h)), m = D.minder(L, r);
    return n >= M.short && !(m && !m.by) && !r.open.some(o => !V.stands(L, r, o) && !CY.levelChores.is(o)) && !CY.levelWays.desk(L, 'me', V.clock(L, tOf(L, h + n))) ? n : 0;
  };
  const idleTick = (L, r, dt) => {
    r.quiet = quiet(L, r) ? (r.quiet || 0) + dt : 0; if (r.quiet >= V.rules().live.idle.after) { if (r.day.due && r.day.due.held && !r.day.due.join) { sit(L, r); return; } const n = dozes(L, r, V.idling(L, r) === 'rest'); if (n) { V.nap(L, r, n); return; } }   /* 手空了：没吃完的接着吃，缺的觉自己去补 */
    const a = V.idling(L, r); if (!a || V.isOut(L, a, V.clock(L, r.t)) || (!atDesk(L, r) && watching(L, r) === a)) return;
    const most = V.rules().live.idle.keep; r.begun = r.begun || {}; r.begun[a] = Math.min(most, (r.begun[a] || 0) + dt * (atDesk(L, r) ? CY.levelWays.doc().desk_pace : V.rules().live.idle.pace) / takes(L, r, a, null));
    /* 做满了，当场就算做成一件，不进排着的那一列；快开饭了、桌上等着人，就吃完再说。自己走过去坐坐的，挑没挑过都不算应了他喊的那一声 */
    if (r.begun[a] < most || CY.levelDay.due(r) || r.well.table || !V.canOrder(L, r, a, null, null, true)) return;
    /* 累了，空着做的也会做坏：做到的退回去一截，接着做，一件只坏一回 */
    if (CY.levelFatigue.slips(L, r, { act: a, slip: r.spoilt === a })) { r.spoilt = a; r.begun[a] = Math.max(0, most - CY.levelFatigue.doc().redo); return say(r, 'botch', { act: a }); } delete r.spoilt; r.begun[a] = 0;
    r.cur = { k: ++r.uid, act: a, item: a in L.people ? null : claim(L, r, a, null, null, true).id, lazy: true, from: r.t, until: r.t, ...(V.isPhone(L, a) ? { who: V.contacts(L)[0] } : {}) }; finish(L, r);
  };
  /* ---------- 写给玩家看的几样 ---------- */
  /* 日历上本来就知道的事：写了日子的约，钟点固定的照护，这周起不来的几段。喊声、小意外、来客和没写日子的抉择不透露 */
  V.marks = (L, r) => {
    const T = V.rules().live, out = [];
    for (const x of r.plan) { if (x.kind === 'event' && L.weeks[r.w].events[x.i].slot !== undefined) out.push({ kind: 'date', t: x.at }); if (x.kind === 'lost') out.push({ kind: 'lost', t: x.at, end: x.at + T.out }); }
    if (r.out) out.push({ kind: 'lost', t: r.out.until - T.out, end: r.out.until });
    for (const k in L.care || {}) for (let d = 0; d < 7 && L.care[k].at; d++) for (const h of L.care[k].at) { const t = tOf(L, d * 24 + h); if (t > r.t && !(r.open.some(o => o.act === k) && d * 24 + h - abs(L, r.t) < T.care.jitter_at[1])) out.push({ kind: 'care', act: k, t }); }   /* const-ok 日历 */
    return out;
  };
  /* 一条红线走到哪了。hot 是只剩最后一格；left 是还能漏几次、再欠几件。带 by 的 streak 是某个人的一条线，画在那个人身上，这里不画。
     V.barsOf 是一个人的两条线，身体和心情：0 就是见底，1 是满。身体看两样，精力（累、困、饿）和健康（病、伤、年纪、吃得好不好），哪样低就是哪样：两样里有一样见底，人就倒下 */
  const of = (v, low) => Math.max(0, Math.min(1, (v - low) / (1 - low)));
  /* 曲线上存的一点，换成条上的百分数 */
  V.barPoint = p => { const D = CY.levelWell.doc(); return [Math.min(of(p[0] / 100, D.out), p[2] === undefined ? 1 : of(p[2] / 100, V.rules().live.pep.floor)), of(p[1] / 100, D.out_mind)].map(v => Math.round(v * 100)); };   /* const-ok 百分数 */
  /* 失败时是谁的哪条见了底 */
  V.emptied = (L, e) => { const m = L.meters[e.fail], line = m ? m.by : e.fail, who = m ? m.of : e.who; return line ? { who, what: { worn: 'body', well: 'body', mind: 'mind' }[line] } : { meter: e.fail }; };
  /* 身体里的两样各剩多少；很小的孩子和来串门的没有精力这一样 */
  V.bodyOf = (r, k) => { const p = r.well.p[k], e = CY.levelFatigue.energyOf(r, k); return p && { health: of(p.body, CY.levelWell.doc().out), ...(Number.isFinite(e) ? { energy: of(e, V.rules().live.pep.floor) } : {}) }; };
  V.barsOf = (L, r, k) => { const b = V.bodyOf(r, k); return b && [Math.min(...Object.values(b)), of(r.well.p[k].mind, CY.levelWell.doc().out_mind)]; };
  /* 条上写的名字，满是好的那种说法；没写的旧章用原来的 */
  V.good = (L, m) => V.text(L, `meters.${m}.${L.meters[m].good ? 'good' : 'name'}`);
  V.showing = (L, r) => Object.keys(L.meters).filter(m => !L.meters[m].by);
  V.risk = (L, r, m, z) => {
    const H = V.rules().live.hot; if (L.meters[m].type === 'risk') return { type: 'risk', n: r.meters[m], limit: L.meters[m].limit, hot: CY.levelIll.warned(L, r, m) };
    const M = L.meters[m], streak = M.type === 'streak', n = streak ? r.s.meters[m] : r.meters[m], step = M.from ? part(L, m) : L.care || M.of === 'calls' ? V.rules().live.part : 1;
    if (streak) return { type: M.type, n, limit: M.limit, hot: r.t >= V.length(L) * V.rules().live.streak_warn && (z || V.settle(L, r)).state.meters[m] >= M.limit };
    const x = { type: M.type, n, limit: M.limit, hot: 1 - n / M.limit <= H }, tiny = 1e-6;   /* const-ok 浮点误差 */
    x.left = Math.max(0, Math.ceil((M.limit - n) / step - tiny)); return x;
  };
  const finish = (L, r) => {
    if (!r.cur.fetch && !r.cur.lazy && CY.levelFatigue.slips(L, r, r.cur)) { const c = r.cur; c.slip = true; c.from = r.t; c.until = r.t + takes(L, r, c.act, null, r.t, c, CY.levelFatigue.doc().redo); delete c.had; delete c.full; return say(r, 'botch', { act: c.act }); }   /* 累了，做坏了，得补一遍 */
    const c = r.cur, at = r.open.findIndex(o => o.id === c.item), o = at >= 0 ? r.open.splice(at, 1)[0] : null; r.cur = null;
    if (c.fetch) { CY.levelVisit.arrive(L, r, c.fetch); return say(r, c.fetch === 'in' ? 'fetched' : 'took', { who: c.act }); }
    if (c.act[0] === '!') { r.me += surprise(c.act.slice(1)).ok || 0; say(r, 'done', { act: c.act }); return; }
    if (r.tally && c.act in r.tally) r.tally[c.act].you++;
    if (CY.levelInfant.on(L, r) && CY.levelInfant.mine(c.act)) { CY.levelInfant.done(L, r, c.act, 'you', c.also); if (c.slept) say(r, 'slept', {}); }
    if (CY.levelChores.is(o)) CY.levelChores.done(L, r, o, 'me', abs(L, r.t));
    if (CY.levelIll.needOf(L, c.act)) CY.levelIll.done(L, r, c.act, abs(L, r.t)); 
    const person = c.act in L.people, k = c.sure ? 1 : part(L, o && o.m); const whom = CY.levelWell.bringTo(c.act) || c.act, was = r.well.p[whom] && { ...r.well.p[whom] }; if (c.act in L.look.cast) CY.levelWell.visit(L, r, c.act, k); if (c.who) CY.levelWell.visit(L, r, c.who, k);
    if (person && c.lazy) { /* 空着时待在一起，彼此心里亮一点；他开口喊你，还得你去应 */ }
    else if (person && !o && !c.sure) { r.idle[c.act] = (r.idle[c.act] || 0) + k; if (r.idle[c.act] <= V.rules().live.idle_cap) r.n[c.act] += k; }
    else r.n[c.act] += k;
    if (!(person && c.lazy)) for (const m in L.meters) if (L.meters[m].from === c.act && !CY.levelWork.is(L, m) && !(o && o.m === m) && !(L.meters[m].whole && k < 1)) give(L, r, m, k);
    CY.levelWell.did(L, r, c.act, o, c.lazy);
    if (c.act === CY.levelWell.cook(L) && (!o || isPan(L, o))) { const same = r.open.filter(q => q.kind === 'task' && q.act === c.act && !isPan(L, q)).map(q => q.id); if (same.length) { r.open = r.open.filter(q => !same.includes(q.id)); r.q = r.q.filter(q => !same.includes(q.item)); r.n[c.act] += k * same.length; } }   /* 还等着做的那一口，这一锅里一起有了 */
    const now = r.well.p[whom];
    say(r, 'done', { act: c.act, ...(was ? { who: whom, mind: now.mind - was.mind, food: now.food - was.food } : {}) });
  };
  V.askHelp = (L, r) => { if (!V.canHelp(L, r)) return false; r.help = true; r.aided = abs(L, r.t) + V.rules().live.help; apply(L, r, L.help); r.me -= L.help.me || 0; if (L.help.trip) CY.levelTrips.arrange(L, r, L.help.trip); say(r, 'help', {}); return true; };
  /* ---------- 自动 ----------
     开着的时候替玩家走，刚刚够过这一周。平时松着：喊声只应 takes 那么多，没人喊就让人空着；哪条红线到了上限的 edge，或者谁的身体到了 body，
     就紧起来：先应最急的那一声，没人喊就看谁缺得厉害、欠得多，都没有就歇着。玩家自己排的先做，排着东西就不插手。
     抉择先留给玩家，过了 pick 还没选才替着选：松着选第一个，紧着选这一周结束时大家都好一点的那个 */
  /* 照现在这样过完，自己会不会垮，留 spare 的余地 */
  const sinking = (L, r) => { const m = Object.keys(L.meters).find(q => L.meters[q].type === 'streak' && L.meters[q].of === 'me'); return !!m && V.settle(L, r).state.me <= L.meters[m].at + V.rules().live.auto.spare; };
  const tense = (L, r) => {
    const A = V.rules().live.auto, own = k => k === 'me' || k in L.people;
    return V.tired(r) || Object.keys(L.meters).some(m => L.meters[m].type !== 'streak' && debt(L, r, m) >= L.meters[m].limit * A.edge) || sinking(L, r) || Object.keys(r.well.p).some(k => own(k) && r.well.p[k].body < A.body);
  };
  /* 松着的时候这一声应不应：按喊声的号码隔着应，同一声每次问答案都一样 */
  const takesIt = o => !!o.late || (o.id * V.rules().live.auto.stride) % 1 < V.rules().live.auto.takes;   /* 家务不会自己消失：拖过一轮的，不再跳过 */
  const worth = (L, r) => { const { state } = V.settle(L, r); return Object.values(state.people).reduce((a, b) => a + b, state.me) - Object.keys(state.meters).reduce((a, m) => a + state.meters[m] / L.meters[m].limit, 0) + Object.values(r.bond).reduce((a, b) => a + b, 0) * V.rules().live.part; };
  /* 选了 k 以后哪条红线就到头，或者只差一次：明知要误事，谁也不会答应 */
  const tried = (L, r, k) => { const q = JSON.parse(JSON.stringify(r)); V.choose(L, q, k); return q; }, ruins = (L, r, q) => Object.keys(L.meters).some(m => L.meters[m].type !== 'streak' && q.meters[m] > r.meters[m] && q.meters[m] + V.rules().live.part >= L.meters[m].limit);
  const best = (L, r) => V.options(L, r).filter(o => !o.off).map(o => { const q = tried(L, r, o.k); return { k: o.k, bad: ruins(L, r, q) ? 1 : 0, n: worth(L, q) }; }).sort((a, b) => a.bad - b.bad || b.n - a.n)[0];
  /* 没人喊的时候该做什么，按先后 */
  const wants = (L, r) => {
    const A = V.rules().live.auto, W = CY.levelWell, c = V.clock(L, r.t), z = V.settle(L, r).state, out = [], here = k => k in L.acts && !V.isOut(L, k, c) && CY.levelDay.around(L, k, abs(L, r.t), r) && !CY.levelTrips.leaving(r, k, abs(L, r.t)), rest = Object.keys(L.me.gain).filter(a => r.n[a] < L.me.gain[a] * Math.min(1, (c.day + 1) / 7)).sort((a, b) => r.n[a] / L.me.gain[a] - r.n[b] / L.me.gain[b]);   /* const-ok 一周七天 */
    if (V.tired(r)) out.push(...Object.keys(L.me.gain).filter(a => a === 'rest'));
    out.push(...Object.keys(L.meters).filter(m => L.meters[m].type === 'debt' && debt(L, r, m) >= L.meters[m].limit * A.edge).map(m => L.meters[m].from));   /* 欠到边上的先还，到头就失败 */
    if (z.me <= A.me && c.hour >= A.rest) out.push(...rest);
    const owe = Object.keys(L.meters).filter(m => L.meters[m].type === 'debt' && debt(L, r, m) > 0).sort((a, b) => debt(L, r, b) / L.meters[b].limit - debt(L, r, a) / L.meters[a].limit).map(m => L.meters[m].from);
    const folk = Object.keys(L.people).filter(k => here(k)).sort((a, b) => r.well.p[a].company - r.well.p[b].company);
    out.push(...Object.keys(r.well.p).filter(k => r.well.p[k].food < A.hungry).map(k => 'bring_' + k), ...folk.filter(k => r.well.p[k].company < A.lonely), ...owe);
    if (r.well.pot < 1 && W.mine(L) && W.toEat(L, r, abs(L, r.t)) <= W.doc().kitchen.call) out.push(W.cook(L)); if (CY.levelWork.backlog(L, r, 'me') > 0 && !c.away) out.push(...Object.keys(L.acts).filter(a => CY.levelWork.does(L, 'me', a)));
    out.push(...(c.hour >= A.rest ? rest : []), ...folk.filter(k => r.n[k] < L.people[k].up && (r.idle[k] || 0) < V.rules().live.idle_cap)); return out;
  };
  /* 一样事连着做有个头，睡前做不完的活留到明天；眼看哪条红线要到头才破例 */
  const sane = (L, r, act, o) => {
    if ((o && !['task', 'wish'].includes(o.kind)) || (act in L.people && !o)) return true; const near = Object.keys(L.meters).some(m => L.meters[m].from === act && L.meters[m].type !== 'streak' && debt(L, r, m) + 2 * V.rules().live.part >= L.meters[m].limit);   /* const-ok 只差两次 */
    const A = V.rules().live.auto, h = abs(L, r.t), n = V.hours(L, r, act, o), log = r.day.log.me, of = q => q && q[1] === 'do:' + act, last = log[log.length - 1], since = of(last) ? last : last && h - last[0] < CY.levelDay.doc().note && of(log[log.length - 2]) ? log[log.length - 2] : null, run = since ? h - since[0] : 0,   /* 中间只空了几分钟的，算没断 */
      most = act === 'rest' ? A.most.rest : near ? A.most.near : A.most.other;
    return !(run > 0 && run + n > most) && (V.resting(L, act) || V.clock(L, r.t).fast || n <= CY.levelDay.toBed(L, 'me', h) + (near ? A.most.up : 0));
  };
  V.auto = (L, r) => { byAuto = true; try { return steer(L, r); } finally { byAuto = false; } };
  /* 手上有事的时候，自动只管两样：等不得的喊声（宝宝、病人、夜里喊人扶的）马上去，手上的先放着；该谁做的饭先应下来，排在清单里。别的都等手空 */
  let rushing = false;
  const meanwhile = (L, r) => {
    const P = o => CY.levelDay.presses(L, o), c = r.cur, on = c && r.open.find(o => o.id === c.item), all = [...r.open].sort((a, b) => a.until - b.until).filter(o => (!!o.late || takesIt(o) || tense(L, r)) && V.canOrder(L, r, o.act, o.id) && sane(L, r, o.act, o));
    if (!(c && (c.sure || c.fetch || P(on)))) { const o = all.find(P); if (o) { rushing = true; try { V.order(L, r, o.act, o.id); } finally { rushing = false; } return; } }
    const pan = all.find(o => isPan(L, o)); if (pan) V.order(L, r, pan.act, pan.id, null, null, true);
  };
  const steer = (L, r) => {
    if (r.over) return; const c = r.card;
    if (c && (c.until - r.t) / c.life <= 1 - V.rules().live.auto.pick) { const at = V.options(L, r).find(q => !q.off), o = tense(L, r) || (at && ruins(L, r, tried(L, r, at.k))) ? best(L, r) : at; if (o) V.choose(L, r, o.k); }
    if (r.out) return; if (r.cur || r.q.some(q => ready(L, r, q, r.t) <= r.t)) return meanwhile(L, r); if (CY.levelDay.napping(L, r) && !r.open.some(o => CY.levelDay.presses(L, o))) return; const hard = tense(L, r); if (V.canHelp(L, r) && Object.keys(L.meters).some(m => V.risk(L, r, m).hot)) V.askHelp(L, r);
    const spent = v => r.pep < v && !V.clock(L, r.t).fast && !CY.levelDay.eating(r) && (V.canNap(L, r) || V.canOrder(L, r, 'rest')), lie = () => { if (!V.nap(L, r)) V.order(L, r, 'rest'); }; if ('rest' in L.acts && spent(V.rules().live.auto.spent)) { lie(); return; }   /* 快见底了，喊声也先放一放 */
    const call = [...r.open].sort((a, b) => a.until - b.until).find(o => (hard || takesIt(o)) && !(o.act in L.people && CY.levelTrips.leaving(r, o.act, abs(L, r.t))) && !(CY.levelChores.is(o) && o.owner !== 'me') && V.canOrder(L, r, o.act, o.id) && sane(L, r, o.act, o)); if (call && CY.levelDay.eating(r) && V.leftOf(L, r, call).h > V.rules().live.countdown.warn) return; if (call) { V.order(L, r, call.act, call.id); return; }
    if ('rest' in L.acts && !atDesk(L, r) && spent(V.rules().live.auto.weary) && !CY.levelDay.bathing(L, r)) { lie(); return; }
    if (!hard || atDesk(L, r) || V.clock(L, r.t).fast || CY.levelDay.eating(r) || CY.levelDay.bathing(L, r)) return; const a = wants(L, r).find(q => q in L.acts && V.canOrder(L, r, q) && sane(L, r, q) && CY.levelDay.before(L, r, V.hours(L, r, q))); if (a) V.order(L, r, a);
  };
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
      for (const k in o.later || {}) CY.levelVisit.cancel(L, r, k);
      if (o.trip) CY.levelTrips.arrange(L, r, o.trip);
      if (o.act) { r.q.unshift({ k: ++r.uid, act: o.act, item: null, sure: true, ...(o.mins ? { mins: o.mins } : {}), ...(o.out ? { out: true } : {}) }); next(L, r); }   /* 答应了去，就一定去 */
    }
    say(r, 'chose', { of: c.kind, k });
    return true;
  };

  /* 如果这一周停在这里会怎样。界面拿它显示谁在走近、谁在走远 */
  V.settle = (L, r) => {
    const R = V.rules(), W = L.weeks[r.w], s = r.s, state = { people: {}, meters: { ...r.meters }, me: 0, helped: s.helped || (r.help && !!L.help.once), ...(r.ills ? CY.levelIll.carry(r) : {}), ...CY.levelWell.carry(r) }, delta = {}, weak = CY.levelWell.weak(L, r);
    for (const m in W.need) if (!L.meters[m].from) state.meters[m] += Math.max(0, W.need[m] - (r.bank[m] || 0));
    for (const k in L.people) { const p = L.people[k], c = r.n[k] + (r.bond[k] || 0); state.people[k] = s.people[k] + (c >= p.up ? 1 : c >= p.hold ? 0 : -1) + (r.near[k] || 0) - (weak.includes(k) ? 1 : 0); }
    let gain = 0; for (const k in L.me.gain) gain += Math.min(L.me.gain[k], r.n[k]);
    state.me = clamp(s.me - L.me.tire + Math.min(R.gain_cap, gain) + r.me - (r.up || 0) * R.live.care.awake - (weak.includes('me') ? 1 : 0));
    for (const m in L.meters) { delta[m] = state.meters[m] - s.meters[m]; if (L.meters[m].hurt && delta[m] > 0) state.people[L.meters[m].hurt] -= Math.min(R.hurt_cap, delta[m]); }
    for (const k in L.people) state.people[k] = clamp(state.people[k]);
    for (const m in L.meters) { const M = L.meters[m]; if (M.type === 'streak') { state.meters[m] = r.reset.includes(m) || (M.of === 'me' ? state.me : state.people[M.of]) > M.at ? 0 : s.meters[m] + 1; delta[m] = state.meters[m] - s.meters[m]; } }
    return { state, delta };
  };
  /* 一个人的一条线见了底。这一章为这件事写过结局的，就用那一段：streak 红线的 by 写着是谁的哪条线 */
  V.FALLS = ['worn', 'well', 'mind'];
  const fall = (L, r, line, who) => { const m = Object.keys(L.meters).find(q => L.meters[q].by === line && L.meters[q].of === who); over(L, r, m || line); if (!m) r.over.who = who; };
  const over = (L, r, fail) => { r.over = Object.assign(V.settle(L, r), { fail }); };
  /* 时间走 dt 秒。有事等你决定时走得慢；没决定完、答应的事没做完，这一周不结束 */
  V.tick = (L, r, dt) => {
    if (r.over) return;
    if (r.card) { const k = still(L, r), f = k / r.card.k; if (f !== 1) Object.assign(r.card, { until: r.t + (r.card.until - r.t) * f, life: r.card.life * f, k }); }   /* 等着的时候熄灯了、天亮了，剩下的时间跟着换算，占的钟点不变 */
    const t0 = r.t, h0 = abs(L, r.t), up = !r.card && upAtNight(L, r), was = up ? abs(L, r.t) : 0;
    /* 手上的事太短，几分钟的，钟就走慢一点，让人看得见；钟点和分钟数还是真的 */
    r.t += dt * Math.min(r.card ? V.rules().live.slow * r.card.k : nightly(L, r), r.cur ? (r.cur.full || r.cur.until - r.cur.from) / V.rules().live.least : CY.levelDay.eating(r) ? CY.levelDay.doc().meal.minutes / 60 * V.rules().live.hour / CY.levelDay.doc().meal.seconds : 1);   /* const-ok 一小时 60 分钟；吃饭也走慢一点，看得见一桌人 */
    if (up) r.up += abs(L, r.t) - was;
    for (const o of r.open) if (V.stands(L, r, o) === 'night') o.until += r.t - t0;   /* 夜里别的喊声停着，天亮接着等 */
    if (pepTick(L, r, h0)) return fall(L, r, 'worn', 'me');
    if (r.card && r.card.until <= r.t) unanswered(L, r);
    if (r.out && r.out.until <= r.t) r.out = null;
    const job = r.cur && r.open.find(o => o.id === r.cur.item), chore = !!job && ['chore', 'care', 'task'].includes(job.kind) && job.act !== CY.levelWell.cook(L) && !CY.levelDay.presses(L, job);   /* 家里的活也放得下，吃完接着做；等着人的、正说着话的不放 */
    if (r.cur && (own(r.cur) || (chore && CY.levelDay.due(r))) && ((CY.levelDay.due(r) && !r.cur.over) || r.q.some(q => q.meal && !(r.cur.mine && !q.mine) && ready(L, r, q, r.t) <= r.t))) putBy(L, r);   /* 开饭了，或者该下锅了：自己排的先放一放 */
    for (const o of r.open) if (V.stands(L, r, o) === 'meal') o.until += r.t - t0;   /* 吃饭的时候，不急的喊声停着，吃完再去 */
    if (r.cur && own(r.cur) && (V.clock(L, r.t).away || (atDesk(L, r) && !r.cur.tap && !CY.levelWays.deskAct(r.cur.act)))) putBy(L, r);   /* 到点出门或坐到桌前，手上的先放下 */
    { const met = r.open.filter(o => o.kind === 'wish' && !o.far && !(r.cur && r.cur.item === o.id) && (CY.levelTrips.withMe(L, r, o.p) || CY.levelVisit.trip(r, o.p))).map(o => o.id); if (met.length) { r.open = r.open.filter(o => !met.includes(o.id)); r.q = r.q.filter(c => !met.includes(c.item)); } }   /* 正和你一起在外面，想说的话路上就说了；去接人的，话先不说了。都不算你没应 */
    for (const o of r.open) if (o.kind === 'wish' && !o.far && !(r.cur && r.cur.item === o.id) && CY.levelDay.left(L, r, o.p, abs(L, r.t))) o.until = Math.min(o.until, r.t);   /* 人走了，话也带走了 */
    if (r.cur && r.cur.until <= r.t) finish(L, r);
    for (const o of r.open.filter(o => o.until <= r.t && !(r.cur && r.cur.item === o.id))) { const held = o.act === CY.levelWell.cook(L) && r.cur && CY.levelDay.presses(L, r.open.find(q => q.id === r.cur.item)); if (isPan(L, o)) { const q = r.q.find(c => c.item === o.id), part = (q && q.part) || o.part; if (part) r.well.prep = part;   /* 没做完的，下一顿接着用 */ if (!held) r.well.miss = { id: r.well.ask, kind: o.kind, act: o.act, ...(o.m ? { m: o.m } : {}) }; } else if (o.kind === 'care' && careLate(L, r, o)) continue; else if (o.kind === 'chore' && r.t < V.length(L)) { CY.levelChores.lapse(L, r, o, say); continue; }   /* 抱着孩子、守着病人，没做成这顿饭，不算你没应 */
      r.open.splice(r.open.indexOf(o), 1); r.q = r.q.filter(c => c.item !== o.id); gone(L, r, o); }
    for (let i = 0; i < r.plan.length && r.plan[i].at <= r.t;) { if (CARDS.includes(r.plan[i].kind) && r.card) { i++; continue; } const x = r.plan.splice(i, 1)[0]; SPAWN[x.kind](L, r, x); }
    if (L.care && r.t < V.length(L)) careTick(L, r);
    if (r.ills && r.t < V.length(L)) illTick(L, r);
    if (r.t < V.length(L)) { CY.levelChores.tick(L, r, abs(L, r.t), { say }); const o = V.clock(L, r.t).away ? null : CY.levelChores.after(L, r), at = r.q.findIndex(q => !q.sure); if (o) r.q.splice(at < 0 ? r.q.length : at, 0, { k: ++r.uid, act: o.act, item: o.id, job: o.job, hush: true, ...(o.part ? { part: o.part } : {}) }); }   /* 做饭、吃饭、洗碗是一套：你做的饭，碗又归你，吃完接着洗 */
    for (const o of r.open.filter(q => q.kind === 'bring' && !(r.cur && r.cur.item === q.id) && !CY.levelWell.canBring(L, r, q.act))) { r.open.splice(r.open.indexOf(o), 1); r.q = r.q.filter(c => c.item !== o.id); }   /* 留的那一份没有了，就不喊了 */
    const down = CY.levelWell.tick(L, r, abs(L, r.t), { say, ring, unfed, bring }); if (down) return fall(L, r, down.of, down.who);
    CY.levelDay.tick(L, r, say); CY.levelWork.tick(L, r, say); CY.levelMind.tick(L, r); next(L, r); idleTick(L, r, dt);
    const full = Object.keys(L.meters).find(m => L.meters[m].type !== 'streak' && r.meters[m] >= L.meters[m].limit);
    if (full) return over(L, r, full);
    if (r.t < V.length(L) || r.card || r.cur || r.plan.length || r.q.some(o => o.sure)) return;
    for (const o of r.open.splice(0)) gone(L, r, o);
    over(L, r, null); r.over.fail = Object.keys(L.meters).find(m => !L.meters[m].by && r.over.state.meters[m] >= L.meters[m].limit) || null;
  };
  /* ---------- 一章一个的独有时刻 ----------
     最后一周过完、照片贴上之前的一小段，写在 L.moment，一行一拍；没有输赢，也不进存档。m 是走到哪了：
     i 第几拍，t 这一拍过了几真实秒，say 是点了之后换上的那句（yes、late、early），at 是换上时的 t */
  V.moment = L => (L.moment && L.moment.length ? { i: 0, t: 0, say: null, at: 0, over: false } : null);
  V.momentTick = (L, m, dt) => {
    if (m.over) return; const D = V.rules().moment, b = L.moment[m.i], stay = b.stay || D.stay; m.t += dt;
    if (m.say === 'early' && m.t - m.at >= D.stay / 2) m.say = null;   /* const-ok 提醒一句，停一半的时间 */
    const done = m.say === 'yes' || m.say === 'late' ? m.t - m.at >= stay : !b.label && m.t >= stay;
    if (done) { if (m.i === L.moment.length - 1) m.over = true; else Object.assign(m, { i: m.i + 1, t: 0, say: null, at: 0 }); }
    else if (b.label && m.say !== 'yes' && m.say !== 'late' && m.t >= (b.ready || 0) + D.wait) Object.assign(m, { say: 'late', at: m.t });
  };
  V.momentTap = (L, m) => { const b = L.moment[m.i]; if (m.over || !b.label || m.say === 'yes' || m.say === 'late') return false; Object.assign(m, { say: m.t < (b.ready || 0) ? 'early' : 'yes', at: m.t }); return m.say === 'yes'; };

  /* 做到的小事：条件写在 YAML 的 if 里，几条都满足才算 */
  V.badges = (L, s, days) => L.badges.filter(b => {
    const c = b.if;
    return (c.meter_zero === undefined || s.meters[c.meter_zero] === 0) && Object.keys(c.meter_max || {}).every(k => s.meters[k] <= c.meter_max[k]) && (c.me_min === undefined || s.me >= c.me_min)
      && Object.keys(c.person_min || {}).every(k => s.people[k] >= c.person_min[k]) && (!c.helped || days.some(d => d.help))
      && (!c.acts_each || c.acts_each.every(a => days.some(d => d.n[a] > 0))) && (!c.act_every_week || days.every(d => d.n[c.act_every_week] > 0)) && (!c.choice || [].concat(c.choice[2]).includes(days[c.choice[0]].choice[c.choice[1]]));
  });

  /* ---------- 存档：world/<世界>/levels.yaml ----------
     live 里每关记到了第几周、开周时的局面、过完的每周做了什么，还有正在过的这一周；defs 是每关没事的时候做什么；said 是只说一次的话说过没有 */
  const file = () => G.wpath('levels.yaml');
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  /* 每一站那一周留下的几件事，坏了的只丢那一条 */
  const pairOf = x => (Array.isArray(x) && typeof x[0] === 'string' && x[1] > 0 ? [x[0], x[1]] : undefined);
  const goodTold = x => { const out = {}; for (const n in obj(x)) { const q = obj(x[n]); if (V.nodes()[n] && ['up', 'sleep', 'cold', 'meals', 'near'].every(k => q[k] >= 0)) out[n] = { ...q, whom: pairOf(q.whom), with: pairOf(q.with), life: obj(q.life) }; } return out; };
  /* 没有 life 的旧存档：相册里过完的算过完了 */
  const goodLife = (x, pics) => {
    const o = obj(x), out = { seen: obj(o.seen), bonds: {}, did: obj(o.did), told: goodTold(o.told) }; for (const q of qsOf()) if (q.options.includes(o[q.id])) out[q.id] = o[q.id];
    out.ways = {}; for (const id in obj(o.ways)) if (V.path().includes(id)) out.ways[id] = { ...obj(o.ways[id]) };
    for (const p in obj(o.bonds)) if (Number.isFinite(o.bonds[p])) out.bonds[p] = o.bonds[p];
    const T = V.nodes();
    if (!x) for (const e of Object.values(pics)) if (e && !e.fail && V.path().includes(e.level)) out.seen[e.level] = 'done';
    /* 早先有两根枝的存档：一个人过的那根枝上走过的章，算在现在的路上 */
    const now = n => (T[n] ? n : String(n).replace(/_1$/, '')); for (const n in out.seen) if (!T[n]) { if (T[now(n)] && !out.seen[now(n)]) out.seen[now(n)] = out.seen[n]; delete out.seen[n]; }
    out.last = T[now(o.last)] ? now(o.last) : Object.keys(T).filter(n => out.seen[n]).sort((a, b) => T[b].age - T[a].age)[0];
    if (T[o.at]) out.at = o.at; return out;
  };
  /* 这一版改过默认作息的章：早先停在半路的那一周，照当时的过法接着走，钟点和精力都不跳。来串门的钟点是这一版才记的，没有就是早先的 */
  const asWas = live => { const was = V.rules().ways.was || {}; for (const id in was) { const d = live[id], now = d && obj(d.now); if (d && d.now && !Array.isArray(obj(now.day).visits)) d.ways = { ...was[id], ...obj(d.ways) }; }
    const B = V.rules().ways.before || {}; for (const n in B) for (const id in B[n]) { const d = live[id]; if (d && d.now && !(d.rev >= +n)) d.ways = { ...B[n][id], ...obj(d.ways) }; } };   /* 章里的过法改过：停在半周的照当时的走完 */
  V.asWas = asWas;
  V.load = async () => { const d = obj(await store.readYaml(file())); V.data = Object.assign({}, d, { version: 1, runs: obj(d.runs), live: obj(d.live), pics: obj(d.pics), badges: obj(d.badges), gifts: obj(d.gifts), defs: obj(d.defs), said: obj(d.said), life: goodLife(d.life, obj(d.pics)) }); asWas(V.data.live); for (const id in V.data.live) { const q = obj(V.data.live[id]); if (q.node && !V.nodes()[q.node]) q.node = id; } return V.data; };
  V.save = () => store.writeYaml(file(), V.data);
  const fits = (want, have) => Object.keys(want).every(k => Number.isFinite(obj(have)[k]));
  const goodState = (L, s) => fits(L.people, obj(s).people) && fits(L.meters, obj(s).meters) && Number.isFinite(s.me);
  const goodWeek = (L, r, w) => {
    try { const q = JSON.parse(JSON.stringify(r)); if (q.v !== 2 || q.w !== w || q.over || !goodState(L, q.s) || !fits(L.acts, q.n) || !fits(L.meters, q.meters) || (L.care && (!Object.keys(L.care).every(k => obj(q.care)[k] && obj(q.tally)[k]) || !Array.isArray(q.cover))) || !CY.levelIll.good(L, q) || !CY.levelWell.good(L, q.well) || !CY.levelDay.good(L, q.day) || !CY.levelInfant.good(L, q) || !CY.levelFatigue.good(q) || !CY.levelChores.good(L, q)) return false; V.settle(L, q); V.options(L, q); return ['open', 'q', 'plan', 'log', 'did', 'choice', 'reset'].every(k => Array.isArray(q[k])) && q.plan.every(x => SPAWN[x.kind]) && [...q.open, ...q.q].every(o => o.act in L.acts || surprise(o.act.slice(1))); } catch (e) { return false; }
  };
  /* 后来才加的几个字段，旧的半周没有，坏了也只清掉它自己：编号补上，钟点不对的接着做，开头不认识的丢掉、超过的截住 */
  const mend = (L, r) => {
    if (!r || !Array.isArray(r.q) || !Number.isFinite(r.uid) || !Number.isFinite(r.t)) return; const seen = new Set();
    for (const c of [r.cur, ...r.q]) if (c && typeof c === 'object') { if (!Number.isFinite(c.k) || seen.has(c.k)) c.k = ++r.uid; seen.add(c.k); if ('at' in c && !(c.at >= 0 && c.at < abs(L, V.length(L)))) delete c.at; }
    if (!(r.quiet >= 0)) delete r.quiet; for (const c of r.q) if (c && 'part' in c && !(c.part >= 0 && c.part <= 1)) delete c.part;
    if (!(r.pep >= 0 && r.pep <= 1)) r.pep = goodState(L, r.s) ? V.pepTop(L, r.s) : 1; if (r.nap !== undefined && !Number.isFinite(obj(r.nap).day)) delete r.nap;
    if (L.phone) for (const o of [...(Array.isArray(r.open) ? r.open : []), r.cur, ...r.q]) if (o && V.isPhone(L, o.act) && !V.contacts(L).includes(o.who)) o.who = V.contacts(L)[0];
    if (r.meters && typeof r.meters === 'object') for (const m in L.meters) if (L.meters[m].of === 'calls') for (const s of [r.meters, obj(obj(r.s).meters)]) if (!(m in s)) s[m] = 0;   /* 后来才加的红线，从零记起 */
    CY.levelIll.mend(L, r); if (r.n && typeof r.n === 'object') for (const a in L.acts) if (!Number.isFinite(r.n[a])) r.n[a] = 0;
    if (goodState(L, r.s) && !CY.levelWell.good(L, r.well)) { r.well = CY.levelWell.start(L, r.s); r.well.h = Math.max(r.well.h, Math.floor(abs(L, r.t))); }   /* 没有身心的旧半周，从此刻算起 */
    if (r.help && !(r.aided >= 0)) r.aided = 0;
    if (r.day && typeof r.day === 'object') { r.day.ate = obj(r.day.ate); if (!Array.isArray(r.day.slept)) r.day.slept = []; }
    CY.levelDay.mend(L, r); if (!CY.levelDay.good(L, r.day)) r.day = CY.levelDay.start(L, abs(L, r.t));   /* 没有日历的旧半周，从此刻记起 */
    CY.levelInfant.mend(L, r); if (goodState(L, r.s)) { CY.levelFatigue.mend(L, r); CY.levelMind.mend(L, r); } CY.levelChores.mend(L, r); delete r.warm;   /* 早先按秒记的开头，换成了按几成记的 begun */
    if (r.begun !== undefined) { const w = r.begun = obj(r.begun); for (const a in w) if (!(w[a] >= 0) || !(a in L.acts)) delete w[a]; else w[a] = Math.min(w[a], V.rules().live.idle.keep); }
  };
  /* 正在玩的一关走到哪了；规则改过、存档对不上时，这一周重来，局面也对不上就整关重来 */
  V.run = L => {
    const d = liveOf(L.id);
    if (!d || !Number.isInteger(d.week) || d.week < 0 || d.week >= L.weeks.length || !goodState(L, d.state) || !Array.isArray(d.days) || d.days.length !== d.week) return { week: 0, state: V.init(L), days: [], now: null, fresh: true };
    mend(L, d.now); return { week: d.week, state: d.state, days: d.days, now: goodWeek(L, d.now, d.week) ? d.now : null, fresh: false };
  };
  /* 重来用现在的回答，不用上次停下时的；这一章问过的就此记下，后面的章接着用 */
  V.begin = (l, ill) => { delete V.data.live[l.id]; const L = V.get(l.id, undefined, ill || null); for (const q of V.asks(l.id)) V.life()[q.id] = L.facts[q.id]; V.data.live[L.id] = { week: 0, state: V.init(L), days: [], now: null, ...(L.life ? { life: V.answers(), node: V.nodeOf(L.id) } : {}), ...(L.picks ? { ways: L.picks } : {}), ...(L.ills ? { ill: CY.levelIll.list(ill) } : {}) }; return V.save(); };
  V.keep = (L, r) => { const d = V.data.live[L.id]; if (d) { d.now = r; d.rev = V.rules().ways.rev; } return V.save(); };
  /* 这一周留下的几件真事：夜里起来几次、多半为了谁，睡多久，哪天的饭是凉的，和谁在一起最久。「这一生」和结局页拿它写成话 */
  V.tell = (L, r, life) => {
    const d = r.day, end = abs(L, r.t), sum = (list, on) => (list || []).reduce((a, [h, what], i) => a + (on.test(what) ? (i + 1 < list.length ? list[i + 1][0] : end) - h : 0), 0), tenth = x => Math.round(x * 10) / 10;   /* const-ok 一位小数 */
    const top = o => { const a = Object.entries(o).filter(q => q[1] > 0).sort((x, y) => y[1] - x[1])[0]; return a ? [a[0], tenth(a[1])] : undefined; }, near = Object.fromEntries(Object.keys(d.log).filter(k => k !== 'me').map(k => [k, sum(d.log[k], /^(with:|call)/)])), ate = d.ate.me || [0, 0, 0], n = d.slept.length;
    return { up: d.slept.reduce((a, q) => a + q.up, 0), whom: top(d.whom || {}), sleep: n ? tenth(d.slept.reduce((a, q) => a + q.h, 0) / n) : 0, cold: ate[2], day: (d.chill || [])[0], meals: ate[0] + ate[1] + ate[2], with: top(near), near: tenth(Object.values(near).reduce((a, b) => a + b, 0)), ...(r.over.fail ? { fail: 1 } : {}), life: life || {} };
  };
  /* 这一周过完了，记下来。失败时回到这一周的开头，可以再来一次；结局进相册 */
  V.close = (L, r) => {
    const d = V.data.live[L.id], { state, delta, fail, who } = r.over, last = r.w === L.weeks.length - 1;
    const out = { state, delta, fail, week: r.w, before: r.s, did: r.did, host: r.host, tally: r.tally || null, wakes: r.wakes || 0, up: r.up || 0, end: !!fail || last, badges: [], bonds: [] };
    const days = fail ? d.days : [...d.days, { n: r.n, did: r.did, choice: r.choice, help: r.help, tr: r.well.tr, hot: r.well.hot, cold: r.well.cold, log: r.day.log, ate: r.day.ate, slept: r.day.slept }];
    out.bonds = [...new Set([...days.flatMap(x => x.did), ...r.did])];
    if (L.guest && r.w >= L.guest.week && !(fail && r.w === L.guest.week)) V.data.gifts[L.id] = true;
    out.curve = CY.levelWell.join([...d.days.map(x => x.tr), r.well.tr]); out.from = Math.max(0, d.days.findIndex(x => x.tr)); out.meals = [...d.days.map(x => x.ate), r.day.ate].map(x => (x && x.me) || [0, 0, 0]).reduce((a, x) => [a[0] + x[0] + x[1], a[1] + x[2]], [0, 0]);   /* 你自己吃的：热的和在外面的，凉的 */
    out.logs = [...d.days, r.day].map(({ log, ate, slept }, i, a) => ({ log, ate, slept, end: i < a.length - 1 ? abs(L, V.length(L)) : abs(L, r.t) }));
    if (out.end) out.told = V.tell(L, r, d.life);
    d.now = null;
    if (!out.end) Object.assign(d, { week: r.w + 1, state, days });
    else {
      const e = { level: L.id, fail, ...(who ? { who } : {}), people: state.people, me: state.me, ...(L.life ? { life: d.life || V.answers() } : {}), ...(d.ill ? { ill: d.ill } : {}), ...(d.ways ? { ways: d.ways } : {}) };
      out.ending = e; V.data.pics[V.picKey(e)] = e;
      if (!fail) { delete V.data.live[L.id]; out.badges = V.badges(L, state, days); V.data.badges[L.id] = [...new Set([...(V.data.badges[L.id] || []), ...out.badges.map(b => b.id)])]; V.mark(L, state, 'done', out.badges.map(b => b.id), out.told); }
    }
    V.save();
    return out;
  };
  /* 一章过去了：记下是过完了还是没撑住、家人处得怎样、做到了哪些小事，后面的章节会用到 */
  V.mark = (L, state, how, did, told) => {
    if (!L.life) return; const f = V.life(), n = V.nodeOf(L.id); f.seen[n] = how; f.last = n; f.did[L.id] = did || []; f.told = f.told || {}; if (told) f.told[n] = told; else delete f.told[n];
    for (const k in L.people) if ((L.life.who || {})[k]) f.bonds[L.life.who[k]] = state.people[k];
  };
  /* 没撑住，也可以带着这件事往下过 */
  V.carryOn = (L, e, told) => { V.mark(L, e, 'fail', [], told); delete V.data.live[L.id]; return V.save(); };
  /* 从头再过一生：回答和一路的事清空，相册、纪念品和小成就留着 */
  V.newLife = () => { for (const id of V.path()) delete V.data.live[id]; V.data.life = { seen: {}, bonds: {}, did: {}, told: {} }; return V.save(); };
  /* 这一章要问的几件事，写在路上那一站的 ask 里；不在路上的不问 */
  V.asks = id => { const n = V.nodes()[V.nodeOf(id)]; return n ? (n.ask || []).map(k => qsOf().find(q => q.id === k)) : []; };
  /* 这一章里谁一定在，谁看你选。of 是有这个人的一种样子，拿来写名字和画像 */
  V.castOf = id => {
    const src = V.raw(id), here = Object.keys(V.get(id, undefined, null).look.cast), out = { must: [], maybe: [], here, of: {} }; if (!src.life) { for (const k of here) { out.must.push(k); out.of[k] = V.get(id, undefined, null); } return out; }
    let ways = [{ ...V.answers() }]; for (const q of V.asks(id)) if (q.id !== 'me') ways = ways.flatMap(a => q.options.map(o => ({ ...a, [q.id]: o })));
    const all = ways.map(a => V.get(id, a, null)); all.push(V.get(id, undefined, null));
    for (const L of all) for (const k in L.look.cast) if (!out.of[k] || (here.includes(k) && L === all[all.length - 1])) out.of[k] = L;
    for (const k in out.of) out[all.every(L => k in L.look.cast) ? 'must' : 'maybe'].push(k); return out;
  };
  V.chosen = (q, id) => V.facts(undefined, V.raw(id).life.needs)[q.id];
  V.answer = (id, x) => { const q = qsOf().find(o => o.id === id); if (!q || !q.options.includes(x)) return false; V.life()[id] = x; V.save(); return true; };
  /* 这个人这一周怎么过。选回原来那样就不记 */
  V.setWay = (id, k, way) => { const base = V.get(id, undefined, null, null), all = V.life().ways = V.life().ways || {}; if (!CY.levelWays.options(base, k).includes(way)) return false; all[id] = CY.levelWays.clean(base, { ...all[id], [k]: way }); V.save(); return true; };
  V.passed = n => (V.nodes()[n] ? V.life().seen[n] === 'done' : Object.values(V.data.pics).some(e => e && e.level === n && !e.fail));
  /* 过完一章接着去哪：路上往后的一站；不在路上的去下一个不在路上的 */
  V.after = n => { const T = V.nodes(), side = V.rules().side; return T[n] ? T[n].to : [side[(side.indexOf(n) + 1) % side.length]]; };
  /* 接着过：从最近过的那一章顺着路往后，第一个没过的；还没开始就是第一章，走到头了就没有 */
  V.next = () => { const T = V.nodes(), seen = V.life().seen; let n = V.life().last; if (!T[n]) return Object.keys(T)[0]; while (n && seen[n]) n = T[n].to[0]; return n || null; };
  /* 停在半路的几章：[结, 第几周] */
  V.halfway = () => Object.entries((V.data && V.data.live) || {}).filter(([id, d]) => V.ids().includes(id) && d && (d.week || d.now)).map(([id, d]) => [d.node || id, d.week, d.life]);
  /* 前面的事在这一章开头提一句：做到过哪件小事，或者哪一章没撑住 */
  V.recall = L => ((L.life && L.life.recall) || []).map((r, i) => ((r.did ? (V.life().did[r.did[0]] || []).includes(r.did[1]) : Object.keys(V.life().seen).some(n => V.levelOf(n) === r.fail && V.life().seen[n] === 'fail')) ? i : -1)).filter(i => i >= 0);
  /* 停在哪条红线上的话；身子垮了的那种不在关卡文件里 */
  V.endText = (L, e, k) => (V.FALLS.includes(e.fail) ? CY.t(`level.${e.fail}_end_${k}`, { name: CY.levelWays.name(L, e.who) }) : V.text(L, `meters.${e.fail}.end.${k}`));
  const close = n => V.band(n) > 0;
  V.isClose = close;
  /* 同一关里，同样的人站在近处算同一张画面 */
  V.picKey = e => e.level + (e.life && Object.keys(e.life).length ? `:${e.life.me || ''}-${e.life.love || ''}-${e.life.child || ''}` : '') + (/^ill/.test(e.fail || '') ? ':' + CY.levelIll.list(e.ill).map(x => x.id).join('-') : '') + ':' + (e.fail || Object.values(e.people).map(x => (close(x) ? 'n' : 'f')).join('') + (close(e.me) ? 'n' : 'f'));
})(globalThis.CY = globalThis.CY || {});
