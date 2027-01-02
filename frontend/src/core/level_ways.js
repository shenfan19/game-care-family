/* 开始一章之前，家里每个人这一周怎么过：stay 在家，desk 在家办公，work 平日白天出门（孩子是上学），visit 不住这里、有空来坐坐，none 这一周不在。
   默认是章里写好的那样；玩家改了谁，lay 就把那几个人套到这一章上，别的规则照常读 look.d3 的 out、desk 和 L.away，不知道有人改过。
   数在 levels.yaml 的 ways；选好的记在 V.data.life.ways，开始以后跟着这一章存在 live.ways */
(function (CY) {
  const V = CY.level, Y = CY.levelWays = {};
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const R = () => V.rules().ways, d3Of = L => L.look.d3 || {}, outOf = (L, k) => (d3Of(L).out || {})[k], ageOf = (L, k) => L.look.cast[k].age;
  Y.doc = R;
  const span = o => Array.isArray(o) && o[0] < o[1];
  /* 章里写好的是哪一种 */
  Y.base = (L, k) => { const at = (d3Of(L).desk || {})[k] ? 'desk' : 'stay'; if (k === 'me') return L.away ? 'work' : at; const o = outOf(L, k); return span(o) ? 'work' : o ? 'visit' : at; };
  Y.of = (L, k) => (L.ways && L.ways[k]) || Y.base(L, k);
  /* 出门或在家办公的钟点：章里写了就用章里的 */
  Y.hours = (L, k, way) => { const o = k === 'me' ? L.away : outOf(L, k), T = R().hours; return way === 'work' ? (span(o) ? o : ageOf(L, k) < R().grown ? T.school : T.work) : way === 'desk' ? (d3Of(L).desk || {})[k] || T.desk : null; };
  const stuck = (L, k) => ((R().fixed || {})[L.id] || []).includes(k);
  /* 刚生完孩子的那位在家坐月子；写在 ways.fixed 里的人，这一章就是这样过 */
  const fixed = (L, k) => stuck(L, k) || lies(L, k);
  /* 这一章的事离不开的人，可以少在家，不能不来。只是打电话来的，写在 look.far 里，人不来电话照打 */
  const core = (L, k) => Object.values(L.meters).some(m => m.from === k || m.hurt === k) || (!!L.phone && L.phone.by.includes(k) && !(k in (L.look.far || {}))) || Object.values(L.care || {}).some(c => c.on === k) || ((R().story || {})[L.id] || []).includes(k);
  const lies = (L, k) => (R().lying || []).includes(L.id) && (L.facts || {}).carry === (k === 'me' ? 'me' : (L.life.who || {})[k]);
  const tends = (L, k) => !!L.infant && L.infant.by === k;
  /* L 是没改过的这一章。只有一种的，就不用选 */
  Y.options = (L, k) => {
    if (!L.life || !(L.id in V.nodes()) || !L.look.d3) return []; const age = ageOf(L, k), was = Y.base(L, k); if (k === 'baby' || age < R().from || fixed(L, k)) return [];
    const only = ((R().only || {})[L.id] || {})[k], list = R().order.filter(w => (!only || only.includes(w)) && (w === was || w === 'stay' || (w === 'work' && (age < R().grown || age <= R().until)) || (w === 'desk' && age >= R().grown && age <= R().until)
      || (k !== 'me' && !tends(L, k) && ((w === 'visit' && age >= R().grown) || (w === 'none' && !core(L, k)))))); return list.length > 1 ? list : [];
  };
  /* 收拾成 { 谁: 哪种 }，只留和原来不同的、这一章里能选的 */
  Y.clean = (L, x) => Object.fromEntries(Object.keys(L.look.cast).filter(k => own(x, k) && x[k] !== Y.base(L, k) && Y.options(L, k).includes(x[k])).map(k => [k, x[k]]));

  const without = (o, k) => { if (!own(o, k)) return o; const q = { ...o }; delete q[k]; return q; };
  const plain = (o, k) => { const q = { ...o }; for (const f of ['bond', 'miss', 'cost', 'who']) if (q[f] && typeof q[f] === 'object') q[f] = without(q[f], k); return q; };
  const names = (o, k) => o.act === k || ['bond', 'miss', 'cost'].some(f => own(o[f], k));
  /* 这一周不在的人：他的事、约和来往都不发生。约和来往只标成 skip，后面的编号不变，译文和小成就按编号找得到 */
  const drop = (L, k) => {
    const look = { ...L.look, cast: without(L.look.cast, k), people: without(L.look.people, k) };
    return { ...L, look, gone: [...(L.gone || []), ...(k in L.people ? [L.people[k].up] : [])], people: without(L.people, k), acts: without(L.acts, k), life: { ...L.life, who: without(L.life.who, k) }, help: L.help && (L.help.who === k ? null : plain(L.help, k)), quirks: L.quirks && L.quirks.map(q => plain(q, k)),
      net: L.net.map(n => (n.from === k || n.to === k ? { ...n, skip: true } : plain(n, k))), weeks: L.weeks.map(w => ({ ...w, events: w.events.map(e => (e.opts.some(o => names(o, k)) ? { ...e, skip: true } : e)) })) };
  };
  const home = L => { const [up, bed] = V.dayOf(L); return 7 * (bed - up) - (L.away ? 5 * (L.away[1] - L.away[0]) : 0); };   /* const-ok 一周七天，平日五天 */
  const laid = new WeakMap();
  Y.lay = (L, x) => {
    const W = x ? Y.clean(L, x) : {}; if (!Object.keys(W).length) return L; if (!laid.has(L)) laid.set(L, {}); const memo = laid.get(L), key = JSON.stringify(W); if (memo[key]) return memo[key];
    let N = { ...L }; const D = d3Of(L), d3 = { ...D, desk: { ...D.desk } }; for (const f of ['out', 'home', 'with', 'beds', 'night', 'called']) d3[f] = { ...D[f] };
    for (const k in W) {
      const way = W[k], hours = Y.hours(L, k, way); delete d3.desk[k]; if (k === 'me') { delete N.away; delete N.awayPace; if (way === 'work') { N.away = hours; N.awayPace = V.rules().live.watch; } if (way === 'desk') d3.desk.me = hours; continue; }
      delete d3.out[k]; if (way === 'work') d3.out[k] = hours; if (way === 'visit') d3.out[k] = 'visit'; if (way === 'desk') d3.desk[k] = hours;
      const bed = ((R().beds || {})[L.id] || {})[k]; if (Y.base(L, k) === 'visit' && way !== 'none' && bed) d3.night[k] = bed;
      if (way === 'visit' || way === 'none') { for (const b in d3.beds) if (d3.beds[b] === k) delete d3.beds[b]; delete d3.called[k]; if (N.nights) N.nights = Object.fromEntries(Object.entries(N.nights).filter(([n, q]) => n !== k && q.need !== k && !own(q.who, k))); }
      if (way === 'none') { N = drop(N, k); for (const f of ['out', 'home', 'with', 'night']) delete d3[f][k]; }
    }
    N.look = { ...N.look, d3 }; N.ways = Object.fromEntries(Object.keys(L.look.cast).map(k => [k, W[k] || Y.base(L, k)])); N.picks = W;
    /* 主角在家的钟点变了：喊声跟着少一些或多一些，抉择挪到回家以后 */
    const part = Math.pow(home(N) / home(L), R().share); N.load = part; if (N.away && N.weekday >= N.away[0] && N.weekday < N.away[1] + R().back) N.weekday = Math.min(N.away[1] + R().back, V.dayOf(L)[1] - 1);
    if (N.week_min) { const T = V.rules().live, cut = M => (M.away ? 5 * (M.away[1] - M.away[0]) * (T.hour - (M.awayPace || T.fast)) / 60 : 0); N.week_min = N.week_min + cut(L) - cut(N); }   /* const-ok 平日五天，一分钟 60 秒 */
    return (memo[key] = N);
  };
  /* 离不开人的：小宝宝、还小的孩子、刚做完手术的。平日白天 TA 在家的时候，和夜里，家里都要有一个没病倒的大人，不然不能这样开始 */
  Y.unwatched = L => {
    const C = L.look.cast, need = Object.keys(C).filter(k => k === 'baby' || ageOf(L, k) < R().mind || stuck(L, k)), able = Object.keys(C).filter(k => !need.includes(k) && ageOf(L, k) >= R().grown && !(L.picks && (L.ills || []).some(q => q.who === k && (q.def.isolate || q.def.bed))));
    const day = k => ['stay', 'desk'].includes(Y.of(L, k)), night = k => day(k) || Y.of(L, k) === 'work';
    return need.some(k => (day(k) && !able.some(day)) || (night(k) && !able.some(night)));
  };

  /* ---------- 过日子的时候 ---------- */
  const at = (h, [a, b]) => h >= a && h < b;
  /* 平日上班的钟点坐在桌前，中午歇一会儿。c 是 { day, hour } */
  Y.desk = (L, k, c) => { const o = (d3Of(L).desk || {})[k]; return !!o && c.day < 5 && at(c.hour, o) && !at(c.hour, R().lunch); };   /* const-ok 周一到周五 */
  /* 从周一零点数起的第 h 小时，主角出门在外 */
  Y.meOut = (L, h) => !!L.away && h / 24 < 5 && at(h % 24, L.away);   /* const-ok 一天 24 小时，平日五天 */
  /* 桌前的这一段几点结束，从周一零点数起 */
  Y.deskEnd = (L, h) => { const o = d3Of(L).desk.me, x = h % 24, [a] = R().lunch; return h - x + (x < a ? Math.min(a, o[1]) : o[1]); };   /* const-ok 一天 24 小时 */
  /* 桌前也能做的事 */
  Y.deskAct = act => R().desk_acts.includes(act);
  /* 你坐在书桌前上着班：{ act: 这一章的工作叫哪件事, until: 坐到几点 }，不在就是 null */
  Y.atWork = (L, r) => { if (CY.levelDay.now(L, r, 'me') !== 'desk') return null; const d = (L.look.d3 || {}).desk.me, noon = R().lunch, x = CY.level.clock(L, r.t).hour; return { act: R().desk_acts.find(a => a in L.acts) || null, until: x < noon[0] && noon[0] < d[1] ? noon[0] : d[1] }; };
  /* 不在家，或者在忙工作，此刻腾不出手 */
  Y.busy = (L, k, c) => V.isOut(L, k, c) || Y.desk(L, k, c);
  /* 主角不在的时候，家里谁接着：先找手上空的大人，再找在家办公的那位。刚做完手术的不接，坐月子的不做饭。没有就是 null */
  Y.standIn = (L, r, not, cooking) => {
    const c = V.clock(L, r.t), all = Object.keys(L.look.cast).filter(k => k !== 'me' && k !== 'baby' && k !== not && !stuck(L, k) && !(cooking && lies(L, k)) && ageOf(L, k) >= R().grown && !V.isOut(L, k, c) && CY.levelIll.fit(L, r, k));
    return all.find(k => !Y.desk(L, k, c)) || all[0] || null;
  };
  /* ---------- 一件活归谁 ----------
     duty.yaml：每章每件活写着几条，从上往下第一条合日子、合钟点的算数，who 是先归谁、谁接手。这一周不在的人跳过，活就落到下一位 */
  let parsed = {};
  Y.duties = () => { const src = CY.game.T()['templates/duty.yaml']; if (src === undefined) throw new Error('缺少配置 templates/duty.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const U = L => Y.duties().homes[L.id] || {};
  Y.duty = (L, job, day, hour) => { const q = (U(L)[job] || []).find(o => (!o.on || o.on === (day < 5 ? 'weekday' : 'weekend')) && (o.before === undefined || hour < o.before)); return ((q && q.who) || []).filter(k => k in L.look.cast && (k === 'me' || Y.base(L, k) === 'visit' || outOf(L, k) !== 'visit')); };   /* const-ok 周一到周五 */
  /* 怀着孩子的、刚生完的，不进厨房 */
  const spared = (L, k) => Y.duties().off_kitchen.includes(L.id) && (L.facts || {}).carry === (k === 'me' ? 'me' : (L.life.who || {})[k] === 'mate' ? 'mate' : 0);
  /* 病倒了，或者隔离着 */
  Y.laidUp = (L, r, k) => (L.ills || []).some(q => q.who === k && (q.def.bed || q.def.isolate)) || !CY.levelIll.fit(L, r, k);
  /* 家里没有人能掌勺的时候，谁从外面送一锅来：写在 duty.yaml 的 send，自己也病着的跳过。没有就是 null */
  Y.sender = (L, r, day, hour) => { const q = (U(L).send || []).find(o => (!o.on || o.on === (day < 5 ? 'weekday' : 'weekend')) && (o.after === undefined || hour >= o.after)); return ((q && q.who) || []).find(k => (k in L.look.cast ? !Y.laidUp(L, r, k) : k in (L.look.far || {}))) || null; };   /* const-ok 周一到周五 */
  /* 写着的人排完，再接家里别的大人；guests 是连来串门的大人也算。给了 r，你自己病着就让别人先来 */
  Y.apart = (L, k) => (U(L).apart || []).includes(k);
  Y.order = (L, job, day, hour, guests, r) => {
    const own_ = Y.duty(L, job, day, hour), kitchen = job === 'cook', rest = Object.keys(L.look.cast).filter(k => k !== 'me' && k !== 'baby' && !own_.includes(k) && ageOf(L, k) >= R().grown && !stuck(L, k) && !(U(L).apart || []).includes(k) && (guests || outOf(L, k) !== 'visit'));
    const all = [...own_, ...rest].filter(k => k === 'me' || !(kitchen && spared(L, k))), last = all.includes('me') && ((kitchen && spared(L, 'me')) || (r && Y.laidUp(L, r, 'me'))); return last ? [...all.filter(k => k !== 'me'), 'me'] : all;
  };
  /* 家里每个人叫什么，全家一个叫法，写在 ways.names；没写的照章里的。给回的是写给玩家看的字 */
  Y.called = (L, k) => { const a = ((R().names || {})[L.id] || {})[k], w = a && L.facts ? V.fill(L, a) : ''; return w ? CY.t('level.role.' + w) : null; };
  /* 主角带着「你」；不在路上的章只写「你」 */
  Y.me = L => { const role = Y.called(L, 'me'); return role ? CY.t('level.me_name', { role }) : CY.t('level.you'); };
  /* 屋里每个人写给玩家看的名字：住在别处的在 phone.far 里 */
  Y.name = (L, k) => (k === 'me' ? Y.me(L) : k === 'baby' ? CY.t('level.baby') : k in L.look.cast || !L.look.far || !(k in L.look.far) ? V.text(L, k in L.people ? `people.${k}.name` : `acts.${k}`) : V.text(L, `phone.far.${k}.name`));
})(globalThis.CY = globalThis.CY || {});
