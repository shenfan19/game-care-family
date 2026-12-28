/* 故事关里的病：谁病了、病到哪一步由 LM 身体小包推进，这里只做三件事：把病套在一章上，按钟点推进身体，把身体的输出变成喊声。
   名字、门槛、台词在 config/templates/illness.yaml；译文按路径写在 locales/illness_<语言>.js，键是 illness.<路径>。
   身体的快照存在 r.bodies，每样病记在 r.ills，跟着这一周存档；下一周从上一周末的快照接着走。小包没载入时不能选病，其余照旧。 */
(function (CY) {
  const V = CY.level, G = CY.game, I = CY.levelIll = {};
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  let parsed = {};
  I.doc = () => { const src = G.T()['templates/illness.yaml']; if (src === undefined) throw new Error('缺少配置 templates/illness.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const slot = () => (CY.packs && CY.packs.ready() ? CY.packs.load().find(s => s.slot === I.doc().slot) : null);
  /* 小包里有这个病的开关和它要的几样输出，才算能玩 */
  I.can = id => { const S = slot(), D = I.doc().list[id]; return !!S && !!D && own(S.model.variables, D.flag) && [D.risk, ...D.read.map(q => q.out), ...Object.values(D.needs).map(n => n.out)].every(o => o in S.pack.outputs) && Object.values(D.needs).every(n => n.relief in S.pack.inputs); };
  const lives = (L, k) => { const o = ((L.look.d3 || {}).out || {})[k]; return o !== 'visit' && !(o && o[0] > o[1]); };   /* 来串门的、夜里回自己家的不算 */
  /* 这一章里能病的人，和每人能得的病 */
  I.who = L => {
    const D = I.doc(); if (D.closed.includes(L.id)) return [];
    return Object.keys(L.people).filter(k => L.look.cast[k] && lives(L, k)).map(k => { const age = L.look.cast[k].age; return { k, ids: Object.keys(D.list).filter(id => D.list[id].age.some(a => age >= a[0] && age <= a[1]) && I.can(id)) }; }).filter(x => x.ids.length);
  };
  /* 选了哪几样病：最多 most 样，可以在同一个人身上，也可以分在两个人身上。旧存档里只有一样，是个对象 */
  I.list = x => (Array.isArray(x) ? x : x ? [x] : []);
  I.most = () => I.doc().most;
  const one = (L, x) => !!x && typeof x === 'object' && I.who(L).some(w => w.k === x.who && w.ids.includes(x.id)) && I.doc().levels.includes(x.level);
  I.fits = (L, x) => { const a = I.list(x); return a.length > 0 && a.length <= I.most() && a.every((q, i) => one(L, q) && !a.slice(0, i).some(p => p.who === q.who && p.id === q.id)); };

  /* 把病套上去：多几件事，每样病一条红线，病着的人待在床上或原处。文字的路径记在 paths 里，V.text 照它去找。
     第一样的事叫 ill_…，第二样叫 ill2_…；同一个人两样病里相同的事只做一回 */
  const KEYS = ['ill', 'ill2', 'ill3'];
  I.lay = (L, x) => {
    if (!I.fits(L, x)) return L;
    const D = I.doc(), acts = { ...L.acts }, minutes = { ...L.minutes }, meters = { ...L.meters }, d3 = L.look.d3 || {}, out = { ...d3.out }, home = { ...d3.home }, ills = [];
    for (const [j, q] of I.list(x).entries()) {
      const d = D.list[q.id], key = KEYS[j], at = `list.${q.id}.`, paths = {}, had = ills.filter(p => p.who === q.who).flatMap(p => Object.values(p.needs).map(n => n.relief)), needs = Object.fromEntries(Object.entries(d.needs).filter(([, n]) => !had.includes(n.relief)));
      for (const n in needs) { const act = key + '_' + n; acts[act] = d.needs[n].name; minutes[act] = d.needs[n].minutes; paths[`acts.${act}`] = `${at}needs.${n}.name`; d.needs[n].ask.forEach((_, i) => { paths[`${key}.needs.${n}.ask.${i}`] = `${at}needs.${n}.ask.${i}`; }); }
      Object.assign(paths, { [`meters.${key}.name`]: 'meter', [`meters.${key}.unit`]: 'unit', [`meters.${key}.end.title`]: at + 'end.title', [`meters.${key}.end.text`]: at + 'end.text' });
      meters[key] = { type: 'risk', limit: D.limit }; ills.push({ ...q, def: d, key, needs, paths, she: L.look.cast[q.who].pronoun === 'she' });
      if (d.bed) { delete out[q.who]; const bed = Object.keys(d3.beds || {}).find(b => d3.beds[b] === q.who); if (bed) home[q.who] = [bed]; }
    }
    return { ...L, acts, minutes, meters, ills, look: { ...L.look, d3: { ...d3, out, home } } };
  };
  /* 病的文字：{name} 是病着的人的称呼，{he:他|她} 按性别。x 是 L.ills 里的一样 */
  I.text = (L, path, x) => {
    const q = x || (L.ills || []).find(o => own(o.paths, path)) || (L.ills || [])[0], p = path.startsWith('list.') || !q ? path : q.paths[path] || path, zh = p.split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), I.doc()), s = CY.tOr('illness.' + p, zh);
    return typeof s !== 'string' || !q ? s : s.replace(/\{he:([^|{}]*)\|([^{}]*)\}/g, (m, a, b) => (q.she ? b : a)).replace(/\{name\}/g, V.text(L, `people.${q.who}.name`));
  };
  I.owns = (L, path) => (L.ills || []).some(q => own(q.paths, path));
  /* 这件事是哪样病里的哪一件 */
  I.needOf = (L, act) => { for (const [j, x] of (L.ills || []).entries()) if (act.startsWith(x.key + '_') && own(x.needs, act.slice(x.key.length + 1))) return { j, x, n: act.slice(x.key.length + 1), def: x.needs[act.slice(x.key.length + 1)] }; return null; };

  /* ---------- 身体 ----------
     一个病人一副身体，两样病在同一副身体里一起走 */
  const cores = new WeakMap(), ONE = 'ill', of = (L, who) => L.ills.filter(x => x.who === who);
  const fresh = (L, core, S, who) => {
    const o = {}, put = n => Object.assign(o, (S.people[n] || {}).overrides || {}); for (const x of of(L, who)) { if (x.def.preset) put(`${x.def.preset}_${x.level}`); o[x.def.flag] = 1; }
    return core.add({ id: ONE, overrides: o, clock: { minute_of_day: V.rules().live.day[0] * 60 } }).outputs;   /* const-ok 一小时 60 分钟 */
  };
  /* 从快照接上；快照是别的小包留下的就从头病起 */
  const coreOf = (L, r, who) => {
    if (!cores.has(r)) cores.set(r, {}); const mine = cores.get(r); if (mine[who]) return mine[who]; const S = slot(), b = r.bodies[who]; if (!S) return null;
    const c = new CY.lmSim.LMCore({ model: S.model, pack: S.pack }); let ok = false;
    if (b.snap) try { c.restore(b.snap); ok = true; } catch (e) { b.snap = null; }
    if (!ok) fresh(L, c, S, who); return (mine[who] = c);
  };
  const take = (L, r, who, out) => L.ills.forEach((x, j) => {
    if (x.who !== who) return; const q = r.ills[j], d = x.def; for (const n in x.needs) q.level[n] = out[d.needs[n].out];
    q.risk = out[d.risk]; r.meters[x.key] = Math.min(1, out[d.risk]) * L.meters[x.key].limit; q.now = Object.fromEntries(d.read.map(o => [o.out, out[o.out]]));
  });
  const copy = x => JSON.parse(JSON.stringify(x));
  I.start = (L, s) => {
    const was = s.bodies || (s.ill ? { [L.ills[0].who]: s.ill } : {}), seen = I.list(s.seen);
    return {
      ills: L.ills.map((x, j) => ({ level: {}, risk: 0, now: {}, seen: seen[j] ? { ...seen[j] } : null, next: Object.fromEntries(Object.keys(x.needs).map(n => [n, 0])), last: Object.fromEntries(Object.keys(x.needs).map(n => [n, -1])) })),
      bodies: Object.fromEntries(L.ills.map(x => [x.who, { snap: was[x.who] ? copy(was[x.who]) : null, h: V.rules().live.day[0], n: 0, give: {} }])),
    };
  };
  /* 只有一样病时的半周存档 */
  I.mend = (L, r) => { const q = r.ill; if (!q || r.ills || !L.ills) return; const x = L.ills[0]; r.ills = [{ level: q.level, risk: q.risk, now: q.now, seen: q.seen, next: q.next, last: q.last }]; r.bodies = { [x.who]: { snap: q.snap, h: q.h, n: q.n, give: Object.fromEntries(Object.keys(q.give || {}).map(n => ['ill_' + n, 1])) } }; delete r.ill; };
  I.good = (L, r) => !L.ills || (Array.isArray(r.ills) && r.ills.length === L.ills.length && r.ills.every(q => q && q.level && q.next && q.last) && L.ills.every(x => r.bodies && r.bodies[x.who] && r.bodies[x.who].h >= 0 && r.bodies[x.who].give));
  /* 平常的吃喝睡和上厕所家里人顺手就做了，不喊你；病里要人做的那几样只能等人来 */
  const daily = (L, who, out, writes, hour) => {
    const D = I.doc(), S = slot(), mine = of(L, who).flatMap(x => Object.values(x.needs).map(n => n.relief)), night = hour >= D.sleep[0] || hour < D.sleep[1];
    writes.push({ var: 'asleep', value: night ? 1 : 0, source: 'event' }, { var: 'hour', value: hour, source: 'event' });
    for (const k in D.self) { const q = D.self[k]; if (mine.includes(q.relief) || !(q.relief in S.pack.inputs) || !(q.out in out)) continue; if (out[q.out] < q.below && !(night && !q.night)) writes.push({ var: q.relief, value: 1 - out[q.out], source: 'event' }); }
  };
  /* 推到第 h 小时。做过的照护在下一步写进去 */
  I.step = (L, r, h) => { for (const who in r.bodies) {
    const core = coreOf(L, r, who), b = r.bodies[who]; if (!core) return; const D = I.doc(), hop = D.step_minutes / 60; let out = core.read([ONE]).subjects[0].outputs; if (!b.n) take(L, r, who, out);   /* const-ok 一小时 60 分钟 */
    while (b.h + hop <= h) {
      const writes = []; daily(L, who, out, writes, b.h % 24);   /* const-ok 一天 24 小时 */
      for (const act in b.give) { const q = I.needOf(L, act).def; writes.push({ var: q.relief, value: Math.max(0, 1 - out[q.out]), source: 'player' }, ...(q.also || []).map(w => ({ ...w, source: 'player' }))); } b.give = {};
      out = core.step({ v: CY.packs.CONTRACT, kind: 'step', minutes: D.step_minutes, subjects: [{ id: ONE, writes }] }).subjects[0].outputs; b.h += hop; b.n++; take(L, r, who, out);
    }
    b.snap = core.snapshot(ONE);
  } };
  /* 做到了一样：下一步写进身体；量过的读数从这时起看得见 */
  I.done = (L, r, act, h) => { const { j, x, def } = I.needOf(L, act); r.bodies[x.who].give[act] = 1; if (def.shows) r.ills[j].seen = { h, w: r.w, v: { ...r.ills[j].now } }; };
  /* 现在该喊哪几样：水平低过门槛，离上一次喊够久；夜里只有写了 night 的才喊人 */
  I.calls = (L, r, h, night) => L.ills.flatMap((x, j) => Object.keys(x.needs).filter(n => { const q = x.needs[n]; return r.ills[j].level[n] < (night ? q.night : q.at) && h >= r.ills[j].next[n]; }).map(n => ({ act: x.key + '_' + n, j, x, n, def: x.needs[n] })));
  I.ask = (r, q) => { const a = q.def.ask.length, m = r.ills[q.j].last, last = m[q.n]; return (m[q.n] = last < 0 ? Math.floor(V.rnd() * a) : (last + 1 + Math.floor(V.rnd() * (a - 1))) % a); };
  /* 读数写给人看：值、单位、说明它意味着什么的一个词 */
  I.readouts = (L, r) => L.ills.flatMap((x, j) => x.def.read.map((q, i) => { const seen = r.ills[j].seen, v = seen && seen.v[q.out], b = Number.isFinite(v) ? q.bands.findIndex(o => o.upto === undefined || v <= o.upto) : -1; return { x, i, at: `list.${x.id}.read.${i}.`, v: Number.isFinite(v) ? v : null, unit: q.unit, decimals: q.decimals || 0, band: b, tone: b < 0 ? '' : q.bands[b].tone || '' }; }));   /* const-ok 默认取整 */
  /* 看得见的征兆：离去医院近了才写出来 */
  I.warned = (L, r, key) => r.ills[L.ills.findIndex(x => x.key === key)].risk >= I.doc().warn;
  I.carry = r => ({ bodies: Object.fromEntries(Object.entries(r.bodies).map(([k, b]) => [k, b.snap])), seen: r.ills.map(q => q.seen) });
})(globalThis.CY = globalThis.CY || {});
