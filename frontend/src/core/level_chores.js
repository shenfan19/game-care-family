/* 故事关里做饭以外的家务：洗碗、打扫、洗衣服、晾衣服。活自己会冒出来，冒出来就在屋里弹一声，写着归谁。
   每件活都有一个负责的人（chores.yaml 的 own，没写就是 main 那个顶梁柱）；真正谁去做，由 LM 的决策包按每个大人此刻的身体挑：
   每个手上空着的大人是一个候选，把这件活写进 TA 自己的那具身体往前推一步，读出 TA 的门槛，低的先动手；谁都没到门槛，活就先放着，过一会儿再看。
   主角从不被派活：归你的活喊你，你不做就放着，拖久了，别人的门槛才够得着。
   这一周的都在 r.chores：next 各样活下回什么时候冒出来，plates 攒了几个人的碗，done 每人这一天做过的家务，tally 各样活谁做了几回。
   喊声是 r.open 里 kind 为 chore 的一条：job 哪样活，owner 归谁，born 几点冒出来的，by 和 till 是谁正在做、做到几点。数在 config/templates/chores.yaml */
(function (CY) {
  const V = CY.level, G = CY.game, C = CY.levelChores = {}, DAY = 24, KIND = 'chore', ACT = 'home', ME = 'me';   /* const-ok 一天 24 小时 */
  let parsed = {}; const laid = new WeakMap();
  C.doc = () => { const src = G.T()['templates/chores.yaml']; if (src === undefined) throw new Error('缺少配置 templates/chores.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const home = L => C.doc().homes[L.id], own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  C.is = o => !!o && o.kind === KIND;
  C.job = k => C.doc().jobs[k] || null;
  C.on = (L, r) => !!home(L) && !!r.chores;
  /* 这一章有家务会冒出来，却没有写「家务」这件事的，添上 */
  C.lay = L => { if (!home(L) || ACT in L.acts) return L; if (!laid.has(L)) laid.set(L, { ...L, acts: { ...L.acts, [ACT]: '家务' }, minutes: { ...L.minutes, [ACT]: C.doc().jobs.sweep.mins[0] }, tidy: true }); return laid.get(L); };
  C.owns = (L, path) => (path === 'acts.' + ACT && !!L.tidy) || (path.startsWith('acts.') && !!C.job(path.slice('acts.'.length)));
  C.text = path => CY.t(path === 'acts.' + ACT ? 'level.act_home' : 'level.job.' + path.slice('acts.'.length));
  /* 欠着的家务记在哪一条线上 */
  C.meter = L => (home(L) ? Object.keys(L.meters).find(m => L.meters[m].from === ACT && L.meters[m].type === 'debt') || null : null);
  const lives = (L, k) => k === ME || (CY.levelWell.lives(L, k) && k in L.look.cast), grown = (L, k) => L.look.cast[k].age >= CY.levelWays.doc().grown;
  const folk = L => Object.keys(L.look.cast).filter(k => k !== 'baby' && lives(L, k));
  C.can = (L, k, job) => L.look.cast[k].age >= C.job(job).from && !(((home(L) || {}).cannot || {})[k] || []).includes(job);
  const apart = (L, k) => ((CY.levelWays.duties().homes[L.id] || {}).apart || []).includes(k);
  /* 归谁：写了名字的，再是顶梁柱，再是家里别的大人；不在这一周里的、病倒的跳过 */
  C.owner = (L, r, job) => {
    const H = home(L), fine = k => k && k in L.look.cast && lives(L, k) && !apart(L, k) && C.can(L, k, job) && !CY.levelWays.laidUp(L, r, k), list = [(H.own || {})[job], H.main, ...folk(L).filter(k => k !== ME && grown(L, k)), ME];
    return list.find(fine) || H.main;
  };
  const mins = (L, job, n) => { const [a, b] = C.job(job).mins; return a + b * n; };
  const between = a => a[0] + V.rnd() * (a[1] - a[0]);
  /* 打扫和洗衣几点冒出来：这个家另写了钟点的照它，别的都在早上 */
  const when = (L, job) => between((home(L).at || {})[job] || C.doc().morning);
  C.start = (L, r, h) => { if (!home(L)) return; const d = Math.floor(h / DAY), at = k => { const n = d * DAY + Math.floor(V.rnd() * home(L).every[k]) * DAY + when(L, k); return n > h ? n : n + DAY; }; r.chores = { h, next: { sweep: at('sweep'), laundry: at('laundry') }, plates: 0, done: {}, tally: {} }; };
  C.good = (L, r) => !home(L) || (!!r.chores && r.chores.h >= 0 && !!r.chores.next && !!r.chores.done && !!r.chores.tally && r.chores.plates >= 0);
  /* 没有家务记录的旧半周，从此刻起 */
  C.mend = (L, r) => { if (home(L) && !C.good(L, r)) C.start(L, r, V.abs(L, r.t)); };

  const waiting = r => r.open.filter(C.is);
  C.taken = r => [r.cur, ...r.q].filter(Boolean).map(c => c.item);
  /* 一声活挂在谁名下、别人是不是正在做 */
  C.busy = o => C.is(o) && !!o.by;
  const until = (L, h) => V.tOf(L, h + C.doc().lapse);
  /* 冒出一件活。同样的活还放着，就并成一件更久的 */
  const come = (L, r, h, job, n, tools) => {
    const was = waiting(r).find(o => o.job === job && !o.by && !(r.cur && r.cur.item === o.id)); if (was) { const q = r.q.find(c => c.item === was.id), old = was.mins; was.mins += C.job(job).mins[1] * n; if (q && q.part) q.part *= old / was.mins; return; }
    const m = C.meter(L), say = (home(L).say || {})[job], owner = C.owner(L, r, job), end = until(L, h);
    r.open.push({ kind: KIND, act: ACT, job, owner, mins: mins(L, job, n), born: h, look: h, mood: {}, ...(m ? { m, debt: V.part(L, m) } : {}), ...(m && say !== undefined ? { line: say } : {}), id: ++r.uid, life: end - r.t, until: end });
    if (m) r.meters[m] += V.part(L, m); tools.say(r, 'chore', { item: r.uid, job, owner });
  };
  /* 几个人在家吃了，都吃完了碗才进水池 */
  C.ate = (L, r, h, n, last) => { if (!C.on(L, r) || !n) return; r.chores.plates += n; if (r.chores.plates >= C.doc().plates || last) { r.chores.sink = { at: h + C.doc().clear, n: r.chores.plates + (r.chores.sink ? r.chores.sink.n : 0) }; r.chores.plates = 0; } };
  /* 你做的这一顿吃完了，碗又归你：接着就洗，不用等喊。× 掉的不再自己排 */
  C.after = (L, r) => (C.on(L, r) && r.well.chain ? waiting(r).find(o => o.job === 'dishes' && o.owner === ME && !o.by && !o.passed && !C.taken(r).includes(o.id)) : null) || null;
  /* 都离桌了，碗马上就进水池：先别去忙别的 */
  C.clearing = (L, r, h) => C.on(L, r) && !!r.well.chain && !!r.chores.sink && r.chores.sink.at <= h && C.owner(L, r, 'dishes') === ME && !folk(L).some(k => CY.levelDay.sitting(r, k, h));
  const hours = (r, k, h) => (r.chores && r.chores.done[k] || []).filter(q => h - q[0] < DAY).reduce((a, q) => a + q[1], 0);
  C.note = (r, k, h, n, job) => { const X = r.chores; if (!X) return; X.done[k] = [...(X.done[k] || []).filter(q => h - q[0] < DAY), [h, n]]; const T = X.tally[job] = X.tally[job] || {}; T[k] = (T[k] || 0) + 1; };
  /* 做完一件：欠着的划掉，洗好的衣服过一会儿要晾 */
  C.done = (L, r, o, who, h) => { C.note(r, who, h, o.mins / 60, o.job); if (o.m) r.meters[o.m] = Math.max(0, r.meters[o.m] - o.debt); if (o.job === 'laundry' && r.chores) r.chores.next.hang = h + C.doc().machine; };   /* const-ok 一小时 60 分钟 */
  /* 别处替你销掉几份：最早的几件不用做了 */
  C.less = (L, r, m, n) => { for (const o of waiting(r).filter(q => q.m === m && !q.by && !C.taken(r).includes(q.id)).sort((a, b) => a.born - b.born)) { if (n < o.debt) return; n -= o.debt; r.open.splice(r.open.indexOf(o), 1); } };
  /* 放了好几个小时的活，屋里乱成什么样，0 到 1 */
  C.mess = (L, r) => { if (!C.on(L, r)) return 0; const M = C.doc().mess, h = V.abs(L, r.t); return Math.min(1, waiting(r).filter(o => h - o.born >= M.after).length / M.full); };

  /* ---------- 谁去做 ----------
     cands 是此刻腾得出手的人；x 是这件活 { job, met, mins, main, usual, wait, mood }。返回 { who, bars }，没有人到门槛时 who 是 null */
  C.decide = (L, r, cands, x) => {
    const F = CY.levelFatigue, h = V.abs(L, r.t), core = cands.length && F.on(r) ? F.core(L, r) : null, O = CY.opt; if (!cands.length) return { who: null, bars: {} };
    if (!core || !O || !O.runtime || !O.packOf(C.doc().slot)) return { who: cands.find(k => k === x.main) || cands[0], bars: {} };   /* 小包没载入：归谁就是谁，他不在就下一位 */
    const whose = new Map(), list = cands.map(k => {
      const writes = Object.entries({ chore_take: 1, chore_min: x.mins, chore_met: x.met, chore_main: k === x.main ? 1 : 0, chore_habit: x.usual.includes(k) ? 1 : 0, chore_wait_h: x.wait, chore_done_h: hours(r, k, h), chore_mood: x.mood ? x.mood(k) : 1 }).map(([v, value]) => ({ var: v, value, source: 'opt' })); whose.set(writes, k); return { id: k, writes };
    });
    /* 预测口：写进那个人自己的身体走一步，再放回去。门槛在接下活的那一步算定，之后不变，所以一步和包里写的一整天判得一样 */
    const forecast = (id, writes) => { const k = whose.get(writes), snap = core.snapshot(k); try { return [core.step({ v: O.CONTRACT, kind: 'step', minutes: core.stepMinutes, subjects: [{ id: k, writes }] }).subjects[0].outputs]; } finally { core.restore(snap); } };
    const s = O.decide(C.doc().slot, { v: O.CONTRACT, kind: 'decide', t: h, seed: 0, subjects: [{ id: x.job, candidates: list }] }, { forecast }).subjects[0] || {};
    return { who: s.choice || null, bars: Object.fromEntries(Object.entries(s.scores || {}).map(([k, f]) => [k, f && f[0]])) };
  };
  /* 能去做一件要 n 小时的活：大人、住在这儿、醒着、手上空着，做完之前不出门、不到上床的钟点 */
  const free = (L, r, k, h, n, job) => k !== ME && grown(L, k) && !apart(L, k) && C.can(L, k, job) && CY.levelIll.fit(L, r, k) && CY.levelDay.idleHands(L, r, k) && !CY.levelDay.sitting(r, k, h) && !CY.levelDay.resting(L, k, h) && CY.levelDay.toBed(L, k, h) > n && !CY.levelWays.busy(L, k, { day: Math.floor((h + n) / DAY), hour: (h + n) % DAY }) && !CY.levelWays.laidUp(L, r, k);
  /* 这一顿谁掌勺：排在前面的算负责，写在 duty.yaml 里的算惯常做的。总要有人做，所以按等了很久算 */
  C.cook = (L, r, able, listed) => { if (able.length < 2 || !r.chores) return able[0]; const K = CY.levelWell.doc().kitchen; return C.decide(L, r, able, { job: 'cook', met: CY.levelFatigue.doc().met.acts.cook, mins: K.minutes, main: able[0], usual: listed, wait: C.doc().due }).who || able[0]; };
  /* 带孩子的家里那一盆洗涮，另一位接不接：X 是 chores.yaml 的 washing */
  const washing = (L, act) => { const X = (C.doc().washing || {})[L.id]; return X && X.act === act ? X : null; };
  C.shares = (L, r, act, who) => { const X = washing(L, act); if (!X || !CY.levelFatigue.on(r)) return null; const J = C.job('laundry'); return C.decide(L, r, [who], { job: act, met: J.met, mins: L.care[act].minutes, main: ME, usual: [who], wait: 0, mood: () => between(C.doc().mood) }).who === who; };

  C.tick = (L, r, h, tools) => {
    if (!C.on(L, r)) return; const X = r.chores, D = C.doc(), n = folk(L).length, was = X.h; X.h = h;
    if (X.sink && X.sink.at <= h && !folk(L).some(k => CY.levelDay.sitting(r, k, h))) { const q = X.sink; delete X.sink; come(L, r, h, 'dishes', q.n, tools); }
    for (const job of ['sweep', 'laundry']) if (X.next[job] <= h) { X.next[job] = (Math.floor(h / DAY) + home(L).every[job]) * DAY + when(L, job); come(L, r, h, job, n, tools); }
    if (X.next.hang <= h) { delete X.next.hang; come(L, r, h, 'hang', n, tools); }
    for (const o of waiting(r)) {
      if (o.by) {   /* 正做着。中途被孩子叫走、坐下吃饭的，回来接着做 */
        const t = r.day.turn[o.by], off = (t && t.act !== o.job && t.until > h) || CY.levelDay.sitting(r, o.by, h) || !CY.levelDay.around(L, o.by, h, r); if (off) { o.till += h - was; continue; }
        if (h < o.till) { r.day.turn[o.by] = { act: o.job, until: o.till }; continue; } r.open.splice(r.open.indexOf(o), 1); C.done(L, r, o, o.by, h); tools.say(r, 'chored', { job: o.job, who: o.by }); continue;
      }
      if (o.look > h || C.taken(r).includes(o.id)) continue; o.look = h + D.look; if (o.owner !== ME) o.owner = C.owner(L, r, o.job);
      const cands = folk(L).filter(k => free(L, r, k, h, o.mins / 60, o.job)); if (!cands.length) continue; for (const k of cands) if (!own(o.mood, k)) o.mood[k] = between(D.mood);   /* const-ok 一小时 60 分钟 */
      const who = C.decide(L, r, cands, { job: o.job, met: C.job(o.job).met, mins: o.mins, main: o.owner, usual: (home(L).usual || {})[o.job] || [], wait: h - o.born, mood: k => o.mood[k] }).who; if (!who) continue;
      o.by = who; o.till = h + o.mins / 60 * (1 + CY.levelFatigue.slowerOf(r, who)); r.day.turn[who] = { act: o.job, until: o.till }; tools.say(r, 'cover', { act: o.job, who, item: o.id });   /* const-ok 一小时 60 分钟 */
    }
  };
  /* 到了时限也不会消失：再等一轮，记一次拖着 */
  C.lapse = (L, r, o, say) => { const end = until(L, V.abs(L, r.t)); o.life = end - r.t; o.until = end; o.late = (o.late || 0) + 1; if (o.owner === ME) say(r, 'late', { act: o.job }); };
})(globalThis.CY = globalThis.CY || {});
