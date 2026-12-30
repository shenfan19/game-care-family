/* 故事关里每个人的身和心：从吃饭、睡觉、有没有人陪、屋里收没收拾、病里一小时一小时算出来，0 到 1。
   数在 config/templates/well.yaml。level.js 开周时调 start，走时间时调 tick，做完一件事调 did；曲线存在 r.well.tr，跟着这一周存档。
   锅是全家共用的：做一回饭够吃几顿，到饭点锅空了就凑合一口。空得久了身子往下掉，掉到底这一周就停在医院。 */
(function (CY) {
  const V = CY.level, G = CY.game, W = CY.levelWell = {}, BRING = 'bring_';
  let parsed = {}; const laid = new WeakMap();
  W.doc = () => { const src = G.T()['templates/well.yaml']; if (src === undefined) throw new Error('缺少配置 templates/well.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const unit = x => Math.max(0, Math.min(1, x)), home = L => W.doc().homes[L.id] || {};
  W.cook = L => home(L).act || null;
  /* 有一条数着没做成的饭的章，喊声也跟着锅走：锅空了、快到饭点才喊，没人应就记一次 */
  W.meter = L => { const a = home(L).act; return (a && !(L.care && L.care[a]) && Object.keys(L.meters).find(m => L.meters[m].from === a && L.meters[m].ask)) || null; };
  /* 住在这里的人；来串门的、夜里回自己家的，饭在外面吃 */
  const lives = (L, k) => { const o = ((L.look.d3 || {}).out || {})[k]; return o !== 'visit' && !(o && o[0] > o[1]); };
  W.kin = L => Object.keys(L.look.cast);
  /* 给这一章添上做饭和给谁端一碗。没有做饭这件事的章才添 pot */
  W.lay = L => {
    if (laid.has(L)) return laid.get(L); const K = W.doc().kitchen, acts = { ...L.acts }, minutes = { ...L.minutes };
    if (home(L).act === 'pot') { acts.pot = '做饭'; minutes.pot = K.minutes; }
    if (home(L).act) for (const k of W.kin(L)) if (k !== 'me' && k !== 'baby' && lives(L, k)) { acts[BRING + k] = '端一碗热的'; minutes[BRING + k] = K.bring_minutes; }
    const out = { ...L, acts, minutes }; laid.set(L, out); return out;
  };
  W.owns = path => path === 'acts.pot' || path.startsWith('acts.' + BRING);
  W.text = path => CY.t(path === 'acts.pot' ? 'level.act_pot' : 'level.act_bring');
  W.bringTo = act => (act.startsWith(BRING) ? act.slice(BRING.length) : null);
  W.canBring = (L, r, act) => { const k = W.bringTo(act); return !!k && r.well.pot >= 1 && !V.isOut(L, k, V.clock(L, r.t)) && (abed(L, k) || r.well.p[k].food < W.doc().meals.enough); };
  /* 下不了床、隔离在客房里的人，自己到不了桌边 */
  /* 躺着的人那一碗：家里另有大人在就替他端进去，只有你在就等你端，不然只吃到凉的 */
  const carried = (L, r, k, day, hour) => Object.keys(L.look.cast).some(o => o !== 'me' && o !== k && lives(L, o) && L.look.cast[o].age >= W.doc().kitchen.age && !V.isOut(L, o, { day, hour }) && !abed(L, o) && CY.levelIll.fit(L, r, o));
  const abed = (L, k) => k !== 'me' && ((L.ills || []).some(q => q.who === k && q.def.bed) || CY.levelIll.iso(L, k));

  const topOf = age => { const A = W.doc().top, i = A.findIndex(q => q.age >= age); if (i === 0) return A[0].top; if (i < 0) return A[A.length - 1].top; const a = A[i - 1], b = A[i]; return a.top + (b.top - a.top) * (age - a.age) / (b.age - a.age); };
  const step5 = (list, n) => list[Math.max(0, Math.min(list.length - 1, Math.round(n) - 1))];
  const save = p => Object.fromEntries(Object.entries(p).map(([k, q]) => [k, { ...q }]));
  const point = p => [Math.round(p.body * 100), Math.round(p.mind * 100)];   /* const-ok 存成百分数 */
  /* 你自己多存一个数：那一刻的精力 */
  const mark = (r, k) => [...point(r.well.p[k]), ...(k === 'me' ? [Math.round(r.pep * 100)] : [])];   /* const-ok 存成百分数 */
  W.first = r => { r.well.tr.me[0] = mark(r, 'me'); };
  W.start = (L, s) => {
    const D = W.doc(), old = s.well && s.well.p || {}, p = {}, h = V.rules().live.day[0];
    for (const k of W.kin(L)) {
      const n = k === 'me' ? s.me : k in s.people ? s.people[k] : (V.rules().scale.min + V.rules().scale.max) / 2, o = old[k];   /* const-ok 正中 */
      p[k] = o && ['food', 'body', 'mind', 'company'].every(q => Number.isFinite(o[q])) ? { ...o } : { food: D.start.food, body: topOf(L.look.cast[k].age), mind: step5(D.start.mind, n), company: step5(D.start.company, n) };
    }
    return { h, pot: s.well && Number.isFinite(s.well.pot) ? s.well.pot : D.start.pot, hot: 0, cold: 0, p, tr: Object.fromEntries(Object.keys(p).map(k => [k, [point(p[k])]])), ask: -1 };
  };
  W.good = (L, w) => !!w && typeof w === 'object' && w.h >= 0 && Number.isFinite(w.pot) && !!w.p && !!w.tr && W.kin(L).every(k => w.p[k] && ['food', 'body', 'mind', 'company'].every(q => Number.isFinite(w.p[k][q])) && Array.isArray(w.tr[k]));
  W.carry = r => ({ well: { p: save(r.well.p), pot: r.well.pot } });
  const cook = (L, r, n) => { const M = W.doc().meals; r.well.pot = Math.min(M.most, r.well.pot + n * (home(L).serves || M.serves)); };

  W.add = (r, n) => { r.well.pot = Math.min(W.doc().meals.most, r.well.pot + n); };

  /* 有几条红线算在谁头上：他喊的、伤到他的；自己那几件事算你的 */
  const pulls = (L, r, k) => Object.keys(L.meters).filter(m => { const M = L.meters[m]; return M.type === 'count' && (M.from === k || M.hurt === k || m === k || (k === 'me' && M.from === 'self')); }).reduce((a, m) => Math.max(a, r.meters[m] / L.meters[m].limit), 0);
  const messy = (L, r) => Object.keys(L.meters).filter(m => (L.meters[m].type === 'debt' && L.meters[m].from === 'home') || m === 'mess').reduce((a, m) => Math.max(a, unit(r.meters[m] / L.meters[m].limit)), 0);
  const illOf = (L, r, k) => (L.ills || []).reduce((a, x, j) => (x.who === k ? Math.max(a, unit(r.ills[j].risk)) : a), 0);
  /* 一小时里身和心往各自该在的地方走一点 */
  const hour = (L, r, dt) => {
    const D = W.doc(), S = V.rules().scale, mess = messy(L, r), z = V.settle(L, r).state, gone = Math.min(1, r.t / V.length(L));
    for (const k in r.well.p) {
      const p = r.well.p[k], top = topOf(L.look.cast[k].age), line = unit(pulls(L, r, k)); p.food = unit(p.food - D.meals.empties * dt); p.company = unit(p.company - D.company.empties * dt);
      const fed = k === 'baby' ? 1 : Math.min(1, p.food / D.meals.enough), slept = k !== 'me' ? 1 : CY.levelFatigue.on(r) ? CY.levelFatigue.slept(r) : Math.min(1, r.pep / V.pepTop(L, r.s)), B = D.body, M = D.mind;
      const body = top * fed * (1 - B.sleep * (1 - slept)) * (1 - B.tidy * mess) * (1 - B.ill * illOf(L, r, k)) * (1 - B.meter * line);
      const heart = k === 'me' ? unit((z.me + L.me.tire * (1 - gone) - S.min) / (S.max - S.min)) : k === 'baby' ? 1 : p.company;
      const mind = (1 - M.alone * (1 - heart)) * (1 - M.hunger * (1 - fed)) * (1 - M.body * (1 - Math.min(1, p.body / top))) * (1 - M.meter * line);
      p.body = unit(p.body + (body - p.body) * (1 - Math.exp(-dt / B.hours))); p.mind = unit(p.mind + (mind - p.mind) * (1 - Math.exp(-dt / M.hours)));
    }
  };
  /* 到饭点：在家的从锅里吃，锅空了凑合；出门的在外面吃 */
  const eat = (L, r, day, at, say) => {
    const M = W.doc().meals, hot = r.well.pot >= 1, here = [];
    for (const k in r.well.p) { if (k === 'baby') continue; const out = !lives(L, k) || (k === 'me' ? V.clock(L, V.at(L, day, at) + 1e-6).away : V.isOut(L, k, { day, hour: at })); if (!out) here.push(k); if (k === 'me') { if (out) CY.levelDay.eatOut(L, r); else CY.levelDay.serve(r, day * 24 + at, hot); continue; }
      if (lives(L, k)) CY.levelDay.ate(r, k, out ? 1 : hot ? 0 : 2);   /* const-ok 三格：热的、在外面的、凉的 */
      r.well.p[k].food = unit(r.well.p[k].food + (out ? M.out : hot && (!abed(L, k) || carried(L, r, k, day, at)) ? M.hot : M.cold)); }   /* const-ok 浮点误差 */
    if (!here.length) return; if (hot) r.well.pot--; r.well[hot ? 'hot' : 'cold']++; say(r, 'meal', { hot, here });
  };
  /* 快到饭点锅还空着：家里别的大人也许就做了，没人做就喊你 */
  const kitchen = (L, r, h, tools) => {
    const D = W.doc(), day = Math.floor(h / 24), x = h % 24, i = D.meals.at.findIndex(a => a > x && a - x <= D.kitchen.before), id = day * D.meals.at.length + i; if (i < 0 || r.well.pot >= 1 || r.well.ask === id || x < V.rules().live.day[0]) return;   /* const-ok 一天 24 小时 */
    r.well.ask = id; const by = home(L).by || {}, c = { day, hour: D.meals.at[i] };
    const who = Object.keys(by).find(k => k in L.look.cast && !V.isOut(L, k, c) && !CY.levelWays.busy(L, k, V.clock(L, r.t)) && CY.levelIll.fit(L, r, k) && V.rnd() < by[k] * (by[k] < 1 && V.band(r.s.people[k]) === 0 ? D.kitchen.far : 1)) || (V.clock(L, r.t).away ? CY.levelWays.standIn(L, r, null, true) : null);   /* 你在外面，在家的大人就自己做了 */
    if (who) { cook(L, r, 1); CY.levelDay.turn(L, r, who, 'cook'); return tools.say(r, 'cover', { act: 'cook', who }); }
    if (V.clock(L, r.t).away) return cook(L, r, 1);   /* 你在外面，在家的人也做不了：邻居送来，或者各自在外面吃 */
    /* 做饭的人病了，而这一章里做饭不归你：家里别的大人顶上，一个也没有就是邻居送来 */
    if (!home(L).act) { cook(L, r, 1); const other = W.kin(L).find(k => k !== 'me' && k in L.people && L.look.cast[k].age >= D.kitchen.age && !V.isOut(L, k, c) && CY.levelIll.fit(L, r, k)); if (other) CY.levelDay.turn(L, r, other, 'cook'); if (other) tools.say(r, 'cover', { act: 'cook', who: other }); return; }
    const act = home(L).act, m = W.meter(L); if ((act === 'pot' || m) && !(r.cur && r.cur.act === act) && !r.open.some(o => o.act === act)) tools.ring(L, r, act, day, D.meals.at[i], m);
  };
  /* 走到第 h 小时。返回撑不住的那个人和他见底的是哪条线 */
  W.tick = (L, r, h, tools) => {
    const D = W.doc(), w = r.well;
    /* 开饭按真实的钟点，不等整点 */
    const from = w.m >= 0 ? w.m : w.h, today = Math.floor(h / 24); for (const m of D.meals.at) if (today * 24 + m > from && today * 24 + m <= h) eat(L, r, today, m, tools.say); w.m = Math.max(from, h);   /* const-ok 一天 24 小时 */
    while (w.h + 1 <= h) {
      const a = w.h, b = a + 1; kitchen(L, r, a, tools);
      w.h = b; hour(L, r, 1); if ((b - V.rules().live.day[0]) % D.sample === 0) for (const k in w.p) w.tr[k].push(mark(r, k));
      /* 你自己的第一条线是精力，在 level.js 里看；这里看家人的身和每个人的心 */
      for (const k in w.p) if (k !== 'baby' && lives(L, k)) { const of = k !== 'me' && w.p[k].body <= D.out ? 'well' : w.p[k].mind <= D.out_mind ? 'mind' : null; if (of) { w.tr[k].push(mark(r, k)); return { who: k, of }; } }
    }
    return null;
  };
  /* 陪了 k 这个人 n 份：有人陪的那一格涨上去，心当场就亮一点 */
  W.visit = (L, r, k, n) => { const C = W.doc().company, p = r.well.p[k]; if (!p) return; n *= CY.levelIll.mask(L, k); const up = (L.people[k] || {}).up || C.up; p.company = unit(p.company + n / up * C.visit); p.mind = unit(p.mind + n * C.lift); };
  W.shift = (r, k, n) => { const p = r.well.p[k]; if (p) p.company = unit(p.company + n * W.doc().company.shift); };
  W.cooked = (L, r, act, n = 1) => { if (act && act === W.cook(L)) cook(L, r, n); };
  W.did = (L, r, act) => {
    W.cooked(L, r, act); const k = W.bringTo(act); if (!k || r.well.pot < 1) return; const D = W.doc(), p = r.well.p[k];
    r.well.pot--; p.food = unit(p.food + D.meals.bring); p.mind = unit(p.mind + D.company.bring * D.company.lift); p.company = unit(p.company + D.company.bring);
  };
  W.hungry = r => !!r.well && r.well.p.me.food <= W.doc().hungry.from;
  /* 一周结束时身子还虚着的，处得也差一步 */
  W.weak = (L, r) => Object.keys(r.well.p).filter(k => k !== 'baby' && lives(L, k) && r.well.p[k].body < W.doc().weak);
  /* 写给玩家看的：身和心各在哪一档，此刻最缺什么 */
  W.band = v => { const b = W.doc().bands; return v <= b[0] ? 0 : v <= b[1] ? 1 : 2; };
  W.lack = (L, r, k) => {
    const p = r.well.p[k], D = W.doc(); if (illOf(L, r, k) > D.bands[0]) return 'ill'; if (k !== 'baby' && p.food < D.meals.enough) return 'hungry';
    if (k === 'me' && V.tired(r)) return 'tired'; if (k === 'me' && CY.levelFatigue.drowsy(r)) return 'drowsy'; if (k !== 'me' && k !== 'baby' && p.company < D.bands[0]) return 'lonely'; if (W.band(p.body) === 0) return 'weak'; return W.band(p.mind) === 0 ? 'down' : 'fine';
  };
  /* 几周的曲线接成一条，每周从上一周的末点起 */
  W.join = parts => { const all = {}; parts.filter(Boolean).forEach((t, i) => { for (const k in t) all[k] = (all[k] || []).concat(i ? t[k].slice(1) : t[k]); }); return all; };
})(globalThis.CY = globalThis.CY || {});
