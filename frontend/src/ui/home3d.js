/* 「自己的家」的 3D 画面。谁在哪一间、在做什么由 world.js 说了算，这里把它对到 templates/house.yaml 的 home 一节里的位置和动作，交给 house_life.js 走、world3d/room.js 画。
   画面和故事关是同一个设置（ui.story_view、ui.story_camera）。名牌、气泡、徽标、操作圈还是 ui_room.js 的 .cx，每一帧挪到 3D 里这个人的身上。
   CY.homePlan 只算不画：sig() 房子和东西的签名，make() 户型，stage(plan, seats) 每个人此刻的任务；测试直接用它。
   U.home3d：on() 要不要 3D，live() 正画着，sync() 每次刷新时调。 */
(function (CY) {
  const G = CY.game, U = CY.ui = CY.ui || {}, P = CY.homePlan = {}, HOUR = 60;
  const D = () => CY.housePlan.doc().home, W = () => CY.world, hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };   /* const-ok 哈希 */
  const small = p => G.isHuman(p) && G.stage(p) === 'infant', keptBy = p => (G.isHuman(p) ? null : Object.keys(D().kept).find(k => D().kept[k].includes(p.species.id)) || null);
  P.key = p => (p === G.protagonist() ? 'me' : p.id);
  P.kept = keptBy; P.small = small;
  const placed = p => W().locationOf(p);

  /* ---------- 房子：多少人、哪几张床、买了什么 ---------- */
  P.house = () => {
    const H = D(), beds = W().bedPlan(), all = G.activePeople(), elder = beds.elder.length || all.some(p => G.isHuman(p) && !p.person.visitor && G.stage(p) === 'elder'), pots = all.filter(p => keptBy(p));
    const goods = Object.keys(H.goods).filter(k => G.owned(k)).flatMap(k => H.goods[k]), floor = Math.max(0, beds.living.length - 1), nb = W().BED_CAP.guest;
    const sets = { guest: [['guest', 'guest_two', 'guest_three'][nb - 1]] }; if (all.some(small)) sets.bedroom = ['bedroom_cot']; if (beds.elder.length > 1) sets.elder = ['elder_two']; if (pots.some(p => keptBy(p) === 'pot')) sets.balcony = ['balcony_pots'];
    const extra = [], near = room => [...new Set([H.part[room] || room, ...H.near])];
    for (let i = 0; i < Math.min(floor, 2); i++) extra.push({ thing: 'floorbed', name: 'floorbed' + (i ? 2 : ''), rooms: H.near });   /* const-ok 沙发以外最多两张地铺 */
    for (const g of goods) if (g.thing) extra.push({ ...g });
    for (const p of pots.sort((a, b) => (a.id < b.id ? -1 : 1))) extra.push({ thing: keptBy(p), name: p.id, rooms: near(placed(p).room) });
    return { key: elder ? H.three : H.two, sets, extra, props: [...H.props, ...goods.filter(g => g.prop).map(g => g.prop)], keeps: G.owned('cabinet') && G.souvenirs ? Object.keys(G.souvenirs()).length : 0 };
  };
  P.sig = () => JSON.stringify(P.house());
  P.make = (q = P.house()) => {
    const plan = CY.housePlan.make(q.key, q); plan.room = D().look; plan.keeps = q.keeps;
    /* 每间屋里空着的地面：离门、离家具前站人的地方、离彼此都有一段 */
    const from = plan.ways.from(plan.spots.out.stand), S = Object.values(plan.spots).map(s => s.stand); plan.open = {};
    for (const r of Object.values(plan.rooms)) {
      const list = []; for (const [gap, own] of [[0.4, 0.62], [0.2, 0.5]]) for (let z = r.z + 0.3; z < r.z + r.d - 0.25; z += 0.15) for (let x = r.x + 0.3; x < r.x + r.w - 0.25; x += 0.15) {   /* const-ok 米 */
        if (!plan.ways.free(x, z) || !from(x, z) || plan.doors.some(q2 => Math.hypot(q2.x - x, q2.z - z) < 0.55) || S.some(s => Math.hypot(s[0] - x, s[1] - z) < gap) || list.some(s => Math.hypot(s[0] - x, s[1] - z) < own)) continue; list.push([x, z]);   /* const-ok 米 */
      }
      plan.open[r.name] = list;
    }
    return plan;
  };

  /* ---------- 样子 ---------- */
  let wears = null;
  const wearOf = id => { if (!wears) { wears = {}; try { for (const k of CY.level.ids()) { const L = CY.level.get(k), g = L && L.guest && L.guest.card, d = L && L.look && L.look.d3 && L.look.d3.guest; if (g && d) wears[g] = d; } } catch { /* 故事关的文件还没有 */ } } return wears[id] || null; };
  P.look = p => {
    const a = p.person.appearance || {}, O = CY.avatarOptions, size = D().size;
    if (!G.isHuman(p)) { const sp = p.species.id, own = O.coatBySpecies[sp] || []; return { pet: { species: sp, coat: O.coatHex[a.coat] || O.coatHex[own[0]] || O.coatHex.tan }, fixed: !!keptBy(p), height: size[sp] || size.default, age: 0 }; }
    const skin = O.skinShade[a.skin === undefined ? 2 : a.skin]; if (small(p)) return { small: true, skin, height: size.default, age: 0 };
    const g = p.person.visitor && wearOf(p.person.visitor.id); if (g) return { age: g.age, she: g.pronoun === 'she', hair: g.hair, top: g.top, skin: g.skin, hairStyle: g.style, wear: g.wear, bottom: g.bottom, apron: g.apron };
    return { age: G.age(p), she: p.person.pronoun === 'she', hair: O.hairColorHex[a.hair_color] || O.hairColorHex.black, hairStyle: a.hair_style || 'short', top: CY.avatarColor(p), skin, glasses: a.glasses && a.glasses !== 'none' ? a.glasses : false, beard: !!a.beard && G.age(p) > 17 };   /* const-ok 成年 */
  };

  /* ---------- 每个人此刻的任务 ----------
     seats 记住谁占着哪里：还在同一间、还没到换地方的时候就不动 */
  P.stage = (plan, seats, walked = null) => {
    const H = D(), w = W(), all = G.activePeople(), lead = G.protagonist(), used = new Set(), tasks = {}, moods = {}, here = [], asleep = new Set(), free = k => plan.spots[k] && plan.spots[k].use.every(q => !used.has(q)), hold = k => plan.spots[k].use.forEach(q => used.add(q));
    const minutes = (G.world && G.world.game_minutes) || 0, block = Math.floor(minutes / HOUR / H.rest.hours), at = (k, pose) => ({ id: 'at' + k + pose, at: k, pose });
    const phys = room => { const r = H.part[room] || room; return plan.rooms[r] ? r : r === 'elder' ? 'kids' : 'living'; };
    const bed = p => { const b = w.bedOf(p), k = b && H.beds[b.room][b.i]; return k && plan.spots[k] ? k : null; };
    const spare = room => { for (const r of [room, 'living', 'kitchen', 'hall']) { const i = (plan.open[r] || []).findIndex((_, n) => !used.has(r + n)); if (i >= 0) { used.add(r + i); return { key: r + i, to: plan.open[r][i] }; } } return { key: 'any', to: plan.spots.lead.stand }; };
    const cur = G.careQueue()[0], care = cur && cur.started ? cur : null, target = care && !care.place ? G.get(care.pid) : null, act = target ? H.care[care.action] || {} : {}, pl = w.player();
    const rows = all.map(p => ({ p, k: P.key(p), loc: placed(p) })).filter(q => q.loc.place === 'home').sort((a, b) => (a.k === 'me' ? -1 : b.k === 'me' ? 1 : a.p.id < b.p.id ? -1 : 1));
    for (const { p, k } of rows) { here.push(k); const m = p.state.mood; moods[k] = keptBy(p) === 'pot' ? m : m < 0.35 || G.crying[p.id] ? -0.6 : 0; if (G.isSleeping(p) || (k === 'me' && w.leadSleeping())) asleep.add(k); }   /* const-ok 表情 */
    const rest = [], own = (k, t) => { tasks[k] = t; if (t.at) hold(t.at); };
    /* 先定下不挑的：睡着的、卧床的、坐着工作的、养在缸里盆里的 */
    for (const q of rows) {
      const { p, k, loc } = q, b = G.isHuman(p) && !small(p) && bed(p), self = target === p && k === 'me';
      if (small(p)) continue;
      if (keptBy(p)) { if (plan.spots[p.id]) own(k, at(p.id, asleep.has(k) ? 'sleep' : 'stand')); else rest.push(q); }
      else if (b && (asleep.has(k) || (self && act.bed) || (G.bedridden(p) && k !== 'me')) && !(k === 'me' && walked && !asleep.has(k))) { const up = !asleep.has(k) && !self && b.replace(/lie$/, ''); own(k, up && up !== b && plan.spots[up] && !/3/.test(b) ? at(up, 'bed') : at(b, 'lie')); if (!asleep.has(k) && !self) asleep.delete(k); }
      else if (k === 'me' ? !walked && !care && w.atWork() : w.isWorking(p)) q.work = true, rest.push(q);
      else rest.push(q);
    }
    const choose = (q, list, room) => {
      const { p, k } = q, was = seats[k], turn = (hash(p.id) + block) % Math.max(1, list.length), order = G.isHuman(p) && !q.work ? [...list.slice(turn), ...list.slice(0, turn)] : list;
      if (was && was.room === room && was.block === block && was.work === !!q.work && (was.at ? free(was.at) : !used.has(was.key))) { if (was.at) hold(was.at); else used.add(was.key); tasks[k] = was.task; return; }
      const hit = order.find(([s]) => free(s)); let t, key = null; if (hit) { t = at(...hit); hold(hit[0]); } else { const o = spare(phys(room)); key = o.key; t = { id: 'to' + o.key + block, act: 'lead', to: o.to, yaw: hash(p.id + block) % 8 * Math.PI / 4, pose: G.isHuman(p) ? 'stand' : H.rest.pets[(hash(p.id) + block) % H.rest.pets.length] }; }   /* const-ok 八个朝向 */
      seats[k] = { room, block, work: !!q.work, at: hit && hit[0], key, task: t }; tasks[k] = t;
    };
    /* 主角：正在照顾谁，自己走到了哪，或者就在这一间 */
    const mine = rest.find(q => q.k === 'me');
    if (mine) {
      rest.splice(rest.indexOf(mine), 1); const t = target && target !== lead ? target : null, id = care ? 'care' + care.pid + care.action + (care.at || '') : '';
      if (care && care.place) own('me', { ...at('door', 'stand'), id: 'go' + care.place });
      else if (t && act.at && free(act.at[0])) own('me', { ...at(...act.at), id, hurry: true });
      else if (t && act.arms && small(t)) own('me', { ...at(...(free(act.arms[0]) ? act.arms : ['lead', act.arms[1] === 'feed' ? 'cradle' : act.arms[1]])), id, hurry: true });
      else if (t && placed(t).place === 'home') tasks.me = { id, act: act.act || 'with', face: P.key(t), pose: keptBy(t) || small(t) || !G.isHuman(t) ? undefined : act.pose, hurry: true };
      else if (walked && !care) tasks.me = { id: 'stay', act: 'lead', soft: 'stay' };
      else choose(mine, mine.work ? H.work : H.rooms[pl.room] || H.rooms.living, pl.room);
    }
    for (const q of rest.sort((a, b) => !!b.work - !!a.work)) {
      const room = q.loc.room; if (!G.isHuman(q.p)) { choose(q, [], room); if (asleep.has(q.k)) tasks[q.k] = { ...tasks[q.k], id: tasks[q.k].id + 'z', pose: 'sleep' }; continue; }
      const low = phys(room) === 'living' && room !== 'study' && G.stageIs(q.p, 'small_body'); choose(q, q.work ? H.work : [...(low ? H.small : []), ...(H.rooms[room] || H.rooms.living)], room);
    }
    /* 婴儿：在婴儿床上，在客厅的地毯上，或者在你怀里 */
    let n = 0; const L = plan.rooms.living;
    for (const { p, k, loc } of rows) if (small(p)) {
      const cot = loc.mode === 'cradle' || loc.room === 'bedroom', i = n++, by = target === p && act.arms ? 'me' : null, c = plan.baby.cot, m = [L.x + H.mat[0], L.z + H.mat[1]];
      tasks[k] = cot && c ? { at: [c[0] + (i % 2) * 0.24 - (n > 1 ? 0.12 : 0), c[1], c[2] + 0.1], yaw: Math.PI / 2, stand: plan.spots.crib.stand, by } : { at: [m[0] + (i % 3 - 1) * 0.3, 0.03, m[1]], yaw: Math.PI / 2, stand: m, by };   /* const-ok 米，几个宝宝并排 */
      tasks[k].crying = !!G.crying[p.id] && !by;
    }
    const folk = rows.filter(q => G.isHuman(q.p)), night = folk.length > 0 && folk.every(q => asleep.has(q.k) || small(q.p));
    if (target && target !== lead && tasks[P.key(target)] && !small(target)) tasks[P.key(target)] = { ...tasks[P.key(target)], face: 'me' };
    return { hour: G.dayMinutes() / HOUR, dark: night, crying: false, busy: !!care, meFace: tasks.me ? tasks.me.face : null, rate: 1, tasks, moods, here, asleep, still: new Set([...w.frozen].map(id => (lead && id === lead.id ? 'me' : id))), away: { stroller: !!G.itemAway('stroller'), wheelchair: !!G.itemAway('wheelchair'), meal: !G.tableFood() } };
  };
  /* 屋里的一点在 world.js 里是哪一间、哪一格 */
  P.spotIn = (plan, x, z) => {
    const H = D(), r = CY.housePlan.roomAt(plan, x, z), desk = plan.spots.work.stand, name = !r || r.name === 'hall' ? 'living' : r.name === 'balcony' ? 'yard' : r.name === 'living' && Math.hypot(x - desk[0], z - desk[1]) < H.desk ? 'study' : r.name, R = r || plan.rooms.living, q = W().PLACES.home.rooms[name];
    const f = (v, a, l) => Math.min(0.92, Math.max(0.08, (v - a) / l)); return { place: 'home', room: name, gx: q.gx + f(x, R.x, R.w) * q.w, gy: q.gy + f(z, R.z, R.d) * q.h };   /* const-ok 不贴墙 */
  };

  /* ==================== 画 ==================== */
  if (typeof document === 'undefined' || !U) return;
  const VIEWS = ['top', 'third', 'first'], ICON = { top: '🏠', third: '🚶', first: '👁️' }, cfg = k => CY.ini.get(G.cfg, 'ui', k);
  let mod = null, asking = false, failed = false, lost = 0, pic = null, life = null, plan = null, sig = '', leadId = '', canvas = null, bar = null, tip = null, seen = true, watch = null, seats = {}, looks = {}, walked = null, told = 0, home = null, ringWas = false, near = null, slept = 0;
  const held = new Set(), KEYS = { KeyW: [1, 0], KeyS: [-1, 0], KeyD: [0, 1], KeyA: [0, -1] }, X = U.home3d = {}, person = k => (k === 'me' ? G.protagonist() : G.get(k)), doc = () => U.room.ownerDocument;
  X.on = () => !failed && !!U.room && cfg('story_view') !== '2d' && typeof WebGL2RenderingContext !== 'undefined' && location.protocol !== 'file:';
  X.probe = () => ({ pic, life, plan });   /* 给测试和截图看 */
  X.live = () => !!pic && U.room.classList.contains('h3d');
  const covered = () => doc() === document && !!(document.getElementById('title') || document.getElementById('levels'));

  const close = () => { if (pic) pic.close(); pic = life = plan = null; sig = ''; if (watch) watch.disconnect(); watch = null; for (const n of [canvas, bar, tip]) if (n) n.remove(); canvas = bar = tip = null; };
  /* 让位给 2D：小人重新按格子摆 */
  const show = on => { const c = U.room.classList; if (c.contains('h3d') === on) return; c.toggle('h3d', on); held.clear(); for (const n of U.room.querySelectorAll('.stage .cx')) { n._pos = null; n._frozen = false; n._dir = null; n.classList.remove('walking', 'gone3', 'behind'); n.style.transition = 'none'; if (!on) n.style.width = ''; doc().defaultView.requestAnimationFrame(() => { n.style.transition = ''; }); } };
  const oops = () => { if (++lost > 2) failed = true; close(); show(false); U.renderRoom(true); };   /* const-ok 显卡连着丢三次就用 2D */
  const views = () => { const s = v => CY.t('level.view_' + v); bar.innerHTML = VIEWS.map(v => `<button data-v="${v}" aria-pressed="${pic.view === v}" title="${U.esc(s(v))}" aria-label="${U.esc(s(v))}">${ICON[v]} <span>${U.esc(s(v))}</span></button>`).join(''); bar.setAttribute('aria-label', CY.t('level.view')); bar.lang3 = CY.i18n.lang; };

  function open(q) {
    close(); sig = JSON.stringify(q); plan = P.make(q); seats = {}; looks = {}; leadId = (G.protagonist() || {}).id; const people = cast(); life = CY.houseLife(plan, people); for (const k in life.people) life.people[k].look = people[k]; life.sync(P.stage(plan, seats, walked));
    const D0 = doc(), host = U.room.querySelector('.scenewrap:not(.ghost)'); canvas = D0.createElement('canvas'); canvas.className = 'h3c'; canvas.setAttribute('aria-hidden', 'true'); host.appendChild(canvas);
    bar = D0.createElement('div'); bar.className = 'lvviews h3v'; bar.setAttribute('role', 'group'); bar.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; pic.setView(b.dataset.v); pic.wake(); G.cfg.ui = G.cfg.ui || {}; G.cfg.ui.story_camera = b.dataset.v; G.saveCfg(); views(); };
    tip = D0.createElement('div'); tip.className = 'h3tip'; tip.hidden = true; U.room.append(bar, tip);
    canvas.addEventListener('pointerdown', e => { ringWas = !!ringOpen; spot = [e.clientX, e.clientY]; held.clear(); if (pic) pic.wake(); }); canvas.addEventListener('webglcontextlost', e => { if (e.target === canvas) { e.preventDefault(); oops(); } });
    pic = mod.open(canvas, { plan, life, page: true, view: VIEWS.includes(cfg('story_camera')) ? cfg('story_camera') : 'top', onTap: tap, onStep: stride, onFrame: frame, rest: () => (held.size || life.moving ? 0 : doc().hasFocus() ? 50 : 100) });   /* const-ok 毫秒，没人动时一秒画十到二十张 */
    seen = true; const IO = doc().defaultView.IntersectionObserver; if (IO) { watch = new IO(list => { seen = list[list.length - 1].isIntersecting; rouse(); }); watch.observe(canvas); }
    home = doc(); listen(home); views();
  }
  /* 换了样子才换一个新的 look */
  const cast = () => { const out = {}; for (const p of G.activePeople()) { const k = P.key(p), look = P.look(p), s = JSON.stringify(look); if (!looks[k] || looks[k].s !== s) looks[k] = { s, look }; out[k] = looks[k].look; } return out; };
  /* 该画还是该停 */
  const rouse = () => { if (!pic) return; const on = X.live() && seen && !doc().hidden && !covered(); if (!on) { if (!slept) slept = Date.now(); held.clear(); } else if (slept) { if (Date.now() - slept > 3000) life.snap(); slept = 0; } pic.sleep(!on); };   /* const-ok 毫秒 */

  X.sync = () => {
    if (!X.on()) { if (pic) { close(); } show(false); return; }
    if (!mod) { if (!asking) { asking = true; import(new URL('src/world3d/room.js?v=' + CY.meta.version, document.baseURI).href).then(m => { mod = m; U.renderRoom(true); }, () => { failed = true; U.renderRoom(true); }); } show(false); return; }
    const want = U.basePlace() === 'home' && G.activePeople().length > 0 && !!G.protagonist(); if (!want) { show(false); rouse(); return; }
    const pl = W().player(); if (walked && (walked.gx !== pl.gx || walked.gy !== pl.gy || walked.room !== pl.room || pl.act)) walked = null;
    if (walked && Date.now() - W().lastActive > W().IDLE_MS && W().atWork()) walked = null;
    try {
      if (!pic && covered()) { show(false); return; }   /* 标题页盖着，先不造房子 */
      const q = P.house(), s = JSON.stringify(q); if (!pic || s !== sig || leadId !== G.protagonist().id) open(q); else { const c = cast(); for (const k in c) if (!life.people[k] || life.people[k].look !== c[k]) life.enter(k, c[k], !life.people[k]); for (const k of Object.keys(life.people)) if (!c[k]) { life.drop(k); delete looks[k]; delete seats[k]; } life.sync(P.stage(plan, seats, walked)); }
    } catch (e) { console.error(e); failed = true; close(); show(false); U.renderRoom(true); return; }
    const v = cfg('story_camera'); if (VIEWS.includes(v) && pic.view !== v) { pic.setView(v); views(); }   /* 故事关里换过视角 */
    show(true); if (bar.lang3 !== CY.i18n.lang) views(); if (home !== doc()) { home = doc(); listen(home); pic.wake(); } rouse(); hint();
  };

  /* ---------- 名牌和气泡跟着人 ---------- */
  const frame = () => {
    if (!X.live()) return; const W0 = canvas.clientWidth, lead = G.protagonist(), stage = U.room.querySelector('.stagewrap:not(.ghost) .stage');
    for (const n of stage.children) { const id = n.dataset && n.dataset.id; if (!id) continue; const b = pic.box(lead && id === lead.id ? 'me' : id), off = !b || b.off || (pic.view === 'first' && lead && id === lead.id); if (n._off3 !== off) { n._off3 = off; n.classList.toggle('gone3', off); } if (off) continue; n.classList.toggle('behind', b.behind); const w = Math.max(26, Math.min(b.wide, W0 * 0.5)), h = Math.max(20, b.bottom - b.top); n.style.left = b.x.toFixed(1) + 'px'; n.style.top = b.top.toFixed(1) + 'px'; n.style.width = w.toFixed(0) + 'px'; n.style.setProperty('--bh', h.toFixed(0) + 'px'); n.style.setProperty('--z', Math.round(1000 - b.near * 20)); }   /* const-ok 像素；近的在前 */
    if (near && !tip.hidden) { const b = pic.box(near); if (b && !b.off) { tip.style.left = Math.max(40, Math.min(W0 - 40, b.x)) + 'px'; tip.style.top = Math.max(24, canvas.offsetTop + canvas.parentNode.offsetTop + b.top - 26) + 'px'; } }   /* const-ok 像素 */
  };

  /* ---------- 手和键盘 ---------- */
  let ringOpen = false, spot = [0, 0]; const ring = () => !!U.room.querySelector('#ringLayer');
  document.addEventListener('pointerdown', () => { ringOpen = !!U.room && ring(); }, true);
  const call = k => { const p = person(k); if (!p) return; U.sel = p.id; U.ringByHover = false; U.openRing(p.id); };
  /* 点中谁和鼠标移上去亮起来的是同一个人 */
  const tap = ({ who, at }) => { const c = U.pickAt(...spot); if (c) return call(c.dataset.id); if (who) return call(who); if (ringWas) return; const s = plan.spots[at] || (plan.acts[at] && plan.acts[at].at.map(k => plan.spots[k]).find(Boolean)); if (s) life.stroll(s.stand); };
  const deaf = () => { const a = doc().activeElement; return !X.live() || slept || U.dialogOpen() || covered() || (!!a && (a.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))); };
  const stride = dt => {
    const me = life.people.me; if (!me) return; let f = 0, a = 0; for (const c of held) { f += KEYS[c][0]; a += KEYS[c][1]; }
    if ((f || a) && !deaf() && !me.gone) { const h = pic.heading(); if (life.walk(Math.sin(h) * f - Math.cos(h) * a, Math.cos(h) * f + Math.sin(h) * a, dt)) { pic.turn(-a * dt * 1.5); told -= dt; if (told <= 0) tell(me); return; } }   /* const-ok 每秒转多少 */
    /* 点了地面自己走过去，也算走动 */
    if (me.strolled && me.task && String(me.task.id).startsWith('walk') && me.path.length) { told -= dt; if (told <= 0) tell(me); } else if (me.strolled && told > -1) { told = -1; tell(me); }
  };
  /* 主角走到哪了告诉 world.js：换房间、停几秒自己去做事，都照它的规则 */
  const tell = me => { if (told !== -1) told = 0.3; if (G.careBusy() || W().player().place !== 'home') return; walked = P.spotIn(plan, me.x, me.z); W().setPlayer(walked); };   /* const-ok 秒 */
  /* 身边最近的一个：隔着墙的不算 */
  const REACH = 1.6;   /* const-ok 米 */
  const nearest = () => { const me = life.people.me; if (!me || me.gone || me.lie || me.path.length) return null; let best = null, bd = REACH; for (const k in life.people) { const o = life.people[k]; if (k === 'me' || o.gone) continue; const [x, , z] = life.place(o), l = Math.hypot(x - me.x, z - me.z); if (l < bd && CY.housePlan.reach(plan, me.x, me.z, (x - me.x) / (l || 1), (z - me.z) / (l || 1), l) >= l - 0.05) { bd = l; best = k; } } return best; };   /* const-ok 米 */
  const hint = () => { if (!tip) return; near = !deaf() && !ring() && doc().defaultView.matchMedia('(hover: hover)').matches ? nearest() : null; const p = near && person(near), s = p ? `<kbd>E</kbd> ${U.esc(p.person.name)}` : ''; if (tip.s3 !== s) { tip.s3 = s; tip.innerHTML = s; } tip.hidden = !p; };
  const down = e => { if (!pic || e.ctrlKey || e.altKey || e.metaKey || !(e.code in KEYS || e.code === 'KeyE') || deaf()) return; e.preventDefault(); if (e.code !== 'KeyE') { if (ring()) U.closeRing(); held.add(e.code); told = Math.min(told, 0); tip.hidden = true; pic.wake(); return; } if (e.repeat) return; if (ring()) { U.closeRing(); return; } hint(); if (near) call(near); tip.hidden = true; };
  const up = e => { if (held.delete(e.code) && !held.size && life && life.people.me) { told = 0; tell(life.people.me); hint(); } };
  const heard = new WeakSet(), listen = d => { if (heard.has(d)) return; heard.add(d); d.addEventListener('keydown', down); d.addEventListener('keyup', up); d.addEventListener('visibilitychange', () => rouse()); d.defaultView.addEventListener('blur', () => held.clear()); };
})(globalThis.CY = globalThis.CY || {});
