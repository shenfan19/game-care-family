/* 故事关里的小宝宝：什么时候饿、尿布脏不脏、困不困、睡得多沉，由 LM 的婴儿小包推进；这里只做三件事：按钟点推进、把需要变成喊声、分清这一轮归谁。
   数在 config/templates/infant.yaml；章里写 infant: { person, meter }。快照和这一轮存在 r.infant，跟着这一周存档。小包没载入时退回 care 里写的次数 */
(function (CY) {
  const V = CY.level, G = CY.game, B = CY.levelInfant = {}, ONE = 'baby';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  let parsed = {};
  B.doc = () => { const src = G.T()['templates/infant.yaml']; if (src === undefined) throw new Error('缺少配置 templates/infant.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const slot = () => (CY.packs && CY.packs.ready() ? CY.packs.load().find(s => s.slot === B.doc().slot) : null);
  B.can = L => { const S = L.infant && slot(), D = B.doc(); return !!S && [D.risk, ...Object.values(D.needs).map(n => n.out)].every(o => o in S.pack.outputs); };
  B.on = (L, r) => !!r.infant && B.can(L);
  B.mine = act => own(B.doc().needs, act);
  B.start = L => {
    if (!B.can(L)) return null; const S = slot(), D = B.doc(), p = (S.people[L.infant.person] || {}).overrides || {}, set = { ...p };
    for (const k of D.shift.of) { const v = own(p, k) ? p[k] : (S.model.variables[k] || {}).value; if (Number.isFinite(v)) set[k] = v * (1 + (V.rnd() * 2 - 1) * D.shift.by); }   /* const-ok 正负两边 */
    return { h: V.rules().live.day[0], snap: null, set, out: {}, give: {}, by: null, round: null, count: { day: [0, 0], night: [0, 0] }, next: 0 };
  };
  B.good = (L, r) => !L.infant || r.infant === undefined || r.infant === null || (r.infant.h >= 0 && !!r.infant.set && !!r.infant.count && !!r.infant.out && !!r.infant.give);
  /* 半周存档里没有它，或者坏了：从此刻起 */
  B.mend = (L, r) => { if (!L.infant || (r.infant && B.good(L, r) && V.abs(L, r.t) - r.infant.h < B.doc().behind)) return; const b = B.start(L); if (b) { b.h = Math.max(b.h, V.abs(L, r.t)); r.infant = b; } else delete r.infant; };

  const cores = new WeakMap();
  const coreOf = r => {
    if (cores.has(r)) return cores.get(r); const S = slot(), b = r.infant, c = new CY.lmSim.LMCore({ model: S.model, pack: S.pack }); let ok = false;
    if (b.snap) try { c.restore(b.snap); ok = true; } catch (e) { b.snap = null; }
    if (!ok) c.add({ id: ONE, overrides: { ...b.set }, clock: { minute_of_day: Math.round(b.h % 24 * 60) } }); cores.set(r, c); return c;   /* const-ok 一天 24 小时，一小时 60 分钟 */
  };
  /* 此刻谁在弄宝宝：你，或者家里别人 */
  const hand = (r, h) => (r.cur && B.mine(r.cur.act) ? { act: r.cur.act, me: true } : r.infant.by && r.infant.by.from <= h ? r.infant.by : null);
  const settled = o => o.asleep > 0 && o.sleep_depth >= B.doc().soothe.depth;
  B.asleep = r => r.infant.out.asleep > 0;
  B.crying = r => r.infant.out.crying > B.doc().cry;
  /* 哄到哪儿了：睡着算到一半多，睡沉了才算完 */
  B.part = r => { const c = r.cur, D = B.doc(); if (!c || !r.infant || c.act !== D.soothe.act || !Number.isFinite(r.infant.out.settle_progress)) return null; const o = r.infant.out; return Math.min(1, ((o.asleep ? 1 : o.settle_progress) + (o.asleep ? o.sleep_depth / D.soothe.depth : 0)) / 2); };   /* const-ok 两段各一半 */

  const night = (L, h) => V.nightAt(L, h);
  /* 另一个大人此刻顶不顶得上 */
  const other = (L, r, must) => { const k = L.infant.by, c = V.clock(L, r.t); return k && k in L.people && !V.isOut(L, k, c) && (must || c.away || !CY.levelWays.desk(L, k, c)) && CY.levelIll.fit(L, r, k) ? k : null; };   /* 在家办公的，你也不在或者哭得厉害了才起身 */
  const gone = (L, r) => !!r.out || V.clock(L, r.t).away;   /* 你累倒了，或者不在家 */
  const tied = (L, r) => { const t = r.day.turn[L.infant.by]; return !!t && t.until > V.abs(L, r.t) && !urgent(r); };   /* 手上还有别的事。哭满 step_in.cried 小时，做着饭洗着衣也先放下 */
  const urgent = r => (r.infant.wail || 0) + B.doc().step_minutes / 60 > B.doc().step_in.cried;   /* 再过一步就满了；const-ok 一小时 60 分钟 */
  const target = (L, r, h) => { const S = L.care[Object.keys(B.doc().needs)[0]].share || { base: 0, step: 0 }; return night(L, h) ? (r.watch ? L.nights[r.watch].cover || 0 : 0) : Math.min(1, S.base + S.step * r.s.people[L.infant.by]); };
  /* 记的是各带了几个小时：喂、换、哄都算。喊了你没去喂的，按喂一回算你的 */
  const count = (L, r, h, i, n) => { r.infant.count[night(L, h) ? 'night' : 'day'][i] += n; }, turnOf = L => L.care.feed.minutes / 60;   /* const-ok 一小时 60 分钟 */
  /* 夜里按说好的来；白天看总账，夜里多起的那位白天少带 */
  const share = (r, side) => { const C = r.infant.count, [a, b] = side === 'night' ? C.night : [0, 1].map(i => C.day[i] + C.night[i]); return [a + b, b]; };
  /* 新的一轮归谁。说好的份额照数还，不是每回抽签 */
  const whose = (L, r, act, h) => {
    if (r.cover.some(c => h < c.until && c.items.includes(act)) && other(L, r) && !tied(L, r)) return 'they'; if (urgent(r) && other(L, r, true)) return 'they';
    if (gone(L, r) && other(L, r)) return 'they';
    const b = r.infant; if (b.round && h < b.round.until) return b.round.who === 'they' && !other(L, r) ? 'me' : b.round.who;
    const p = target(L, r, h), side = night(L, h) ? 'night' : 'day', [n, k] = share(r, side), who = p > 0 && other(L, r) && (p >= 1 || k < p * (n + turnOf(L)) + (V.rnd() - 0.5) * B.doc().round.mix * turnOf(L)) ? 'they' : 'me';   /* const-ok 正中 */
    b.round = { who, until: h + B.doc().round.again }; return who;
  };
  /* 哭声把谁叫醒：正有人弄着就没有别人；这一轮归另一位的是 TA，其余都是你 */
  B.hears = (L, r) => { const b = r.infant, k = other(L, r, true), h = V.abs(L, r.t); return hand(r, h) ? null : k && (gone(L, r) || (b.round && h < b.round.until && b.round.who === 'they')) ? k : 'me'; };
  /* 哭着、没人在弄：没轮到你、没喊你，你也能先去。返回哪几样用得上 */
  B.free = (L, r, act) => B.on(L, r) && B.mine(act) && B.crying(r) && !hand(r, V.abs(L, r.t)) && r.infant.out[B.doc().needs[act].out] >= (B.doc().needs[act].ahead || B.doc().needs[act].along);
  /* 宝宝醒着，快饿了或者快闹了，家里另一位去得了：先弄好哪一样 */
  B.stirring = (L, r) => { const N = B.doc().needs; return B.on(L, r) && !night(L, V.abs(L, r.t)) && !B.asleep(r) && other(L, r) && !r.open.some(o => B.mine(o.act)) ? Object.keys(N).find(a => r.infant.out[N[a].out] >= N[a].ahead) || null : null; };
  B.missed = (L, r, act) => { if (act === 'feed') count(L, r, V.abs(L, r.t), 0, turnOf(L)); };
  const along = r => r.infant.out[B.doc().needs.nappy.out] >= B.doc().needs.nappy.along;
  const busy = (L, r, k, act, h) => { for (const q of [k, ONE]) r.day.turn[q] = { act, until: h + B.doc().step_minutes / 60 }; };   /* const-ok 一小时 60 分钟 */
  const goes = (L, r, act, h, say) => { const k = L.infant.by, also = act === 'feed' && along(r), min = L.care[act].minutes + (also ? L.care.nappy.minutes : 0); r.infant.by = { act, also, from: h, until: h + min / 60 }; busy(L, r, k, act, h); say(r, 'cover', { act, who: k }); };   /* const-ok 一小时 60 分钟 */
  /* 做完了：记到身体里，记到账上。喂奶时顺手换了尿布的，两样都算 */
  B.done = (L, r, act, who, also) => { const b = r.infant, h = V.abs(L, r.t); for (const a of [act, ...(also ? ['nappy'] : [])]) { if (B.doc().needs[a].relief) b.give[a] = 1; if (a !== act || who !== 'you') r.tally[a][who]++; } if (b.round) b.round.until = h + B.doc().round.again; };

  /* 往前推。做着的事写进输入：抱着、哄着；做完的写成一次喂饱、一次换净 */
  B.tick = (L, r, { say, call }) => {
    const D = B.doc(), b = r.infant, h = V.abs(L, r.t), hop = D.step_minutes / 60, core = coreOf(r); let moved = false;   /* const-ok 一小时 60 分钟 */
    if (r.cur && r.cur.act === 'feed' && r.cur.also === undefined) { r.cur.also = Number.isFinite(b.out[D.risk]) && along(r); if (r.cur.also) r.cur.until = V.tOf(L, V.abs(L, r.cur.until) + L.care.nappy.minutes / 60); }   /* const-ok 一小时 60 分钟 */
    while (b.h + hop <= h) {
      const q = hand(r, b.h), writes = [{ var: 'hour', value: b.h % 24, source: 'event' }, { var: 'soothing', value: q && q.act === D.soothe.act ? 1 : 0, source: 'player' }, { var: 'held', value: q && D.needs[q.act].held ? 1 : 0, source: 'player' }];   /* const-ok 一天 24 小时 */
      for (const a in b.give) writes.push({ var: D.needs[a].relief, value: 1, source: 'player' }); b.give = {};
      b.out = core.step({ v: CY.packs.CONTRACT, kind: 'step', minutes: D.step_minutes, subjects: [{ id: ONE, writes }] }).subjects[0].outputs; b.h += hop; moved = true; if (q) count(L, r, b.h, q.me ? 0 : 1, hop); b.wail = !q && B.crying(r) ? (b.wail || 0) + hop : 0;
      const c = b.by; if (!c) continue; busy(L, r, L.infant.by, c.act, b.h);
      const over = c.act === D.soothe.act ? settled(b.out) || b.h - c.from >= D.soothe.most || b.out[D.needs.feed.out] >= D.soothe.hungry : b.h >= c.until;
      if (over) { b.by = null; for (const k of [L.infant.by, ONE]) delete r.day.turn[k]; B.done(L, r, c.act, 'other', c.also); }
    }
    if (moved) { const keep = ['asleep', 'sleep_depth', 'settle_progress', 'crying', D.risk, ...Object.values(D.needs).map(n => n.out)]; b.out = Object.fromEntries(keep.map(k => [k, b.out[k]])); b.snap = core.snapshot(ONE); }
    if (L.infant.meter) { const M = L.meters[L.infant.meter], base = b.low === undefined ? (b.low = b.out[D.risk]) : b.low; if (Number.isFinite(b.out[D.risk])) r.meters[L.infant.meter] = r.s.meters[L.infant.meter] + Math.max(0, (b.out[D.risk] - base) / (1 - base)) * M.limit; }
    /* 你在哄：睡沉了就放下，没睡沉接着哄，饿急了先停 */
    const c = r.cur; if (c && c.act === D.soothe.act) { const long = h - V.abs(L, c.from); if (settled(b.out)) { c.until = r.t; c.slept = true; } else if (long >= D.soothe.most || b.out[D.needs.feed.out] >= D.soothe.hungry) c.until = r.t; else c.until = Math.max(c.until, V.tOf(L, h + hop)); }
    if (settled(b.out) && !hand(r, h)) b.round = null;
    const calls = r.open.filter(o => B.mine(o.act)), taken = [r.cur, ...r.q].filter(Boolean).map(q => q.item);
    /* 睡着了，刚才喊的哄睡和换尿布就不用了 */
    if (settled(b.out)) for (const o of calls) if (o.act !== 'feed' && !taken.includes(o.id) && b.out[D.needs[o.act].out] < D.needs[o.act].at) r.open.splice(r.open.indexOf(o), 1);
    if (hand(r, h) || !moved || Object.keys(b.give).length) return;   /* 刚做完的还没落到身上，等下一步再看 */
    /* 喊了没人来：另一个人看见了就去 */
    for (const o of calls) { const S = D.step_in, dark = night(L, h), side = dark ? 'night' : 'day', [n, k] = share(r, side), p = target(L, r, h); if ((r.cur && r.cur.item === o.id) || (taken.includes(o.id) && !urgent(r)) || !r.open.includes(o) || !other(L, r, urgent(r)) || tied(L, r) || !gone(L, r) && !urgent(r) && (!(p > 0) || (o.until - r.t) / o.life > 1 - (dark ? S.night : S.day) || k > (p + S.over) * n)) continue;
      if (!gone(L, r) && k > (p + S.over) * n) { const X = L.infant.over || {}; for (const w in X) r.meters[w] += X[w]; r.near[L.infant.by] = (r.near[L.infant.by] || 0) - S.tire; }   /* 说好的都让一个人做了，人会累 */
      r.open.splice(r.open.indexOf(o), 1); r.q = r.q.filter(q => q.item !== o.id); b.round = { who: 'they', until: h + D.round.again }; goes(L, r, o.act, h, say); return; }
    /* 你在灶上，或者饭好了还没坐下，宝宝醒着又快饿了、快闹了：另一位先喂好哄好，再一起坐下，免得刚端起碗又起来 */
    if (CY.levelWell.laying(L, r) && !tied(L, r)) { const early = B.stirring(L, r); if (early) { b.round = { who: 'they', until: h + D.round.again }; return goes(L, r, early, h, say); } }
    const act = Object.keys(D.needs).find(a => b.out[D.needs[a].out] >= D.needs[a].at) || (urgent(r) && other(L, r, true) ? D.soothe.act : null); if (!act || r.open.some(o => o.act === act) || (act !== 'feed' && r.open.some(o => B.mine(o.act))) || h < b.next) return;
    if (!B.crying(r) && CY.levelWell.serving(L, r, h, L.infant.by)) return;   /* 饭好了，宝宝还没哭：两个人先坐下吃完；一哭就去 */
    if (whose(L, r, act, h) !== 'they') return call(act, h); if (!tied(L, r)) goes(L, r, act, h, say);
  };
})(globalThis.CY = globalThis.CY || {});
