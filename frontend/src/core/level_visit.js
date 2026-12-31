/* 来串门的人：哪天来、几点到、几点走。一家人算一组，一趟写成一条，存在 r.day.visits；在不在、上不上桌、喊不喊你，都看这里。
   小孩子不自己走路：平日由家里的人出门接来，不然跟着带他的大人一起到；走的时候也是。
   一章的来法写在 look.d3.visit，一条一种：who 是谁几点到，days 是哪几天里挑，times 挑几天，to 几点走，bring 谁去接小的。没写的人按 day.yaml 的 visit.default。
   一趟是 { d, in: {谁: 几点该到}, to, by: {谁: 谁带来的}, took: {谁: 谁接走的}, trip: 正在路上接送的, left }，钟点从周一零点数起 */
(function (CY) {
  const V = CY.level, D = CY.levelDay, T = CY.levelVisit = {}, DAY = 24;   /* const-ok 一天 24 小时 */
  const Q = () => D.doc().visit, d3 = L => L.look.d3 || {}, ageOf = (L, k) => L.look.cast[k].age;
  T.is = (L, k) => (d3(L).out || {})[k] === 'visit';
  const small = (L, k) => ageOf(L, k) < D.doc().mind.under, grown = (L, k) => ageOf(L, k) >= D.doc().mind.from;
  const shuffled = a => a.map(q => [V.rnd(), q]).sort((x, y) => x[0] - y[0]).map(q => q[1]), wobble = () => (V.rnd() * 2 - 1) * Q().jitter;   /* const-ok 正负两边 */
  /* 章里写的几种来法，加上没写到的人 */
  const kinds = L => {
    const own = (d3(L).visit || []).map(e => ({ ...e, who: Object.fromEntries(Object.entries(e.who).filter(([k]) => k in L.look.cast && T.is(L, k))) })).filter(e => Object.keys(e.who).length), named = own.flatMap(e => Object.keys(e.who));
    return [...own, ...Object.keys(L.look.cast).filter(k => T.is(L, k) && !named.includes(k)).map(k => { const F = Q().default, S = Q().school, pupil = ageOf(L, k) >= S.ages[0] && ageOf(L, k) < S.ages[1], from = F.from[0] + V.rnd() * (F.from[1] - F.from[0]); return { who: { [k]: pupil ? Math.max(from, S.after) : from }, days: F.days, times: F.times, stay: F.stay }; })];
  };
  const make = (L, e, d) => {
    const h = d * DAY, off = wobble(), last = Object.keys(e.who).some(k => small(L, k)) ? Q().hours_small : Q().hours[1], arrive = Object.fromEntries(Object.entries(e.who).map(([k, x]) => [k, h + Math.max(Q().hours[0], x + off)]));
    return { d, in: arrive, to: Math.min(h + last, e.to ? h + e.to : Math.min(...Object.values(arrive)) + e.stay), bring: e.bring || [], by: {}, took: {}, trip: null, left: false };
  };
  T.plan = L => kinds(L).flatMap(e => shuffled(e.days).slice(0, e.times || e.days.length).map(d => make(L, e, d))).sort((a, b) => a.to - b.to);
  const all = r => (r && r.day && r.day.visits) || [];
  const inside = (v, k) => !v.left && k in v.by;
  /* 此刻在不在你家 */
  T.here = (r, k) => all(r).some(v => inside(v, k));
  /* 住在这里的人，此刻出门接送去了 */
  T.trip = (r, k) => all(r).some(v => v.trip && v.trip.k === k);
  /* 第 h 小时在不在：现在就看人，往后看说好的钟点 */
  T.at = (r, k, h) => (h <= r.day.h ? T.here(r, k) : all(r).some(v => !v.left && k in v.in && (inside(v, k) || h >= v.in[k]) && h < v.to));
  /* 从第 h 小时起，最早几点见得到；这周再不来就是 null */
  T.next = (r, k, h) => { const a = all(r).filter(v => !v.left && k in v.in && v.to > h).map(v => (inside(v, k) ? h : Math.max(h, v.in[k]))); return a.length ? Math.min(...a) : null; };
  /* 从第 h 小时起的几趟，各从几点到几点 */
  T.spans = (r, k, h) => all(r).filter(v => !v.left && k in v.in && v.to > h).map(v => [Math.max(h, v.in[k]), v.to]);
  /* n 个钟点，均匀散在这几趟里 */
  T.spread = (r, k, n) => { const M = Q().margin, S = T.spans(r, k, 0).map(([a, b]) => [a + M, b - M]).filter(([a, b]) => b > a), sum = S.reduce((s, [a, b]) => s + b - a, 0); if (!S.length) return []; return Array.from({ length: n }, (_, i) => { let left = (i + V.rnd()) / n * sum; for (const [a, b] of S) { if (left <= b - a) return a + left; left -= b - a; } return S[S.length - 1][1]; }); };
  /* 谁去接送：写好的先去，再是家里别的大人 */
  const escort = (L, r, v) => [...v.bring, ...Object.keys(L.look.cast)].find(k => k in L.look.cast && k !== 'me' && k !== 'baby' && !T.is(L, k) && grown(L, k) && D.idleHands(L, r, k));
  /* 家里、来客里都没有大人能带小的：由你去接、由你送回去，各走一趟。kid 是路上要陪着的那个 */
  const alone = (L, v) => !v.bring.some(k => k in L.look.cast) && !Object.keys(L.look.cast).some(k => k !== 'me' && k !== 'baby' && grown(L, k) && (!T.is(L, k) || k in v.in));
  const send = (L, r, v, way, kid) => { if (v.mine === way || CY.levelWays.laidUp(L, r, 'me')) return; v.mine = way; r.q.unshift({ k: ++r.uid, act: kid, item: null, sure: true, out: true, fetch: way, mins: Q().trip * 60 }); };   /* const-ok 一小时 60 分钟 */
  /* 你动身了：送回去的，从这时起就不在家里；接到了，一起进门 */
  T.go = (L, r, way) => { if (way !== 'out') return; const v = all(r).find(q => !q.left && q.mine === 'out'); if (v) { for (const k in v.by) v.took[k] = 'me'; v.left = true; } };
  T.arrive = (L, r, way) => { if (way !== 'in') return; const v = all(r).find(q => !q.left && q.mine === 'in' && !Object.keys(q.by).length); if (v) for (const k in v.in) if (small(L, k)) v.by[k] = 'me'; };
  const seesMe = (L, r, v) => { const k = r.cur && D.whom(L, r); return !!k && inside(v, k) && !r.cur.far; };
  T.tick = (L, r, h) => {
    const far = Q().trip; for (const v of all(r)) {
      if (v.trip && h >= v.trip.until) { if (v.trip.for === 'in') for (const k in v.in) if (!(k in v.by) && small(L, k)) v.by[k] = v.trip.k; v.trip = null; }
      if (v.left) continue; const due = Object.keys(v.in).filter(k => !(k in v.by));
      for (const k of due) if (!small(L, k) && h >= v.in[k]) v.by[k] = k;
      const kids = due.filter(k => small(L, k)), adult = Object.keys(v.by).find(k => grown(L, k));
      if (kids.length && adult) for (const k of kids) v.by[k] = adult;
      else if (kids.length && !v.trip && h >= Math.min(...kids.map(k => v.in[k])) - far && h < v.to - far && (v.bring.length || !Object.keys(v.in).some(k => grown(L, k)))) { const k = escort(L, r, v); if (k) v.trip = { k, until: h + far, for: 'in' }; else if (alone(L, v)) send(L, r, v, 'in', kids[0]); }
      const guests = Object.keys(v.by); if (h < v.to || v.trip) continue; if (!guests.length) { v.left = true; if (v.mine) r.q = r.q.filter(c => c.fetch !== 'in'); continue; }
      /* 话说完、饭吃完再走 */
      if (h < v.to + Q().hold && (seesMe(L, r, v) || guests.some(k => D.sitting(r, k, h)))) continue;
      if (guests.every(k => small(L, k)) && alone(L, v) && h < v.to + Q().hold) { send(L, r, v, 'out', guests[0]); if (v.mine === 'out') continue; }
      const lone = guests.filter(k => small(L, k)), with_ = guests.find(k => grown(L, k)), back = lone.length && !with_ ? escort(L, r, v) : null; if (lone.length && !with_ && !back && h < v.to + Q().hold) continue;
      for (const k of guests) v.took[k] = small(L, k) ? with_ || back || 'far' : k; v.left = true; if (back) v.trip = { k: back, until: h + far, for: 'out' };
    }
  };
  /* 你去把 k 接来，或者请来：今天本来要来的就提前，没有就照他平常的来法添一趟 */
  T.fetch = (L, r, k) => {
    if (!T.is(L, k) || T.here(r, k)) return; const h = V.abs(L, r.t), d = Math.floor(h / DAY); let v = all(r).find(q => !q.left && q.d === d && k in q.in);
    if (!v) { const e = kinds(L).find(q => k in q.who); v = make(L, { ...e, who: Object.fromEntries(Object.entries(e.who).filter(([p, x]) => p === k || x > h % DAY)) }, d); v.to = Math.max(v.to, h + Q().least); r.day.visits.push(v); }
    v.in[k] = h; v.by[k] = small(L, k) ? 'me' : k; v.trip = null;
  };
  /* 说了改天：今天不来了 */
  T.cancel = (L, r, k) => { const d = Math.floor(V.abs(L, r.t) / DAY); for (const v of all(r)) if (!v.left && v.d === d && !(k in v.by)) { delete v.in[k]; if (!Object.keys(v.in).length) v.left = true; } };
  T.good = a => Array.isArray(a) && a.every(v => v && v.in && v.by && v.took && v.to >= 0);
})(globalThis.CY = globalThis.CY || {});
