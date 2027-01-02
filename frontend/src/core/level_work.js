/* 大人的工作、孩子的作业：每天到点来一份，做了就少，没做完的攒到明天。条是「跟得上多少」：满着是不欠，欠得越多越短，欠满 hold 天的份就空了。
   大人的一份是当天上班的钟点，一上班就来；孩子的是放了学来，时长按年纪。上着班、坐在书桌前才做得动，累了慢；家里别的大人欠着，晚上空了会自己坐下补。
   过了该做完的钟点还没做完的才算迟（behind），压着心情的那一份由 LM 的 care_mind 算。每做完这一周的五分之一，心里松快一下；全做满了，你的还替下周先垫上一份。
   存在 r.work：{ h: 算到几点, done: { 谁: 小时 } }，欠多少是现算的。数在 config/templates/well.yaml 的 work */
(function (CY) {
  const V = CY.level, K = CY.levelWork = {}, DAYS = 5;   /* const-ok 平日五天 */
  const doc = () => CY.levelWell.doc().work, grown = (L, k) => k in L.look.cast && L.look.cast[k].age >= CY.levelWays.doc().grown, span = o => Array.isArray(o) && o[0] < o[1];
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  /* 一天上几个小时的班，没有就是 0 */
  const daily = (L, k) => {
    if (!grown(L, k) || (k !== 'me' && !CY.levelWell.lives(L, k))) return 0; const d3 = L.look.d3 || {}, out = k === 'me' ? L.away : (d3.out || {})[k], desk = (d3.desk || {})[k], [a, b] = CY.levelWays.doc().lunch;
    return span(out) ? out[1] - out[0] : span(desk) ? desk[1] - desk[0] - Math.max(0, Math.min(b, desk[1]) - Math.max(a, desk[0])) : 0;
  };
  /* 做作业的孩子：只有主角自己是学生的时候；一天几小时按年纪 */
  const lesson = (L, k) => { const q = k === 'me' && span(L.away) && 'study' in L.acts && !grown(L, k) ? doc().homework.find(x => L.look.cast.me.age < x.until) : null; return q ? q.hours : 0; };
  const load = (L, k) => lesson(L, k) || daily(L, k) * doc().share, DAY = 24;   /* const-ok 一天 24 小时 */
  K.lesson = (L, k) => lesson(L, k) > 0;
  /* 哪件事算在做这份活 */
  K.does = (L, k, act) => (lesson(L, k) ? act === 'study' : CY.levelWays.deskAct(act));
  /* 一天的份几点来、几点该做完 */
  const hoursOf = (L, k) => { if (lesson(L, k)) return [L.away[1], doc().homework_by]; const d3 = L.look.d3 || {}, out = k === 'me' ? L.away : (d3.out || {})[k]; return span(out) ? out : d3.desk[k]; };
  const count = (L, k, h, i) => { const at = hoursOf(L, k)[i]; let n = 0; for (let d = 0; d < DAYS; d++) if (h >= d * DAY + at + (i && lesson(L, k) && d === DAYS - 1 ? 2 * DAY : 0)) n++; return n; };   /* 周五的作业，周日晚上才算迟 */
  const doneOf = (r, k) => (r.work && r.work.done && own(r.work.done, k) ? r.work.done[k] : 0);
  K.due = (L, k) => load(L, k) * DAYS;
  K.who = L => (V.path().includes(L.id) ? Object.keys(L.look.cast).filter(k => K.due(L, k) > 0) : []);
  /* 攒了几小时 */
  K.backlog = (L, r, k) => (K.who(L).includes(k) ? Math.max(0, count(L, k, V.abs(L, r.t), 0) * load(L, k) - doneOf(r, k)) : 0);
  /* 该做完还没做完的，几天的份，最多 1 */
  K.behind = (L, r, k) => (K.who(L).includes(k) ? Math.min(1, Math.max(0, count(L, k, V.abs(L, r.t), 1) * load(L, k) - doneOf(r, k)) / load(L, k)) : 0);
  /* 家里别的大人晚上补：欠了 late 天以上，又在那几个钟点里 */
  K.catching = (L, r, k, h) => { const C = doc().catch_up, x = h % DAY; return k !== 'me' && grown(L, k) && x >= C.at[0] && x < C.at[1] && Math.floor(h / DAY) < DAYS && K.behind(L, r, k) >= C.late; };
  const book = (L, r) => { const w = r.work; return w && w.h >= 0 && w.done && typeof w.done === 'object' ? w : (r.work = { h: V.abs(L, r.t), done: {} }); };
  /* 条有多长：不欠是 1，没有这份活的是 null */
  K.part = (L, r, k) => (K.who(L).includes(k) ? Math.max(0, 1 - K.backlog(L, r, k) / (load(L, k) * doc().hold)) : null);
  /* 这一周的做了几成 */
  K.week = (L, r, k) => (K.who(L).includes(k) ? Math.min(1, doneOf(r, k) / K.due(L, k)) : null);
  const busy = (L, r, k, c) => {
    if (k === 'me') return !r.out && (r.cur ? K.does(L, k, r.cur.act) : lesson(L, k) ? /^idle:study/.test(CY.levelDay.now(L, r, 'me')) : !!c.away || (CY.levelWays.desk(L, 'me', c) && /^(desk|idle:)/.test(CY.levelDay.now(L, r, 'me'))));
    return !CY.levelTrips.out(r, k) && !CY.levelVisit.trip(r, k) && (V.isOut(L, k, c) || CY.levelDay.now(L, r, k) === 'desk');
  };
  K.tick = (L, r, say) => {
    const X = book(L, r), h = V.abs(L, r.t), dt = h - X.h, c = V.clock(L, r.t), D = doc(); X.h = h; if (!(dt > 0)) return;
    for (const k of K.who(L)) {
      if (!busy(L, r, k, c)) continue; const was = K.week(L, r, k), most = count(L, k, h, 0) * load(L, k), slow = k === 'me' ? V.slow(r) : 1 + CY.levelFatigue.slowerOf(r, k); if (was >= 1 || doneOf(r, k) >= most) continue;
      X.done[k] = Math.min(most, doneOf(r, k) + dt / slow); const now = K.week(L, r, k), step = Math.floor(now * D.steps) - Math.floor(was * D.steps), p = r.well.p[k]; if (step <= 0) continue;
      const full = now >= 1; if (p) { const up = step * D.lift + (full ? D.full : 0); p.mind = Math.min(1, p.mind + up); CY.levelMind.add(r, k, { lift: up }); }
      if (full && k === 'me') { const m = Object.keys(L.meters).find(q => L.meters[q].type === 'debt' && CY.levelWays.deskAct(L.meters[q].from)); if (m) r.bank[m] = (r.bank[m] || 0) + V.part(L, m); }
      say(r, 'worked', { who: k, part: now });
    }
  };
})(globalThis.CY = globalThis.CY || {});
