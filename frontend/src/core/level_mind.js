/* 每个人的心情，由 LM 的小包 care_mind 一步一步算：无聊、孤独、没做完的活怎样攒起来，怎样压着心情，各个年纪差多少，都在模型里。
   这里只做两件事：把此刻的处境告诉它（睡没睡、手上的事占不占心、身边有没有人、活欠了多少、是不是正在上班、饿不饿、身子和家里怎样、累不累），再把结果读回来写进 r.well.p 的 mind 和 company；
   还有谁去找谁说话：模型说他孤单了、闷了，手上又空着，就去找另一个也空着的人坐一会儿。
   存在 r.heart：{ h, snap: { 谁: 快照 }, out: { 谁: 读数 }, add: { 谁: { contact, lift } }, talk: [{ a, b, until }], went: { 谁: 上回几点 } }。数在 config/templates/mind.yaml。没有小包时照 well.yaml 的老算法 */
(function (CY) {
  const V = CY.level, G = CY.game, M = CY.levelMind = {}, unit = x => Math.max(0, Math.min(1, x)), DAY = 24;   /* const-ok 一天 24 小时 */
  let parsed = {}; const cores = new WeakMap();
  M.doc = () => { const src = G.T()['templates/mind.yaml']; if (src === undefined) throw new Error('缺少配置 templates/mind.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const slot = () => { const P = CY.packs && CY.packs.ready() ? CY.packs.load().find(s => s.slot === M.doc().slot) : null; return P && Object.values(M.doc().out).every(o => o in P.pack.outputs) ? P : null; };
  const ageOf = (L, k) => L.look.cast[k].age, folk = L => Object.keys(L.look.cast).filter(k => k !== 'baby');
  M.on = r => !!r.heart && !!slot();
  const coreOf = (L, r) => {
    if (cores.has(r)) return cores.get(r); const P = slot(), b = r.heart, c = new CY.lmSim.LMCore({ model: P.model, pack: P.pack });
    for (const k of folk(L)) {
      let had = false; if (b.snap[k]) try { c.restore(b.snap[k]); had = true; } catch (e) { delete b.snap[k]; } if (had) continue;
      const id = M.doc().people.find(q => ageOf(L, k) < q.until).id, w = r.well.p[k]; c.add({ id: k, overrides: { ...((id && P.people[id] && P.people[id].overrides) || {}), mood: w.mind, loneliness: 1 - w.company }, clock: { minute_of_day: Math.round(b.h % DAY * 60) } });   /* const-ok 一小时 60 分钟 */
    }
    cores.set(r, c); return c;
  };
  const take = (r, k, o) => { const D = M.doc().out, q = r.heart.out[k] = Object.fromEntries(Object.entries(D).map(([n, v]) => [n, o[v]])), p = r.well.p[k]; p.mind = unit(q.mood); p.company = unit(1 - q.lonely); };
  const keep = (L, r, c) => { for (const k of folk(L)) r.heart.snap[k] = c.snapshot(k); };
  /* 开周时；小包没载入就没有 r.heart */
  M.start = (L, r, h) => { delete r.heart; cores.delete(r); if (!slot() || !V.path().includes(L.id)) return; r.heart = { h, snap: {}, out: {}, add: {}, talk: [], went: {} }; const c = coreOf(L, r); for (const k of folk(L)) take(r, k, c.read([k]).subjects[0].outputs); keep(L, r, c); };
  const good = (L, b) => !!b && b.h >= 0 && ['snap', 'out', 'add', 'went'].every(k => b[k] && typeof b[k] === 'object') && Array.isArray(b.talk) && folk(L).every(k => b.out[k] && Number.isFinite(b.out[k].mood));
  /* 旧的半周没有它，或者坏了：从此刻的心情接着算 */
  M.mend = (L, r) => { if (!slot() || (good(L, r.heart) && V.abs(L, r.t) - r.heart.h < M.doc().behind)) return; M.start(L, r, Math.max(V.rules().live.day[0], V.abs(L, r.t))); };
  /* 当场的事：有人陪了 contact 份，心情一下子变了 lift；等下一步写给模型 */
  M.add = (r, k, q) => { if (!M.on(r) || k === 'baby') return false; const a = r.heart.add[k] = r.heart.add[k] || { contact: 0, lift: 0 }; a.contact += q.contact || 0; a.lift += q.lift || 0; return true; };
  const awake = (L, r, k) => !/^(sleep|nap|out|home|call|bed|woken|)$/.test(CY.levelDay.now(L, r, k)), alike = (L, a, b) => a !== b && !CY.levelWays.apart(L, a) && !CY.levelWays.apart(L, b);
  M.talking = (r, k) => { const q = r.heart && (r.heart.talk || []).find(x => x.a === k || x.b === k); return q ? (q.a === k ? q.b : q.a) : null; };
  /* 此刻的处境：[占不占心, 有没有人] */
  const scene = (L, r, k) => {
    const D = M.doc(), S = D.states, now = CY.levelDay.now(L, r, k), [is, of] = now.split(/:(.*)/), others = folk(L).filter(o => alike(L, k, o) && awake(L, r, o)), beside = is === 'eat' ? others.some(o => CY.levelDay.now(L, r, o) === 'eat') : false, near = beside ? D.about.table : others.length ? D.about.home : 0, of_ = ([e, t]) => [e, t === null ? near : t];
    if (M.talking(r, k)) return S.talk; const m = CY.levelDay.minder(L, r);
    if (k === 'me' && r.cur) { const c = r.cur; if (V.isPhone(L, c.act)) return S.call; if (CY.levelDay.whom(L, r) in L.look.cast && CY.levelDay.whom(L, r) !== 'me') return D.person; return [c.act in D.acts ? D.acts[c.act] : S.do[0], near]; }
    if (is === 'idle') return of in L.people ? [D.person[0], D.person[1]] : [of in D.acts ? D.acts[of] * V.rules().live.idle.pace + D.idle.find(q => ageOf(L, k) < q.until).engaged * (1 - V.rules().live.idle.pace) : S.do[0], near];
    if (m && m.small === k && m.by) return S.minded; if (is === 'turn' && of in L.look.cast) return D.person; if (is === 'sleep' || is === 'nap') return [0, 0];
    return is in S ? of_(S[is]) : [D.idle.find(q => ageOf(L, k) < q.until).engaged, near];
  };
  M.scene = scene;
  M.tick = (L, r) => {
    const b = r.heart; if (!M.on(r)) return; const D = M.doc(), h = V.abs(L, r.t), hop = D.step_minutes / 60; if (b.h + hop > h) return; chat(L, r, h);   /* const-ok 一小时 60 分钟 */
    const c = coreOf(L, r), all = folk(L).map(k => {
      const [engaged, together] = scene(L, r, k), is = CY.levelDay.now(L, r, k), own = !CY.levelWell.lives(L, k), asleep = is === 'sleep' || is === 'nap' || ((is === '' || is === 'home') && !CY.levelDay.toBed(L, k, h)) ? 1 : 0, w = CY.levelWell.pull(L, r, k), tired = k === 'me' ? (CY.levelFatigue.on(r) ? r.body.out.fatigue : 1 - r.pep) : CY.levelFatigue.kinTired(r, k) || 0;
      return { k, v: { asleep, engaged, together, behind: own ? 0 : CY.levelWork.behind(L, r, k), hunger: w.hunger, unwell: w.unwell, worry: w.worry, at_work: !own && !asleep && CY.levelWork.paid(L, r, k) ? 1 : 0, tired: unit((tired - D.tired.from) / D.tired.span) } };
    });
    let first = true, o; while (b.h + hop <= h) {
      o = c.step({ v: CY.packs.CONTRACT, kind: 'step', minutes: D.step_minutes, subjects: all.map(({ k, v }) => ({ id: k, writes: Object.entries({ ...v, contact: first ? (b.add[k] || {}).contact || 0 : 0, lift: first ? (b.add[k] || {}).lift || 0 : 0 }).map(([n, value]) => ({ var: n, value, source: 'event' })) })) }).subjects; first = false; b.h += hop;
    }
    b.add = {}; for (const x of o) take(r, x.id, x.outputs); keep(L, r, c);
  };
  /* ---------- 家里人自己找人说话 ---------- */
  const free = (L, r, k) => (k === 'me' ? !r.cur && !r.card && /^(at|idle)/.test(CY.levelDay.now(L, r, k)) && !(V.idling(L, r) in L.people) : /^(at|here)/.test(CY.levelDay.now(L, r, k))) && !r.open.some(o => o.kind === 'wish' && !o.far && o.p === k);
  const chat = (L, r, h) => {
    const b = r.heart, T = M.doc().talk, x = h % DAY; b.talk = b.talk.filter(q => q.until > h && free(L, r, q.a) && free(L, r, q.b)); if (x < T.day[0] || x >= T.day[1]) return;
    const idle = folk(L).filter(k => ageOf(L, k) >= T.from && !M.talking(r, k) && free(L, r, k)), asks = idle.filter(k => k !== 'me' && (b.out[k].seeks > 0 || b.out[k].idle > 0) && !(h - b.went[k] < T.again)).sort((p, q) => b.out[q].lonely + b.out[q].bored - b.out[p].lonely - b.out[p].bored);
    for (const a of asks) { if (M.talking(r, a)) continue; const to = idle.filter(k => alike(L, a, k) && !M.talking(r, k)).sort((p, q) => b.out[q].lonely - b.out[p].lonely)[0]; if (!to) continue; b.went[a] = h; b.talk.push({ a, b: to, until: h + T.hours[0] + V.rnd() * (T.hours[1] - T.hours[0]) }); }
  };
})(globalThis.CY = globalThis.CY || {});
