/* 故事关里每个人的身和心：从吃饭、睡觉、有没有人陪、屋里收没收拾、病里一小时一小时算出来，0 到 1。
   数在 config/templates/well.yaml。level.js 开周时调 start，走时间时调 tick，做完一件事调 did；曲线存在 r.well.tr，跟着这一周存档。
   锅是全家共用的：饭赶在开饭前做好，先归谁、谁接手写在 duty.yaml 的 cook；到饭点锅空了又没人做，就凑合一口。空得久了身子往下掉，掉到底这一周就停在医院。
   正在灶上的一锅是 r.well.fire = { who, until, n }，摆上桌等人的一顿是 r.well.table = { at } */
(function (CY) {
  const V = CY.level, G = CY.game, W = CY.levelWell = {}, BRING = 'bring_';
  let parsed = {}; const laid = new WeakMap();
  W.doc = () => { const src = G.T()['templates/well.yaml']; if (src === undefined) throw new Error('缺少配置 templates/well.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const unit = x => Math.max(0, Math.min(1, x)), home = L => W.doc().homes[L.id] || {};
  W.cook = L => home(L).act || null;
  /* 有一条数着没做成的饭的章，喊声也跟着锅走：锅空了、快到饭点才喊，没人应就记一次 */
  W.meter = L => { const a = home(L).act; return (a && W.mine(L) && !(L.care && L.care[a]) && Object.keys(L.meters).find(m => L.meters[m].from === a && L.meters[m].ask)) || null; };
  /* 住在这里的人；来串门的、夜里回自己家的，饭在外面吃 */
  const lives = (L, k) => { const o = ((L.look.d3 || {}).out || {})[k]; return o !== 'visit' && !(o && o[0] > o[1]); };
  W.lives = lives;
  W.kin = L => Object.keys(L.look.cast);
  /* 这一天几点开饭：周末早饭晚一些；有的家有自己的钟点 */
  W.mealsAt = (L, day) => { const M = W.doc().meals, a = home(L).at || M.at; return day < 5 ? a : a.map((q, i) => (i ? q : q + M.weekend)); };   /* const-ok 周一到周五 */
  /* 平日的晚饭先归你：锅空了才来喊你 */
  W.mine = L => { const a = home(L).act; return !!a && CY.levelWays.duty(L, 'cook', 0, W.mealsAt(L, 0)[2])[0] === 'me'; };
  /* 给这一章添上做饭和给谁端一碗。没有做饭这件事的章才添 pot */
  W.lay = L => {
    if (laid.has(L)) return laid.get(L); const K = W.doc().kitchen, acts = { ...L.acts }, minutes = { ...L.minutes };
    if (home(L).act === 'pot') { acts.pot = '做饭'; minutes.pot = K.minutes; }
    if (home(L).act) for (const k of W.kin(L)) if (k !== 'me' && k !== 'baby' && lives(L, k)) { acts[BRING + k] = '端一碗热的'; minutes[BRING + k] = K.bring_minutes; }
    const out = CY.levelChores.lay({ ...L, acts, minutes }); laid.set(L, out); return out;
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
  /* 有身体模型的人多存一个数：那一刻的精力 */
  const mark = (r, k) => { const e = CY.levelFatigue.energyOf(r, k); return [...point(r.well.p[k]), ...(Number.isFinite(e) ? [Math.round(e * 100)] : [])]; };   /* const-ok 存成百分数 */
  W.first = r => { for (const k in r.well.tr) r.well.tr[k][0] = mark(r, k); };
  W.start = (L, s) => {
    const D = W.doc(), old = s.well && s.well.p || {}, p = {}, h = V.rules().live.day[0];
    for (const k of W.kin(L)) {
      const n = k === 'me' ? s.me : k in s.people ? s.people[k] : (V.rules().scale.min + V.rules().scale.max) / 2, o = old[k];   /* const-ok 正中 */
      p[k] = o && ['food', 'body', 'mind', 'company'].every(q => Number.isFinite(o[q])) ? { ...o } : { food: D.start.food, body: topOf(L.look.cast[k].age) * CY.levelFatigue.firstStrength(L, k), mind: step5(D.start.mind, n), company: step5(D.start.company, n) };
    }
    return { h, pot: s.well && Number.isFinite(s.well.pot) ? s.well.pot : D.start.pot, hot: 0, cold: 0, p, tr: Object.fromEntries(Object.keys(p).map(k => [k, [point(p[k])]])), ask: -1 };
  };
  W.good = (L, w) => !!w && typeof w === 'object' && w.h >= 0 && Number.isFinite(w.pot) && !!w.p && !!w.tr && W.kin(L).every(k => w.p[k] && ['food', 'body', 'mind', 'company'].every(q => Number.isFinite(w.p[k][q])) && Array.isArray(w.tr[k]));
  W.carry = r => ({ well: { p: save(r.well.p), pot: r.well.pot } });
  const fill = (r, n) => { delete r.well.prep; r.well.pot = Math.min(W.doc().meals.most, r.well.pot + n); };
  const cook = (L, r, n) => { fill(r, n * (home(L).serves || W.doc().meals.serves)); };
  W.add = fill;

  /* 有几条红线算在谁头上：他喊的、伤到他的；自己那几件事算你的 */
  const pulls = (L, r, k) => Object.keys(L.meters).filter(m => { const M = L.meters[m]; return M.type === 'count' && (M.from === k || M.hurt === k || m === k || (k === 'me' && M.from === 'self')); }).reduce((a, m) => Math.max(a, r.meters[m] / L.meters[m].limit), 0);
  const messy = (L, r) => Object.keys(L.meters).filter(m => (L.meters[m].type === 'debt' && L.meters[m].from === 'home') || m === 'mess').reduce((a, m) => Math.max(a, unit(r.meters[m] / L.meters[m].limit)), CY.levelChores.mess(L, r));
  const illOf = (L, r, k) => (L.ills || []).reduce((a, x, j) => (x.who === k ? Math.max(a, unit(r.ills[j].risk)) : a), 0);
  /* 醒着的人在家里互相作伴：同住的、来串门的都算，慢慢近到一个数，再往上要有人专门陪。身边没人就往下空。各过各的室友不算 */
  const awake = (L, r, k) => !/^(sleep|nap|out|home|call|bed|woken|)$/.test(CY.levelDay.now(L, r, k)), alike = (L, a, b) => a !== b && b !== 'baby' && !CY.levelWays.apart(L, a) && !CY.levelWays.apart(L, b);
  const around = (L, r, k, v, dt) => { const C = W.doc().company; if (k === 'baby') return 0; return v < C.home && awake(L, r, k) && Object.keys(r.well.p).some(o => alike(L, k, o) && awake(L, r, o)) ? (C.home - v) * (1 - Math.exp(-dt / C.hours)) : -C.empties * dt; };
  /* 一小时里身和心往各自该在的地方走一点 */
  const hour = (L, r, dt) => {
    const D = W.doc(), S = V.rules().scale, mess = messy(L, r), z = V.settle(L, r).state, gone = Math.min(1, r.t / V.length(L));
    for (const k in r.well.p) {
      const p = r.well.p[k], top = topOf(L.look.cast[k].age) * CY.levelFatigue.strengthOf(r, k), line = unit(pulls(L, r, k)); p.food = unit(p.food - D.meals.empties * dt); if (k === 'baby' || !CY.levelMind.on(r)) p.company = unit(p.company + around(L, r, k, p.company, dt));
      const fed = k === 'baby' ? 1 : Math.min(1, p.food / D.meals.enough), slept = k !== 'me' ? CY.levelFatigue.sleptOf(r, k) : CY.levelFatigue.on(r) ? CY.levelFatigue.slept(r) : Math.min(1, r.pep / V.pepTop(L, r.s)), B = D.body, M = D.mind;
      const body = top * fed * (1 - B.sleep * (1 - slept)) * (1 - B.tidy * mess) * (1 - B.ill * illOf(L, r, k)) * (1 - B.meter * line);
      if (k !== 'baby' && CY.levelMind.on(r)) { p.body = unit(p.body + (body - p.body) * (1 - Math.exp(-dt / (fed < 1 && body < p.body ? B.starve : B.hours)))); continue; }   /* 心情归 LM 算，见 level_mind.js */
      const heart = k === 'me' ? unit((z.me + L.me.tire * (1 - gone) - S.min) / (S.max - S.min)) : k === 'baby' ? 1 : p.company;
      const mind = (1 - M.alone * (1 - heart)) * (1 - M.hunger * (1 - fed)) * (1 - M.body * (1 - Math.min(1, p.body / top))) * (1 - M.meter * line);
      p.body = unit(p.body + (body - p.body) * (1 - Math.exp(-dt / (fed < 1 && body < p.body ? B.starve : B.hours)))); p.mind = unit(p.mind + (mind - p.mind) * (1 - Math.exp(-dt / M.hours)));
    }
  };
  /* 心情模型要的三样：饿不饿、身子差多少、家里的难处离到头多近。你总顾着别人，自己那一格空了，也算一份难处 */
  W.pull = (L, r, k) => { const D = W.doc(), p = r.well.p[k], top = topOf(L.look.cast[k].age) * CY.levelFatigue.strengthOf(r, k), S = V.rules().scale; let worry = unit(pulls(L, r, k)); if (k === 'me') { const me = V.settle(L, r).state.me + L.me.tire * (1 - Math.min(1, r.t / V.length(L))); worry = Math.max(worry, CY.levelMind.doc().self * (1 - unit((me - S.min) / (S.max - S.min)))); } return { hunger: 1 - Math.min(1, p.food / D.meals.enough), unwell: 1 - Math.min(1, p.body / top), worry }; };
  /* 在家吃这一顿的人：来串门的赶上了也算 */
  const atHome = (L, r, k, day, hour) => (k === 'me' ? !(L.away && day < 5 && hour >= L.away[0] && hour < L.away[1]) : lives(L, k) ? !V.isOut(L, k, { day, hour }) && !CY.levelVisit.trip(r, k) && !CY.levelTrips.out(r, k) : CY.levelVisit.is(L, k) && CY.levelVisit.at(r, k, day * 24 + hour));   /* const-ok 周一到周五；一天 24 小时 */
  W.fed = (L, r, k, kind) => { const p = r.well.p[k]; if (!p) return; p.food = unit(p.food + W.doc().meals[kind]); CY.levelFatigue.ate(r, k, W.doc().meals[kind]); };
  /* 开得晚，小的先吃过了 */
  const early = (w, k, at) => !!w.first && Math.abs(w.first.at - at) < 1e-6 && w.first.who.includes(k);   /* const-ok 浮点误差 */
  const mealId = (L, day, at) => { const list = W.mealsAt(L, day); return day * list.length + list.findIndex(a => Math.abs(a - at) < 1e-6); };   /* 第几顿；const-ok 浮点误差 */
  /* 开饭：在家的一人一份，手上空了就坐下；出门的在外面吃。躺着没人端的，锅里给他留一份 */
  const eat = (L, r, day, at, tools) => {
    const say = tools.say, id = mealId(L, day, at), miss = r.well.miss;
    const hot = r.well.pot >= 1, now = V.abs(L, r.t), here = [], alone = []; let kept = false;
    for (const k in r.well.p) {
      if (k === 'baby' || early(r.well, k, day * 24 + at)) continue; if (lives(L, k) && CY.levelWays.apart(L, k) && atHome(L, r, k, day, at)) { CY.levelDay.plate(r, k, V.abs(L, r.t), 'hot'); continue; }   /* 室友吃自己的，也坐下来吃 */ if (!atHome(L, r, k, day, at)) { if (k === 'me') CY.levelDay.eatOut(L, r); else { W.fed(L, r, k, 'out'); if (lives(L, k)) CY.levelDay.ate(r, k, 1); } continue; }
      here.push(k); if (k === 'me') { CY.levelDay.serve(r, now, hot); continue; } const left = abed(L, k) && !carried(L, r, k, day, at); r.well.left = { ...r.well.left, [k]: left }; if (left) { alone.push(k); kept = kept || hot; } CY.levelDay.plate(r, k, now, hot && !left ? 'hot' : 'cold');
    }
    delete r.well.fresh; delete r.well.cooked; if (!here.length) return; if (hot && (!kept || r.well.kept)) r.well.pot--; r.well.kept = kept;   /* 给躺着的人留的那一份还在锅里；上一顿留的没人端，就不再另外算 */
    CY.levelChores.ate(L, r, now, here.length, id % W.mealsAt(L, day).length === W.mealsAt(L, day).length - 1);   /* 碗进了水池 */
    r.well[hot ? 'hot' : 'cold']++; say(r, 'meal', { hot, here });
    if (miss && miss.id <= id) { delete r.well.miss; if (!hot && miss.id === id) tools.unfed(L, r, miss); }   /* 喊了你、你没应，最后吃的是凉的，才算将就了一顿 */
    if (kept) for (const k of alone) tools.bring(L, r, k);
  };
  /* 你手上这件是在做全家的饭 */
  const mineFills = (L, act, o) => act === home(L).act && (W.mine(L) || act === 'pot' || (L.care && act in L.care) || (o && o.kind === 'meal'));
  const lit = (L, r) => !!r.well.fire || (!!r.cur && mineFills(L, r.cur.act, r.open.find(o => o.id === r.cur.item)));
  /* 一只手吊着的不独自掌勺：做饭这件事要 home.hand 写的那个人在旁边一起做 */
  W.barred = (L, r, act) => { const k = home(L).hand; return !!k && act === home(L).act && !(k in L.look.cast && !V.isOut(L, k, V.clock(L, r.t)) && CY.levelDay.around(L, k, V.abs(L, r.t), r) && CY.levelIll.fit(L, r, k) && !abed(L, k)); };
  W.why = (L, r, act) => (W.barred(L, r, act) ? home(L).hand : null);   /* 做不了饭是在等谁搭手 */
  /* 这个人现在能不能去做一顿要 n 小时的饭：在家、醒着、手上空着，做完之前不出门 */
  const able = (L, r, k, h, n) => k !== 'me' && lives(L, k) && !abed(L, k) && CY.levelDay.idleHands(L, r, k) && !CY.levelWays.busy(L, k, { day: Math.floor((h + n) / 24), hour: (h + n) % 24 });   /* const-ok 一天 24 小时 */
  /* 这一顿家里没有人能做：掌勺的不在家或者病倒了，别的大人也都病倒了。只看写了 hand 的家，别的家里主角总能自己动手 */
  const nobody = (L, r, day, hour) => { const k = home(L).hand, off = q => CY.levelWays.laidUp(L, r, q) || V.isOut(L, q, { day, hour }); return !!k && (!(k in L.look.cast) || off(k)) && CY.levelWays.order(L, 'cook', day, hour, false, r).every(q => q === 'me' || off(q)); };
  /* 刚下班进门的先坐一会儿；坐完再做也赶得上开饭，就等他 */
  const sits = (L, k, h, n, at) => { const t = k === 'me' ? 0 : CY.levelDay.resting(L, k, h); return t && (!at || t + n <= at) ? t : 0; };
  /* 一顿饭归谁：写好的第一位先做，他不在、睡着、病着、手上有急事，就轮到下一位。先归你的，提前喊你；到了再不下锅就晚了的时候你还没动，下一位接手。
     归你却没人接得上的，喊到开饭为止；到了饭点锅还空着，家里谁空出手来谁做，全家等他一会儿 */
  const eaten = (w, at) => w.sat >= at - 1e-6;   /* 这一顿提前吃过了；const-ok 浮点误差 */
  /* 离下一顿还没吃的饭有几个小时，今天没有了就是无穷 */
  W.toEat = (L, r, h) => { const d = Math.floor(h / 24) * 24, m = W.mealsAt(L, d / 24).find(a => d + a > h && !eaten(r.well, d + a)); return m === undefined ? Infinity : d + m - h; };   /* const-ok 一天 24 小时 */
  /* 饭已经好了，马上就能坐下，或者正坐着吃：不急的事先让一让 */
  W.serving = (L, r, h, k) => { const w = r.well, e = home(L).early; return !!e && (CY.levelDay.eating(r) || (r.day.sit[k] || 0) > h || (w.pot >= 1 && (!!w.table || W.toEat(L, r, h) <= e))); };
  /* 饭正在你手上做着，或者做好了还没坐下 */
  W.laying = (L, r) => !!home(L).early && ((!!r.cur && r.cur.act === home(L).act) || (r.well.pot >= 1 && !!r.well.table));
  const kitchen = (L, r, h, tools) => {
    const D = W.doc(), K = D.kitchen, w = r.well, act = home(L).act, S = act === null ? null : L.care && L.care[act], today = Math.floor(h / 24), day = w.table ? Math.floor(w.table.at / 24) : today, list = W.mealsAt(L, day), i = w.table ? list.findIndex(a => Math.abs(day * 24 + a - w.table.at) < 1e-6) : list.findIndex(a => a > h % 24 && !eaten(w, today * 24 + a));   /* const-ok 一天 24 小时；浮点误差 */
    if (home(L).hand && r.cur && r.cur.act === act) r.day.turn[home(L).hand] = { act: 'cook', until: V.abs(L, r.cur.until) };   /* 搭手的时候，掌勺的是他 */
    if (w.fire) { const t = r.day.turn[w.fire.who]; if (h >= w.fire.until && !(t && t.act !== 'cook' && t.until > h)) { fill(r, w.fire.n); if (w.fire.n) { w.chain = false; CY.levelChores.note(r, w.fire.who, h, K.minutes / 60, 'cook'); } w.fire = null; w.fh = h; } else { if (t && t.act !== 'cook' && t.until > h) w.fire.until += Math.max(0, h - (w.fh || h)); else r.day.turn[w.fire.who] = { act: 'cook', until: w.fire.until }; w.fh = h; return; } }   /* 中途放下去看孩子的，回来接着做 */
    if (i < 0 || lit(L, r)) return; const at = day * 24 + list[i], id = day * list.length + i, left = at - h, quick = i === 0, need = quick ? K.quick : act ? V.hours(L, r, act) : K.minutes / 60, theirs = quick ? K.quick : K.minutes / 60; if (left > K.call || !W.kin(L).some(k => k !== 'baby' && atHome(L, r, k, day, list[i]))) return;   /* const-ok 一小时 60 分钟 */
    /* 锅里还有昨天的：早饭也要有人热好端上桌，归谁还是归谁；先归你的，你不用另外做 */
    const none = nobody(L, r, day, list[i]), short = none && i === list.length - 1 && w.pot < list.length;   /* 家里没人能做饭：傍晚来的人看一眼锅，不够吃到明天这时候的，就再送一锅 */
    if (w.pot >= 1 && !short) { if (quick && w.warm !== id && w.ask !== id && left <= K.quick + K.slack) { const o = CY.levelWays.order(L, 'cook', day, list[i], false, r), who = o[0] !== 'me' && o.find(k => able(L, r, k, h, K.quick)); if (who) { const until = Math.min(at, h + K.quick); w.warm = id; w.fire = { who, until, n: 0 }; w.fh = h; r.day.turn[who] = { act: 'cook', until }; } } return; }
    const cover = act && r.cover && r.cover.some(c => h < c.until && c.items.includes(act)); if (cover) { if (left > theirs) return; fill(r, 1); r.tally[act].other++; return tools.say(r, 'cover', { act, who: 'help' }); }
    /* 掌勺的人出门了、病倒了，你一只手又不能独自掌勺，家里别人也都病着：外面的人送一锅来，剩的热着吃 */
    if (none) { const from = CY.levelWays.sender(L, r, day, h % 24); if (left > K.slack && !(from && CY.levelVisit.here(r, from))) return; if (from) { fill(r, D.meals.serves); const gone = r.open.filter(o => o.act === act && o.kind !== 'ill' && !(r.cur && r.cur.item === o.id)).map(o => o.id); r.open = r.open.filter(o => !gone.includes(o.id)); r.q = r.q.filter(q => !gone.includes(q.item)); tools.say(r, 'sent', { who: from }); } return; }   /* const-ok 一天 24 小时 */
    const order = CY.levelWays.order(L, 'cook', day, list[i], false, r), home_ = !V.clock(L, r.t).away, others = order.filter(k => k !== 'me'), first = order[0] === 'me' && !!act, sick = CY.levelWays.laidUp(L, r, 'me');
    const mine = () => !!w.cooked && h - w.cooked <= K.again;   /* 刚做过、还没人吃的一锅，就是这一顿，不再做一回 */
    const start = at - Math.max(need + K.slack, K.start), ask = until => { if (until <= h || !home_ || V.nightAt(L, h)) return false; if (mine()) { fill(r, 1); w.fresh = w.chain = true; return true; } w.ask = id; const m = W.meter(L); tools.ring(L, r, act, { until, from: start, ...(quick ? { mins: K.quick * 60, quick: true } : {}) }, m, S); return true; };   /* const-ok 一小时 60 分钟 */
    /* 轮到家里别人做的，快到下锅的钟点先说一声归谁；你想做，点家务里的做饭就接过来 */
    if (!first && !quick && w.told !== id && !w.table && left <= theirs + K.slack + K.notice) { w.told = id; if (order[0]) tools.say(r, 'mealtime', { who: order[0], at: list[i] }); }
    if (first && w.ask !== id && !w.table && ask(others.length ? at - Math.max(theirs, need) + K.slack : at + K.hold)) return;
    const call = w.ask === id && r.open.find(o => o.act === act && o.kind !== 'ill'), tied = call && r.cur && r.cur.item !== call.id && left <= theirs + K.slack && V.abs(L, r.cur.until) > at - theirs, spare = tied && others.find(k => able(L, r, k, h, theirs));
    if (call && !quick) { const from = call.from = at - Math.max(V.hours(L, r, act, call) + K.slack, K.start), q = r.q.find(o => o.item === call.id && o.at !== undefined); if (q) q.at = from; }   /* 这一顿要做多久看喊的是哪一句，越累也做得越慢：都按开饭倒着推 */
    if (spare) { r.open.splice(r.open.indexOf(call), 1); r.q = r.q.filter(q => q.item !== call.id); } else if (call) return;   /* 你手上正有别的事，赶不上下锅：下一位接过去，不算你没应 */ if (left > (quick ? K.quick : theirs) + K.slack) return;
    const who = CY.levelChores.cook(L, r, others.filter(k => able(L, r, k, h, theirs)), CY.levelWays.duty(L, 'cook', day, list[i])); if (who && sits(L, who, h, theirs, at)) return; if (who) { if (quick) w.warm = id; w.fire = { who, until: h + theirs, n: sick ? home(L).serves || D.meals.serves : K.serves }; w.fh = h; r.day.turn[who] = { act: 'cook', until: h + theirs }; if (S) r.tally[act].other++; if (order[0] === 'me' || w.ask === id || CY.levelWays.duty(L, 'cook', day, list[i])[0] === 'me') tools.say(r, 'cover', { act: 'cook', who }); return; }
    if (act && order.includes('me') && !(sick && others.length) && w.ask !== id && !w.table && left <= K.slack + need) ask(others.length ? at : at + K.hold);
  };
  /* 走到第 h 小时。返回撑不住的那个人和他见底的是哪条线 */
  W.tick = (L, r, h, tools) => {
    const D = W.doc(), w = r.well;
    /* 开饭按真实的钟点，不等整点。锅里有就开；有人正在做，就等他做完一起吃 */
    const from = w.m >= 0 ? w.m : w.h, today = Math.floor(h / 24); for (const m of W.mealsAt(L, today)) if (today * 24 + m > from && today * 24 + m <= h && !eaten(w, today * 24 + m)) { if (w.table) eat(L, r, Math.floor(w.table.at / 24), w.table.at % 24, tools); w.table = { at: today * 24 + m }; } w.m = Math.max(from, h);   /* const-ok 一天 24 小时；浮点误差 */
    /* 家里有小宝宝的，饭好了、大家手上都空着，就早一点吃 */
    const soon = w.fresh ? Math.max(home(L).early || 0, D.kitchen.early) : home(L).early;   /* 你刚做好的，人齐了就开饭 */
    if (soon && !w.table && w.pot >= 1) { const m = W.mealsAt(L, today).find(a => today * 24 + a > h && !eaten(w, today * 24 + a)), who = m !== undefined && today * 24 + m - h <= soon && W.kin(L).filter(k => k !== 'baby' && atHome(L, r, k, today, m)); if (who && who.length && !CY.levelInfant.stirring(L, r) && !(r.cur || (!w.fresh && r.q.some(q => !q.at)) || r.open.some(o => CY.levelDay.presses(L, o))) && who.every(k => /^(at|idle|mind|wash|here|desk)/.test(CY.levelDay.now(L, r, k)))) { w.table = { at: today * 24 + m }; w.sat = today * 24 + m; } }   /* const-ok 一天 24 小时 */
    if (from < h) kitchen(L, r, h, tools);
    if (w.table) for (const k of W.kin(L)) if (k !== 'me' && k !== 'baby' && !early(w, k, w.table.at) && L.look.cast[k].age < D.kitchen.age && atHome(L, r, k, Math.floor(h / 24), h % 24) && CY.levelDay.toBed(L, k, h) <= D.kitchen.bed) { w.first = { at: w.table.at, who: [...(w.first && w.first.at === w.table.at ? w.first.who : []), k] }; CY.levelDay.plate(r, k, h, w.pot >= 1 ? 'hot' : 'cold'); }   /* 饭还没上桌，小的快要睡了：先给他弄口吃的；const-ok 一天 24 小时 */
    if (w.table && w.pot < 1 && !lit(L, r) && h - w.table.at < D.kitchen.hold && r.open.some(o => o.act === W.cook(L) && o.from && V.abs(L, o.until) > w.table.at + 1e-6)) return hourly(L, r, h);   /* 只有你能做的这一顿，你还没腾出手：晚一点开饭，不急着吃凉的；const-ok 浮点误差 */
    if (w.table && waiting(L, r, h)) return hourly(L, r, h);
    if (w.table && (w.pot >= 1 || !lit(L, r) || (!w.fire && h - w.table.at > D.kitchen.hold))) { const t = w.table; w.table = null; eat(L, r, Math.floor(t.at / 24), t.at % 24, tools); }   /* const-ok 一天 24 小时 */
    return hourly(L, r, h);
  };
  /* 饭好了，有人手上还有放不下的事：午饭晚饭等他一会儿，一起吃。要赶着出门的早饭不等 */
  const waiting = (L, r, h) => { const w = r.well, d = Math.floor(w.table.at / 24), x = w.table.at % 24; return w.pot >= 1 && h - w.table.at < (home(L).gather || W.doc().kitchen.gather) && x > W.mealsAt(L, d)[0] && ((!!home(L).early && !!CY.levelInfant.stirring(L, r)) || r.open.some(o => CY.levelDay.presses(L, o)) || W.kin(L).some(k => k !== 'baby' && atHome(L, r, k, d, x) && /^(do|with|turn):/.test(CY.levelDay.now(L, r, k)))); };   /* const-ok 一天 24 小时 */
  const hourly = (L, r, h) => {
    const D = W.doc(), w = r.well; while (w.h + 1 <= h) {
      const a = w.h, b = a + 1;
      w.h = b; hour(L, r, 1); if ((b - V.rules().live.day[0]) % D.sample === 0) for (const k in w.p) w.tr[k].push(mark(r, k));
      /* 你自己的精力在 level.js 里看；这里看每个人的健康和心情，和家人的精力：条上见了底就是见了底 */
      for (const k in w.p) if (k !== 'baby' && lives(L, k)) { const of = w.p[k].body <= D.out || (k !== 'me' && CY.levelFatigue.energyOf(r, k) <= V.rules().live.pep.floor) ? (k === 'me' ? 'worn' : 'well') : w.p[k].mind <= D.out_mind ? 'mind' : null; if (of) { w.tr[k].push(mark(r, k)); return { who: k, of }; } }
    }
    return null;
  };
  /* 陪了 k 这个人 n 份：有人陪的那一格涨上去，心当场就亮一点 */
  W.visit = (L, r, k, n) => { const C = W.doc().company, p = r.well.p[k]; if (!p) return; n *= CY.levelIll.mask(L, k); const up = (L.people[k] || {}).up || C.up; p.company = unit(p.company + n / up * C.visit); p.mind = unit(p.mind + n * C.lift); CY.levelMind.add(r, k, { contact: n * C.up / up, lift: n * C.lift }); const me = r.well.p.me; if (me && me !== p && !CY.levelMind.add(r, 'me', { contact: n * CY.levelMind.doc().back })) me.company = unit(me.company + n * C.back); };   /* 陪着别人，自己也有人陪 */
  W.shift = (r, k, n) => { const p = r.well.p[k]; if (p && !CY.levelMind.add(r, k, { contact: n * W.doc().company.shift })) p.company = unit(p.company + n * W.doc().company.shift); };
  W.cooked = (L, r, act, n = 1) => { if (act && act === W.cook(L)) cook(L, r, n); };
  W.did = (L, r, act, o, lazy) => {
    if (act && act === W.cook(L) && !lazy) r.well.cooked = V.abs(L, r.t); if (mineFills(L, act, o)) { r.well.fresh = true; if (!lazy) r.well.chain = true; if (o && o.quick) fill(r, 1); else cook(L, r, 1); } const k = W.bringTo(act); if (!k || r.well.pot < 1) return; const D = W.doc(), p = r.well.p[k];
    if (r.well.left && r.well.left[k]) { r.well.left[k] = false; CY.levelDay.warmed(r, k); }   /* 等着端的那一顿，端到了就是热的 */
    r.well.pot--; r.well.kept = false; p.food = unit(p.food + D.meals.bring); CY.levelFatigue.ate(r, k, D.meals.bring); p.mind = unit(p.mind + D.company.bring * D.company.lift); CY.levelMind.add(r, k, { contact: D.company.bring, lift: D.company.bring * D.company.lift }); p.company = unit(p.company + D.company.bring);
  };
  W.hungry = r => !!r.well && r.well.p.me.food <= W.doc().hungry.from;
  /* 一周结束时身子还虚着的，处得也差一步 */
  W.weak = (L, r) => Object.keys(r.well.p).filter(k => k !== 'baby' && lives(L, k) && r.well.p[k].body < W.doc().weak);
  /* 写给玩家看的：身和心各在哪一档，此刻最缺什么 */
  W.band = v => { const b = W.doc().bands; return v <= b[0] ? 0 : v <= b[1] ? 1 : 2; };
  /* 术后力气没长回来的，卡片上不说他好 */
  W.frail = (r, k) => CY.levelFatigue.strengthOf(r, k) < W.doc().fit;
  W.lack = (L, r, k) => {
    const p = r.well.p[k], D = W.doc(); if (illOf(L, r, k) > D.bands[0]) return 'ill'; if (k !== 'baby' && p.food < D.meals.enough) return 'hungry';
    if (k === 'me' && V.tired(r)) return 'tired'; if (k === 'me' && CY.levelFatigue.drowsy(r)) return 'drowsy'; const H = CY.levelMind.on(r) && k !== 'baby' ? r.heart.out[k] : null; if (H ? H.seeks > 0 && H.lonely >= H.bored : k !== 'me' && k !== 'baby' && p.company < D.bands[0]) return 'lonely'; if (H && H.load >= D.bands[0]) return 'late'; if (H && H.idle > 0) return 'bored'; if (W.frail(r, k)) return 'mend'; if (W.band(p.body) === 0) return 'weak'; return W.band(p.mind) === 0 ? 'down' : 'fine';
  };
  /* 几周的曲线接成一条，每周从上一周的末点起 */
  W.join = parts => { const all = {}; parts.filter(Boolean).forEach((t, i) => { for (const k in t) all[k] = (all[k] || []).concat(i ? t[k].slice(1) : t[k]); }); return all; };
})(globalThis.CY = globalThis.CY || {});
