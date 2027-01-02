/* 大人这一周的工作做了多少：每个有上班钟点的大人一条，从空往上涨，做满是这周该做的那一份。
   钟点从 look.d3.out、desk 和 L.away 来；上着班才涨，累了涨得慢，去陪病人、应了喊声就停着，晚上坐下来补也算。
   每做完五分之一，心情好一点；做满了再好一点，你的还替下周先垫上一份，接下来冒出来的一件活就抵掉。
   存在 r.work：{ h: 算到几点, done: { 谁: 小时 } }。数在 config/templates/well.yaml 的 work */
(function (CY) {
  const V = CY.level, K = CY.levelWork = {}, DAYS = 5;   /* const-ok 平日五天 */
  const doc = () => CY.levelWell.doc().work, grown = (L, k) => k in L.look.cast && L.look.cast[k].age >= CY.levelWays.doc().grown, span = o => Array.isArray(o) && o[0] < o[1];
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  /* 一天上几个小时的班，没有就是 0 */
  const daily = (L, k) => {
    if (!grown(L, k) || (k !== 'me' && !CY.levelWell.lives(L, k))) return 0; const d3 = L.look.d3 || {}, out = k === 'me' ? L.away : (d3.out || {})[k], desk = (d3.desk || {})[k], [a, b] = CY.levelWays.doc().lunch;
    return span(out) ? out[1] - out[0] : span(desk) ? desk[1] - desk[0] - Math.max(0, Math.min(b, desk[1]) - Math.max(a, desk[0])) : 0;
  };
  K.due = (L, k) => daily(L, k) * DAYS * doc().share;
  K.who = L => (V.path().includes(L.id) ? Object.keys(L.look.cast).filter(k => K.due(L, k) > 0) : []);
  const book = (L, r) => { const w = r.work; return w && w.h >= 0 && w.done && typeof w.done === 'object' ? w : (r.work = { h: V.abs(L, r.t), done: {} }); };
  /* 做到几成，没有班的是 null */
  K.part = (L, r, k) => { const due = K.who(L).includes(k) ? K.due(L, k) : 0, n = r.work && r.work.done && r.work.done[k]; return due ? Math.min(1, (n || 0) / due) : null; };
  const busy = (L, r, k, c) => {
    if (k === 'me') return !r.out && (r.cur ? CY.levelWays.deskAct(r.cur.act) : !!c.away || (CY.levelWays.desk(L, 'me', c) && /^(desk|idle:)/.test(CY.levelDay.now(L, r, 'me'))));
    return !CY.levelTrips.out(r, k) && !CY.levelVisit.trip(r, k) && (V.isOut(L, k, c) || CY.levelDay.now(L, r, k) === 'desk');
  };
  K.tick = (L, r, say) => {
    const X = book(L, r), h = V.abs(L, r.t), dt = h - X.h, c = V.clock(L, r.t), D = doc(); X.h = h; if (!(dt > 0)) return;
    for (const k of K.who(L)) {
      if (!busy(L, r, k, c)) continue; const was = K.part(L, r, k), slow = k === 'me' ? V.slow(r) : 1 + CY.levelFatigue.slowerOf(r, k); if (was >= 1) continue;
      X.done[k] = (own(X.done, k) ? X.done[k] : 0) + dt / slow; const now = K.part(L, r, k), step = Math.floor(now * D.steps) - Math.floor(was * D.steps), p = r.well.p[k]; if (step <= 0) continue;
      const full = now >= 1; if (p) p.mind = Math.min(1, p.mind + step * D.lift + (full ? D.full : 0));
      if (full && k === 'me') { const m = Object.keys(L.meters).find(q => L.meters[q].type === 'debt' && CY.levelWays.deskAct(L.meters[q].from)); if (m) r.bank[m] = (r.bank[m] || 0) + V.part(L, m); }
      say(r, 'worked', { who: k, part: now });
    }
  };
})(globalThis.CY = globalThis.CY || {});
