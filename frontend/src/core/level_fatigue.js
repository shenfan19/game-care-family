/* 故事关里主角的疲劳：由 LM 的照护者小包 care_carer 推进。睡得够不够、夜里被叫醒几回、手上的活有多重，都写给它；
   它给回有多疲劳、做事慢多少、出错的机会有多大。疲劳只管歇没歇够：0 是清醒，1 是撑着不睡；吃饭不归它管，归 level_well.js 的身体和心情。
   界面上的「精力」是它的反面，r.pep = 1 - 疲劳，这样每条都是满着好、往左减少。数在 config/templates/fatigue.yaml。快照存在 r.body，跟着这一周存档。小包没载入时退回 levels.yaml 的 live.pep */
(function (CY) {
  const V = CY.level, G = CY.game, S = CY.levelFatigue = {}, ONE = 'me', DAY = 24;   /* const-ok 一天 24 小时 */
  let parsed = {};
  S.doc = () => { const src = G.T()['templates/fatigue.yaml']; if (src === undefined) throw new Error('缺少配置 templates/fatigue.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const slot = () => { const P = CY.packs && CY.packs.ready() ? CY.packs.load().find(s => s.slot === S.doc().slot) : null; return P && Object.values(S.doc().out).every(o => o in P.pack.outputs) ? P : null; };
  S.on = r => !!r.body && !!slot();
  const cores = new WeakMap();
  const coreOf = (L, r) => {
    if (cores.has(r)) return cores.get(r); const P = slot(), b = r.body, c = new CY.lmSim.LMCore({ model: P.model, pack: P.pack }); let ok = false;
    if (b.snap) try { c.restore(b.snap); ok = true; } catch (e) { b.snap = null; }
    if (!ok) { const d = S.doc().start[Math.round(r.s.me) - 1] || 0; c.add({ id: ONE, overrides: { carer_age: L.look.cast.me.age, sd_debt: d, sd_smooth: d }, clock: { minute_of_day: Math.round(b.h % DAY * 60) } }); }   /* const-ok 一小时 60 分钟 */
    cores.set(r, c); return c;
  };
  const take = (r, o) => { const K = S.doc().out; r.body.out = Object.fromEntries(Object.keys(K).map(k => [k, o[K[k]]])); r.pep = Math.max(0, Math.min(1, 1 - r.body.out.fatigue)); };
  /* 开周时。小包没载入就没有 r.body */
  S.start = (L, r, h) => { if (!slot() || !V.path().includes(L.id)) return; r.body = { h, snap: null, out: {} }; const c = coreOf(L, r); take(r, c.read([ONE]).subjects[0].outputs); r.body.snap = c.snapshot(ONE); };
  S.good = r => !r.body || (r.body.h >= 0 && !!r.body.out && Number.isFinite(r.body.out.fatigue));
  /* 旧的半周没有它，或者坏了：从此刻起 */
  S.mend = (L, r) => { if (!slot() || (r.body && S.good(r) && V.abs(L, r.t) - r.body.h < S.doc().behind)) return; S.start(L, r, Math.max(V.rules().live.day[0], V.abs(L, r.t))); };
  /* 手上这件事多费力 */
  const metOf = (L, act) => { const M = S.doc().met, own = (M.levels[L.id] || {})[act]; return own ? own : act in M.acts ? M.acts[act] : CY.levelWell.bringTo(act) ? M.bring : CY.levelIll.needOf(L, act) || (L.care && L.care[act]) ? M.sick : act in L.people ? M.person : M.other; };
  /* 这一步写什么：睡没睡、多费力、歇着时打盹多少 */
  const now = (L, r, h) => {
    const D = S.doc(), M = D.met, c = V.clock(L, r.t), night = c.fast && !c.away, act = r.cur && r.cur.act;
    if (act) return { asleep: 0, met: metOf(L, act), doze: act === 'rest' ? D.doze : 0 };
    if (r.out) return { asleep: 0, met: M.idle, doze: 0 };
    if (night) { const cost = L.care || !r.watch ? 0 : Math.max(0, L.nights[r.watch].me || 0), x = h % DAY < V.rules().live.day[0] ? h % DAY + DAY : h % DAY, up = x >= D.watch.from && x < D.watch.from + cost * D.watch.hours; return CY.levelDay.asleep(L, r) && !up ? { asleep: 1, met: M.sleep, doze: 0 } : { asleep: 0, met: M.idle, doze: 0 }; }
    if (c.away) return { asleep: 0, met: M.out, doze: 0 }; if (CY.levelDay.eating(r)) return { asleep: 0, met: M.eat, doze: 0 };
    if (CY.levelWays.desk(L, 'me', c)) return { asleep: 0, met: M.desk, doze: 0 };
    const lazy = V.idling(L, r), pace = V.rules().live.idle.pace; return lazy ? { asleep: 0, met: lazy === 'rest' ? M.acts.rest : M.idle + (metOf(L, lazy) - M.idle) * pace, doze: lazy === 'rest' ? D.doze_idle : 0 } : { asleep: 0, met: M.idle, doze: 0 };
  };
  S.tick = (L, r) => {
    const D = S.doc(), b = r.body, h = V.abs(L, r.t), hop = D.step_minutes / 60; if (b.h + hop > h) return; const c = coreOf(L, r), q = now(L, r, h); let o;   /* const-ok 一小时 60 分钟 */
    while (b.h + hop <= h) {
      const writes = [['asleep', q.asleep], ['hour', b.h % DAY], ['load_met', q.met], ['dozing', q.doze]].map(([v, value]) => ({ var: v, value, source: 'event' }));
      o = c.step({ v: CY.packs.CONTRACT, kind: 'step', minutes: D.step_minutes, subjects: [{ id: ONE, writes }] }).subjects[0].outputs; b.h += hop;
    }
    take(r, o); b.snap = c.snapshot(ONE);
  };
  /* 觉睡够了几成，身子按它恢复 */
  S.slept = r => 1 - Math.min(1, Math.max(0, r.body.out.debt) / S.doc().debt_full);
  S.slower = r => r.body.out.slower;
  /* 困得做事慢了：精力看着不低也算 */
  S.drowsy = r => S.on(r) && S.slower(r) >= S.doc().drowsy;
  /* 累着做完的一件出了岔子没有 */
  S.slips = (L, r, c) => S.on(r) && !c.slip && !c.sure && !V.resting(L, c.act) && !(c.act in L.people) && !(CY.levelInfant.on(L, r) && CY.levelInfant.mine(c.act)) && V.rnd() < r.body.out.slip;
})(globalThis.CY = globalThis.CY || {});
