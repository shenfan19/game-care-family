/* 大人的工作、孩子的作业：平日每天到点来一份，做了就少，没做完的攒着。只有这一本账，手上的活那条红线由它算出来。
   大人的一份是当天上班的钟点，一上班就来；孩子的是放了学来，时长按年纪。临时多出来的活另记，写着几点该做完。上着班、坐在书桌前才做得动，累了慢。
   到了该做完的钟点还没做完的才算迟，上着班就随钟点算：你的每迟满一格那么多就掉一格，补上还回来；迟了也压心情，那一份由 LM 的 care_mind 算。家里别的大人欠着，晚上空了会自己坐下补，不画条。
   每做完这一周的五分之一，心里松快一下。存在 r.work：{ h: 算到几点, done: { 谁: 小时 }, lots: 多出来的 }，迟多少是现算的。数在 config/templates/well.yaml 的 work */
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
  /* 到第 h 小时该做完几天的份：大人上着班就随钟点往上走，不等下班那一刻；作业到点才算 */
  const dueBy = (L, k, h) => { if (lesson(L, k)) return count(L, k, h, 1); const [a, b] = hoursOf(L, k); let n = 0; for (let d = 0; d < DAYS; d++) n += Math.max(0, Math.min(1, (h - d * DAY - a) / (b - a))); return n; };
  const doneOf = (L, r, k) => (r.work && r.work.done ? (own(r.work.done, k) ? r.work.done[k] : 0) : dueBy(L, k, V.abs(L, r.t)) * load(L, k));   /* 还没开始记的，当作跟得上 */
  K.due = (L, k) => load(L, k) * DAYS;
  K.who = L => (V.path().includes(L.id) ? Object.keys(L.look.cast).filter(k => K.due(L, k) > 0) : []);
  /* 你的活积久了掉哪条红线的格。没有平日活的章、没写这条的章是 null，那时照老办法一件一件地欠 */
  const found = new WeakMap();
  K.meter = L => { if (!found.has(L)) found.set(L, (K.who(L).includes('me') && Object.keys(L.meters).find(m => L.meters[m].type === 'debt' && K.does(L, 'me', L.meters[m].from))) || null); return found.get(L); };
  K.is = (L, m) => !!m && K.meter(L) === m;
  /* 一格是几小时：大人约半天，学生一晚的作业 */
  K.unit = L => lesson(L, 'me') || doc().cell;
  /* 平日之外多出来的：{ h: 几小时, at: 几点来的, due: 几点该做完 } */
  const lots = (r, k) => (k === 'me' && r.work && Array.isArray(r.work.lots) ? r.work.lots : []), sum = a => a.reduce((n, q) => n + q.h, 0);
  const now = (L, r) => V.abs(L, r.t), came = (L, r, k) => count(L, k, now(L, r), 0) * load(L, k) + sum(lots(r, k));
  /* 来了没做的几小时，今天手上那份也算 */
  K.backlog = (L, r, k) => (K.who(L).includes(k) ? Math.max(0, came(L, r, k) - doneOf(L, r, k)) : 0);
  /* 过了点还没做完的几小时 */
  const late = (L, r, k) => (K.who(L).includes(k) ? Math.max(0, dueBy(L, k, now(L, r)) * load(L, k) + sum(lots(r, k).filter(q => q.due <= now(L, r))) - doneOf(L, r, k)) : 0);
  /* 攒在手上的几小时：到这会儿该做完没做完的，加上多出来的 */
  K.owed = (L, r, k = 'me') => (K.who(L).includes(k) ? Math.max(0, dueBy(L, k, now(L, r)) * load(L, k) + sum(lots(r, k)) - doneOf(L, r, k)) : 0);
  K.pieces = (L, r) => K.owed(L, r) / K.unit(L);
  /* 空着就该坐下来做：作业当天做完，大人攒到半份才动 */
  K.wants = (L, r) => K.owed(L, r) > (lesson(L, 'me') ? 0 : K.unit(L) * V.rules().live.idle.due);
  /* 迟了的合几天的份，最多 1 */
  K.behind = (L, r, k) => (K.who(L).includes(k) ? Math.min(1, late(L, r, k) / load(L, k)) : 0);
  /* 这一周平日的份做了几成 */
  K.week = (L, r, k) => (K.who(L).includes(k) ? Math.min(1, doneOf(L, r, k) / K.due(L, k)) : null);
  /* 家里别的大人晚上补：欠了 late 天以上，又在那几个钟点里 */
  K.catching = (L, r, k, h) => { const C = doc().catch_up, x = h % DAY; return k !== 'me' && grown(L, k) && x >= C.at[0] && x < C.at[1] && Math.floor(h / DAY) < DAYS && K.behind(L, r, k) >= C.late; };
  const book = (L, r) => {
    const w = r.work, good = w && w.h >= 0 && w.done && typeof w.done === 'object', X = good ? w : (r.work = { h: now(L, r), done: {} }), kept = k => dueBy(L, k, now(L, r)) * load(L, k);
    if (!good) for (const k of K.who(L)) X.done[k] = kept(k);   /* 没有记录的旧半周：前几天当作做完了 */
    if (!Array.isArray(X.lots)) { X.lots = []; const m = K.meter(L); if (m) { X.done.me = Math.max(doneOf(L, r, 'me'), kept('me')); if (r.meters[m] > 0) X.lots.push({ h: r.meters[m] * K.unit(L), at: now(L, r), due: now(L, r) }); } }   /* 上周带来的，和旧存档里欠着的：照红线上写的算 */
    return X;
  };
  /* 积满一份掉一格，补上就还回来 */
  K.sync = (L, r, say) => { const m = K.meter(L); if (!m) return; const was = r.meters[m], n = Math.floor(late(L, r, 'me') / K.unit(L) + 1e-6); r.meters[m] = n; if (n > was) say(r, 'worse', { m }); };   /* const-ok 浮点误差 */
  /* 多出来 h 小时，几点该做完 */
  const add = (L, r, h, due) => book(L, r).lots.push({ h, at: now(L, r), due });
  /* 选了会误工的：欠的当场就算上 */
  K.lose = (L, r, n, say) => { add(L, r, n * K.unit(L), now(L, r)); K.sync(L, r, say); };
  /* 有人替你做了 n 份 */
  K.spare = (L, r, n, say) => { const X = book(L, r); X.done.me = doneOf(L, r, 'me') + n * K.unit(L); K.sync(L, r, say); };
  /* 临时多出来的：离下班还有 notice 小时以上就今天要，不然明天下班前；没有明天了就周日晚上。学生每天的作业本来就算着，只说一声 */
  K.extra = (L, r) => {
    const E = doc().extra, h = now(L, r); book(L, r); if (lesson(L, 'me')) return; const end = hoursOf(L, 'me')[1]; let due = 6 * DAY + doc().homework_by;   /* const-ok 周日 */
    for (let d = DAYS - 1; d >= 0; d--) if (d * DAY + end >= h + E.notice) due = d * DAY + end; add(L, r, E.hours, due);
  };
  /* 一周冒出几回、几点冒出来：大人在上班的钟点里；学生每天放学一回 */
  K.share = L => (lesson(L, 'me') ? null : 1 / doc().extra.times);
  K.askAt = (L, h, i) => { const [a, b] = hoursOf(L, 'me'), d = Math.min(DAYS - 1, Math.floor(h / DAY)); return lesson(L, 'me') ? (i < DAYS ? i * DAY + a : null) : d * DAY + a + (b - a) * V.rnd(); };
  const idles = (L, r) => { const q = /^idle:(.*)$/.exec(CY.levelDay.now(L, r, 'me')); return !!q && K.does(L, 'me', q[1]); };
  /* 正走过去的还没开始：那时开头跟着往后挪 */   /* const-ok 浮点误差 */
  const busy = (L, r, k, c) => {
    if (k === 'me') return !r.out && (r.cur ? K.does(L, k, r.cur.act) && now(L, r) > V.abs(L, r.cur.from) + 1e-6 : idles(L, r) ? true : !!c.away || (CY.levelWays.desk(L, 'me', c) && /^(desk|idle:)/.test(CY.levelDay.now(L, r, 'me'))));
    return !CY.levelTrips.out(r, k) && !CY.levelVisit.trip(r, k) && (V.isOut(L, k, c) || CY.levelDay.now(L, r, k) === 'desk');
  };
  /* 此刻在上班：只算大人有报酬的那份，路上和家里的书桌也算，作业不算 */
  K.paid = (L, r, k) => K.who(L).includes(k) && !lesson(L, k) && busy(L, r, k, V.clock(L, r.t));
  K.tick = (L, r, say) => {
    const X = book(L, r), h = now(L, r), dt = h - X.h, c = V.clock(L, r.t), D = doc(); X.h = h; if (!(dt > 0)) return;
    for (const k of K.who(L)) {
      if (!busy(L, r, k, c)) continue; const me = k === 'me', ahead = me && r.cur && K.meter(L) ? K.unit(L) : 0, was = K.week(L, r, k), most = came(L, r, k) + ahead, slow = me ? V.slow(r) : 1 + CY.levelFatigue.slowerOf(r, k); if (doneOf(L, r, k) >= most) continue;   /* 你自己坐下来做的，可以先做出一份 */
      const pace = me && !r.cur && !c.away && !CY.levelWays.desk(L, 'me', c) ? V.rules().live.idle.pace : 1;   /* 空着随手做的慢 */
      X.done[k] = Math.min(most, doneOf(L, r, k) + dt * pace / slow); const part = K.week(L, r, k), step = Math.floor(part * D.steps) - Math.floor(was * D.steps), p = r.well.p[k]; if (step <= 0 || !p) continue;
      const up = step * D.lift + (part >= 1 ? D.full : 0); p.mind = Math.min(1, p.mind + up); CY.levelMind.add(r, k, { lift: up });
    }
    K.sync(L, r, say);
  };
})(globalThis.CY = globalThis.CY || {});
