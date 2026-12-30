/* 故事关里每个人的一天：几点睡、几点吃、谁在上班上学、空下来在哪。此刻每个人在做什么只由 D.now 说了算，
   画面照它走人，体力照它算，日历照它记，结尾的睡觉统计也从日历里数，几处不会对不上。
   数在 config/templates/day.yaml。这一周的都在 r.day：log 是每人一串 [从几点起, 在做什么]，钟点从周一零点数起。
   在做什么是一个短字串：sleep nap woken eat out home here desk call worn bed cry，或 do:事 idle:事 with:事 turn:事 at:地方 */
(function (CY) {
  const V = CY.level, G = CY.game, D = CY.levelDay = {}, DAY = 24;   /* const-ok 一天 24 小时 */
  let parsed = {};
  D.doc = () => { const src = G.T()['templates/day.yaml']; if (src === undefined) throw new Error('缺少配置 templates/day.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const byAge = (list, age) => list.find(q => age < q.until).hours;
  /* 主角的一天从几点到几点，年纪小的和上了年纪的睡得早 */
  D.hours = L => [V.rules().live.day[0], byAge(D.doc().bed, L.look.cast.me.age)[0]];
  const within = (x, [a, b]) => (a > b ? x >= a || x < b : x >= a && x < b);
  const outOf = (L, k) => ((L.look.d3 || {}).out || {})[k];
  const visits = (L, k) => outOf(L, k) === 'visit';
  D.kin = L => [...Object.keys(L.look.cast), ...Object.keys(L.look.far || {}).filter(k => V.contacts(L).includes(k))];
  const nightOf = (L, r) => { const c = V.clock(L, r.t); return c.fast && !c.away; };
  /* 夜里只有照护和病里的事喊得醒人，别的等天亮 */
  D.wakes = o => (o.kind === 'care' && !o.hush) || o.kind === 'ill';
  /* 夜里手上没事就在床上；在床上又没人喊，就是睡着。刚起来过的，要一会儿才睡得着 */
  D.inBed = (L, r) => nightOf(L, r) && !r.cur && !r.card && !r.out;
  D.settling = (L, r) => !!r.day && r.day.back > V.abs(L, r.t);
  D.asleep = (L, r) => D.inBed(L, r) && !D.settling(L, r) && !r.open.some(D.wakes) && !early(L, r);
  /* 睡不好的那一夜，天没亮就醒了，再没睡着 */
  const early = (L, r) => { if (!r.nap || !r.nap.bad) return false; const [up, bed] = V.dayOf(L), n = up + DAY - bed; return ((V.abs(L, r.t) - bed) % DAY + DAY) % DAY >= n * (1 - V.rules().live.pep.bad_night); };
  D.eating = r => !!(r.day && r.day.eat);
  /* 快熄灯了：手上没事就去躺下 */
  D.late = (L, r) => { const c = V.clock(L, r.t), bed = V.dayOf(L)[1]; return !c.fast && c.hour >= bed - D.doc().settle; };
  D.start = (L, h) => ({ h, z: 0, up: 0, eat: null, due: null, back: 0, turn: {}, here: {}, ate: {}, slept: [], log: Object.fromEntries(D.kin(L).map(k => [k, []])) });
  D.good = (L, d) => !!d && d.h >= 0 && !!d.log && !!d.turn && !!d.here && D.kin(L).every(k => Array.isArray(d.log[k]));
  /* 别人替你去做了一件：这段时间在忙 */
  D.turn = (L, r, k, act) => { if (r.day) r.day.turn[k] = { act, until: V.abs(L, r.t) + V.minutesOf(L, act, D.doc().turn) / 60 }; };   /* const-ok 一小时 60 分钟 */
  /* 要出门做的事：写在 look.d3.do 里是 out，或者那个约定自己写了 out */
  D.outside = (L, c) => !!c && (!!c.out || (((L.look.d3 || {}).do || {})[c.act] || [])[0] === 'out');

  /* 出门办的事只在上班的钟点办得成 */
  const office = (L, act) => (((L.look.d3 || {}).do || {})[act] || [])[0] === 'out';
  D.errand = (L, act, h) => {
    const [a, b] = D.doc().errand, x = h % DAY, STEP = 0.25; if (!office(L, act)) return h; const p = x >= a && x < b ? h : x < a ? h - x + a : h - x + a + (b - a) * V.rnd(); if (!CY.levelWays.meOut(L, p)) return p;   /* const-ok 一刻钟一刻钟地找 */
    const can = q => q >= V.dayOf(L)[0] && q < 7 * DAY && q % DAY >= a && q % DAY < b && !CY.levelWays.meOut(L, q), late = () => 5 * DAY + a + V.rnd() * (b - a) + (V.rnd() < 0.5 ? DAY : 0);   /* const-ok 周末两天，一半一半 */
    for (let d = STEP; d < DAY / 2; d += STEP) if (can(p + d)) return p + d; return late();   /* const-ok 半天 */
  };
  /* 从第 t 秒起，这件事最早什么时候做得成：人要在家、醒着，办事的地方要开着门 */
  D.open = (L, c, t) => {
    const STEP = 0.25, who = !c.who && c.act in L.people && c.act in L.look.cast ? c.act : null, out = office(L, c.act), [a, b] = D.doc().errand; if (!who && !out) return t;   /* const-ok 一刻钟一刻钟地找 */
    const h = V.abs(L, t), can = q => (!who || D.around(L, who, q)) && (!out || (q % DAY >= a && q % DAY < b && !CY.levelWays.meOut(L, q))); if (can(h)) return t;
    for (let q = Math.ceil(h / STEP) * STEP; q < h + 2 * DAY; q += STEP) if (can(q)) return V.tOf(L, q); return t;
  };
  /* 来串门的回去了，或者出门上班了 */
  D.left = (L, k, h) => k in L.look.cast && (visits(L, k) ? !D.around(L, k, h) : V.isOut(L, k, { day: Math.floor(h / DAY), hour: h % DAY }));

  /* 这个人此刻在家、醒着，手上没有事 */
  D.free = (L, r, k) => k === 'me' || !(k in L.look.cast) || visits(L, k) || /^(at|eat|wash|mind)/.test(D.now(L, r, k));

  /* 你手上这件事在谁身上 */
  const onWhom = (L, r) => { const c = r.cur; if (!c) return null; const x = CY.levelIll.needOf(L, c.act); return c.who || (x ? x.x.who : null) || CY.levelWell.bringTo(c.act) || (L.care && L.care[c.act] ? L.care[c.act].on : null) || c.act; };
  const hash = s => { let n = 7; for (const c of s) n = (n * 31 + c.charCodeAt(0)) % 9973; return n; };   /* const-ok 打散用的质数 */
  /* 离下一顿还有几个小时 */
  const toMeal = x => { const a = CY.levelWell.doc().meals.at.find(q => q > x); return a === undefined ? DAY : a - x; };
  /* 现在开始做 n 个小时，赶不赶得上趁热吃下一顿 */
  D.before = (L, r, n) => n <= toMeal(V.abs(L, r.t) % DAY) + D.doc().meal.wait;
  /* 在家空着的时候：一段时间待一个地方，换着来，同一周里每天不一样；快开饭了才有人站在灶前 */
  const spotOf = (L, k, h) => { const all = ((L.look.d3 || {}).home || {})[k] || ['table'], near = toMeal(h % DAY) <= D.doc().cook; if (near && all.includes('cook') && k === Object.keys(L.look.cast).find(q => (((L.look.d3 || {}).home || {})[q] || []).includes('cook'))) return 'cook'; const own = all.filter(q => q !== 'cook'), list = new Set(own).size < D.doc().spots.length ? [...own, ...D.doc().spots.filter(q => !own.includes(q))] : own, n = Math.floor(h / D.doc().block); return list.length ? list[(hash(L.id + k) + n + Math.floor(h / DAY)) % list.length] : 'table'; };
  const bedOf = (L, k) => (k === 'me' ? [V.dayOf(L)[1], V.dayOf(L)[0]] : byAge(D.doc().bed, L.look.cast[k].age));
  /* 早上起来、晚上睡前，一个接一个用卫生间 */
  const washing = (L, k, x) => { const w = D.doc().wash, i = Object.keys(L.look.cast).filter(q => q !== 'baby' && !visits(L, q)).indexOf(k), [bed, up] = bedOf(L, k), end = bed - D.doc().settle; return i >= 0 && ((x >= up + i * w && x < up + (i + 1) * w) || (x >= end - (i + 1) * w && x < end - i * w)); };
  /* 你自己起床以后和睡前的那一会儿 */
  D.bathing = (L, r) => { const c = V.clock(L, r.t); return !c.fast && !r.cur && washing(L, 'me', c.hour); };
  /* 家里有很小的孩子，醒着的时候总有一个大人带着，几个大人轮着来 */
  const minds = (L, r, k, h) => {
    const M = D.doc().mind, C = L.look.cast, x = h % DAY, small = Object.keys(C).find(q => q !== 'baby' && q !== 'me' && C[q].age < M.under && !visits(L, q)); if (!small || small === k || C[k].age < M.from || onWhom(L, r) === small) return null;
    const up = q => D.around(L, q, h) && !within(x, byAge(D.doc().nap, C[q].age) || [0, 0]); if (!up(small)) return null;
    const list = Object.keys(C).filter(q => q !== 'me' && C[q].age >= M.from && !visits(L, q) && up(q) && !(r.day.turn[q] && r.day.turn[q].until > h) && onWhom(L, r) !== q && CY.levelIll.fit(L, r, q)); return list[Math.floor(h / D.doc().block) % list.length] === k ? small : null;
  };
  /* 平日出门的钟点，提前一点往门口走 */
  const going = (L, k, c) => { const o = outOf(L, k); return Array.isArray(o) && o[0] < o[1] && V.isOut(L, k, { ...c, hour: c.hour + D.doc().leave }); };
  /* 这个钟点能不能当面说上话：醒着、在家；来串门的看来的日子和钟点 */
  D.around = (L, k, h, days) => {
    const x = h % DAY, day = Math.floor(h / DAY), c = { day, hour: x }; if (!(k in L.look.cast)) return true;
    if (visits(L, k)) { const Q = D.doc().visit, S = Q.school, age = L.look.cast[k].age, own = ((L.look.d3 || {}).visit || {})[k] || {}; if ((own.days && !own.days.includes(day)) || (day < 5 && own.after && x < own.after)) return false; return x >= Q.hours[0] && x < Q.hours[1] && (!days || days.includes(day)) && !(day < 5 && age >= S.ages[0] && age < S.ages[1] && x < S.after); }   /* const-ok 周一到周五 */
    const [bed, up] = bedOf(L, k); return !within(x, [bed - D.doc().settle, up]) && !CY.levelWays.busy(L, k, c) && !going(L, k, c);
  };
  /* 一个人想说的话，挪到最近的、说得上的时候 */
  D.fit = (L, k, h, days) => {
    if (D.around(L, k, h, days) && !CY.levelWays.meOut(L, h)) return h; const STEP = 0.25, end = V.abs(L, V.length(L)), first = V.dayOf(L)[0], can = q => q >= first && q < end - 1 && !V.nightAt(L, q) && !CY.levelWays.meOut(L, q) && D.around(L, k, q, days);   /* const-ok 一刻钟一刻钟地找 */
    for (let d = STEP; d < 7 * DAY; d += STEP) for (const s of [1, -1]) if (can(h + s * d)) { const far = h + s * (d + V.rnd() * D.doc().block); return can(far) ? far : h + s * d; }   /* const-ok 一周七天 */
    return h;
  };
  /* 来串门的这一周哪几天来 */
  D.visitDays = (L, k) => { if (!visits(L, k)) return null; const own = (((L.look.d3 || {}).visit || {})[k] || {}).days; if (own) return own; const all = [0, 1, 2, 3, 4, 5, 6].map(d => [V.rnd(), d]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return all.slice(0, D.doc().visit.days); };   /* const-ok 一周七天 */
  D.now = (L, r, k) => {
    const h = V.abs(L, r.t), x = h % DAY, c = V.clock(L, r.t), d = r.day, M = CY.levelWell.doc().meals, dining = M.at.some(a => x >= a && x < a + D.doc().meal.minutes / 60);   /* const-ok 一小时 60 分钟 */
    if (k === 'me') {
      if (r.out) return 'worn'; if (r.cur) return 'do:' + r.cur.act; if (c.away) return 'out'; if (D.asleep(L, r)) return 'sleep'; if (D.inBed(L, r) || (r.card && nightOf(L, r))) return 'woken'; if (d.eat) return 'eat';
      if (D.bathing(L, r)) return 'wash'; if (D.late(L, r)) return 'tobed'; if (CY.levelWays.desk(L, 'me', c)) return 'desk'; const a = V.idling(L, r); return a && !(a in L.people && V.isOut(L, a, c)) ? 'idle:' + a : 'at:lead';
    }
    const mine = onWhom(L, r) === k, phone = r.cur && V.isPhone(L, r.cur.act);
    if (!(k in L.look.cast)) return mine ? 'call' : '';
    if (k === 'baby') return mine ? 'with:' + r.cur.act : d.turn.baby && d.turn.baby.until > h ? 'turn:' + d.turn.baby.act : CY.levelInfant.on(L, r) ? (CY.levelInfant.crying(r) ? 'cry' : CY.levelInfant.asleep(r) ? 'sleep' : 'awake') : r.open.some(o => o.kind === 'care' && L.care[o.act].on === 'baby') ? 'cry' : 'sleep';
    if (mine) return phone ? 'call' : 'with:' + r.cur.act;
    if (visits(L, k)) return D.around(L, k, h) && ((d.here[k] || 0) > h || r.open.some(o => o.act === k && o.kind === 'wish')) ? 'here' : '';
    if (V.isOut(L, k, c) || going(L, k, c)) { const o = outOf(L, k); return o[0] > o[1] ? 'home' : 'out'; }
    if (d.turn[k] && d.turn[k].until > h) return 'turn:' + d.turn[k].act;
    const age = L.look.cast[k].age, nap = byAge(D.doc().nap, age), [bed, up] = bedOf(L, k); if (within(x, [bed - D.doc().settle, up])) return 'sleep';
    if (dining) return 'eat'; if (washing(L, k, x)) return 'wash'; if (CY.levelWays.desk(L, k, c)) return 'desk'; if ((L.ills || []).some(q => q.who === k && q.def.bed) || CY.levelIll.iso(L, k)) return 'bed'; if (nap && within(x, nap)) return 'nap';
    const small = minds(L, r, k, h); return small ? 'mind:' + small : 'at:' + spotOf(L, k, h);
  };
  /* 到了饭点，饭留着：手上空了就坐下吃，过了时候就扒两口凉的 */
  D.serve = (r, at, hot) => { r.day.due = { at, hot }; };
  /* 每人吃了几顿：在家热的、在外面的、凉的或者站着扒的 */
  D.ate = (r, k, i) => { const a = r.day.ate[k] = r.day.ate[k] || [0, 0, 0]; a[i]++; };
  const eatNow = (L, r, kind) => { D.ate(r, 'me', { hot: 0, out: 1, cold: 2 }[kind]); const M = CY.levelWell.doc().meals, p = r.well.p.me; p.food = Math.min(1, p.food + M[kind]); if (CY.levelStrength.on(r)) CY.levelStrength.ate(r, kind); else r.pep = Math.max(r.pep, Math.min(V.pepTop(L, r.s), r.pep + D.doc().meal[kind])); };
  D.eatOut = (L, r) => eatNow(L, r, 'out');
  D.tick = (L, r, say) => {
    const d = r.day, h = V.abs(L, r.t), M = D.doc().meal, night = nightOf(L, r), was = d.h; d.h = h;
    if (d.eat && (d.eat.until <= h || r.cur || r.out)) d.eat = null;
    if (d.due && !night) {
      if (h - d.due.at > M.wait) { eatNow(L, r, 'cold'); d.due = null; say(r, 'skipped', {}); }
      else if (!r.cur && !r.card && !r.out && !V.clock(L, r.t).away) { eatNow(L, r, d.due.hot ? 'hot' : 'cold'); if (!d.due.hot) say(r, 'atecold', {}); d.eat = { until: h + M.minutes / 60 }; d.due = null; }   /* const-ok 一小时 60 分钟 */
    }
    /* 这一夜睡了几小时、起来几次；天亮了说一声 */
    if (night) { if (r.cur && !r.cur.sure) d.busy = true; else if (d.busy) { d.busy = false; d.back = h + D.doc().settle; }
      if (D.asleep(L, r)) { d.z += h - was; d.dozed = true; } else if (d.dozed && r.cur) { d.up++; d.dozed = false; } }
    else if (d.night) { d.slept.push({ h: d.z, up: d.up }); say(r, 'woke', { hours: d.z, times: d.up }); d.z = d.up = 0; d.dozed = d.busy = false; }
    d.night = night;
    for (const k in L.look.cast) if (visits(L, k) && r.cur && onWhom(L, r) === k && !V.isPhone(L, r.cur.act)) d.here[k] = h + D.doc().linger;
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
