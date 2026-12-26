/* 故事关：一周一回合，排这一周陪谁、赶工还是歇着。规则只有这一份，数和中文都在 templates/levels.yaml 与 templates/levels/<关>.yaml，
   其他语言在 locales/level_<语言>.js 里按路径覆盖。和「平常日子」互不相通：不读家里的钱和来客，也不写回去。
   一次选择 pick：{ slots: [行动名，约定占的格子写选项下标], side: [不占格子的事选了第几项], night, help, guest }；guest 是招呼客人的家人，'none' 是让客人自己歇。
   存档只记每周的 pick，局面由它们重新算出来 */
(function (CY) {
  const G = CY.game, store = CY.store;
  const V = CY.level = {};
  const parsed = {};
  const read = p => { const x = G.T()[p]; if (x === undefined) throw new Error('缺少配置 ' + p); const hit = parsed[p]; return (hit && hit.src === x ? hit : (parsed[p] = { src: x, doc: jsyaml.load(x) })).doc; };
  V.rules = () => read('templates/levels.yaml');
  V.ids = () => V.rules().order;
  V.get = id => read(`templates/levels/${id}.yaml`);
  /* 关卡文字：当前语言有就用，没有就用 YAML 里的中文 */
  V.text = (L, path) => CY.tOr(`level.${L.id}.${path}`, path.split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), L));
  V.guestText = (L, k) => CY.t(`visitor.${L.guest.card}.${k}`);

  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const clamp = x => { const c = V.rules().scale; return Math.max(c.min, Math.min(c.max, x)); };
  const plus = (o, x, sign) => { for (const k in x || {}) o[k] = (o[k] || 0) + (sign || 1) * x[k]; };
  V.band = n => { const m = V.rules().mood; return n <= m.low ? 0 : n <= m.mid ? 1 : 2; };

  V.init = L => {
    const s = { people: {}, meters: {}, me: L.me.start, helped: false };
    for (const k in L.people) s.people[k] = L.people[k].start;
    for (const k in L.meters) s.meters[k] = 0;
    return s;
  };
  /* 这一周排不了的格子：{ 下标: 原因在文字里的路径 } */
  V.lost = (L, s) => {
    const out = {}, r = V.rules();
    for (const k in L.people) { const x = L.people[k].low; if (x && s.people[k] <= r.mood.low) out[x.slot] = `people.${k}.low.text`; }
    if (s.me <= r.lost.at) for (const i of r.lost.slots) out[i] = 'me.lost';
    return out;
  };
  V.eventAt = (L, w, slot) => L.weeks[w].events.findIndex(e => e.slot === slot);
  V.canHelp = (L, s, w) => !!L.help && w >= (L.help.from || 0) && !(L.help.once && s.helped) && (!L.help.who || s.people[L.help.who] >= V.rules().ask_min);
  V.canNight = (L, s, k) => { const n = L.nights[k]; return !n.need || s.people[n.need] >= V.rules().ask_min; };
  V.nightOn = (L, w) => !!L.nights && !L.weeks[w].quiet;
  V.guestOn = (L, w) => !!L.guest && L.guest.week === w;
  /* 家里谁够亲近，谁就自己去照顾别人；招呼客人的那位这周腾不出手。返回 net 的下标 */
  V.net = (L, s, host) => L.net.map((x, i) => i).filter(i => { const x = L.net[i]; return s.people[x.from] >= (x.min || V.rules().net_min) && x.from !== host; });

  V.blank = (L, s, w, prev) => {
    const g = V.lost(L, s);
    return { slots: L.slots.map((_, i) => (V.eventAt(L, w, i) >= 0 || g[i] ? null : prev && typeof prev.slots[i] === 'string' ? prev.slots[i] : null)), side: L.weeks[w].events.map(() => null), night: null, help: false, guest: null };
  };
  V.choice = (L, w, pick, i) => { const e = L.weeks[w].events[i]; return e.slot === undefined ? pick.side[i] : pick.slots[e.slot]; };
  /* 排满了没有，而且每一项都是现在能选的 */
  V.ready = (L, s, w, pick) => {
    if (!pick || !Array.isArray(pick.slots) || !Array.isArray(pick.side) || pick.slots.length !== L.slots.length) return false;
    const g = V.lost(L, s), W = L.weeks[w];
    if (!W.events.every((e, i) => { const c = V.choice(L, w, pick, i); return Number.isInteger(c) && c >= 0 && c < e.opts.length; })) return false;
    if (!pick.slots.every((k, i) => V.eventAt(L, w, i) >= 0 || (g[i] ? k === null : typeof k === 'string' && has(L.acts, k)))) return false;
    if (V.nightOn(L, w) ? !(pick.night && has(L.nights, pick.night) && V.canNight(L, s, pick.night)) : pick.night) return false;
    if (V.guestOn(L, w) ? !(pick.guest === 'none' || (pick.guest && has(L.people, pick.guest))) : pick.guest) return false;
    return !pick.help || V.canHelp(L, s, w);
  };
  /* 每种行动排了几格，约定占的那格也算 */
  V.tally = (L, s, w, pick) => {
    const n = {}, g = V.lost(L, s);
    for (const k in L.acts) n[k] = 0;
    pick.slots.forEach((k, i) => { if (k === null || g[i]) return; const j = V.eventAt(L, w, i); n[j >= 0 ? L.weeks[w].events[j].opts[k].act : k]++; });
    return n;
  };
  const quirkOn = (q, s, w) => (q.from_week === undefined || w >= q.from_week) && (!q.helped || s.helped) && Object.keys(q.person_max || {}).every(k => s.people[k] <= q.person_max[k]);

  /* 过完一周。返回新局面、到头的红线、各红线变化、谁照顾了谁、谁招呼了客人。不改传进来的局面 */
  V.step = (L, s, w, pick) => {
    const R = V.rules(), W = L.weeks[w], n = V.tally(L, s, w, pick), add = {}, sup = {}, near = {}, bond = {}, reset = [];
    const next = { people: {}, meters: {}, me: 0, helped: s.helped };
    let me = 0;
    W.events.forEach((e, i) => {
      const o = e.opts[V.choice(L, w, pick, i)];
      plus(bond, o.bond); plus(near, o.miss, -1); plus(add, o.add); plus(sup, o.sup);
      me += o.me || 0; if (o.reset) reset.push(o.reset);
    });
    if (V.nightOn(L, w)) { const x = L.nights[pick.night]; me -= x.me || 0; plus(near, x.who, -1); plus(add, x.add); }
    if (pick.help) { const x = L.help; plus(sup, x.sup); plus(add, x.add); plus(near, x.cost, -1); me -= x.me || 0; if (x.once) next.helped = true; }
    const host = V.guestOn(L, w) && pick.guest !== 'none' ? pick.guest : null, did = V.net(L, s, host);
    if (host) near[host] = (near[host] || 0) + R.host_gain;
    for (const i of did) { const x = L.net[i]; if (x.to) near[x.to] = (near[x.to] || 0) + 1; plus(sup, x.sup); me += x.me || 0; }
    for (const q of L.quirks || []) if (quirkOn(q.when, s, w)) { plus(add, q.add); plus(sup, q.sup); me += q.me || 0; }
    for (const k in L.people) {
      const p = L.people[k], c = (n[k] || 0) + (bond[k] || 0);
      next.people[k] = s.people[k] + (c >= p.up ? 1 : c >= p.hold ? 0 : -1) + (near[k] || 0);
    }
    let gain = 0;
    for (const k in L.me.gain) gain += Math.min(L.me.gain[k], n[k] || 0);
    next.me = clamp(s.me - L.me.tire + Math.min(R.gain_cap, gain) + me);
    const delta = {};
    for (const k in L.meters) {
      const m = L.meters[k]; if (m.type === 'streak') continue;
      const got = (sup[k] || 0) + (m.from ? n[m.from] || 0 : 0), need = W.need[k] || 0, more = add[k] || 0;
      next.meters[k] = m.type === 'debt' ? Math.max(0, s.meters[k] + need + more - got) : s.meters[k] + Math.max(0, need - got) + more;
      delta[k] = next.meters[k] - s.meters[k];
      if (m.hurt && delta[k] > 0) next.people[m.hurt] -= Math.min(R.hurt_cap, delta[k]);
    }
    for (const k in L.people) next.people[k] = clamp(next.people[k]);
    for (const k in L.meters) {
      const m = L.meters[k]; if (m.type !== 'streak') continue;
      const v = m.of === 'me' ? next.me : next.people[m.of];
      next.meters[k] = reset.includes(k) || v > m.at ? 0 : s.meters[k] + 1; delta[k] = next.meters[k] - s.meters[k];
    }
    return { state: next, fail: Object.keys(L.meters).find(k => next.meters[k] >= L.meters[k].limit) || null, delta, did, host };
  };

  /* 从头把每周的选择重算一遍。规则改过、旧选择对不上时停在对不上的那一周 */
  V.replay = (L, picks) => {
    let s = V.init(L); const kept = [], days = [];
    for (const p of picks || []) {
      const w = kept.length;
      if (w >= L.weeks.length || !V.ready(L, s, w, p)) break;
      const r = V.step(L, s, w, p); if (r.fail) break;
      kept.push(p); days.push({ n: V.tally(L, s, w, p), did: r.did, choice: L.weeks[w].events.map((_, i) => V.choice(L, w, p, i)), help: !!p.help });
      s = r.state;
    }
    return { state: s, picks: kept, days, week: kept.length };
  };
  /* 做到的小事：条件写在 YAML 的 if 里，几条都满足才算 */
  V.badges = (L, s, days) => L.badges.filter(b => {
    const c = b.if;
    return (c.meter_zero === undefined || s.meters[c.meter_zero] === 0) && (c.me_min === undefined || s.me >= c.me_min)
      && Object.keys(c.person_min || {}).every(k => s.people[k] >= c.person_min[k]) && (!c.helped || days.some(d => d.help))
      && (!c.act_every_week || days.every(d => d.n[c.act_every_week] > 0)) && (!c.choice || days[c.choice[0]].choice[c.choice[1]] === c.choice[2]);
  });

  /* ---------- 存档：world/<世界>/levels.yaml ---------- */
  const file = () => G.wpath('levels.yaml');
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  V.load = async () => { const d = obj(await store.readYaml(file())); V.data = Object.assign({}, d, { version: 1, runs: obj(d.runs), pics: obj(d.pics), badges: obj(d.badges), gifts: obj(d.gifts) }); return V.data; };
  V.save = () => store.writeYaml(file(), V.data);
  /* 正在玩的一关走到哪了 */
  V.run = L => V.replay(L, V.data.runs[L.id]);
  V.begin = L => { V.data.runs[L.id] = []; return V.save(); };
  /* 过完一周并记下来。失败时不记这一周，可以从这一周重来；结局进相册 */
  V.play = (L, pick) => {
    const run = V.run(L), w = run.week;
    if (w >= L.weeks.length || !V.ready(L, run.state, w, pick)) return null;
    const r = V.step(L, run.state, w, pick), last = w === L.weeks.length - 1;
    const out = { ...r, week: w, before: run.state, end: !!r.fail || last, badges: [], bonds: [] };
    const days = r.fail ? run.days : V.replay(L, [...run.picks, pick]).days;
    out.bonds = [...new Set(days.flatMap(d => d.did))];
    if (L.guest && w >= L.guest.week && !(r.fail && w === L.guest.week)) V.data.gifts[L.id] = true;
    if (!out.end) V.data.runs[L.id] = [...run.picks, pick];
    else {
      const e = { level: L.id, fail: r.fail, people: r.state.people, me: r.state.me };
      out.ending = e; V.data.pics[V.picKey(e)] = e;
      if (r.fail) V.data.runs[L.id] = run.picks;
      else { delete V.data.runs[L.id]; out.badges = V.badges(L, r.state, days); V.data.badges[L.id] = [...new Set([...(V.data.badges[L.id] || []), ...out.badges.map(b => b.id)])]; }
    }
    V.save();
    return out;
  };
  const close = n => V.band(n) > 0;
  V.isClose = close;
  /* 同一关里，同样的人站在近处算同一张画面 */
  V.picKey = e => e.level + ':' + (e.fail || Object.values(e.people).map(x => (close(x) ? 'n' : 'f')).join('') + (close(e.me) ? 'n' : 'f'));
})(globalThis.CY = globalThis.CY || {});
