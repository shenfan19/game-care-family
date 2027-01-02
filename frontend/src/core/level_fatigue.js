/* 故事关里主角的疲劳：由 LM 的照护者小包 care_carer 推进。睡得够不够、夜里被叫醒几回、手上的活有多重，都写给它；
   它给回有多疲劳、做事慢多少、出错的机会有多大。疲劳只管歇没歇够：0 是清醒，1 是撑着不睡。没吃饭缺的那一份另算，是 short，吃的每一口由 S.ate 写进去。
   家里别的人也各有一具同样的身体，很小的孩子除外，存在 r.body.kin，谁去做家务按它挑，见 level_chores.js。
   刚醒和刚开始一件事都有一段提不起速的时候：缺几成、多快补上，也由它给，S.stretch 按那条曲线把一件事拉长。
   精力是两份缺的加起来以后还剩的，界面上的「身体」取精力和健康里低的那个，见 level.js 的 V.barsOf。r.pep = 1 - 疲劳 - 没吃饭缺的，由小包的 energy 给出，这样每条都是满着好、往左减少。数在 config/templates/fatigue.yaml。快照存在 r.body，跟着这一周存档。小包没载入时退回 levels.yaml 的 live.pep */
(function (CY) {
  const V = CY.level, G = CY.game, S = CY.levelFatigue = {}, ONE = 'me', DAY = 24;   /* const-ok 一天 24 小时 */
  let parsed = {};
  S.doc = () => { const src = G.T()['templates/fatigue.yaml']; if (src === undefined) throw new Error('缺少配置 templates/fatigue.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const slot = () => { const P = CY.packs && CY.packs.ready() ? CY.packs.load().find(s => s.slot === S.doc().slot) : null; return P && [...Object.values(S.doc().out), ...Object.values(S.doc().sleepy)].every(o => o in P.pack.outputs) ? P : null; };
  S.on = r => !!r.body && !!slot();
  /* 刚做过手术、受过伤的：缺几成力气、多快长回来，从这一章开始那天算起 */
  const mend = (L, k, h) => { const q = (S.doc().mend[L.id] || {})[k]; return q ? { mend_first: q.first, mend_tau_d: q.tau, mend_day: q.day + h / DAY } : {}; };
  /* 没成年的，睡多久才够另有一份，写在小包的 people 里 */
  const young = age => { const q = S.doc().people.find(x => age < x.until), P = q && slot(); return (P && P.people[q.id] && P.people[q.id].overrides) || {}; };
  const cores = new WeakMap();
  const coreOf = (L, r) => {
    if (cores.has(r)) return cores.get(r); const P = slot(), b = r.body, c = new CY.lmSim.LMCore({ model: P.model, pack: P.pack }); let ok = false;
    if (b.snap) try { c.restore(b.snap); ok = true; } catch (e) { b.snap = null; }
    if (!ok) { const d = S.doc().start[Math.round(r.s.me) - 1] || 0; c.add({ id: ONE, overrides: { ...young(L.look.cast.me.age), carer_age: L.look.cast.me.age, sd_debt: d, sd_smooth: d, ...mend(L, ONE, b.h) }, clock: { minute_of_day: Math.round(b.h % DAY * 60) } }); }   /* const-ok 一小时 60 分钟 */
    b.kin = b.kin || {}; for (const k of kin(L)) { const q = b.kin[k] = b.kin[k] || { snap: null, slower: 0 }; let had = false; if (q.snap) try { c.restore(q.snap); had = true; } catch (e) { q.snap = null; } if (!had) c.add({ id: k, overrides: { ...young(L.look.cast[k].age), carer_age: L.look.cast[k].age, sd_debt: S.doc().kin.debt, sd_smooth: S.doc().kin.debt, ...mend(L, k, b.h) }, clock: { minute_of_day: Math.round(b.h % DAY * 60) } }); }   /* const-ok 一小时 60 分钟 */
    cores.set(r, c); return c;
  };
  /* 主角以外的人，很小的孩子除外；住在别处、来串门的也算 */
  const kin = L => Object.keys(L.look.cast).filter(k => k !== ONE && k !== 'baby' && L.look.cast[k].age >= S.doc().kin.young);
  /* 一具身体此刻给出的几样，记在那个人名下 */
  const hold = (b, x) => { const D = S.doc(), o = x.outputs; Object.assign(b.kin[x.id], { fatigue: o[D.out.fatigue], slower: o[D.out.slower], energy: Math.max(0, Math.min(1, o[D.out.energy])), debt: o[D.out.debt], strength: o[D.out.strength], ...Object.fromEntries(Object.entries(D.sleepy).map(([n, q]) => [n, o[q] > 0])) }); };
  S.core = (L, r) => coreOf(L, r);
  S.slowerOf = (r, k) => (r.body && r.body.kin && r.body.kin[k] ? r.body.kin[k].slower : 0);
  /* 家里别的大人困到了哪一步：bed 该上床了，nap 白天躺下就能睡着，wake 睡够了会自己醒。身体模型没说过的当作没有 */
  S.sleepy = (r, k, what) => !!(r.body && r.body.kin && r.body.kin[k] && r.body.kin[k][what]);
  S.bodies = (r, L) => Object.keys((r.body && r.body.kin) || {}).filter(k => k in L.look.cast && L.look.cast[k].age >= S.doc().kin.from);   /* 困了自己提早上床的，只有大人 */
  /* 一个人此刻的精力，0 到 1；没有身体模型的（很小的孩子、来串门的）是 undefined */
  S.energyOf = (r, k) => (k === ONE ? r.pep : r.body && r.body.kin && r.body.kin[k] ? r.body.kin[k].energy : undefined);
  S.kinTired = (r, k) => (r.body && r.body.kin && r.body.kin[k] ? r.body.kin[k].fatigue : undefined);
  const take = (r, o) => { const K = S.doc().out; r.body.out = Object.fromEntries(Object.keys(K).map(k => [k, o[K[k]]])); r.pep = Math.max(0, Math.min(1, r.body.out.energy)); };
  /* 吃下去多少，按一天的饭量折成几天的饭，等下一步写给小包。没有身体模型的人不记 */
  S.ate = (r, k, n) => { if (!r.body || !(k === ONE || (r.body.kin || {})[k])) return; const M = r.body.meal = r.body.meal || {}; M[k] = (M[k] || 0) + n / (CY.levelWell.doc().meals.empties * DAY); };
  /* 精力少的那两份各是多少：累和困，没吃饭 */
  S.parts = r => (S.on(r) ? { tired: r.body.out.fatigue, hungry: r.body.out.short } : null);
  /* 开周时。小包没载入就没有 r.body */
  S.start = (L, r, h) => { if (!slot() || !V.path().includes(L.id)) return; r.body = { h, snap: null, out: {} }; cores.delete(r); const c = coreOf(L, r); take(r, c.read([ONE]).subjects[0].outputs); for (const k of kin(L)) hold(r.body, c.read([k]).subjects[0]); keep(L, r, c); };
  const keep = (L, r, c) => { r.body.snap = c.snapshot(ONE); for (const k of kin(L)) r.body.kin[k].snap = c.snapshot(k); };
  S.good = r => !r.body || (r.body.h >= 0 && !!r.body.out && Number.isFinite(r.body.out.fatigue) && Number.isFinite(r.body.out.energy));
  /* 旧的半周没有它，或者坏了：从此刻起 */
  S.mend = (L, r) => { if (!slot() || (r.body && S.good(r) && V.abs(L, r.t) - r.body.h < S.doc().behind)) return; S.start(L, r, Math.max(V.rules().live.day[0], V.abs(L, r.t))); };
  /* 手上这件事多费力 */
  const metOf = (L, act) => { const M = S.doc().met, own = (M.levels[L.id] || {})[act]; return own ? own : act in M.acts ? M.acts[act] : CY.levelWell.bringTo(act) ? M.bring : CY.levelIll.needOf(L, act) || (L.care && L.care[act]) ? M.sick : act in L.people ? M.person : M.other; };
  /* 这一步写什么：睡没睡、多费力、歇着时打盹多少 */
  const now = (L, r, h) => {
    const D = S.doc(), M = D.met, c = V.clock(L, r.t), night = c.fast && !c.away, act = r.cur && r.cur.act;
    if (act) return { asleep: 0, met: r.cur.job && CY.levelChores.job(r.cur.job) ? CY.levelChores.job(r.cur.job).met : metOf(L, act), doze: act === 'rest' ? D.doze : 0 };
    if (r.out) return { asleep: 0, met: M.idle, doze: 0 };
    if (night) { const cost = L.care || !r.watch ? 0 : Math.max(0, L.nights[r.watch].me || 0), x = h % DAY < V.rules().live.day[0] ? h % DAY + DAY : h % DAY, up = CY.levelDay.doc().night_up[L.id] ? false : x >= D.watch.from && x < D.watch.from + cost * D.watch.hours; return CY.levelDay.asleep(L, r) && !up ? { asleep: 1, met: M.sleep, doze: 0 } : { asleep: 0, met: M.idle, doze: 0 }; }
    if (c.away) return { asleep: 0, met: M.out, doze: 0 }; if (CY.levelDay.napping(L, r)) return { asleep: 1, met: M.sleep, doze: 0 }; if (CY.levelDay.eating(r)) return { asleep: 0, met: M.eat, doze: 0 };
    if (CY.levelWays.desk(L, 'me', c)) return { asleep: 0, met: M.desk, doze: 0 };
    const lazy = V.idling(L, r), pace = V.rules().live.idle.pace; if (lazy === 'rest' && CY.levelDay.short(r)) return { asleep: 1, met: M.sleep, doze: 0 };   /* 还缺觉，歇着就是在补 */ return lazy ? { asleep: 0, met: lazy === 'rest' ? M.acts.rest : M.idle + (metOf(L, lazy) - M.idle) * pace, doze: lazy === 'rest' ? D.doze_idle : 0 } : { asleep: 0, met: M.idle, doze: 0 };
  };
  /* 家里别人这一步在做什么：推的是刚过去的那一段，所以照日历刚记下的那一条，不照此刻。此刻再问，夜里起来带宝宝的那几分钟已经过了，会当成一直睡着 */
  const theirs = (L, r, k, h) => {
    const M = S.doc().met, [is, of] = (((r.day && r.day.log[k]) || []).slice(-1).map(q => q[1])[0] || CY.levelDay.now(L, r, k)).split(/:(.*)/), J = of && CY.levelChores.job(of);
    if (is === '' || is === 'home') return CY.levelDay.toBed(L, k, h) ? { asleep: 0, met: M.out } : { asleep: 1, met: M.sleep };   /* 在自己家：按年纪的钟点睡 */
    if (is === 'sleep' || is === 'nap') return { asleep: 1, met: M.sleep }; if (is === 'bed') return { asleep: 0, met: M.acts.rest }; if (is === 'turn') return { asleep: 0, met: J ? J.met : metOf(L, of) };
    return { asleep: 0, met: { mind: M.person, with: M.person, out: M.out, eat: M.eat, desk: M.desk }[is] || M.idle };
  };
  S.tick = (L, r) => {
    const D = S.doc(), b = r.body, h = V.abs(L, r.t), hop = D.step_minutes / 60; if (b.h + hop > h) return; const c = coreOf(L, r), q = now(L, r, h), all = kin(L).map(k => [k, theirs(L, r, k, h)]); let o;   /* const-ok 一小时 60 分钟 */
    while (b.h + hop <= h) {
      const fed = b.meal || {}, writes = (k, x) => [['asleep', x.asleep], ['hour', b.h % DAY], ['load_met', x.met], ['dozing', x.doze || 0], ['meal', k !== ONE && !CY.levelWell.lives(L, k) ? hop / DAY : fed[k] || 0]].map(([v, value]) => ({ var: v, value, source: 'event' }));
      const s = c.step({ v: CY.packs.CONTRACT, kind: 'step', minutes: D.step_minutes, subjects: [{ id: ONE, writes: writes(ONE, q) }, ...all.map(([k, x]) => ({ id: k, writes: writes(k, x) }))] }).subjects; o = s[0].outputs; b.h += hop; delete b.meal;
      for (const x of s.slice(1)) hold(b, x);
    }
    take(r, o); keep(L, r, c);
  };
  /* 昨夜的觉还缺几个小时，补了的已经去掉；没有身体模型就是 undefined */
  S.owed = r => (S.on(r) && Number.isFinite(r.body.out.owed) ? r.body.out.owed : undefined);
  /* 觉睡够了几成，身子按它恢复 */
  S.slept = r => 1 - Math.min(1, Math.max(0, r.body.out.debt) / S.doc().debt_full);
  /* 家里别的大人也一样；没有身体模型的当作睡够了 */
  S.sleptOf = (r, k) => { const q = r.body && r.body.kin && r.body.kin[k]; return q && Number.isFinite(q.debt) ? 1 - Math.min(1, Math.max(0, q.debt) / S.doc().debt_full) : 1; };
  /* 力气剩几成，没受过伤的是 1 */
  S.strengthOf = (r, k) => { const q = r.body && (k === ONE ? r.body.out : (r.body.kin || {})[k]); return q && Number.isFinite(q.strength) ? q.strength : 1; };
  /* 开周那一刻，模型还没走第一步 */
  S.firstStrength = (L, k) => { const q = mend(L, k, V.rules().live.day[0]); return q.mend_first && slot() ? 1 - q.mend_first * Math.exp(-q.mend_day / q.mend_tau_d) : 1; };
  S.slower = r => r.body.out.slower;
  /* 你力气没长回来，手上的活慢多少 */
  S.weak = r => (S.on(r) && r.body.out.weak) || 0;
  /* ---------- 进入期 ----------
     刚醒的那一截和刚上手的那一截，各是 [缺几成, 时间常数]；后面排着的事，到那时醒得更透了。做到第 x 小时的快慢是 1 减去还缺的 */
  const focusOf = (L, act) => { const F = S.doc().focus; return act in F ? F[act] : act in L.people || V.resting(L, act) || CY.levelWell.bringTo(act) || CY.levelIll.needOf(L, act) || CY.levelInfant.mine(act) ? 0 : F.other; };
  S.ramp = (L, r, act, wait = 0) => { if (!S.on(r) || V.resting(L, act) || (L.infant && CY.levelInfant.mine(act))) return []; const o = r.body.out; return [[o.groggy * Math.exp(-wait / o.groggy_h), o.groggy_h], [o.warm * focusOf(L, act), o.warm_h]].filter(([a, h]) => a > 0 && h > 0); };
  const lost = (ramp, x) => ramp.reduce((s, [a, h]) => s + a * h * (1 - Math.exp(-x / h)), 0);
  /* 原本要 n 小时的事，带着进入期要几小时 */
  S.stretch = (L, r, act, n, wait) => { const R = S.ramp(L, r, act, wait); if (!R.length) return n; let x = n; for (let i = 0; i < 8; i++) x = n + lost(R, x); return x; };   /* const-ok 反复代入，几步就稳 */
  /* 做了 x 小时，全长 all 小时：做到几成；此刻的快慢 */
  S.done = (R, x, all) => (R && R.length && all > 0 ? Math.max(0, x - lost(R, x)) / (all - lost(R, all)) : all > 0 ? x / all : 1);
  S.pace = (R, x) => 1 - (R || []).reduce((s, [a, h]) => s + a * Math.exp(-x / h), 0);
  /* 困得做事慢了：精力看着不低也算 */
  S.drowsy = r => S.on(r) && S.slower(r) >= S.doc().drowsy;
  /* 累着做完的一件出了岔子没有 */
  S.slips = (L, r, c) => S.on(r) && !c.slip && !c.sure && !V.resting(L, c.act) && !(c.act in L.people) && !(CY.levelInfant.on(L, r) && CY.levelInfant.mine(c.act)) && V.rnd() < r.body.out.slip;
})(globalThis.CY = globalThis.CY || {});
