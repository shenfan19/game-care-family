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
    const times = k => (k === 'me' ? L.away : L.look.d3.out[k]), runs = pupils.filter((k, i) => pupils.findIndex(q => String(times(q)) === String(times(k))) === i);   /* 同一个钟点上学的，一趟送 */
    for (const k of runs) { const [a, b] = times(k); for (let d = 0; d < 5; d++) for (const x of [a, b]) { const who = [...first, ...hosts].find(q => hosts.includes(q) && freeAt(L, q, d, x)); if (who) add([who], 'school', d, x === a ? a - (k === 'me' ? 0 : D.doc().leave) : b - Q.school.hours, Q.school.hours + (x === a && k !== 'me' ? D.doc().leave : 0), true); } }   /* const-ok 周一到周五 */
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
  /* 马上要去接送孩子，还没出门：这会儿不喊人陪，也不去拉住 TA；玩家自己点的不算 */
  T.leaving = (r, k, h) => all(r).some(q => q.must && !q.done && q.until === undefined && q.who.includes(k) && h >= q.at - O().ready && h <= q.last);
  /* 第 h 小时在不在外面：现在看人，往后看打算 */
  T.at = (r, k, h) => (h <= r.day.h ? T.out(r, k) : all(r).some(q => !q.done && q.who.includes(k) && (q.until !== undefined ? h < q.until : h >= q.at && h < q.at + q.hours)));
  /* 离不开人的：小的、宝宝、要人扶的、自己还小的主角 */
  const needy = (L, r, left) => Object.keys(cast(L)).filter(k => !left.includes(k) && (k === 'baby' || cast(L)[k].age < CY.levelWays.doc().mind || (O().watched[L.id] || []).includes(k)) && !(T.beside(r, k) && D.outside(L, r.cur)) && (k === 'baby' || (k === 'me' ? !V.clock(L, r.t).away : !/^(out|home|)$/.test(D.now(L, r, k)))));
  const kept = (L, r, left) => !needy(L, r, left).length || Object.keys(cast(L)).some(k => k !== 'baby' && !left.includes(k) && !stays(L, k) && grown(L, k) && (k === 'me' ? !V.clock(L, r.t).away && !r.out && !D.outside(L, r.cur) : D.upright(L, r, k) && CY.levelIll.fit(L, r, k)));
  /* 送孩子等不得：手上是洗碗扫地这些就放下 */
  const quits = (L, r, k) => { const [is, of] = D.now(L, r, k).split(/:(.*)/); return is === 'turn' && !!CY.levelChores.job(of); };
  /* 今天没走成，改到明天同一个钟点 */
  const later = (L, r, q) => { const at = q.at + DAY, d = Math.floor(at / DAY); if (q.must || d >= WEEK || q.who.some(k => !freeAt(L, k, d, at % DAY) || all(r).some(o => o !== q && !o.done && o.who.includes(k) && Math.floor(o.at / DAY) === d))) return false; q.at = at; q.last += DAY; return true; };
  /* 来了客人：自己来的大人不用陪着，小的要有人在 */
  const guests = (L, r) => Object.keys(cast(L)).filter(k => CY.levelVisit.is(L, k) && CY.levelVisit.here(r, k)), hosted = (L, r, left) => guests(L, r).some(k => grown(L, k)) || !V.clock(L, r.t).away || kept(L, r, left);
  /* 小的是谁接来的，人在的时候谁就不自己出门 */
  const brought = (L, r, k) => ((r.day && r.day.visits) || []).some(v => !v.left && Object.keys(v.by).some(g => g !== k && v.by[g] === k && !grown(L, g)));
  /* 家里有人正弄着 TA，弄完再出门 */
  const held = (r, k, h) => Object.keys(r.day.turn).some(p => p !== k && r.day.turn[p].act === k && r.day.turn[p].until > h);
  const ready = (L, r, q, h) => q.who.every(k => !held(r, k, h)) && q.who.every(k => (cast(L)[k].age < CY.levelWays.doc().mind ? D.upright(L, r, k) && !D.sitting(r, k, h) && D.whom(L, r) !== k : (D.idleHands(L, r, k) || (q.must && quits(L, r, k))) && !D.sitting(r, k, h) && D.whom(L, r) !== k)
    && (q.must || !r.open.some(o => o.who === k || o.act === k || (L.care && L.care[o.act] && L.care[o.act].on === k))));
  /* ---------- 陪着去医院 ----------
     你自己去的那一趟，喊声里写着要本人到场的（红线的 with），那个人跟你一起出门；
     请别人陪着去、约定里由别人陪着去的（trip），两个人一起出门，上着班的请假去，医院没开门就等到开门 */
  T.company = (L, r, c) => { const o = c && c.item && r.open.find(q => q.id === c.item), k = (c && c.with) || (o && o.m && (L.meters[o.m].with || [])[o.line]); return [].concat(k || []).filter(q => q in cast(L)); };
  T.beside = (r, k) => !!r.cur && (r.cur.with || []).includes(k);
  const openFrom = (h, n) => { const [a, b] = D.doc().errand, x = h % DAY; return x < a ? h - x + a : x + n <= b ? h : h - x + DAY + a; };
  T.arrange = (L, r, x) => { const h = V.abs(L, r.t), at = openFrom(h, x.hours), who = x.who.filter(k => k in cast(L)); if (who.length < x.who.length || at >= WEEK * DAY || !r.day) return false; r.day.outs.push({ who, why: x.why, at, last: at + O().wait, hours: x.hours, must: true, ask: true }); return true; };
  const asked = (L, r, q) => q.who.every(k => !T.out(r, k) && D.whom(L, r) !== k && !/^(sleep|nap|with|turn)/.test(D.now(L, r, k)));
  /* 正和你一起在外面 */
  T.withMe = (L, r, k) => D.outside(L, r.cur) && (T.beside(r, k) || D.whom(L, r) === k);
  /* 陪着的人在跟前，身上要人帮的，路上就帮了 */
  T.tended = (L, r, k) => (all(r).some(q => going(q, k) && q.who.length > 1)) || T.withMe(L, r, k);
  T.tick = (L, r, h) => {
    rouse(L, r, h);
    for (const q of all(r)) {
      if (q.ask && q.until === undefined && !q.done) { if (h < q.at) continue; if (asked(L, r, q)) { for (const k of q.who) delete r.day.turn[k]; q.from = h; q.until = h + q.hours; } else if (h > q.last) { q.at = openFrom(h - h % DAY + DAY, q.hours); q.last = q.at + O().wait; if (q.at >= WEEK * DAY) q.done = q.missed = true; } continue; }
      if (q.done) continue; if (q.until !== undefined) { if (h >= q.until) q.done = true; continue; } if (h < q.at) continue; if (h > q.last) { if (!later(L, r, q)) q.done = q.missed = true; continue; }
      if (!q.must && (r.card || q.who.some(k => brought(L, r, k)) || guests(L, r).length && !hosted(L, r, q.who) || CY.levelWell.toEat(L, r, h) < q.hours + O().before)) continue;
      if (ready(L, r, q, h) && kept(L, r, q.who)) { for (const k of q.who) delete r.day.turn[k]; q.from = h; q.until = q.must ? Math.max(h + D.doc().leave, q.at + q.hours) : h + q.hours; }
    }
  };
  /* 你要出门办事：家里有离不开人的，别的大人都还没回来，就等到有人进门 */
  const works = (L, k, h) => CY.levelWays.busy(L, k, { day: Math.floor(h / DAY), hour: h % DAY });   /* 正要去上班的也不算在家 */
  T.covered = (L, r, h) => !(O().watched[L.id] || []).some(k => k in cast(L)) || Object.keys(cast(L)).some(k => k !== 'me' && k !== 'baby' && !stays(L, k) && grown(L, k) && !T.at(r, k, h) && !works(L, k, h) && !works(L, k, h + D.doc().leave) && !CY.levelVisit.is(L, k)) || !all(r).some(q => going(q, q.who[0]) && h < q.until);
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
  /* ---------- 别的人夜里醒来 ----------
     上了年纪的起夜，多半自己去、自己回来；身子弱的、年纪大的，有时要人扶一下。小的醒了哭，总得有个大人起来。
     一周的开周时排好，存在 r.day.nights，一回一条：{ who, at: 几点, kind: rise 或 cry, hours, from, until, by: 谁起来管, item: 喊你的那一声, done } */
  const NR = () => D.doc().night_rise, times = a => { let n = 0, p = V.rnd(); for (const q = Math.exp(-a); p > q; n++) p *= V.rnd(); return n; }, byAge = (list, age) => list.find(q => age < q.until);
  /* times 是平均几回，每一夜自己抽，有的夜里一回也没有 */
  T.nights = L => {
    if (!V.path().includes(L.id)) return []; const Q = NR(), out = [];
    for (const k of Object.keys(cast(L))) {
      if (k === 'me' || k === 'baby' || !CY.levelWell.lives(L, k) || (NU(L) || {}).who === k) continue; const age = cast(L)[k].age, cry = age < Q.cry.until, n = cry ? Q.cry.times : byAge(Q.rise, age).times;
      for (let d = 0; d < WEEK - 1; d++) for (let i = times(n); i > 0; i--) out.push({ who: k, kind: cry ? 'cry' : 'rise', at: d * DAY + between(Q.at), hours: (cry ? Q.cry.minutes : Q.minutes) / 60 });   /* const-ok 一小时 60 分钟 */
    }
    return out.sort((a, b) => a.at - b.at);
  };
  const nightly = r => (r && r.day && r.day.nights) || [], awake = q => q.from !== undefined && !q.done;
  /* 身子弱的那几成，要人扶 */
  const leans = (L, r, k) => { const H = NR().help, b = V.bodyOf(r, k); return b && Math.min(b.health, b.energy === undefined ? 1 : b.energy) < H.weak ? H.frail : byAge(H.by, cast(L)[k].age).part; };
  const keepers = (L, r, k) => Object.keys(cast(L)).filter(p => p !== 'me' && p !== 'baby' && p !== k && CY.levelWell.lives(L, p) && grown(L, p) && !stays(L, p) && CY.levelIll.fit(L, r, p) && D.now(L, r, p) === 'sleep');
  const rouse = (L, r, h) => {
    const Q = NR(); for (const q of nightly(r)) {
      if (q.done || h < q.at) continue;
      if (q.from === undefined) {
        if (D.now(L, r, q.who) !== 'sleep' || nightly(r).some(o => o !== q && awake(o))) { q.done = true; continue; }
        q.from = h; q.until = h + q.hours; const lean = q.kind === 'cry' || V.rnd() < leans(L, r, q.who); if (!lean) continue;
        q.need = true; const others = keepers(L, r, q.who), me = grown(L, 'me') && !r.out && !r.cur && !r.card && !V.clock(L, r.t).away, mine = me && (!others.length || Math.floor((h - DAY / 2) / DAY) % 2 === 1);   /* const-ok 从中午数起是同一夜，隔一夜 */
        if (mine) { const life = V.tOf(L, h + Q.wait) - r.t; r.open.push({ kind: 'wish', help: q.kind, p: q.who, act: q.who, mins: Q.help.minutes, id: ++r.uid, life, until: r.t + life }); q.item = r.uid; q.until = h + Q.wait; } else q.by = others[0] || null;
        continue;
      }
      if (q.item && r.cur && r.cur.item === q.item) { q.until = V.abs(L, r.cur.until); q.came = true; continue; }
      if (q.item && r.open.some(o => o.id === q.item)) { q.until = Math.max(q.until, h); continue; }
      if (q.item && !q.came && !q.by && !q.alone) { const other = keepers(L, r, q.who)[0]; if (other) q.by = other; else q.alone = true; q.until = h + q.hours; continue; }   /* 你没起来：别的大人去，没有别人就自己慢慢来 */
      if (h >= q.until) q.done = true;
    }
  };
  /* 夜里有没有人起来了 */
  T.astir = (L, r) => nightly(r).some(awake) || !!T.up(L, r, V.abs(L, r.t));
  T.upNow = (L, r, k, h) => { const q = T.up(L, r, h); return q && (q.who === k || q.by === k) ? q : null; };
  /* 别的人这会儿醒着在做什么，写法和 D.now 一样；没有就是 null */
  T.stir = (r, k) => { const q = nightly(r).find(o => awake(o) && (o.who === k || o.by === k)); return !q ? null : q.by === k ? 'turn:' + q.who : q.kind === 'cry' || (q.need && !q.alone) ? 'bed' : 'wash'; };
  T.goodNights = a => Array.isArray(a) && a.every(q => q && q.at >= 0 && q.hours > 0 && typeof q.who === 'string');
})(globalThis.CY = globalThis.CY || {});
