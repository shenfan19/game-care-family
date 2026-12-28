/* 故事关里的病：谁病了、病到哪一步由 LM 身体小包推进，这里只做三件事：把病套在一章上，按钟点推进身体，把身体的输出变成喊声。
   名字、门槛、台词在 config/templates/illness.yaml；译文按路径写在 locales/illness_<语言>.js，键是 illness.<路径>。
   身体的快照存在 r.ill.snap，跟着这一周存档；下一周从上一周末的快照接着走。小包没载入时不能选病，其余照旧。 */
(function (CY) {
  const V = CY.level, G = CY.game, I = CY.levelIll = {};
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), ACT = 'ill_';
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
  I.fits = (L, x) => !!x && typeof x === 'object' && I.who(L).some(w => w.k === x.who && w.ids.includes(x.id)) && I.doc().levels.includes(x.level);

  /* 把病套上去：多几件事、一条红线，病着的人待在床上或原处。文字的路径记在 paths 里，V.text 照它去找 */
  I.lay = (L, x) => {
    if (!I.fits(L, x)) return L;
    const D = I.doc(), d = D.list[x.id], acts = { ...L.acts }, minutes = { ...L.minutes }, paths = {}, at = `list.${x.id}.`, d3 = L.look.d3 || {};
    for (const n in d.needs) { acts[ACT + n] = d.needs[n].name; minutes[ACT + n] = d.needs[n].minutes; paths[`acts.${ACT + n}`] = `${at}needs.${n}.name`; d.needs[n].ask.forEach((_, i) => { paths[`ill.needs.${n}.ask.${i}`] = `${at}needs.${n}.ask.${i}`; }); }
    Object.assign(paths, { 'meters.ill.name': 'meter', 'meters.ill.unit': 'unit', 'meters.ill.end.title': at + 'end.title', 'meters.ill.end.text': at + 'end.text' });
    const bed = d.bed && Object.keys(d3.beds || {}).find(b => d3.beds[b] === x.who), out = { ...d3.out }; if (d.bed) delete out[x.who];
    return { ...L, acts, minutes, ill: { ...x, def: d, paths, she: L.look.cast[x.who].pronoun === 'she' }, meters: { ...L.meters, ill: { type: 'risk', limit: D.limit } },
      look: { ...L.look, d3: { ...d3, out, home: { ...d3.home, ...(bed ? { [x.who]: [bed] } : {}) } } } };
  };
  /* 病的文字：{name} 是病着的人的称呼，{he:他|她} 按性别 */
  I.text = (L, path) => {
    const p = path.startsWith('list.') ? path : L.ill.paths[path] || path, zh = p.split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), I.doc()), s = CY.tOr('illness.' + p, zh);
    return typeof s !== 'string' ? s : s.replace(/\{he:([^|{}]*)\|([^{}]*)\}/g, (m, a, b) => (L.ill.she ? b : a)).replace(/\{name\}/g, V.text(L, `people.${L.ill.who}.name`));
  };
  I.owns = (L, path) => !!L.ill && own(L.ill.paths, path);
  I.needOf = act => (act.startsWith(ACT) ? act.slice(ACT.length) : null);

  /* ---------- 身体 ---------- */
  const cores = new WeakMap(), ONE = 'ill';
  const fresh = (L, core, S) => {
    const o = {}, d = L.ill.def, put = n => Object.assign(o, (S.people[n] || {}).overrides || {}); if (d.preset) put(`${d.preset}_${L.ill.level}`); o[d.flag] = 1;
    return core.add({ id: ONE, overrides: o, clock: { minute_of_day: V.rules().live.day[0] * 60 } }).outputs;   /* const-ok 一小时 60 分钟 */
  };
  /* 从快照接上；快照是别的小包留下的就从头病起 */
  const coreOf = (L, r) => {
    let c = cores.get(r); if (c) return c; const S = slot(); if (!S) return null;
    c = new CY.lmSim.LMCore({ model: S.model, pack: S.pack }); let ok = false;
    if (r.ill.snap) try { c.restore(r.ill.snap); ok = true; } catch (e) { r.ill.snap = null; }
    if (!ok) fresh(L, c, S); cores.set(r, c); return c;
  };
  const take = (L, r, out) => { const d = L.ill.def; for (const n in d.needs) r.ill.level[n] = out[d.needs[n].out]; r.ill.risk = out[d.risk]; r.meters.ill = Math.min(1, out[d.risk]) * L.meters.ill.limit; r.ill.now = Object.fromEntries(d.read.map(q => [q.out, out[q.out]])); };
  I.start = (L, s) => {
    const d = L.ill.def, ill = { snap: s.ill ? JSON.parse(JSON.stringify(s.ill)) : null, h: V.rules().live.day[0], level: {}, risk: 0, now: {}, seen: s.seen ? { ...s.seen } : null, next: {}, last: {}, give: {}, n: 0 };
    for (const n in d.needs) { ill.next[n] = 0; ill.last[n] = -1; } return ill;
  };
  /* 平常的吃喝睡和上厕所家里人顺手就做了，不喊你；病里要人做的那几样只能等人来 */
  const daily = (L, r, out, writes, hour) => {
    const D = I.doc(), S = slot(), mine = Object.values(L.ill.def.needs).map(n => n.relief), night = hour >= D.sleep[0] || hour < D.sleep[1];
    writes.push({ var: 'asleep', value: night ? 1 : 0, source: 'event' }, { var: 'hour', value: hour, source: 'event' });
    for (const k in D.self) { const q = D.self[k]; if (mine.includes(q.relief) || !(q.relief in S.pack.inputs) || !(q.out in out)) continue; if (out[q.out] < q.below && !(night && !q.night)) writes.push({ var: q.relief, value: 1 - out[q.out], source: 'event' }); }
  };
  /* 推到第 h 小时。做过的照护在下一步写进去 */
  I.step = (L, r, h) => {
    const core = coreOf(L, r); if (!core) return; const D = I.doc(), hop = D.step_minutes / 60; let out = core.read([ONE]).subjects[0].outputs; if (!r.ill.n) take(L, r, out);   /* const-ok 一小时 60 分钟 */
    while (r.ill.h + hop <= h) {
      const writes = []; daily(L, r, out, writes, r.ill.h % 24);   /* const-ok 一天 24 小时 */
      for (const n in r.ill.give) { const q = L.ill.def.needs[n]; writes.push({ var: q.relief, value: Math.max(0, 1 - out[q.out]), source: 'player' }, ...(q.also || []).map(w => ({ ...w, source: 'player' }))); } r.ill.give = {};
      out = core.step({ v: CY.packs.CONTRACT, kind: 'step', minutes: D.step_minutes, subjects: [{ id: ONE, writes }] }).subjects[0].outputs; r.ill.h += hop; r.ill.n++; take(L, r, out);
    }
    r.ill.snap = core.snapshot(ONE);
  };
  /* 做到了一样：下一步写进身体；量过的读数从这时起看得见 */
  I.done = (L, r, n, h) => { r.ill.give[n] = 1; if (L.ill.def.needs[n].shows) r.ill.seen = { h, w: r.w, v: { ...r.ill.now } }; };
  /* 现在该喊哪几样：水平低过门槛，离上一次喊够久；夜里只有写了 night 的才喊人 */
  I.calls = (L, r, h, night) => Object.keys(L.ill.def.needs).filter(n => { const q = L.ill.def.needs[n]; return r.ill.level[n] < (night ? q.night : q.at) && h >= r.ill.next[n]; });
  I.wait = (L, n) => L.ill.def.needs[n].wait;
  I.ask = (L, r, n) => { const a = L.ill.def.needs[n].ask.length, last = r.ill.last[n]; return (r.ill.last[n] = last < 0 ? Math.floor(V.rnd() * a) : (last + 1 + Math.floor(V.rnd() * (a - 1))) % a); };
  /* 读数写给人看：值、单位、说明它意味着什么的一个词 */
  I.readouts = (L, r) => L.ill.def.read.map((q, i) => { const v = r.ill.seen && r.ill.seen.v[q.out], b = Number.isFinite(v) ? q.bands.findIndex(x => x.upto === undefined || v <= x.upto) : -1; return { i, v: Number.isFinite(v) ? v : null, unit: q.unit, decimals: q.decimals || 0, band: b, tone: b < 0 ? '' : q.bands[b].tone || '' }; });   /* const-ok 默认取整 */
  /* 看得见的征兆：离去医院近了才写出来 */
  I.warned = (L, r) => r.ill.risk >= I.doc().warn;
  I.carry = r => ({ ill: r.ill.snap, seen: r.ill.seen });
})(globalThis.CY = globalThis.CY || {});
