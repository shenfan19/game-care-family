/* 故事关里每个人的一天：几点睡、几点吃、谁在上班上学、空下来在哪。此刻每个人在做什么只由 D.now 说了算，
   画面照它走人，精力照它算，日历照它记，结尾的睡觉统计也从日历里数，几处不会对不上。
   数在 config/templates/day.yaml。这一周的都在 r.day：log 是每人一串 [从几点起, 在做什么]，钟点从周一零点数起。
   在做什么是一个短字串：sleep nap woken eat out home here desk call worn bed cry，或 do:事 idle:事 with:事 turn:事 mind:谁 at:地方。
   来串门的人几点来几点走在 level_visit.js；谁先做哪件活在 level_ways.js 的 duty */
(function (CY) {
  const V = CY.level, G = CY.game, D = CY.levelDay = {}, DAY = 24;   /* const-ok 一天 24 小时 */
  let parsed = {};
  D.doc = () => { const src = G.T()['templates/day.yaml']; if (src === undefined) throw new Error('缺少配置 templates/day.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const byAge = (list, age) => list.find(q => age < q.until).hours;
  /* 主角的一天从几点到几点，年纪小的和上了年纪的睡得早 */
  D.hours = L => [V.rules().live.day[0], L.infant ? D.doc().bed_baby : byAge(D.doc().bed, L.look.cast.me.age)[0]];
  const within = (x, [a, b]) => (a > b ? x >= a || x < b : x >= a && x < b);
  const outOf = (L, k) => ((L.look.d3 || {}).out || {})[k];
  const visits = (L, k) => outOf(L, k) === 'visit';
  D.kin = L => [...Object.keys(L.look.cast), ...Object.keys(L.look.far || {}).filter(k => !(k in L.look.cast) && V.contacts(L).includes(k))];
  const nightOf = (L, r) => { const c = V.clock(L, r.t); return c.fast && !c.away; };
  /* 夜里只有照护和病里的事喊得醒人，别的等天亮 */
  /* 吃着饭也得放下筷子去的：谁的身子等着，不是家里的活 */
  D.presses = (L, o) => !!o && (!!o.help || o.kind === 'ill' || (o.kind === 'care' && L.care[o.act].on in L.look.cast));
  D.wakes = o => !!o.help || (o.kind === 'care' && !o.hush) || o.kind === 'ill';
  /* 夜里手上没事就在床上；在床上又没人喊，就是睡着。刚起来过的，要一会儿才睡得着 */
  D.inBed = (L, r) => nightOf(L, r) && !r.cur && !r.card && !r.out && !(r.day && r.day.risen);
  D.settling = (L, r) => !!r.day && r.day.back > V.abs(L, r.t);
  /* 宝宝夜里哭，屋里至少醒一个：这一轮说好归另一位、TA 也起得来的，醒的是 TA，不然就是你。有人已经在弄了就不用 */
  D.stirs = (L, r) => (nightOf(L, r) && CY.levelInfant.on(L, r) && CY.levelInfant.crying(r) ? CY.levelInfant.hears(L, r) : null);
  D.asleep = (L, r) => D.inBed(L, r) && D.stirs(L, r) !== 'me' && !D.settling(L, r) && !r.open.some(D.wakes) && !early(L, r) && !CY.levelTrips.upNow(L, r, 'me', V.abs(L, r.t));
  /* 睡不好的那一夜，天没亮就醒了，再没睡着 */
  const early = (L, r) => { if (!r.nap || !r.nap.bad) return false; const [up, bed] = V.dayOf(L), n = up + DAY - bed; return ((V.abs(L, r.t) - bed) % DAY + DAY) % DAY >= n * (1 - V.rules().live.pep.bad_night); };
  D.eating = r => !!(r.day && r.day.eat) && !r.cur;
  /* 饭在桌上等你，手一空就去吃。自己离了桌的那一份（held）等清单空了再接着吃；离下一顿太近的（join）并到下一顿 */
  D.due = r => !!r.day && !!r.day.due && !r.day.due.held && !r.day.due.join;
  /* 白天补觉：躺下了，手上没有别的 */
  D.napping = (L, r) => !!r.day && !!lieOf(r, 'me', V.abs(L, r.t)) && !r.cur && !r.card && !r.out && !nightOf(L, r) && !V.clock(L, r.t).away;
  /* 昨夜还缺的，不管多少、也不管说没说过不补：点了歇着就是去补它 */
  D.short = r => { const m = CY.levelFatigue.owed(r), n = m === undefined ? r.day.owe || 0 : m; return n >= D.doc().catch.some ? n : 0; };
  /* 昨夜还缺几个小时，由身体模型数；小包没载入时用 tick 里记的。不到 least 就不算缺，说了不补的这一天不再提 */
  D.owes = r => { const d = r.day, m = CY.levelFatigue.owed(r), n = m === undefined ? d.owe : m; return d.nope !== Math.floor(d.h / DAY) && n >= D.doc().catch.least ? n : 0; };
  /* 洗漱、准备睡，你说了不做：这一会儿先放过 */
  const skips = (L, r) => !!r.day && r.day.skip > V.abs(L, r.t);
  /* 快熄灯了：手上没事就去躺下 */
  D.late = (L, r) => { const c = V.clock(L, r.t), bed = V.dayOf(L)[1]; return !c.fast && !skips(L, r) && c.hour >= bed - D.doc().settle; };
  D.start = (L, h) => ({ h, plate: {}, sit: {}, visits: CY.levelVisit.plan(L), outs: CY.levelTrips.plan(L), nights: CY.levelTrips.nights(L), lie: {}, z: 0, up: 0, eat: null, due: null, back: 0, turn: {}, here: {}, ate: {}, slept: [], log: Object.fromEntries(D.kin(L).map(k => [k, []])) });
  D.good = (L, d) => !!d && d.h >= 0 && !!d.log && !!d.turn && !!d.here && D.kin(L).every(k => Array.isArray(d.log[k])) && CY.levelVisit.good(d.visits);
  /* 早先的半周没有来串门的钟点和各人的碗筷：补上 */
  D.mend = (L, r) => { const d = r.day; if (!d || typeof d !== 'object') return; for (const f of ['plate', 'sit']) if (!d[f] || typeof d[f] !== 'object') d[f] = {}; if (!CY.levelVisit.good(d.visits)) d.visits = CY.levelVisit.plan(L).filter(v => v.to > d.h); if (!CY.levelTrips.good(d.outs)) d.outs = CY.levelTrips.plan(L).filter(q => q.at > d.h); if (!CY.levelTrips.goodNights(d.nights)) d.nights = CY.levelTrips.nights(L).filter(q => q.at > d.h); };
  /* 别人替你去做了一件：这段时间在忙 */
  /* 饭吃到一半也要放下的：带宝宝和灶上的；别的吃完再去 */
  const hurried = act => act === 'cook' || CY.levelInfant.mine(act);
  D.turn = (L, r, k, act) => { if (!r.day) return; const h = V.abs(L, r.t); r.day.turn[k] = { act, until: (hurried(act) ? h : Math.max(h, r.day.sit[k] || 0)) + V.minutesOf(L, act, D.doc().turn) / 60 }; };   /* const-ok 一小时 60 分钟 */
  /* 要出门做的事：写在 look.d3.do 里是 out，或者那个约定自己写了 out */
  D.outside = (L, c) => !!c && (!!c.out || (((L.look.d3 || {}).do || {})[c.act] || [])[0] === 'out');

  /* 出门办的事只在上班的钟点办得成 */
  const office = D.office = (L, act) => (((L.look.d3 || {}).do || {})[act] || [])[0] === 'out';
  D.errand = (L, act, h) => {
    const [a, b] = D.doc().errand, x = h % DAY, STEP = 0.25; if (!office(L, act)) return h; const p = x >= a && x < b ? h : x < a ? h - x + a : h - x + a + (b - a) * V.rnd(); if (!CY.levelWays.meOut(L, p)) return p;   /* const-ok 一刻钟一刻钟地找 */
    const can = q => q >= V.dayOf(L)[0] && q < 7 * DAY && q % DAY >= a && q % DAY < b && !CY.levelWays.meOut(L, q), late = () => 5 * DAY + a + V.rnd() * (b - a) + (V.rnd() < 0.5 ? DAY : 0);   /* const-ok 周末两天，一半一半 */
    for (let d = STEP; d < DAY / 2; d += STEP) if (can(p + d)) return p + d; return late();   /* const-ok 半天 */
  };
  /* 从第 t 秒起，这件事最早什么时候做得成：人要在家、醒着，办事的地方要开着门 */
  /* 在家里睡着：夜里在床上，或者躺下补觉。你点了去找 TA 就叫醒 TA（c.rouse），自动不会 */
  D.abed = (L, r, k, h = V.abs(L, r.t)) => { if (!(k in L.look.cast) || k === 'me' || k === 'baby' || visits(L, k)) return false; const x = h % DAY, c = { day: Math.floor(h / DAY), hour: x }, [bed, up] = bedOf(L, k, h, r); return (!!lieOf(r, k, h) || within(x, [bed - D.doc().settle, up])) && !CY.levelWays.busy(L, k, c) && !CY.levelVisit.trip(r, k) && !CY.levelTrips.at(r, k, h); };
  D.open = (L, r, c, t) => {
    const STEP = 0.25, who = !c.who && c.act in L.people && c.act in L.look.cast ? c.act : null, out = office(L, c.act), with_ = CY.levelTrips.company(L, r, c), [a, b] = D.doc().errand; if (!who && !out) return t; if (who && !out && c.rouse && D.abed(L, r, who, V.abs(L, t))) return t;   /* const-ok 一刻钟一刻钟地找 */
    if (who && visits(L, who)) { if (c.far || D.phoned(L, who)) return t; const n = CY.levelVisit.next(r, who, V.abs(L, t)); return n === null ? V.length(L) : Math.max(t, V.tOf(L, n)); }   /* 不住这里的：等他来；说得上电话的不用等 */
    const h = V.abs(L, t), can = q => (!who || D.around(L, who, q, r)) && (!out || (q % DAY >= a && q % DAY < b && !CY.levelWays.meOut(L, q) && (with_.length ? with_.every(k => D.around(L, k, q, r)) : CY.levelTrips.covered(L, r, q)))); if (can(h)) return t;
    for (let q = Math.ceil(h / STEP) * STEP; q < h + 2 * DAY; q += STEP) if (can(q)) return V.tOf(L, q); return t;
  };
  /* 来串门的回去了，往门口走了，或者已经出门了 */
  D.left = (L, r, k, h) => k in L.look.cast && (visits(L, k) ? !CY.levelVisit.here(r, k) : CY.levelTrips.out(r, k) || ((c, [is]) => V.isOut(L, k, c) || (is === 'out' && going(L, k, c)))({ day: Math.floor(h / DAY), hour: h % DAY }, [D.now(L, r, k)]));

  /* 这个人此刻在家、醒着，手上没有事 */
  D.free = (L, r, k) => k === 'me' || !(k in L.look.cast) || /^(at|eat|wash|mind|here)/.test(D.now(L, r, k));
  /* 抽得开身去接人、做饭：醒着在家，没躺着，手上没有别的活 */
  D.idleHands = (L, r, k) => /^(at|wash|mind|here|eat)/.test(D.now(L, r, k)) && CY.levelIll.fit(L, r, k);
  /* 不住这里的人，有些话是在电话里说的 */
  D.phoned = (L, k) => visits(L, k) && ((L.people[k] || {}).remote || []).length > 0;

  /* 你手上这件事在谁身上 */
  const onWhom = (L, r) => { const c = r.cur; if (!c || c.fetch) return null; const x = CY.levelIll.needOf(L, c.act); return c.who || (x ? x.x.who : null) || CY.levelWell.bringTo(c.act) || (L.care && L.care[c.act] ? L.care[c.act].on : null) || c.act; };
  D.whom = onWhom;
  /* 你此刻坐在谁旁边：正陪着的，或者空着过去的 */
  D.beside = (L, r) => { const k = r.cur ? onWhom(L, r) : V.idling(L, r); return k in L.look.cast ? k : null; };
  const hash = s => { let n = 7; for (const c of s) n = (n * 31 + c.charCodeAt(0)) % 9973; return n; };   /* const-ok 打散用的质数 */
  /* 离下一顿还有几个小时 */
  const toMeal = (L, h) => { const x = h % DAY, a = CY.levelWell.mealsAt(L, Math.floor(h / DAY)).find(q => q > x); return a === undefined ? DAY : a - x; };
  /* 第 h 小时正是吃饭的时候 */
  D.table = (L, h) => { const x = h % DAY; return CY.levelWell.mealsAt(L, Math.floor(h / DAY)).some(a => x >= a && x < a + D.doc().meal.minutes / 60); };   /* const-ok 一小时 60 分钟 */
  D.sitting = (r, k, h) => (k === 'me' ? D.eating(r) || D.due(r) : (r.day.sit[k] || 0) > h) || !!r.day.plate[k];
  /* 现在开始做 n 个小时，赶不赶得上趁热吃下一顿 */
  D.before = (L, r, n) => n <= toMeal(L, V.abs(L, r.t)) + D.doc().meal.wait;
  /* 在家空着的时候：一段时间待一个地方，换着来，同一周里每天不一样。灶台不算歇脚的地方，做饭才站过去 */
  const spotOf = (L, k, h) => { const own = (((L.look.d3 || {}).home || {})[k] || ['table']).filter(q => q !== 'cook'), list = new Set(own).size < D.doc().spots.length && !(D.doc().bound[L.id] || []).includes(k) ? [...own, ...D.doc().spots.filter(q => !own.includes(q))] : own, n = Math.floor(h / D.doc().block); return list.length ? list[(hash(L.id + k) + n + Math.floor(h / DAY)) % list.length] : 'table'; };
  const bedOf = (L, k, h, r) => { if (k === 'me') return [V.dayOf(L)[1], V.dayOf(L)[0]]; const [bed, up] = byAge(D.doc().bed, L.look.cast[k].age), q = h !== undefined && Array.isArray(outOf(L, k)) && L.look.cast[k].age >= D.doc().body.lie_in.age && Math.floor(h / DAY) >= 5 && !(r && CY.levelFatigue.sleepy(r, k, 'wake')); return [bed, q ? up + D.doc().body.lie_in.hours : up]; };   /* const-ok 周末两天，上班上学的起得晚 */
  /* ---------- 困了就睡 ----------
     什么时候想睡由身体模型说（level_fatigue.js 的 sleepy）：昨夜没睡够的，晚上早一点上床，白天得空躺一会儿。走不走得开在这里看，数在 day.yaml 的 body。
     存在 r.day.lie，每人一条：{ kind: sleep 或 nap, from: 几点躺下, until, day: 哪天睡过午觉 }，钟点从周一零点数起 */
  const lieOf = (r, k, h) => { const q = ((r.day && r.day.lie) || {})[k]; return q && h < q.until ? q : null; };
  /* 有话非现在说不可：在小睡的醒来 */
  D.stirred = (r, k, h) => { const q = lieOf(r, k, h); if (q && q.kind === 'nap') q.until = h; };
  const babyUp = (L, r) => CY.levelInfant.on(L, r) && !CY.levelInfant.asleep(r);
  const lieDown = (L, r, h) => {
    const B = D.doc().body, all = r.day.lie = r.day.lie || {}, x = h % DAY, N = L.infant ? B.nap_baby : B.nap;
    for (const k of CY.levelFatigue.bodies(r, L)) {
      if (visits(L, k)) continue; const q = lieOf(r, k, h);
      if (q) { const m = q.kind === 'nap' && D.minder(L, r); if (q.kind === 'nap' && ((babyUp(L, r) && CY.levelInfant.crying(r) && onWhom(L, r) !== 'baby') || (m && !m.by))) q.until = h; continue; }   /* 宝宝哭了、小的没人带了：起来 */
      if (!/^at:/.test(D.now(L, r, k)) || r.open.some(o => o.owner === k || (o.kind === 'wish' && !o.far && o.p === k) || D.presses(L, o))) continue;   /* 正叫着你的人先不躺下 */
      const end = bedOf(L, k)[0] - D.doc().settle, left = end - x;
      if (left > 0 && left <= B.early && CY.levelFatigue.sleepy(r, k, 'bed')) all[k] = { ...all[k], kind: 'sleep', from: h + Math.min(left, D.doc().wash), until: h + left };
      else if (x >= N.from[0] && x < N.from[1] && (all[k] || {}).day !== Math.floor(h / DAY) && CY.levelFatigue.sleepy(r, k, 'nap') && !babyUp(L, r) && toMeal(L, h) > N.hours && D.around(L, k, h + N.hours, r)) all[k] = { kind: 'nap', from: h, until: h + N.hours, day: Math.floor(h / DAY) };
    }
  };
  /* 离上床还有几个小时，已经到了钟点就是 0 */
  D.toBed = (L, k, h) => { const [bed, up] = bedOf(L, k, h), end = bed - D.doc().settle; return within(h % DAY, [end, up]) ? 0 : (end - h % DAY + DAY) % DAY; };
  /* 早上起来、晚上睡前，一个接一个用卫生间 */
  const washing = (L, k, x, h, r) => { const w = D.doc().wash, i = Object.keys(L.look.cast).filter(q => q !== 'baby' && !visits(L, q)).indexOf(k), [bed, up] = bedOf(L, k, h, r), end = bed - D.doc().settle; return i >= 0 && ((x >= up + i * w && x < up + (i + 1) * w) || (x >= end - (i + 1) * w && x < end - i * w)); };
  /* 你自己起床以后和睡前的那一会儿 */
  D.bathing = (L, r) => { const c = V.clock(L, r.t); return !c.fast && !r.cur && !skips(L, r) && washing(L, 'me', c.hour); };
  /* 家里有还小的孩子，醒着的时候总有一个大人带着：先归谁、谁接手写在 duty.yaml 的 mind，前面的人忙着就轮到下一位；来串门的孩子也算 */
  D.minder = (L, r) => {
    const M = D.doc().mind, C = L.look.cast, h = V.abs(L, r.t), x = h % DAY, up = q => D.around(L, q, h, r) && (visits(L, q) || !within(x, byAge(D.doc().nap, C[q].age) || [0, 0])), on = onWhom(L, r), all = Object.keys(C).filter(q => q !== 'baby' && q !== 'me' && C[q].age < M.under && up(q)), small = all.find(q => q !== on) || all[0]; if (!small) return null;   /* 小的有两个：先看你没带着的那个，没有别人就都归你 */
    const by = on === small ? 'me' : CY.levelWays.order(L, 'mind', Math.floor(h / DAY), x, true).find(q => q !== 'me' && C[q].age >= M.from && up(q) && !(r.day.turn[q] && r.day.turn[q].until > h) && on !== q && CY.levelIll.fit(L, r, q)) || (all.includes(on) ? 'me' : null); return { small, by };
  };
  const minds = (L, r, k) => { const m = D.minder(L, r); return m && m.by === k ? m.small : null; };
  /* 平日出门的钟点，提前一点往门口走 */
  const going = (L, k, c) => { const o = outOf(L, k); return Array.isArray(o) && o[0] < o[1] && V.isOut(L, k, { ...c, hour: c.hour + D.doc().leave }); };
  /* 平日下班刚进门，先坐一会儿：坐到几点，从周一零点数起；没有在歇就是 0 */
  D.resting = (L, k, h) => { const o = k === 'me' ? null : outOf(L, k), d = Math.floor(h / DAY); if (!Array.isArray(o) || o[0] > o[1] || d >= 5 || L.look.cast[k].age < CY.levelWays.doc().grown) return 0; const a = d * DAY + o[1]; return h >= a && h < a + D.doc().back ? a + D.doc().back : 0; };   /* const-ok 周一到周五 */
  /* 这个钟点能不能当面说上话：醒着、在家；来串门的看他来没来 */
  D.around = (L, k, h, r) => {
    if (!(k in L.look.cast)) return true; if (visits(L, k)) return CY.levelVisit.at(r, k, h); const x = h % DAY, c = { day: Math.floor(h / DAY), hour: x };
    const [bed, up] = bedOf(L, k, h, r); return !lieOf(r, k, h) && !within(x, [bed - D.doc().settle, up]) && !CY.levelWays.busy(L, k, c) && !going(L, k, c) && !(h <= r.day.h && CY.levelVisit.trip(r, k)) && !CY.levelTrips.at(r, k, h);
  };
  /* 一个人想说的话，挪到最近的、说得上的时候 */
  /* 电话几点打来：别人也要上班，平日在午休和晚上，周末白天也打。line 在 L.phone.at 里写了钟点的照那个。later 是往后推，不然在同一天里挑。说完也要落在那一段里，不拖进上班和睡觉 */
  D.ring = (L, h, line, later) => {
    const P = D.doc().ring, own = line !== undefined && line !== null && ((L.phone || {}).at || {})[line], first = V.dayOf(L)[0], STEP = 0.25, len = V.talkOf(L, line) / 60, spans = d => (own ? (d < 5 ? [own] : []) : d < 5 ? P.weekday : P.weekend);   /* const-ok 周一到周五，一刻钟一刻钟地找，一小时 60 分钟 */
    const fine = q => q >= first && !V.nightAt(L, q) && spans(Math.floor(q / DAY)).some(([a, b]) => q % DAY >= a && q % DAY + len <= b) && !CY.levelWays.meOut(L, q) && !CY.levelWays.desk(L, 'me', { day: Math.floor(q / DAY), hour: q % DAY }) && !D.table(L, q); if (fine(h)) return h;
    if (!later) { const d = Math.floor(h / DAY), all = []; for (let x = 0; x < DAY; x += STEP) if (fine(d * DAY + x)) all.push(d * DAY + x); if (all.length) return all[Math.floor(V.rnd() * all.length)]; }
    for (let q = h; q < 7 * DAY; q += STEP) if (fine(q)) return q; if (!later) for (let q = h; q > first; q -= STEP) if (fine(q)) return q; return h;   /* const-ok 一周七天 */
  };
  D.fit = (L, k, h, r) => {
    const fine = q => D.around(L, k, q, r) && !CY.levelWays.meOut(L, q) && !D.table(L, q); if (fine(h)) return h; const STEP = 0.25, end = V.abs(L, V.length(L)), first = V.dayOf(L)[0], can = q => q >= first && q < end - 1 && !V.nightAt(L, q) && fine(q);   /* const-ok 一刻钟一刻钟地找 */
    for (let d = STEP; d < 7 * DAY; d += STEP) for (const s of [1, -1]) if (can(h + s * d)) { const far = h + s * (d + V.rnd() * D.doc().block); return can(far) ? far : h + s * d; }   /* const-ok 一周七天 */
    return h;
  };
  /* 在屋里、起得来：不在床上，也不靠在床边、沙发上睡着 */
  D.upright = (L, r, k) => k in L.look.cast && !CY.levelVisit.trip(r, k) && D.around(L, k, V.abs(L, r.t), r) && !/^(at:.*bed|bed|nap|sleep)/.test(D.now(L, r, k));
  D.now = (L, r, k) => {
    const h = V.abs(L, r.t), x = h % DAY, c = V.clock(L, r.t), d = r.day;
    if (k === 'me') {
      if (r.out) return 'worn'; if (r.cur) return 'do:' + (r.cur.job || r.cur.act); if (c.away) return 'out'; if (D.asleep(L, r)) return 'sleep'; if (D.inBed(L, r) || (r.card && nightOf(L, r))) return 'woken'; if (D.napping(L, r)) return 'nap'; if (d.eat) return 'eat';
      if (D.bathing(L, r)) return 'wash'; if (D.late(L, r)) return 'tobed'; if (CY.levelWays.desk(L, 'me', c)) return 'desk'; const a = V.idling(L, r); return a && !(a in L.people && V.isOut(L, a, c)) ? 'idle:' + a : 'at:lead';
    }
    const mine = onWhom(L, r) === k || CY.levelTrips.beside(r, k), phone = r.cur && (V.isPhone(L, r.cur.act) || (visits(L, k) && !CY.levelVisit.here(r, k))), eats = (d.sit[k] || 0) > h;
    if (!(k in L.look.cast)) return mine ? 'call' : '';
    if (k === 'baby') return mine ? 'with:' + r.cur.act : d.turn.baby && d.turn.baby.until > h ? 'turn:' + d.turn.baby.act : CY.levelInfant.on(L, r) ? (CY.levelInfant.crying(r) ? 'cry' : CY.levelInfant.asleep(r) ? 'sleep' : 'awake') : r.open.some(o => o.kind === 'care' && L.care[o.act].on === 'baby') ? 'cry' : 'sleep';
    if (mine) return phone ? 'call' : 'with:' + r.cur.act;
    if (visits(L, k)) { if (!CY.levelVisit.here(r, k)) return ''; const s = minds(L, r, k); return eats ? 'eat' : s ? 'mind:' + s : 'here'; }
    if (CY.levelVisit.trip(r, k) || CY.levelTrips.out(r, k)) return 'out'; const up_ = CY.levelTrips.upNow(L, r, k, h); if (up_) return up_.who === k ? 'woken' : 'turn:' + up_.who; const stir = CY.levelTrips.stir(r, k); if (stir) return stir;
    if (V.isOut(L, k, c) || going(L, k, c)) { const o = outOf(L, k); return o[0] > o[1] ? 'home' : 'out'; }
    if (d.turn[k] && d.turn[k].until > h && !(eats && !hurried(d.turn[k].act))) return 'turn:' + d.turn[k].act;
    if (D.stirs(L, r) === k) return 'woken';
    const age = L.look.cast[k].age, nap = byAge(D.doc().nap, age), [bed, up] = bedOf(L, k, h, r), lie = lieOf(r, k, h); if (eats) return 'eat'; const held = d.plate[k] && h - d.plate[k].at <= D.doc().meal.wait;   /* 碗还留在桌上：先吃完再睡 */
    if (!held && lie) return h < lie.from ? 'wash' : lie.kind; if (!held && within(x, [bed - D.doc().settle, up])) return 'sleep'; if (washing(L, k, x, h, r)) return 'wash'; if (CY.levelWays.desk(L, k, c) || (!r.card && CY.levelWork.catching(L, r, k, h))) return 'desk'; if ((L.ills || []).some(q => q.who === k && q.def.bed) || CY.levelIll.iso(L, k)) return 'bed'; if (nap && within(x, nap)) return 'nap';
    const small = minds(L, r, k); return small ? 'mind:' + small : 'at:' + (D.resting(L, k, h) ? 'sofa' : spotOf(L, k, h));
  };
  /* 空着的人手上在做的那一样，没有就是 null；出门的给回为什么出去 */
  D.doing = (L, r, k) => { const w = D.now(L, r, k), q = CY.levelTrips.trip(r, k); const with_ = k !== 'me' && CY.levelMind.talking(r, k); return with_ ? { talk: with_ } : w === 'out' && q ? { trip: q } : /^at:/.test(w) && k !== 'me' ? { pastime: CY.levelTrips && D.pastime(L, k, w.slice(3), V.abs(L, r.t)) } : null; };   /* const-ok 去掉 at: 三个字 */
  /* 到了饭点，饭留着：手上空了就坐下吃 */
  /* 上一顿还留着的，并进这一顿，多吃一点，不另吃一回 */
  D.serve = (r, at, hot) => { const q = r.day.due, more = q ? Math.min(D.doc().meal.extra, q.part || 1) : 0; if (q && !q.part) D.ate(r, 'me', 2); r.day.due = { at, hot, ...(more ? { part: 1 + more, whole: true } : {}) }; };
  /* 每人吃了几顿：在家热的、在外面的、凉的或者站着扒的 */
  D.ate = (r, k, i) => { const a = r.day.ate[k] = r.day.ate[k] || [0, 0, 0]; a[i]++; if (k === 'me' && i === 2) (r.day.chill = r.day.chill || []).push(Math.floor(r.day.h / DAY)); };   /* chill：你哪天吃了凉的 */
  /* 当时没人端、只吃到凉的那一顿，后来端到了热的 */
  D.warmed = (r, k) => { const a = r.day.ate[k]; if (a && a[2] > 0) { a[2]--; a[0]++; if (k === 'me' && r.day.chill) r.day.chill.pop(); } };
  /* n 是一顿里的几成：坐着吃的，吃到哪算到哪；中途离桌，没吃的就没进肚子。身体模型按一顿一顿算，吃完那一下（rose）才一起告诉它 */
  const bite = (L, r, kind, n) => { const M = CY.levelWell.doc().meals, p = r.well.p.me; p.food = Math.min(1, p.food + M[kind] * n); if (!CY.levelFatigue.on(r)) r.pep = Math.max(r.pep, Math.min(V.pepTop(L, r.s), r.pep + D.doc().meal[kind] * n)); };
  const rose = (r, kind, n) => CY.levelFatigue.ate(r, 'me', CY.levelWell.doc().meals[kind] * n);
  const count = (r, kind) => D.ate(r, 'me', { hot: 0, out: 1, cold: 2 }[kind]), MEAL = () => D.doc().meal.minutes / 60;   /* const-ok 一小时 60 分钟 */
  const fresh = q => !q || !q.part || !!q.whole;   /* 这一顿还没动过筷子 */
  const eatNow = (L, r, kind, q) => { if (fresh(q)) count(r, kind); const n = q && q.part ? q.part : 1; bite(L, r, kind, n); rose(r, kind, n); };
  /* 离桌：剩下的留着，手一空接着吃。返回还剩几成 */
  D.leave = (L, r) => { const d = r.day, e = d.eat, h = V.abs(L, r.t); if (!e) return false; d.eat = null; if (!e.kind) return true; const part = Math.max(0, Math.min(e.all, (e.until - h) / MEAL())); rose(r, e.kind, Math.max(0, e.all - part)); d.due = { at: Number.isFinite(e.at) ? e.at : h, hot: e.kind === 'hot', part, held: true }; return true; };
  /* 桌上还剩几成，没有就是 null；吃到一半去忙的也算 */
  D.plateLeft = (L, r) => { const d = r.day; return d.due ? Math.min(1, d.due.part || 1) : d.eat && r.cur ? Math.max(0, Math.min(1, (d.eat.until - V.abs(L, r.t)) / MEAL())) : null; };
  /* 躺下补觉 */
  D.nap = (L, r, n = D.owes(r)) => { const h = V.abs(L, r.t); (r.day.lie = r.day.lie || {}).me = { kind: 'nap', from: h, until: h + Math.min(n, D.doc().catch.most) }; };
  D.getUp = (L, r) => { const q = lieOf(r, 'me', V.abs(L, r.t)); if (q) q.until = V.abs(L, r.t); return !!q; };
  D.skip = (L, r) => { r.day.skip = V.abs(L, r.t) + D.doc().settle; };
  D.eatOut = (L, r) => eatNow(L, r, 'out');
  /* 家里别人的那一份：手上空了坐下吃，要出门了就带着走，过了时候扒两口凉的。kind 是锅里盛到的哪一种 */
  D.plate = (r, k, at, kind) => { r.day.plate[k] = { at, kind }; };
  const eaten = (L, r, k, kind) => { delete r.day.plate[k]; D.ate(r, k, { hot: 0, out: 1, cold: 2 }[kind]); CY.levelWell.fed(L, r, k, kind); };
  /* 说好一起做的事做过了饭点：饭留着，回来补上 */
  const agreed = r => !!r.cur && !!r.cur.sure;
  const plates = (L, r, h) => { const M = D.doc().meal; for (const k in r.day.plate) { const p = r.day.plate[k], what = D.now(L, r, k); if (['', 'out', 'home'].includes(what)) eaten(L, r, k, p.kind === 'hot' ? 'out' : p.kind); else if (h - p.at > M.wait && !(agreed(r) && onWhom(L, r) === k)) eaten(L, r, k, 'cold'); else if (/^(at|mind|wash|desk|here|bed)/.test(what)) { if (what !== 'bed') r.day.sit[k] = h + M.minutes / 60; eaten(L, r, k, p.kind); } } };   /* const-ok 一小时 60 分钟 */
  D.tick = (L, r, say) => {
    const d = r.day, h = V.abs(L, r.t), M = D.doc().meal, night = nightOf(L, r), was = d.h; d.h = h;
    CY.levelVisit.tick(L, r, h); CY.levelTrips.tick(L, r, h); for (const k in d.sit) if (d.sit[k] > was && /^(turn|with):/.test(D.now(L, r, k))) d.sit[k] += h - was;   /* 吃到一半起来的，回来接着吃 */
    lieDown(L, r, h); if (!night) plates(L, r, h);
    if (lieOf(r, 'me', was)) { if (D.napping(L, r) || !lieOf(r, 'me', h)) { const n = Math.max(0, Math.min(h, d.lie.me.until) - was); d.owe = Math.max(0, (d.owe || 0) - n); V.rested(L, r, n); } else D.getUp(L, r); }   /* 起来做别的了，剩下的还欠着 */
    if (d.eat && r.cur) d.eat.until += h - was; else if (d.eat && d.eat.kind) bite(L, r, d.eat.kind, Math.max(0, Math.min(h, d.eat.until) - was) / MEAL());
    if (d.eat && (d.eat.until <= h || r.out || V.clock(L, r.t).away || night)) { if (d.eat.kind && d.eat.until > h) bite(L, r, d.eat.kind, (d.eat.until - h) / MEAL()); if (d.eat.kind) rose(r, d.eat.kind, d.eat.all); d.eat = null; }   /* 要出门了，剩下的带着吃 */
    if (d.due && !night) {
      if (V.clock(L, r.t).away) { eatNow(L, r, d.due.hot ? 'out' : 'cold', d.due); d.due = null; }   /* 到点要出门，拿着路上吃 */
      else if (h - d.due.at > M.wait && CY.levelWell.toEat(L, r, h) <= M.join) { if (!d.due.join) { d.due.join = true; if (fresh(d.due)) say(r, 'skipped', {}); } }   /* 耽误到快下一顿了：一起吃 */
      else if (!r.cur && !r.out && !d.due.held && !D.napping(L, r)) { const kind = d.due.hot ? 'hot' : 'cold'; if (fresh(d.due)) { count(r, kind); if (!d.due.hot) say(r, 'atecold', {}); } const all = d.due.part || 1; d.eat = { until: h + all * MEAL(), at: d.due.at, kind, all }; d.due = null; }
    }
    /* 这一夜睡了几小时、起来几次；天亮了说一声 */
    if (night) { if (r.cur && !r.cur.sure) d.busy = true; else if (d.busy) { d.busy = false; d.back = h + D.doc().again; }
      if (D.asleep(L, r)) { d.z += h - was; d.dozed = true; } else if (d.dozed && r.cur) { const w = onWhom(L, r); if (w !== 'me' && w in L.look.cast) { d.whom = d.whom || {}; d.whom[w] = (d.whom[w] || 0) + 1; } d.up++; d.dozed = false; } else if (d.dozed && CY.levelTrips.upNow(L, r, 'me', h)) { const w = CY.levelTrips.up(L, r, h).who; if (w !== 'me') { d.whom = d.whom || {}; d.whom[w] = (d.whom[w] || 0) + 1; } d.up++; d.dozed = false; d.back = h + D.doc().night_up[L.id].hours + D.doc().again; } else if (d.dozed && d.risen) { d.up++; d.dozed = false; }
      if (d.risen) { if (r.cur || r.card) d.risen = h; else if (h - d.risen >= D.doc().risen) V.lie(L, r); } }   /* 自己起来的：手上空了这么久，又回去睡 */
    else if (d.night) { const [up, bed] = V.dayOf(L); d.owe = Math.max(0, up + DAY - bed - d.z); d.slept.push({ h: d.z, up: d.up }); say(r, 'woke', { hours: d.z, times: d.up }); d.z = d.up = 0; d.dozed = d.busy = false; delete d.risen; }
    d.night = night;
    for (const k in d.log) { const what = D.now(L, r, k), a = d.log[k], last = a[a.length - 1]; if (last && last[1] === what) continue; const at = Math.round(h * 100) / 100; if (last && at - last[0] < D.doc().note) { last[1] = what; if (a.length > 1 && a[a.length - 2][1] === what) a.pop(); } else a.push([at, what]); }   /* const-ok 记到百分之一小时；太短的并进后一件 */
  };
  /* ---------- 日历和统计 ----------
     把一串记录切成一天一天的：[{ from, to, what }]，钟点是当天的 0 到 24 */
  D.daysOf = (list, end) => {
    const out = Array.from({ length: 7 }, () => []);   /* const-ok 一周七天 */
    (list || []).forEach(([a, what], i) => { const b = i + 1 < list.length ? list[i + 1][0] : end; if (!what) return; for (let h = a; h < b;) { const d = Math.floor(h / DAY), to = Math.min(b, (d + 1) * DAY); if (out[d]) out[d].push({ from: h - d * DAY, to: to - d * DAY, what }); h = to; } });
    return out;
  };
  /* 一晚一晚的睡眠：从当天中午算到第二天中午。最后一晚没过完，不算 */
  D.nights = (list, end) => {
    const NOON = DAY / 2, out = Array.from({ length: 6 }, () => ({ h: 0, up: -1 }));   /* const-ok 六个整夜；正中 */
    (list || []).forEach(([a, what], i) => { if (what !== 'sleep') return; const b = i + 1 < list.length ? list[i + 1][0] : end, q = out[Math.floor((a - NOON) / DAY)]; if (q) { q.h += b - a; q.up++; } });
    return out.filter((q, i) => (i + 1) * DAY + (V.rules().live.day[0]) <= end).map(q => ({ h: q.h, up: Math.max(0, q.up) }));   /* 过完了的夜，一分钟没睡的也算 */
  };
})(globalThis.CY = globalThis.CY || {});
