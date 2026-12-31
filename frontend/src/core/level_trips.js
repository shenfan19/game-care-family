/* 住在这里的人白天出门：不上班的去买菜、走走，小的上学有大人送、有大人接，腿脚不便的有人陪着下楼。
   一周的打算开周时排好，存在 r.day.outs，一趟一条：{ who: 一起去的, why, at: 想几点走, last: 过了这时就不去了, hours, from: 真的几点走的, until, done }，钟点从周一零点数起。
   该走的时候家里走不开就等一会儿；家里有离不开人的，总留一个大人。
   同一份文件里还有两样：空着的时候在做什么（D.pastime），和夜里要起来的人（T.up）。数在 config/templates/day.yaml 的 outing、pastime、night_up */
(function (CY) {
  const V = CY.level, D = CY.levelDay, T = CY.levelTrips = {}, DAY = 24, WEEK = 7;   /* const-ok 一天 24 小时，一周七天 */
  const O = () => D.doc().outing, cast = L => L.look.cast, grown = (L, k) => cast(L)[k].age >= CY.levelWays.doc().grown;
  const stays = (L, k) => (O().indoors[L.id] || []).includes(k);
  const roams = L => Object.keys(cast(L)).filter(k => k !== 'me' && k !== 'baby' && CY.levelWell.lives(L, k) && grown(L, k) && !stays(L, k) && !CY.levelIll.iso(L, k) && !(L.ills || []).some(q => q.who === k && q.def.bed));
  const some = (list, n) => list.map(q => [V.rnd(), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]), between = ([a, b]) => a + V.rnd() * (b - a);
  /* 上班的那几天不算空着 */
  const freeAt = (L, k, d, x) => !CY.levelWays.busy(L, k, { day: d, hour: x });
  T.plan = L => {
    if (!V.path().includes(L.id)) return []; const Q = O(), out = [], used = {}, add = (who, why, d, x, hours, must) => { const at = d * DAY + x; out.push({ who, why, at, last: at + (must ? Q.late_school : Q.late), hours, ...(must ? { must: true } : {}) }); for (const k of who) used[k + d] = true; };
    /* 上学的小的：家里大人送到、接回 */
    const pupils = [...Object.keys(cast(L)).filter(k => k !== 'me' && Array.isArray(((L.look.d3 || {}).out || {})[k]) && cast(L)[k].age < Q.school.until), ...(L.away && cast(L).me.age < Q.school.until ? ['me'] : [])], hosts = roams(L), first = Q.school.who[L.id] || [];
    for (const k of pupils) { const [a, b] = k === 'me' ? L.away : L.look.d3.out[k]; for (let d = 0; d < 5; d++) for (const x of [a, b]) { const who = [...first, ...hosts].find(q => hosts.includes(q) && freeAt(L, q, d, x)); if (who) add([who], 'school', d, x === a ? a - (k === 'me' ? 0 : D.doc().leave) : b - Q.school.hours, Q.school.hours + (x === a && k !== 'me' ? D.doc().leave : 0), true); } }   /* const-ok 周一到周五 */
    for (const q of Q.own[L.id] || []) if (q.who.every(k => k in cast(L) && CY.levelWell.lives(L, k))) for (const d of some(q.days, q.times || q.days.length)) if (q.who.every(k => freeAt(L, k, d, q.at))) add(q.who, q.why, d, q.at, q.hours);
    for (const k of hosts) {
      const idle = Array.from({ length: WEEK }, (_, d) => d).filter(d => !used[k + d] && Q.slots.every(s => freeAt(L, k, d, s.from[0]))), works = idle.length + Object.keys(used).filter(q => q.slice(0, -1) === k).length < WEEK - 1, had = Object.keys(used).filter(q => q.slice(0, -1) === k).length;
      for (const d of some(idle, works ? Q.weekend : Math.max(0, Q.days - had))) { const s = Q.slots[V.rnd() < Q.early ? 0 : 1]; add([k], s.why, d, between(s.from), between(s.hours)); }
    }
    return out.sort((a, b) => a.at - b.at);
  };
  const all = r => (r && r.day && r.day.outs) || [];
  const going = (q, k) => q.until !== undefined && !q.done && q.who.includes(k);
  T.trip = (r, k) => all(r).find(q => going(q, k)) || null;
  T.out = (r, k) => !!T.trip(r, k);
  /* 第 h 小时在不在外面：现在看人，往后看打算 */
  T.at = (r, k, h) => (h <= r.day.h ? T.out(r, k) : all(r).some(q => !q.done && q.who.includes(k) && (q.until !== undefined ? h < q.until : h >= q.at && h < q.at + q.hours)));
  /* 离不开人的：小的、宝宝、要人扶的、自己还小的主角 */
  const needy = (L, r, left) => Object.keys(cast(L)).filter(k => !left.includes(k) && (k === 'baby' || cast(L)[k].age < CY.levelWays.doc().mind || (O().watched[L.id] || []).includes(k)) && (k === 'baby' || (k === 'me' ? !V.clock(L, r.t).away : !/^(out|home|)$/.test(D.now(L, r, k)))));
  const kept = (L, r, left) => !needy(L, r, left).length || Object.keys(cast(L)).some(k => k !== 'baby' && !left.includes(k) && !stays(L, k) && grown(L, k) && (k === 'me' ? !V.clock(L, r.t).away && !r.out && !D.outside(L, r.cur) : D.upright(L, r, k) && CY.levelIll.fit(L, r, k)));
  /* 送孩子等不得：手上是洗碗扫地这些就放下 */
  const quits = (L, r, k) => { const [is, of] = D.now(L, r, k).split(/:(.*)/); return is === 'turn' && !!CY.levelChores.job(of); };
  /* 今天没走成，改到明天同一个钟点 */
  const later = (L, r, q) => { const at = q.at + DAY, d = Math.floor(at / DAY); if (q.must || d >= WEEK || q.who.some(k => !freeAt(L, k, d, at % DAY) || all(r).some(o => o !== q && !o.done && o.who.includes(k) && Math.floor(o.at / DAY) === d))) return false; q.at = at; q.last += DAY; return true; };
  /* 来了客人：自己来的大人不用陪着，小的要有人在 */
  const guests = (L, r) => Object.keys(cast(L)).filter(k => CY.levelVisit.is(L, k) && CY.levelVisit.here(r, k)), hosted = (L, r, left) => guests(L, r).some(k => grown(L, k)) || !V.clock(L, r.t).away || kept(L, r, left);
  /* 小的是谁接来的，人在的时候谁就不自己出门 */
  const brought = (L, r, k) => ((r.day && r.day.visits) || []).some(v => !v.left && Object.keys(v.by).some(g => g !== k && v.by[g] === k && !grown(L, g)));
  const ready = (L, r, q, h) => q.who.every(k => (cast(L)[k].age < CY.levelWays.doc().mind ? D.upright(L, r, k) && !D.sitting(r, k, h) && D.whom(L, r) !== k : (D.idleHands(L, r, k) || (q.must && quits(L, r, k))) && !D.sitting(r, k, h) && D.whom(L, r) !== k)
    && (q.must || !r.open.some(o => o.who === k || o.act === k || (L.care && L.care[o.act] && L.care[o.act].on === k))));
  T.tick = (L, r, h) => {
    for (const q of all(r)) {
      if (q.done) continue; if (q.until !== undefined) { if (h >= q.until) q.done = true; continue; } if (h < q.at) continue; if (h > q.last) { if (!later(L, r, q)) q.done = q.missed = true; continue; }
      if (!q.must && (r.card || q.who.some(k => brought(L, r, k)) || guests(L, r).length && !hosted(L, r, q.who) || CY.levelWell.toEat(L, r, h) < q.hours + O().before)) continue;
      if (ready(L, r, q, h) && kept(L, r, q.who)) { for (const k of q.who) delete r.day.turn[k]; q.from = h; q.until = q.must ? Math.max(h + D.doc().leave, q.at + q.hours) : h + q.hours; }
    }
  };
  /* 你要出门办事：家里有离不开人的，别的大人都还没回来，就等到有人进门 */
  T.covered = (L, r, h) => !(O().watched[L.id] || []).some(k => k in cast(L)) || Object.keys(cast(L)).some(k => k !== 'me' && k !== 'baby' && !stays(L, k) && grown(L, k) && !T.at(r, k, h) && !CY.levelWays.busy(L, k, { day: Math.floor(h / DAY), hour: h % DAY }) && !CY.levelVisit.is(L, k)) || !all(r).some(q => going(q, q.who[0]) && h < q.until);
  T.good = a => Array.isArray(a) && a.every(q => q && Array.isArray(q.who) && q.at >= 0 && q.hours > 0 && q.last >= q.at);

  /* ---------- 空着的时候在做什么：看坐在哪、多大年纪，一段时间换一样 ---------- */
  D.pastime = (L, k, spot, h) => {
    const list = D.doc().pastime[spot] || D.doc().pastime.any, row = list.find(q => cast(L)[k].age < q.until); if (!row) return null; let n = Math.floor(h / D.doc().block) + Math.floor(h / DAY); for (const c of k) n += c.charCodeAt(0); return row.do[n % row.do.length];
  };

  /* ---------- 夜里要起来的人：谁起来、谁扶着，跟着那天夜里说好的走 ---------- */
  const NU = L => D.doc().night_up[L.id];
  const dice = (L, n) => { let x = n * 7919 + 13; for (const c of L.id) x = (x * 31 + c.charCodeAt(0)) % 9973; return x / 9973; };   /* const-ok 打散用的质数 */
  T.helper = (L, r, n) => { const q = NU(L), w = r.watch && L.nights && L.nights[r.watch]; if (!w || !q) return null; if ((q.swap || []).includes(r.watch) && n % 2) return 'me'; const k = Object.keys(w.who || {}).find(p => p in cast(L)); return k || (w.me && q.who !== 'me' ? 'me' : null); };   /* const-ok 隔一夜 */
  /* 第 h 小时，这个家里是不是正有人起来：给回 { who, by } */
  T.up = (L, r, h) => {
    const q = NU(L); if (!q || !(q.who in cast(L)) || !r.watch) return null; const x = h % DAY, n = Math.floor((h - DAY / 2) / DAY), past = x < DAY / 2 ? x + DAY : x;   /* const-ok 从中午数起是同一夜 */
    const i = q.at.findIndex(([a, b], j) => { if (j && dice(L, n) > q.twice) return false; const t = a + dice(L, n * 5 + j + 1) * (b - a); return past >= t && past < t + q.hours; }); return i < 0 ? null : { who: q.who, by: T.helper(L, r, n) };   /* const-ok 打散 */
  };
  T.upNow = (L, r, k, h) => { const q = T.up(L, r, h); return q && (q.who === k || q.by === k) ? q : null; };
})(globalThis.CY = globalThis.CY || {});
