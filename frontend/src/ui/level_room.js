/* 故事关里时间在走的那一页：一整套房子，家人头上冒出话，点了你就过去。
   房子照 src/world/house.js 的户型，谁在哪由 src/world/house_life.js 走，2D 和 3D 只是两种画法。
   规则全在 src/core/level.js，这里每 0.1 秒推一次时间、按 r 画图，把点按交回去。 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const STEP = 0.1;
  const ICON = { home: '🧺', cook: '🍳', work: '💼', study: '📚', rest: '🛋️', self: '🌿', play: '⚽', baby: '🍼', night: '🌙', guest: '🚪', event: '❗', run: '🏥', pack: '🧳', ask: '🙋', pot: '🍲', call: '📞' };
  const FX = { home: 'clean', cook: 'feed', rest: 'soothe', self: 'medicine', play: 'play', baby: 'feed', ask: 'water', nappy: 'clean', soothe: 'soothe', pill: 'water', wound: 'medicine', meal: 'feed', wash: 'clean', pot: 'feed' };
  let pic = null, house = null, life = null, loading = false, home = {}, spell = {}, near = {}, idle = 0, look = false;   /* look 是日历开着；画面；户型；屋里人；家人待在哪；谁正临时做什么 */
  let host = null, L = null, r = null, timer = null, prev = 0, paused = false, held = false, seen = 0, kept = 0, doneCb = null, notes = [], last = {}, open = null;   /* open 是点开了谁 */

  const x = p => esc(V.text(L, p));
  const T = () => V.rules().live;
  const sur = id => V.rules().surprises.find(q => q.id === id);
  const $ = s => host.querySelector(s);
  /* 屋里有谁：你、家人，还有不会自己走动的宝宝或老人 */
  const cast = () => Object.keys(L.look.cast);
  /* 头像照 look.cast 画，衣服和屋里的人一样 */
  U.lookOf = (l, k) => { const c = l.look.cast[k] || l.look.d3[k] || l.look.far[k]; return { ...c, top: c.top || (k === 'me' ? l.look.me : l.look.people[k]) || '#a9b7c4' }; };   /* const-ok 颜色 */
  const figure = (k, l = L, m = mood(k)) => { const look = l.look, c = look.cast[k] || look.d3[k]; return { species: { id: 'human' }, state: { mood: m }, person: { id: 'lv-' + l.id + '-' + k, age: c.age, pronoun: c.pronoun, appearance: { hair_color: c.hair, hair_style: c.pronoun === 'she' ? (c.age >= 60 ? 'bun' : 'long') : 'short', cloth: k === 'me' ? look.me : look.people[k] || c.top || '#a9b7c4' } } }; };   /* const-ok 造型 */
  const mood = k => (r && r.well.p[k] ? Math.max(1, Math.round(r.well.p[k].mind * 5)) / 5 : 0.6);   /* const-ok 表情 */
  const far = k => !!L.look.far && k in L.look.far;   /* 住在别处，只在电话里的人 */
  const nameOf = k => esc(CY.levelWays.name(L, k));
  /* c 是排着的那件或那一声喊；电话写明是谁的 */
  const label = (act, c) => (act[0] === '!' ? esc(t('sur.' + act.slice(1))) : c && CY.levelTrips.company(L, r, c).length ? esc(t('with_clinic', { name: CY.levelTrips.company(L, r, c).map(k => CY.levelWays.name(L, k)).join(' ') })) : c && c.who && V.isPhone(L, act) ? t(c.item || c.kind ? 'phone_in' : 'phone_out', { name: nameOf(c.who) }) : x('acts.' + (c && c.job || act)));
  const line = o => (C.is(o) ? (o.line === undefined ? esc(t('job_ask.' + o.job)) : x(`meters.${o.m}.ask.${o.line}`)) : o.kind === 'ill' ? (q => x(`${q.x.key}.needs.${q.n}.ask.${o.line}`))(Q.needOf(L, o.act)) : o.help ? esc(t('night_ask.' + o.help)) : o.kind === 'meal' ? esc(t('pot_ask')) : o.kind === 'bring' ? esc(t('bring_ask', { name: V.text(L, `acts.${W.bringTo(o.act)}`) })) : o.kind === 'care' ? x(`care.${o.act}.ask.${o.line}`) : o.kind === 'task' ? x(`meters.${o.m}.ask.${o.line}`) : o.kind === 'wish' ? x(`people.${o.p}.ask.${o.line}`) : esc(t('sur.' + o.s)));
  /* 一声喊画在谁头上：人就在人头上，家务在做家务的地方，突发的小事在门口 */
  const Q = CY.levelIll, W = CY.levelWell, C = CY.levelChores, illOf = act => { const q = Q.needOf(L, act); return q ? { on: q.x.who, icon: q.def.icon } : null; };
  const careOf = act => (L.care || {})[act] || illOf(act);
  const where = act => (C.job(act) ? C.job(act).spot : act[0] === '!' ? 'door' : W.bringTo(act) ? W.bringTo(act) : act === 'pot' ? 'cook' : careOf(act) ? careOf(act).on : act in L.look.cast ? act : ['home', 'cook', 'work', 'study', 'rest', 'self', 'play', 'door', 'lead'].includes(act) ? act : 'lead');

  const same = (o, c) => { for (const q of c.attributes) if (o.getAttribute(q.name) !== q.value) o.setAttribute(q.name, q.value); for (const q of [...o.attributes]) if (q.name !== 'style' && !c.hasAttribute(q.name)) o.removeAttribute(q.name); };
  /* 换了内容才动。按钮按 data-a 认：还在的那几个留着原来的元素，只改不同的地方，按下和松开之间重画也不会丢掉这一下。
     有焦点的按钮没了，焦点给顶上来的那个 */
  const put = (n, html) => {
    if (n._h === html) return false;
    n._h = html; const box = document.createElement('template'), was = document.activeElement, at = [...n.children].indexOf(was), old = new Map([...n.children].filter(c => c.dataset.a).map(c => [c.dataset.a, c])); box.innerHTML = html;
    const next = [...box.content.childNodes].map(c => { const inner = c.innerHTML, o = c.dataset && old.get(c.dataset.a), use = o || c; if (o) { same(o, c); if (o._i !== inner) o.innerHTML = inner; } use._i = inner; return use; });
    for (const c of [...n.childNodes]) if (!next.includes(c)) c.remove();
    next.forEach((c, i) => { if (n.childNodes[i] !== c) n.insertBefore(c, n.childNodes[i] || null); });
    if (at >= 0 && !n.contains(document.activeElement)) { const bs = [...n.querySelectorAll('button:not(:disabled)')], b = bs.includes(was) ? was : bs[Math.min(at, bs.length - 1)]; if (b) b.focus({ preventScroll: true }); }
    return true;
  };
  /* ---------- 屋里 ----------
     sync 说谁在做什么、几点了，house_life.js 让人走过去；3D 的 src/world3d/room.js 和下面 2D 的 flat 只管画，气泡、名字、任务卡用同一套 */
  const VIEWS = ['top', 'third', 'first'], VIEW_ICON = { top: '🏠', third: '🚶', first: '👁️' };
  const cfg = k => CY.ini.get(G.cfg, 'ui', k), setCfg = (k, v) => { G.cfg.ui = G.cfg.ui || {}; G.cfg.ui[k] = v; G.saveCfg(); };
  const want3d = l => !!l.look.d3 && cfg('story_view') !== '2d' && typeof WebGL2RenderingContext !== 'undefined' && location.protocol !== 'file:';
  const load3d = () => import(new URL('src/world3d/room.js?v=' + CY.meta.version, document.baseURI).href);
  const DO3 = { meal: 'cook', wash: 'home', pot: 'cook', get dishes() { return C.job('dishes').act; }, get laundry() { return C.job('laundry').act; } };   /* 其余的动作名和 3D 里一样 */
  /* 每关的屋子、谁平时待在哪、谁白天出门、怎样陪，都在关卡的 look.d3 里 */
  const plan = () => L.look.d3, kin = () => cast().filter(k => k !== 'me' && k !== 'baby');
  const pick = (list, n) => list[n % list.length];
  const look3 = (k, c = L.look.cast[k]) => ({ age: c.age, she: c.pronoun === 'she', hair: c.hair, top: c.top || (k === 'me' ? L.look.me : L.look.people[k] || '#a9b7c4'), apron: c.apron, skin: c.skin, bottom: c.bottom, hairStyle: c.style, wear: c.wear, belly: c.belly, start: k === 'me' ? 'lead' : (plan().home[k] || ['table'])[0] });   /* const-ok 造型 */
  /* 白天上班上学的不在家；喊了你，或你去找他，就在家 */
  const isOut = (k, c) => V.isOut(L, k, c);
  /* 每个人此刻在做什么只听 level_day.js 的 now，日历和精力也照它；这里把它换成屋里的动作 */
  const D = CY.levelDay;
  /* 你去找的那个人本来躺着：就在床边陪，不叫 TA 起来走 */
  let bedside = { k: 0, on: false };
  const stays = (cur, k) => { const p = life && life.people[k]; if (bedside.k !== cur.k) bedside = { k: cur.k, on: !!p && !p.gone && (!!p.lie || !!(p.spot && p.spot.lie)) }; return bedside.on; };
  const sync = () => {
    const P = plan(), c = V.clock(L, r.t), night = c.fast && !c.away, asleep = D.asleep(L, r), tasks = {}, now = performance.now(), here = [], cur = r.cur, mine = D.now(L, r, 'me'), lazy = mine.startsWith('idle:') ? mine.slice(5) : null, beds = { ...P.night, ...(r.watch && L.nights[r.watch].beds) }, part = Math.floor(V.abs(L, r.t) / D.doc().block);   /* const-ok 去掉 idle: 五个字 */
    const on = cur ? careOf(cur.act) ? careOf(cur.act).on : W.bringTo(cur.act) || cur.act : null, withWho = cur && illOf(cur.act) ? (on === 'me' ? null : on) : cur && W.bringTo(cur.act) ? on : cur && !careOf(cur.act) && kin().includes(cur.act) ? cur.act : null, way = withWho && (cur.act !== withWho || Q.iso(L, withWho) || !Q.fit(L, r, withWho) || stays(cur, withWho)) ? 'sit' : withWho ? pick((P.with || {})[withWho] || ['sit'], cur.k) : null, coming = !!cur && !cur.there;
    const treat = on === 'me' && !!illOf(cur.act), away = D.outside(L, cur), known = act => (house.acts[DO3[act] || act] ? DO3[act] || act : null), work = act => (treat ? 'rest' : act[0] === '!' ? 'door' : P.do && P.do[act] ? pick(P.do[act], cur ? cur.k : c.day) : DO3[act] || act);
    if (r.out) tasks.me = { id: 'out', act: 'rest' };
    else if (cur) { tasks.me = { id: 'c' + cur.k + (coming && way === 'walk' ? 'go' : ''), act: withWho ? (way === 'walk' && !coming ? 'escort' : 'with') : cur.job ? known(cur.job) : work(cur.act), hurry: true, face: on === 'baby' || kin().includes(on) ? on : null }; idle = now; }
    else if (['sleep', 'woken', 'tobed', 'nap'].includes(mine)) tasks.me = { id: 'night', act: beds.me, hurry: true };
    else if (mine === 'wash') tasks.me = { id: 'wash' + c.day + (c.hour > 12), act: 'bath' };   /* const-ok 早晚各一次 */
    else if (mine === 'eat') tasks.me = { id: 'eat' + c.day + Math.floor(c.hour), act: 'table', hurry: true };
    else if (lazy) { const who = kin().includes(lazy); tasks.me = { id: 'lazy' + lazy + c.day, act: who ? 'with' : work(lazy), face: who ? lazy : null, soft: true }; idle = 0; }
    else if (mine === 'desk') tasks.me = { id: 'desk' + c.day, act: 'work', soft: true };
    else if (now - idle > 1300) { const call = [...r.open].sort((a, b) => a.until - b.until).map(o => where(o.act)).find(k => k === 'baby' || kin().includes(k)); tasks.me = { id: 'idle' + idle, act: 'lead', face: call || null, soft: 'stay' }; }   /* const-ok 毫秒，刚做完先站一会儿；有人喊就站起来看过去 */
    let desk = mine === 'desk' ? 1 : 0;
    if (mine !== 'out' && !away) here.push('me');
    for (const k of kin()) {
      const s = spell[k], what = D.now(L, r, k), [is, of] = what.split(/:(.*)/), away_ = CY.levelVisit.is(L, k) && !CY.levelVisit.here(r, k), called = !away_ && r.open.some(o => where(o.act) === k && !o.far), gone = ['', 'out', 'home', 'call'].includes(what), busy = s && s.until > now && !gone; if (called || busy) near[k] = now + 5000; if (away_) continue;   /* const-ok 毫秒，说完话再出门。来串门的，没到就不在屋里 */
      if ((away && (on === k || CY.levelTrips.beside(r, k))) || (gone && !(called || near[k] > now))) continue; here.push(k);
      const own = P.home[k] || CY.levelDay.doc().spots, lying = ['sleep', 'nap', 'bed'].includes(is), up = called || on === k; if (is === 'at') home[k] = of; else if (is === 'here' || is === '') home[k] = pick(own, part);
      const pal = CY.levelMind.talking(r, k); if (pal && is === 'at' && (pal === 'me' || pal < k)) { tasks[k] = { id: 'talk' + pal, act: 'with', face: pal, hurry: true }; continue; }   /* 去找人说话的，坐到那个人旁边 */
      const spot = up && P.called && P.called[k] || home[k] || own.find(q => q !== 'cook') || own[0], baby = of && careOf(of) && careOf(of).on;
      if (on === k && !away && life.people[k] && !life.people[k].gone && life.people[k].task && (coming || way === 'sit')) continue;   /* 你正走过去，或者就在 TA 身边照看：TA 手上的样子不变，不起身走开 */
      if (withWho === k && way !== 'sit') tasks[k] = { id: 'w' + cur.k, act: { walk: 'stroll', play: 'play', teach: 'study' }[way], hurry: way !== 'walk' };
      else if (busy && !up && !lying) tasks[k] = { id: s.id, act: s.act, hurry: true, face: s.face };
      else if (lying) tasks[k] = { id: 'lie', act: beds[k] || 'couch', hurry: true };
      else if (is === 'eat') tasks[k] = { id: 'eat' + c.day + Math.floor(c.hour), act: 'table', hurry: true };
      else if (is === 'wash') tasks[k] = { id: 'wash' + c.day + (c.hour > 12), act: 'bath' };   /* const-ok 早晚各一次 */
      else if (is === 'desk') tasks[k] = { id: 'desk' + c.day, act: desk++ ? 'table' : 'work' };   /* 书桌只有一张，后来的坐餐桌 */
      else if (is === 'mind') tasks[k] = { id: 'mind' + of + part, act: 'with', face: of };
      else if (is === 'turn') tasks[k] = kin().includes(of) || of === 'me' || (baby && kin().includes(baby)) ? { id: what, act: 'with', face: baby || of, hurry: true } : { id: what, act: known(of) || own[0], hurry: true };
      else tasks[k] = { id: 'at' + spot, act: spot, face: on === k ? 'me' : null, hurry: on === k };
    }
    const s = spell.help, cover = r.cover && r.cover.some(q => V.abs(L, r.t) < q.until);
    if (P.help && (cover || s && s.until > now)) { here.push('help'); tasks.help = s && s.until > now ? { id: s.id, act: s.act, hurry: true } : night ? { id: 'hs', act: 'doze' } : { id: 'ht', act: 'table' }; }
    /* 来客：进门、坐一会儿；有客房的住到这一周过完，夜里睡客房 */
    if (P.guest) {
      const g = spell.guest || (V.guestOn(L, r.w) && r.host ? spell.guest = { until: 0 } : null), asks = r.card && r.card.kind === 'guest', beside = r.host in L.people && here.includes(r.host);
      if (asks) { here.push('guest'); spell.guest = { until: now + 25000 }; tasks.guest = { id: 'g0', act: 'enter' }; }   /* const-ok 毫秒，来客坐一会儿再走 */
      else if (g && (g.until > now || (house.rooms.guest && r.host !== 'none'))) { here.push('guest'); const part = Math.floor(c.hour / 4) + c.day; tasks.guest = g.until > now || !night && part % 2 ? { id: 'g1', act: beside ? 'with' : 'table', face: r.host } : night ? { id: 'g2', act: 'guestbedlie' } : { id: 'g3' + part, act: pick(['guestbed', 'window', 'sofa', 'balcony'], part >> 1) }; }   /* const-ok 几个小时换一处 */
    }
    const bow = q => (q <= 2 ? -0.6 : 0), moods = { me: V.tired(r) || CY.levelFatigue.drowsy(r) ? bow(0) : 0 }; for (const k in r.well.p) if (W.band(r.well.p[k].mind) === 0) moods[k] = bow(0);   /* const-ok 表情 */
    /* 你去照料谁，TA 就在原地等你，不再走开 */
    const still = new Set(withWho && (coming || way === 'sit') ? [withWho] : []);
    life.sync({ still, rate: V.speed(), hour: c.hour % 24, dark: asleep, crying: CY.levelInfant.on(L, r) ? CY.levelInfant.crying(r) && !(cur && on === 'baby') : r.open.some(o => where(o.act) === 'baby'), busy: !!cur || asleep || !!r.out || c.away, meFace: tasks.me ? tasks.me.face : null, tasks, moods, here });   /* const-ok 一天 24 小时 */
  };
  const frame = () => {
    if (!host || !pic) return; const box = $('.lvroom').getBoundingClientRect(), W = box.width;
    CY.sound?.walk(life.people.me);
    for (const n of host.querySelectorAll('.lvroom .cx')) {
      const k = n.dataset.k, p = pic.at(n._at || k), low = box.height - foot - 12; if (!Array.isArray(n._at) && p.y > low) p.y = low; if (!p.off && pic.deep) p.off = p.x < 46 ? -1 : p.x > W - 46 ? 1 : 0;   /* const-ok 像素 */
      if (pic.deep && n.querySelector('.nm') && p.y < head + 34) p.y = head + 34;   /* const-ok 名牌不出顶边 */
      n.classList.toggle('away', life.gone(k)); n.classList.toggle('behind', !!p.behind); if (k === 'key') { p.x = Math.max(70, Math.min(W - 70, p.x)); p.off = 0; } n.style.left = p.x.toFixed(1) + 'px'; n.style.top = p.y.toFixed(1) + 'px';
      const s = p.off ? (p.off < 0 ? 'left' : 'right') : ''; if (n.dataset.off !== s) n.dataset.off = s; const nm = n.querySelector('.nm'), half = nm && nm.half || 0; if (half) nm.style.marginLeft = s ? '' : (Math.max(half + 4, Math.min(W - half - 4, p.x)) - p.x).toFixed(1) + 'px';   /* const-ok 名牌不出框 */
    }
    place(box);
    /* 几个人站在一起，名牌往上错开，不互相盖住 */
    const tags = !pic.deep ? [] : [...host.querySelectorAll('.cx .nm')].map(n => { const q = n.getBoundingClientRect(), was = n._up || 0; return { n, was, l: q.left, r: q.right, t: q.top + was, b: q.bottom + was, up: 0 }; }).filter(q => q.r > q.l).sort((a, b) => b.b - a.b), set = [];
    for (const q of tags) { for (const o of set) if (q.l < o.r && q.r > o.l && q.t - q.up < o.b - o.up && q.b - q.up > o.t - o.up) q.up = q.b - (o.t - o.up) + 2; set.push(q); if (Math.abs(q.up - q.was) > 1) { q.n._up = q.up; q.n.style.translate = q.up ? `0 ${-q.up}px` : ''; } }   /* const-ok 像素 */
    /* 镜头转得快时，气泡每一帧都压回框里 */
    const gap = 4, out = [...host.querySelectorAll('.cx .bubble')].map(b => { const q = b.getBoundingClientRect(); return [b, Math.max(box.left + gap - q.left, 0) || Math.min(box.right - gap - q.right, 0), Math.max(box.top + head - q.top, 0) || Math.min(box.bottom - foot - q.bottom, 0)]; });   /* const-ok 像素 */
    for (const [b, dx, dy] of out) if (Math.abs(dx) > 1 || Math.abs(dy) > 1) { const [x, y] = (b.style.translate || '0 0').split(' ').map(v => parseFloat(v) || 0); b.style.translate = `${x + dx}px ${(y || 0) + dy}px`; }
  };
  /* 点开的那张小卡靠着人，出不了框 */
  const place = box => { const n = $('.lvwho'); if (!n || n.hidden) return; const foot = Math.max(0, box.bottom - $(small() ? '.lvdock' : '.lvacts').getBoundingClientRect().top); n.style.setProperty('--dock', foot + 'px'); if (small()) return;   /* 底下那排卡盖住房间多少，小卡就让开多少 */
    const w = n.offsetWidth, h = n.offsetHeight, b = $(`.lvacts [data-a="who,${open}"]`), q = b && b.getBoundingClientRect(), p = open !== 'baby' && (open === HOUSE || far(open) || life.gone(open)) && q ? { x: q.left - box.left - 46, y: box.height } : pic.at(open), right = p.x + 46 + w < box.width - 8; n.style.left = Math.max(8, right ? p.x + 46 : p.x - 46 - w) + 'px'; n.style.top = Math.max(head + 8, Math.min(box.height - foot - h - 8, p.y - 20)) + 'px'; };   /* const-ok 像素 */
  /* 点了人或东西算什么：有人在喊就去应，没人喊就是自己想去，都不是就没有 */
  const target = ({ who, at: spot }) => {
    const k = who || (plan().beds || {})[spot] || spot, taken = [r.cur, ...r.q].filter(Boolean).map(c => c.item);
    const o = r.open.filter(q => !taken.includes(q.id) && (where(q.act) === k || (k === 'home' && where(q.act) === 'cook'))).sort((a, b) => a.until - b.until)[0];
    return o ? { a: 'call', args: [o.id], act: o.act, call: o } : k !== 'me' && k in L.acts && !careOf(k) ? { a: 'act', args: [k], act: k } : null;
  };
  let told = 0;
  /* 点开着谁的时候，点别处就合上：按下时记着，松开还在原处才算，转视角的拖动不算。点另一个人是换成 TA */
  let press = null;
  document.addEventListener('pointerdown', ev => { press = host && open && !ev.target.closest('.lvwho, [data-a^="who,"]') ? { k: open, x: ev.clientX, y: ev.clientY } : null; }, true);
  document.addEventListener('click', ev => { const p = press; press = null; if (!p || !host || open !== p.k || Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > 7) return; open = null; paint(); });   /* const-ok 像素 */
  const tap = hit => { if (!host) return true; if (hit.floor) { if (!open) return false; open = null; paint(); return true; } if (hit.busy && open) { open = null; paint(); return true; } if (hit.busy) { if (r.cur && performance.now() - told > 4000) { told = performance.now(); note(esc(t('busy', { name: V.text(L, 'acts.' + r.cur.act) }))); } return true; } const k = hit.who || (hit.at && (plan().beds || {})[hit.at]); if (k && cast().includes(k)) { U.levelRoom.act('who', [k]); return true; } const q = target(hit); if (open) { open = null; paint(); return true; } if (q) U.levelRoom.act(q.a, q.args); return !!q || paused; };   /* 返回假的时候这一下算走过去 */

  /* 点下去有反应的：人、床、眼前做得了的事。鼠标移上去变成手 */
  const touchable = hit => { if (!host) return false; const k = hit.who || (plan().beds || {})[hit.at]; return (!!k && cast().includes(k)) || !!target(hit); };

  /* ---------- 键盘：WASD 在屋里走，E 做身边的事 ----------
     走动只动画面。E 等于点了它，走同一个 tap */
  const held3 = new Set(), KEYS = { KeyW: [1, 0], KeyS: [-1, 0], KeyD: [0, 1], KeyA: [0, -1] }; let reach = null;
  const typing = () => { const a = document.activeElement; return !!a && (a.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)); };
  const deaf = () => !host || !pic || loading || held || typing();
  const stride = dt => {
    let f = 0, a = 0; for (const c of held3) { f += KEYS[c][0]; a += KEYS[c][1]; } if (!held3.size || (!f && !a) || paused || deaf()) return;
    const h = pic.heading(); if (life.walk(Math.sin(h) * f - Math.cos(h) * a, Math.cos(h) * f + Math.sin(h) * a, dt) && pic.turn) pic.turn(-a * dt * 1.5);   /* const-ok 每秒转多少 */
  };
  /* 够得着的里面挑一样：有人在喊的先，再挑最近的 */
  const NEAR = { who: 1.6, at: 1.3 };   /* const-ok 米 */
  const inReach = () => {
    const me = life.people.me; if (!me || me.gone || me.path.length || r.out || (life.state && life.state.dark)) return null; const [mx, , mz] = life.place(me), list = [];
    const add = (hit, x, z, far, spot) => { const l = Math.hypot(x - mx, z - mz), q = l <= far && CY.housePlan.reach(house, mx, mz, (x - mx) / (l || 1), (z - mz) / (l || 1), l) >= l - 0.05 && target(hit); if (q && (q.call || (V.canOrder(L, r, q.act) && !(r.cur && r.cur.act === q.act)))) if (hit.who || !list.some(p => p.hit.who && Math.hypot(p.spot[0] - x, p.spot[2] - z) < 1)) list.push({ ...q, hit, l, spot }); };   /* const-ok 隔着墙够不着；有人占着的地方算那个人，和点他一样 */
    for (const k of kin()) if (!life.gone(k)) { const [x, , z] = life.place(life.people[k]); add({ who: k }, x, z, NEAR.who, [x, 0.7, z]); }
    if (life.baby) { const b = life.baby, q = b.by ? [b.by.x, 1, b.by.z] : house.baby.cot; add({ who: 'baby' }, q[0], q[2], NEAR.who, [q[0], 0.6, q[2]]); }
    for (const a of new Set([...Object.keys(L.acts).filter(q => !(q in L.look.cast)), 'home', 'cook', 'door'])) { const A = house.acts[a === 'door' ? 'door' : (plan().do || {})[a] ? plan().do[a][0] : DO3[a] || a], s = house.spots[(A || {}).at ? A.at.find(q => house.spots[q]) : 'lead']; if (A && A !== house.acts.lead) add({ at: a }, s.stand[0], s.stand[1], NEAR.at, [s.stand[0], 1.1, s.stand[1]]); }
    add({ at: 'lead' }, mx, mz, 1, [mx, 0.7, mz]); return list.sort((a, b) => !!b.call - !!a.call || (a.call ? a.call.until - b.call.until : 0) || a.l - b.l)[0] || null;
  };
  const hint = () => {
    const n = $('.lvkey'); if (!n) return; reach = deaf() ? null : inReach(); n.hidden = !reach; if (!reach) return; n._at = reach.spot; put(n.firstElementChild, `<kbd>E</kbd> ${label(reach.act, reach.call)}`);
  };
  const key = ev => {
    if (!host || ev.ctrlKey || ev.altKey || ev.metaKey || !(ev.code in KEYS || ev.code === 'KeyE') || deaf()) return; ev.preventDefault();
    if (ev.code !== 'KeyE') { held3.add(ev.code); return; } if (ev.repeat) return; hint(); if (reach) tap(reach.hit);
  };
  document.addEventListener('keydown', key); document.addEventListener('keyup', ev => held3.delete(ev.code)); window.addEventListener('blur', () => held3.clear()); document.addEventListener('visibilitychange', () => held3.clear());

  const views = () => { const off = V.clock(L, r.t).away ? ' disabled' : '', name = esc(t('view_' + pic.view)), go = (n, s) => `<button class="lvarrow" data-a="turn,${n}"${off} aria-label="${esc(t('view'))} ${s}" title="${esc(t('view'))}">${s}</button>`; put($('.lvviews'), `${go(-1, '‹')}<span class="lvnow" title="${name}">${VIEW_ICON[pic.view]} <span>${name}</span></span>${go(1, '›')}`); };
  const PLACES = ['home', 'cook', 'work', 'door'], EXTRA = () => ['help', 'guest'].filter(k => plan()[k]);
  /* 屋里的人都走一份 life，画面只管画 */
  const move_in = () => {
    house = CY.housePlan.of(L.look); const people = Object.fromEntries(['me', ...kin()].map(k => [k, look3(k)])); for (const k of EXTRA()) people[k] = { ...look3(k, plan()[k]), start: 'door', gone: true };
    life = CY.houseLife(house, people, { baby: 'baby' in L.look.cast });
  };
  const cells = body => { $('.stage').innerHTML = [...cast(), ...(body ? EXTRA() : []), ...PLACES].map(k => (PLACES.includes(k) ? `<div class="cx lvplace" data-k="${k}"><div class="pops"><div class="slot"></div></div></div>`
    : `<div class="cx${k === 'me' ? ' lead' : ''}" data-k="${k}">${body ? '<div class="body"></div>' : ''}<div class="fx"></div><div class="pops"><div class="slot"></div></div><div class="nm"></div></div>`)).join('') + '<div class="cx lvkey" data-k="key" hidden><div></div></div>'; };
  const build3 = mod => {
    cells(false); const c = $('canvas'); c.dataset.head = head; c.dataset.foot = foot;
    pic = mod.open(c, { plan: house, life, child: 'baby' in L.look.cast ? (L.look.cast.baby.age > 0.4 ? 'big' : 'small') : '', view: VIEWS.includes(cfg('story_camera')) ? cfg('story_camera') : 'top', onTap: tap, onHover: touchable, onStep: stride, onFrame: frame }); pic.deep = true; pic.pause(paused || held); views();
  };

  /* ---------- 2D 画面 ----------
     整套房子一张图。放得下就看全；窄屏上放大，跟着你走，拖动看别处 */
  const FIG = 52, SMALL = 38, CLOSE = 54;   /* const-ok 人有多宽：画布单位；看全时窄过这个像素就放大；放大后的像素 */
  const flat = () => {
    cells(true); const F = CY.iso.frame(house), room = $('.lvroom'), scene = $('.scene'), cam = { x: 0, y: 0, s: 1, wide: false, hand: 0 }, drawn = {}, doors = {}; let raf = 0, last = performance.now(), frozen = false, box = null, grip = null, sky = null, cutTo = true;
    const size = () => { const w = room.clientWidth, h = room.clientHeight; if (box && box.w === w && box.h === h && box.head === head && box.foot === foot) return; const fit = Math.min(w / F.vw, (h - foot - head) / F.vh); box = { w, h, foot, head }; cam.wide = fit * FIG < SMALL; cam.s = cam.wide ? CLOSE / FIG : fit; scene.style.width = F.vw * cam.s + 'px'; scene.style.height = F.vh * cam.s + 'px'; room.style.setProperty('--fig', (FIG * cam.s / (w * 0.08)).toFixed(4)); room.classList.toggle('pan', cam.wide); cutTo = true; };   /* const-ok 样式里人宽 8cqw */
    const span = (v, view, all) => (all <= view ? (view - all) / 2 : Math.max(view - all, Math.min(0, v)));
    const look = dt => { const [mx, my] = here('me'), h = box.h - box.foot - box.head; cam.hand = Math.max(0, cam.hand - dt); if (!cam.hand || cutTo) { const k = cutTo ? 1 : 1 - Math.exp(-3 * dt); cam.x += (span(box.w / 2 - mx * cam.s, box.w, F.vw * cam.s) - cam.x) * k; cam.y += (box.head + span(h * 0.56 - my * cam.s, h, F.vh * cam.s) - cam.y) * k; cutTo = false; } scene.style.transform = `translate(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px)`; };   /* const-ok 镜头 */
    /* 一个人或一处地方在画布上的位置 */
    const here = k => {
      if (Array.isArray(k)) return F.at(k[0], k[2]); if (k === 'baby') { const b = life.baby, q = b.by && b.where === 'arms' ? [b.by.x + Math.sin(b.by.yaw) * 0.25, 0.55, b.by.z + Math.cos(b.by.yaw) * 0.25] : house.baby[b.where]; return F.at(q[0], q[2], q[1]); }
      const p = life.people[k]; if (p && !p.gone) { const [x, y, z, s] = life.place(p); return F.at(x, z, (p.seat && p.seat[1] < 0.3 && !p.lie && !p.step ? 0.28 : y) * s); } const a = house.anchors[k] || house.anchors.door; return F.at(a[0], a[2]);   /* const-ok 椅子的高 */
    };
    const paintOne = k => {
      const n = $(`.cx[data-k="${k}"]`), p = life.people[k]; if (!n || (p && p.gone)) return; const [, y] = here(k); n.style.setProperty('--z', Math.round(y + (p && p.lie ? 40 : 0)));
      const go = p ? life.paced(p) : 0, lie = !!p && p.lie && p.settle > 0.5, sit = !!p && !lie && !!p.seat && p.settle > 0.5 && !p.step, dir = !p || lie ? 'sw' : CY.world.dirOf(Math.sin(p.yaw), Math.cos(p.yaw)), pose = sit ? 'sit' : go > 0 ? '' : 'stand', sig = [dir, pose, lie, mood(k), CY.figure].join();
      if (go > 0) n._go = 4; else n._go = Math.max(0, (n._go || 0) - 1); const step = n._go > 0; if (drawn[k] !== sig && !(drawn[k] && step && !go)) { drawn[k] = sig; draw(k, dir, pose); n.classList.toggle('lying', lie); if (lie) { const [ux, uz] = [-Math.sin(p.yaw), -Math.cos(p.yaw)]; n.style.setProperty('--lie', Math.atan2((ux - uz) * 2, -(ux + uz)).toFixed(3) + 'rad'); } }   /* const-ok 停一两帧不算停 */
      n.classList.toggle('walking', step); if (step) n.style.setProperty('--wk', (-(p.gait / 1.2 % 1) * 0.44).toFixed(3) + 's');   /* const-ok 走 1.2 米是两步，样式里一轮 0.44 秒 */
    };
    const tick = () => {
      if (!pic || pic !== me) return; raf = requestAnimationFrame(tick); const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now; size();   /* const-ok 毫秒 */
      if (!frozen) { for (let q = dt; q > 1e-4; q -= 0.05) { stride(Math.min(q, 0.05)); life.step(Math.min(q, 0.05)); } }   /* const-ok 一步最多 0.05 秒 */
      for (const k of [...cast(), ...EXTRA()]) if (!frozen || !drawn[k]) paintOne(k);   /* 停着打开时也要先把人画出来 */
      for (const q of life.doors) { const o = Math.round(q.open * 20) / 20; if (doors[q.id] !== o) { doors[q.id] = o; const n = scene.querySelector(`[data-door="${q.id}"]`); if (n) n.setAttribute('points', CY.iso.leaf(house, q, o)); } }   /* const-ok 二十分之一 */
      look(dt); frame();
    };
    const down = ev => { if (cam.wide && !ev.target.closest('button')) grip = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, far: false }; }, drag = ev => { if (!grip || ev.pointerId !== grip.id) return; const dx = ev.clientX - grip.x, dy = ev.clientY - grip.y; if (!grip.far && Math.hypot(dx, dy) < 7) return; if (!grip.far) { grip.far = me.dragged = true; try { room.setPointerCapture(ev.pointerId); } catch { /* 模拟的指针 */ } } grip.x = ev.clientX; grip.y = ev.clientY; cam.x = span(cam.x + dx, box.w, F.vw * cam.s); cam.y = box.head + span(cam.y + dy - box.head, box.h - box.foot - box.head, F.vh * cam.s); cam.hand = 6; }, up = () => { grip = null; setTimeout(() => { me.dragged = false; }, 0); };   /* const-ok 像素；松手后停几秒再跟回来 */
    const ears = [['pointerdown', down], ['pointermove', drag], ['pointerup', up], ['pointercancel', up]]; for (const [n, f] of ears) room.addEventListener(n, f);
    const me = pic = {
      deep: false, dragged: false, heading: () => -Math.PI * 0.75, pause(on) { frozen = on; },
      at(k) { const [x, y] = here(k), X = cam.x + x * cam.s, Y = cam.y + y * cam.s; return { x: X, y: Y, off: X < 0 ? -1 : X > box.w ? 1 : 0 }; },
      light(hour) { const night = hour >= 20 || hour < 6, q = night ? 21 : hour >= 17 ? 18 : 12; if (sky === q) return; sky = q; scene.innerHTML = CY.iso.house(house, q, 'lvh'); for (const k in doors) delete doors[k]; room.style.setProperty('--tint', night ? 'rgba(40,45,100,.22)' : q === 18 ? 'rgba(255,150,80,.10)' : 'transparent'); },   /* const-ok 天色 */
      redraw() { for (const k in drawn) delete drawn[k]; },
      close() { cancelAnimationFrame(raf); for (const [n, f] of ears) room.removeEventListener(n, f); room.style.removeProperty('--fig'); },
    };
    me.pause(paused || held); size(); me.light(V.clock(L, r.t).hour); raf = requestAnimationFrame(tick);
  };
  /* 画一个人；--hd 是头顶离画框顶边有多远，气泡贴着头顶，和平常日子的算法一样 */
  const draw = (k, dir, pose) => {
    const n = $(`.cx[data-k="${k}"]`); n.querySelector('.body').innerHTML = CY.avatar(figure(k), dir, pose);
    const ims = [...n.querySelectorAll('.body image')].map(q => parseFloat(q.getAttribute('y'))).filter(v => !isNaN(v)), top = n.querySelector('.body svg[data-top]');
    n.style.setProperty('--hd', Math.max(0, (ims.length ? Math.min(...ims) : top ? +top.dataset.top : 0) / 130).toFixed(3));   /* const-ok 画框高度 */
  };
  const fx = (k, act) => { const n = $(`.cx[data-k="${k}"] .fx`); if (n) { n.innerHTML = U.fxMarkup(act, 'human'); clearTimeout(n._t); n._t = setTimeout(() => { n.innerHTML = ''; }, U.fxDuration); } };

  /* 房间铺满整页，别的都浮在它上面：最上一排是返回和快慢；左边是钟、第几天和排着的事；左下是一叠条，精力、心情和各样需求，挨着下面每个人的头像和能做的事。level.js 把每页都有的那排按钮挪进 .lvhud */
  const html = l => { const deep = want3d(l); return `<div class="lvframe${deep ? ' d3' : ''}">
    <div class="room iso hasscene lvroom${deep ? ' d3' : ''}">${deep ? `<canvas aria-hidden="true"></canvas><p class="lvload">${esc(t('loading'))}</p>` : ''}<div class="scene"></div><div class="stage"></div></div><div class="lvwho" role="dialog" hidden></div>
    <div class="lvover"><div class="lvhud"><div class="lvctl"><button data-a="auto" class="lvauto"></button><div class="lvstep lvspeed" role="group"></div>${deep ? '<div class="lvstep lvviews" role="group"></div>' : ''}</div></div>
      <div class="lvmid"><div class="lvside">${dial.html()}<div class="lvnext"><div class="lvwhen"></div>${list.html()}<div class="lvbooks"><button data-a="week" class="lvwk"></button><button data-a="pedia" class="lvpd"></button></div></div></div>
        <div class="lvsay2"><p class="lvaway" role="status" hidden></p></div>
        <div class="lvright"><p class="lvkeys"></p></div></div></div>
    <button data-a="pause" class="lvplay" hidden></button><div class="lvfeed" role="log" aria-live="polite"></div><div class="lvdock"><div class="lvmeters" role="group"></div><div class="lvacts"></div></div><div class="lvcardbox" aria-live="assertive"></div></div><div class="lvsheet lvweekbox" hidden></div>`; };
  /* 浮在上下两头的东西盖住多少，房子就在剩下的地方摆正。手机上左边一栏也算在上头 */
  let head = 0, foot = 0;
  const room_for = () => {
    /* 电脑上左边一栏只能伸到那叠条的上面；太挤时收起提示和约的日子，清单自己滚 */
    { const n = $('.lvnext'), v = small() ? '' : Math.floor($('.lvmeters').getBoundingClientRect().top - n.getBoundingClientRect().top - 8) + 'px'; if (n._room !== v) { n._room = v; n.style.maxHeight = v; n.classList.toggle('tight', !!v && parseFloat(v) < 230); } }   /* const-ok 像素 */
    const STEP = 8, box = $('.lvroom').getBoundingClientRect(), top = $(small() ? '.lvmid' : '.lvhud').getBoundingClientRect().bottom - box.top, low = box.bottom - $(small() ? '.lvdock' : '.lvacts').getBoundingClientRect().top, up = v => Math.ceil(v / STEP) * STEP; if (up(top) === head && up(low) === foot) return;   /* const-ok 像素，差一点点不动 */
    head = up(top); foot = up(low); $('.lvframe').style.setProperty('--head', head + 'px'); $('.lvframe').style.setProperty('--foot', foot + 'px'); const c = $('canvas'); if (c) { c.dataset.head = head; c.dataset.foot = foot; }
  };

  /* 不随时间变的几处字，换语言时重写 */
  const labels = () => { for (const [s, k] of [['.lvviews', 'level.view'], ['.lvspeed', 'set.story_speed'], ['.lvqueue', 'level.queue'], ['.lvmeters', 'level.bars']]) if ($(s)) $(s).setAttribute('aria-label', CY.t(k)); const w = t('keys'); put($('.lvkeys'), w === 'level.keys' ? '' : esc(w)); put($('.lvwk'), `🗓️ ${esc(t('wk_open'))}`); put($('.lvpd'), `📖 ${esc(t('pedia'))}`); };
  /* 快慢：各档的倍数在 YAML 里，选了哪档写进设置 */
  const auto = () => CY.ini.bool(G.cfg, 'ui', 'story_auto');
  const speeds = () => { put($('.lvauto'), esc(t('auto'))); $('.lvauto').setAttribute('aria-pressed', auto()); $('.lvauto').title = t('auto_note'); const all = V.speeds(), at = all.indexOf(V.speedKey()), now = CY.t('story_speed.' + all[at]), word = t(paused ? 'go_on' : 'pause'), go = (n, s) => { const k = all[at + n], name = k ? CY.t('story_speed.' + k) : ''; return `<button class="lvarrow" data-a="pace,${n}"${k ? '' : ' disabled'} aria-label="${esc(CY.t('set.story_speed'))} ${esc(name)}" title="${k ? esc(name + ' · ' + V.pace(L, k)) : ''}">${s}</button>`; };
    put($('.lvspeed'), `${go(-1, '‹')}<button data-a="pause" class="lvpause" aria-pressed="${paused}" aria-label="${esc(word)} · ${esc(now)}" title="${esc(`${word} · ${t('space')} · ${now}`)}"><i aria-hidden="true">${paused ? '▶' : '⏸'}</i> <b>${U.lvTimes(all[at])}</b></button>${go(1, '›')}`); };   /* 像播放器：中间停和走，两边换快慢 */

  /* 气泡：每人头上只留最急的一件，其余收成数字；几个人同时喊，最急的展开成话，会叠住它的收成小标，点了一样过去 */
  /* 夜里停着的：你起来就办得成的照样看得见；对方睡着的、办不成的收起来等天亮，点 TA 还是能叫醒 */
  const hushed = o => V.stands(L, r, o) === 'night' && (CY.levelDay.abed(L, r, V.cardOf(L, o.act, o.who)) || !V.canOrder(L, r, o.act, o.id)), standing = o => esc(t(V.stands(L, r, o) === 'night' ? 'stand_night' : 'stand_meal'));
  /* 家务归谁，或者谁正做着 */
  const whose = o => esc(o.by ? t('chore_doing', { name: CY.levelWays.name(L, o.by) }) : t('chore_own', { name: CY.levelWays.name(L, o.owner) }));
  const bubbles = () => {
    const taken = [r.cur, ...r.q].filter(Boolean).map(c => c.item), by = {};
    for (const o of r.open) { if (hushed(o) || (r.cur && r.cur.item === o.id)) continue; let k = where(o.job || o.act); if (!$(`.cx[data-k="${k}"]`)) k = ['cook', 'home'].includes(k) ? 'home' : 'me'; (by[k] = by[k] || []).push(o); }
    const all = [...host.querySelectorAll('.cx:not(.lvkey)')].filter(n => n.querySelector('.slot')).map(n => { const list = (by[n.dataset.k] || []).sort((a, b) => a.until - b.until), o = list.find(q => !taken.includes(q.id)) || list[0]; return { n, list, o, going: !!o && taken.includes(o.id), wait: !!o && !!V.stands(L, r, o) }; });
    const wide = small() ? 136 : 172, open = [], box = $('.lvroom').getBoundingClientRect();   /* const-ok 气泡的宽，像素 */
    for (const q of all.filter(a => a.o && !a.going).sort((a, b) => a.o.until - b.o.until)) {
      const c = pic.at(q.n.dataset.k), X = Math.max(wide / 2, Math.min(box.width - wide / 2, c.x)), Y = c.y;
      q.full = !q.wait && open.every(e => Math.abs(e[0] - X) > wide || Math.abs(e[1] - Y) > 120); if (q.full) open.push([X, Y]);   /* const-ok 气泡加人的高，像素 */
    }
    const at = CY.levelDay.beside(L, r);
    for (const { n, list, o, going, full, wait } of all) {
      const by_ = !!o && !going && o.kind === 'wish' && !o.far && o.p === at;   /* 你就坐在 TA 旁边 */
      const h = !o ? '' : `<button class="bubble ${going ? 'chip' : full ? 'lvcall ' + o.kind : 'chip lvcall ' + o.kind}${wait ? ' wait' : ''}${by_ ? ' near' : ''}" data-a="call,${o.id}" aria-label="${line(o)}${C.is(o) ? ' · ' + whose(o) : ''}${wait ? ' · ' + standing(o) : ''}"${wait ? ` title="${standing(o)}"` : ''}>${going ? '…' : !full ? `${o.kind === 'surprise' ? sur(o.s).icon : ['care', 'ill', 'meal', 'bring', 'chore'].includes(o.kind) ? icon(o.job || o.act) : o.kind === 'task' ? ICON.event : '💬'}<span class="cd"></span>` : `${['surprise', 'care', 'ill', 'meal', 'bring', 'chore'].includes(o.kind) ? icon(o.job || o.act) + ' ' : ''}${line(o)}${list.length > 1 ? ` <span class="mute">+${list.length - 1}</span>` : ''} <small class="bt">${C.is(o) ? (o.by ? '🙌 ' : '') + whose(o) + (o.by ? '' : ' · ⏱ ' + esc(U.lasts(V.hours(L, r, o.act, o)))) : by_ ? '👆 ' + esc(t('near_tap')) : '⏱ ' + esc(U.lasts(V.hours(L, r, o.act, o)))}</small><span class="cd"></span>`}</button>`;
      if (put(n.querySelector('.slot'), h)) n.classList.toggle('talk', !!o);
      const cd = n.querySelector('.cd'); if (cd) { const q = V.leftOf(L, r, o); cd.style.width = q.part * 100 + '%'; const halt = !!V.stands(L, r, o); cd.dataset.tone = halt ? 'wait' : q.tone; n.classList.toggle('lvlate', !halt && q.tone === 'late'); } else n.classList.remove('lvlate');   /* const-ok 百分比 */
    }
    if (host.querySelector('.bubble')) { for (const b of host.querySelectorAll('.cx .bubble')) b.style.translate = ''; U.fitBubbles($('.lvroom'), 4); spread(); }   /* const-ok 贴边留一点空 */
  };
  /* 压回框里以后仍叠着的再让一次：展开的话先占位，小标往旁边最近的空处挪 */
  const spread = () => {
    const box = $('.lvroom').getBoundingClientRect(), gap = 3, dialAt = $('.lvside').getBoundingClientRect(), seen = [...(dialAt.bottom > box.top + gap ? [dialAt] : []), ...(small() ? [] : [$('.lvmeters').getBoundingClientRect()])];   /* const-ok 像素；钟和左下那叠条盖在屋子上，气泡让开 */
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const by = (a, x, y) => ({ left: a.left + x, right: a.right + x, top: a.top + y, bottom: a.bottom + y });
    const bs = [...host.querySelectorAll('.cx .bubble')].sort((a, b) => a.classList.contains('chip') - b.classList.contains('chip'));
    for (const b of bs) {
      const a = b.getBoundingClientRect(); let to = a;
      if (seen.some(q => hit(a, q))) {
        const xs = [0], ys = [0];
        for (const q of seen) { xs.push(q.right + gap - a.left, q.left - gap - a.right); ys.push(q.bottom + gap - a.top, q.top - gap - a.bottom); }
        const free = xs.flatMap(x => ys.map(y => [x, y])).sort((m, n) => Math.hypot(...m) - Math.hypot(...n))
          .find(([x, y]) => { const c = by(a, x, y); return c.left >= box.left && c.right <= box.right && c.top >= box.top && c.bottom <= box.bottom && !seen.some(q => hit(c, q)); });
        if (free) { b.style.translate = free[0] + 'px ' + free[1] + 'px'; to = by(a, ...free); }
      }
      seen.push(to);
    }
  };
  /* 你头上写着正在做什么、做了多少 */
  const doing = () => { const c = r.cur; if (!c) return ''; const p = Math.round((CY.levelInfant.part(r) ?? V.doneOf(L, c, r.t)) * 100); const v = V.paceOf(L, r); return `<span class="lvdoing"><span class="qi">${icon(c.job || c.act)}</span><span>${label(c.act, c)} ${p}%${v < T().ramp_show ? ` · ${esc(t('ramp', { n: pct(v) }))}` : ''}</span><i><b style="width:${p}%"></b></i></span>`; };   /* const-ok 百分比 */
  /* 每人两条线，身体和心情；身体是精力和健康里低的那样。满是好，见底这一章就失败，三处画的都是它：头上、头像下、点开的小卡里 */
  const low = v => v <= T().hot, pct = v => Math.round(v * 100) + '%';   /* const-ok 百分比 */
  const lines = k => (V.barsOf(L, r, k) || []).map((v, i) => ({ v, q: i ? 'mind' : 'body' }));
  const bars = k => lines(k).map(({ v, q }) => `<div class="bar wb-${q}${low(v) ? ' low' : ''}"><i style="width:${pct(v)}"></i></div>`).join('');
  /* 有班上的大人，工作这周做了几成：从空往上涨，满了是好 */
  const jobOf = k => CY.levelWork.part(L, r, k), jobName = k => t(CY.levelWork.lesson(L, k) ? 'study_bar' : 'work_bar'), owes = k => { const n = CY.levelWork.backlog(L, r, k); return n < T().owes ? t('work_full') : t('owes_h', { n: n.toFixed(1) }); }, job = k => { const v = jobOf(k); return v === null ? '' : `<div class="bar wb-work${v >= 1 ? ' full' : ''}" title="${esc(jobName(k))} ${pct(v)}"><i style="width:${pct(v)}"></i></div>`; };
  const names = z => {
    for (const k of cast()) {
      const n = $(`.cx[data-k="${k}"] .nm`), known = k === 'me' || k in L.people; if (!known) { put(n, `<b>${nameOf(k)}</b>${bars(k)}`); continue; }
      const now = k === 'me' ? r.s.me : r.s.people[k], to = k === 'me' ? z.state.me : z.state.people[k], word = to > now ? 'closer' : to < now ? 'away' : 'same';
      put(n, `<b>${nameOf(k)}</b> <span class="lvto ${to > now ? 'up' : to < now ? 'down' : ''}" title="${k === 'me' ? '' : esc(t(word, { name: V.text(L, `people.${k}.name`) }))}">${to > now ? '↑' : to < now ? '↓' : '·'}</span>${bars(k)}${k === 'me' ? doing() : ''}`); n.half = pic.deep ? n.offsetWidth / 2 : 0;
    }
  };
  /* 左下那一叠条，都往左减少：满是好，见底就失败。快见底的变红，写出还剩多少 */
  const tone = v => (low(v) ? 'hot' : v <= T().fair ? 'fair' : 'fine');
  const gauge = (cls, name, v, say, inner, word) => `<div class="lvmeter ${cls} ${tone(v)}"><span class="mn">${name}</span><span class="mb" role="img" aria-label="${name}${esc(t('comma') + say)}">${inner}</span>${word ? `<span class="mt">${esc(word)}</span>` : ''}</div>`;
  const sleepy = () => (r.body && Number.isFinite(r.body.out.restore) ? r.body.out.restore : 1);   /* 睡进去几成 */
  const mine2 = () => {
    const [p, m] = V.barsOf(L, r, 'me'), slow = V.slow(r) - 1, word = r.out && !r.out.text ? t('worn') : CY.levelDay.asleep(L, r) ? (sleepy() < T().ramp_show ? t('sleep_ramp', { n: pct(sleepy()) }) : '') : W.hungry(r) ? t('pep_hungry', { n: pct(slow) }) : V.tired(r) || CY.levelFatigue.drowsy(r) ? t(V.clock(L, r.t).fast && !V.clock(L, r.t).away ? 'pep_night' : V.tired(r) ? 'pep_low' : 'pep_drowsy', { n: pct(slow) }) : r.body && r.body.out.groggy >= 1 - T().ramp_show ? t('groggy', { n: pct(r.body.out.groggy) }) : pct(slow) !== '0%' ? t(CY.levelFatigue.weak(r) > slow / 2 ? 'pep_weak' : 'pep_slow', { n: pct(slow) }) : low(p) ? t('body_0') : '';
    return gauge('lvpep', `💪 ${esc(t('body'))}`, p, pct(p), `<i><b style="width:${pct(p)}"></b></i>`, word) + gauge('lvpep lvmood', `💜 ${esc(t('mind'))}`, m, pct(m), `<i><b style="width:${pct(m)}"></b></i>`, low(m) ? t('mood_low') : '') + (w => (w === null ? '' : `<div class="lvmeter lvpep lvjob"><span class="mn">${CY.levelWork.lesson(L, 'me') ? '📝' : '💼'} ${esc(jobName('me'))}</span><span class="mb" role="img" aria-label="${esc(jobName('me'))} ${pct(w)}"><i><b style="width:${pct(w)}"></b></i></span><span class="mt">${esc(owes('me'))}</span></div>`))(jobOf('me'));
  };
  /* 锅里还够几顿，画在做饭那张卡上。它见底不算失败，只是要做饭了 */
  const pot = () => { const most = W.doc().meals.most, n = Math.min(most, Math.floor(r.well.pot)); return `<span class="lvpot" role="img" aria-label="${esc(t('pot_left', { n }))}" title="${esc(t('pot_left', { n }))}">${Array.from({ length: most }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; };
  const frail = () => { const a = W.weak(L, r); return a.length ? `<div class="lvmeter lvweak hot"><span class="mn">⚠ ${a.map(nameOf).join(' · ')}</span><span class="mt">${esc(t(a.every(k => W.frail(r, k)) ? 'lack_mend' : 'lack_weak'))}</span></div>` : ''; };
  /* 一个人几样病只占一条，按离医院最近的那样算。读数在他的小卡里，全家只有一样病时上面也写 */
  const whoOf = m => L.ills.find(o => o.key === m).who, worst = m => L.ills.filter(o => o.who === whoOf(m)).map(o => o.key).sort((a, b) => r.meters[b] - r.meters[a])[0];
  const reads = k => Q.readouts(L, r).filter(q => !k || q.x.who === k).map(q => `<div class="lvmeter lvread rd-${q.tone}${q.v === null ? ' none' : ''}"><span class="mn">${Q.doc().list[q.x.id].icon} ${esc(Q.text(L, q.at + 'label', q.x))}</span><b>${q.v === null ? esc(t('ill_unread')) : `${q.v.toFixed(q.decimals)} ${esc(q.unit)}`}</b>${q.v === null ? '' : `<em>${esc(Q.text(L, `${q.at}bands.${q.band}.word`, q.x))}</em>`}</div>`).join('');
  /* 小卡里只写他得了什么，点开是百科里那一页 */
  const ails = k => (L.ills || []).filter(o => o.who === k).map(o => { return `<p class="lvail">${U.levelPedia.link('ill:' + o.id, Q.text(L, `list.${o.id}.name`, o))}</p>`; }).join('');
  /* 需求：能漏几份就几格，漏一份从右边少一截，刚少的那一截闪一下 */
  const meters = z => {
    const now = performance.now(); let rang = false;
    put($('.lvmeters'), mine2() + V.showing(L, r).filter(m => L.meters[m].type !== 'risk' || worst(m) === m).map(m => {
      const q = V.risk(L, r, m, z), n = Math.max(0, q.limit - q.n), old = last[m]; if (old && n < old.n) Object.assign(old, { from: old.n, up: now }); if (old && q.hot && !old.hot) rang = true;
      const o = last[m] = Object.assign(old || {}, { n, hot: q.hot }), up = o.up && now - o.up < 600, who = q.type === 'risk' && whoOf(m), name = who ? `${nameOf(who)} ${L.ills.filter(o => o.who === who).map(o => o.def.icon).join('')}` : esc(V.good(L, m)), cut = (v, i) => Math.max(0, Math.min(1, v - i)) * 100;   /* const-ok 毫秒，百分比 */
      const word = !q.hot ? '' : q.type === 'risk' ? (o => Q.text(L, `list.${o.id}.sign`, o))(L.ills.find(o => o.key === m)) : q.type === 'streak' ? t('left_streak') : m === (L.infant || {}).meter && CY.levelInfant.on(L, r) ? t('baby_low') : t(q.type === 'debt' ? 'left_debt' : 'left_count', { n: q.left, m: Math.ceil(r.meters[m] / V.part(L, m)) });
      return gauge(q.type + (up ? ' up' : ''), name, q.hot ? 0 : n / q.limit, `${U.lvNum(n)} / ${q.limit}`, Array.from({ length: q.limit }, (_, i) => `<i><b style="width:${cut(n, i)}%"></b>${up && cut(o.from, i) > cut(n, i) ? `<u style="left:${cut(n, i)}%;width:${cut(o.from, i) - cut(n, i)}%"></u>` : ''}</i>`).join(''), word);
    }).join('') + frail() + (L.ills && L.ills.length === 1 ? reads() : ''));
    if (rang) { const f = $('.lvframe'); f.classList.remove('ring'); void f.offsetWidth; f.classList.add('ring'); }
  };
  /* 攒着没做的有几件 */
  const owed = a => Object.keys(L.meters).filter(m => L.meters[m].from === a && L.meters[m].type === 'debt').reduce((s, m) => s + Math.ceil(r.meters[m] / V.part(L, m)), 0);
  const portrait = k => U.face(U.lookOf(L, k), mood(k));
  const small = () => window.innerWidth <= 480;   /* const-ok 与样式里的窄屏一致 */
  const icon = a => (C.job(a) ? C.job(a).icon : a[0] === '!' ? sur(a.slice(1)).icon : W.bringTo(a) ? '🍚' : careOf(a) ? careOf(a).icon : V.isPhone(L, a) ? ICON.call : ICON[a] || (a in L.look.cast ? portrait(a) : '🤝'));
  const dial = U.levelClock({ $, put, label, run: () => ({ L, r }) });
  const list = U.levelQueue({ $, put, icon, label, run: () => ({ L, r }), ready: () => !!host && !loading && !held, note: s => note(s), act: (a, args) => U.levelRoom.act(a, args) });
  /* 家务是一张卡，点开是做饭、洗碗、洗衣、打扫、晾衣，其余都在人的卡里：工作和歇着在你自己的，孩子的事在孩子的，电话在打电话的那个人的 */
  const HOUSE = V.HOUSE, houses = () => Object.keys(L.acts).filter(a => V.cardOf(L, a) === HOUSE), cooks = () => { const a = W.cook(L); return a in L.acts && V.cardOf(L, a) === HOUSE ? a : null; };
  const mine = k => Object.keys(L.acts).filter(a => a !== k && !V.isPhone(L, a) && !Q.needOf(L, a) && V.cardOf(L, a) === k);
  const callsOf = k => r.open.filter(o => !hushed(o) && !o.by && o.act[0] !== '!' && V.cardOf(L, o.act, o.who) === k).sort((p, q) => p.until - q.until);
  /* 急需的：有人在喊、有账要补的是彩色，带件数；其余灰色，也能点，点了就算自己安排的 */
  const actions = () => {
    const own = mine('me'), who = k => k in L.look.cast || far(k), acts = Object.keys(L.acts);
    const cards = [...cast(), ...V.contacts(L).filter(far), ...(houses().length ? [HOUSE] : []), ...acts.filter(a => !who(a) && a !== HOUSE && !V.isPhone(L, a) && V.cardOf(L, a) === a)];
    put($('.lvacts'), cards.map(a => {
      const home = a === HOUSE, opens = who(a) || home, pan = home ? cooks() : null, calls = callsOf(a), debts = home ? houses().filter(q => !C.on(L, r) || q !== HOUSE) : a === 'me' ? own : [a], n = calls.length + debts.reduce((s, m) => s + owed(m), 0), left = calls[0] && { ...V.leftOf(L, r, calls[0]), ...(V.stands(L, r, calls[0]) ? { tone: '' } : {}) };
      const lit = n || (a === 'me' && (V.tired(r) || CY.levelFatigue.drowsy(r))) || (pan && r.well.pot < 1 && !W.why(L, r, pan)), name = who(a) ? nameOf(a) : home ? esc(t('act_home')) : label(a);
      return `<button class="rcard ${lit ? 'calling' : 'calm'}${who(a) ? ' who' : ''}${left && left.tone ? ' ' + left.tone : ''}" data-a="${opens ? 'who' : 'act'},${a}" title="${name}"${opens ? ` aria-expanded="${open === a}"` : V.canOrder(L, r, a) ? '' : ' disabled'}><span class="av">${who(a) ? portrait(a) : home ? '🏠' : icon(a)}</span><span class="rn">${name}</span>${who(a) ? bars(a) + job(a) : home ? (pan ? pot() : '') : `<span class="rt">⏱ ${esc(U.lasts(V.hours(L, r, a)))}</span>`}${n ? `<b class="lvn">${n}</b>` : ''}${left ? '<span class="cd"></span>' : ''}</button>`; }).join(''));
    for (const b of $('.lvacts').querySelectorAll('.rcard .cd')) { const o = callsOf(b.parentNode.dataset.a.split(',')[1])[0]; if (o) { const q = V.leftOf(L, r, o); b.style.width = q.part * 100 + '%'; b.dataset.tone = V.stands(L, r, o) ? 'wait' : q.tone; } }   /* const-ok 百分比 */
    for (const b of $('.lvacts').querySelectorAll('.rcard[data-a^="act,"]')) b.style.setProperty('--warm', V.warmth(L, r, b.dataset.a.slice(4)) * 100 + '%');   /* const-ok 去掉 act, 四个字；百分比 */
  };
  const helps = () => { const H = L.help, by = (o, sign) => Object.keys(o || {}).map(m => `${V.text(L, `meters.${m}.name`)} ${sign}${t('amount', { n: o[m], unit: V.text(L, `meters.${m}.unit`) })}`); return [...by(H.sup, '−'), ...by(H.add, '+'), ...(H.cover ? [U.lasts(H.cover.hours)] : []), t(H.once ? 'help_once' : 'help_week')].join(' · '); };
  /* 点开一个人：现在怎么样，缺什么，能为他做什么。有人在喊的排在前面，带着还剩多久 */
  /* 空着的在做什么；出门的去做什么、几点回来 */
  const atWhat = k => { const q = k === 'me' || !(k in L.look.cast) ? null : D.doing(L, r, k); return !q ? '' : q.talk ? `<p>${esc(t('pt.talk', { name: CY.levelWays.name(L, q.talk) }))}</p>` : q.trip ? `<p>${esc(t('ot.' + q.trip.why, { at: U.oclock(q.trip.until % 24, 12) }))}</p>` : q.pastime ? `<p>${esc(t('pt.' + q.pastime))}</p>` : ''; };   /* const-ok 一天 24 小时，五分钟一格 */
  /* 身体里的两样：精力和健康；你自己的还写精力少在哪：累和困一份，没吃饭一份 */
  const inside = k => { const b = V.bodyOf(r, k); return b && b.energy !== undefined ? `<p class="mute">${esc(t('body_parts', { a: pct(b.energy), b: pct(b.health) }))}</p>` : ''; };
  const missing = () => { const q = CY.levelFatigue.parts(r); return q && pct(q.hungry) !== '0%' ? `<p>${esc(t('pep_parts', { a: pct(q.tired), b: pct(q.hungry) }))}</p>` : ''; };
  const hands = () => !!r.cur && !r.cur.sure && !r.cur.fetch;   /* 手上有一件放得下的：点别的会打断它，也可以选做完再去 */
  const person = () => {
    const n = $('.lvwho'); if (!n) return; const k = open; if (!k || !(r.well.p[k] || far(k) || (k === HOUSE && houses().length))) { if (!n.hidden) { n.hidden = true; put(n, ''); } open = null; return; }
    const p = r.well.p[k], out = far(k) || V.isOut(L, k, V.clock(L, r.t)) || CY.levelTrips.out(r, k), taken = [r.cur, ...r.q].filter(Boolean), calls = callsOf(k).filter(o => !taken.some(c => c.item === o.id)), rows = [];
    for (const o of calls) rows.push(`<button class="lvdo calling" data-a="call,${o.id}"><span class="qi">${icon(o.job || o.act)}</span><span>${line(o)}<small>${label(o.act, o)}${C.is(o) ? ' · ' + whose(o) : ''} · ⏱ ${esc(U.lasts(V.hours(L, r, o.act, o)))}${V.stands(L, r, o) ? ' · ' + standing(o) : ''}</small></span><span class="cd"></span></button>${hands() ? `<button class="lvlater" data-a="later,${o.id}">${esc(t('later'))}</button>` : ''}`);
    const house = k === HOUSE, more = house ? houses().filter(a => a !== HOUSE || !C.on(L, r)).sort((a, b) => (b === cooks()) - (a === cooks())) : [k, ...mine(k)];
    for (const a of more) { if (!(a in L.acts) || (!house && L.care && L.care[a] && !V.canOrder(L, r, a)) || calls.some(o => o.act === a)) continue; const gone = out && a === k, no = gone || !V.canOrder(L, r, a), n = owed(a), why = gone ? t('not_home') : no && V.tooLate(L, r, a) ? t('over_hint') : a === k && CY.levelWays.desk(L, k, V.clock(L, r.t)) ? t('at_desk') : W.bringTo(a) && r.well.pot < 1 ? t('pot_none') : taken.some(c => c.act === a) ? t('on_list') : a === W.cook(L) && W.why(L, r, a) ? t('cook_wait', { name: V.text(L, 'acts.' + W.why(L, r, a)) }) : ''; rows.push(`<button class="lvdo" data-a="act,${a}"${no ? ' disabled' : ''}><span class="qi">${a === k ? '💬' : W.bringTo(a) ? '🍚' : icon(a)}</span><span>${a === k ? esc(t('be_with')) : label(a)}<small>⏱ ${esc(U.lasts(V.hours(L, r, a)))}${a === k ? ` · ${esc(t('mind'))} ↑` : W.bringTo(a) ? ` · ${esc(t('body'))} ↑` : ''}${why ? ` · ${esc(why)}` : ''}</small>${house && a === cooks() ? pot() : ''}</span>${n ? `<b class="lvn">${n}</b>` : ''}</button>${!no && hands() && !(r.cur.act === a && !r.cur.item) ? `<button class="lvlater" data-a="wait,${a}">${esc(t('later'))}</button>` : ''}`); }
    /* 家务里别人正做着的，和眼下没攒着的 */
    if (house && C.on(L, r)) {
      for (const o of r.open.filter(o => C.is(o) && o.by)) rows.push(`<button class="lvdo" disabled><span class="qi">${icon(o.job)}</span><span>${label(o.act, o)}<small>${whose(o)}</small></span></button>`);
      const none = Object.keys(C.doc().jobs).filter(j => !r.open.some(o => C.is(o) && o.job === j)); if (none.length) rows.push(`<p class="mute">${esc(t('chore_none', { jobs: new Intl.ListFormat(CY.i18n.lang, { type: 'conjunction' }).format(none.map(j => t('job.' + j))) }))}</p>`);
    }
    /* 不在跟前的人，打个电话 */
    if (out && V.contacts(L).includes(k) && !calls.some(o => o.who === k)) { const a = L.phone.act; rows.push(`<button class="lvdo" data-a="phone,${k}"${V.canOrder(L, r, a, null, k) ? '' : ' disabled'}><span class="qi">${ICON.call}</span><span>${label(a, { who: k })}<small>⏱ ${esc(U.lasts(V.hours(L, r, a)))} · ${esc(t('mind'))} ↑</small></span></button>`); }
    /* 开口求助：是一次性的一步，写明马上换来什么，和平常叫人不一样 */
    if (k === 'me' && L.help && r.w >= (L.help.from || 0)) rows.push(`<button class="lvdo help" data-a="ask"${V.canHelp(L, r) ? '' : ' disabled'}><span class="qi">🙋</span><span>${x('help.label')}<small>${esc(helps())}</small></span></button>`);
    if (k === 'me') rows.push(`<div class="lvdef"><small>${esc(t('idle_h'))}</small><div class="lvidle" role="group" aria-label="${esc(t('idle_h'))}">${U.lvIdle(L, icon)}</div></div>`);
    const title = house ? esc(t('act_home')) : nameOf(k), did = jobOf(k); n.setAttribute('aria-label', title); const was = n.hidden; n.hidden = false;
    put(n, `<div class="lvwh"><b>${title}</b><button class="lvx" data-a="who," aria-label="${esc(t('shut'))}">×</button></div>${atWhat(k)}${!p || (ails(k) && W.lack(L, r, k) === 'fine') ? '' : `<p>${esc(t('lack_' + W.lack(L, r, k)))}</p>`}${p ? inside(k) : ''}${k === 'me' ? missing() : ''}${ails(k)}${L.ills ? reads(k) : ''}${(p ? lines(k) : []).map(({ v, q }) => `<div class="lvwb"><span>${esc(t(q))}</span><div class="bar wb-${q}${low(v) ? ' low' : ''}"><i style="width:${pct(v)}"></i></div><em>${esc(t(`${q === 'mind' ? q : 'body'}_${low(v) ? 0 : v <= T().fair || (q === 'body' && W.frail(r, k)) ? 1 : 2}`))}</em></div>`).join('')}${p && did !== null ? `<div class="lvwb"><span>${esc(jobName(k))}</span>${job(k)}<em>${esc(owes(k))}</em></div>` : ''}<div class="lvdos">${rows.join('')}</div>`);   /* const-ok 百分比 */
    n.querySelectorAll('.lvdo.calling').forEach((b, i) => { const q = V.leftOf(L, r, calls[i]), cd = b.querySelector('.cd'); cd.style.width = q.part * 100 + '%'; cd.dataset.tone = V.stands(L, r, calls[i]) ? 'wait' : q.tone; });   /* const-ok 百分比 */
    if (was) { const b = n.querySelector('.lvdo:not(:disabled)'); if (b) b.focus({ preventScroll: true }); if (pic) place($('.lvroom').getBoundingClientRect()); }
  };
  const card = () => {
    const c = r.card, box = $('.lvcardbox'); let h = '';
    if (c) {
      const q = c.kind === 'event' ? `weeks.${r.w}.events.${c.i}.` : '', e = c.kind === 'event' ? L.weeks[r.w].events[c.i] : null;
      const text = c.kind === 'night' ? `<b>${ICON.night} ${x('night_name')}</b>` : c.kind === 'guest' ? `<b>${ICON.guest} ${x('guest.come')}</b><p class="mute">${esc(V.guestText(L, 'name'))} · ${esc(V.guestText(L, 'era'))}<br>${esc(t('guest_note'))}</p>` : `${e.name ? `<b>${x(q + 'name')}</b> ` : ''}${x(q + 'note')}`;
      const word = k => (c.kind === 'night' ? x(`nights.${k}.label`) : c.kind === 'guest' ? (k === 'none' ? esc(t('guest_none')) : nameOf(k)) : e.opts[+k].act && !e.opts[+k].label ? label(e.opts[+k].act) : x(`${q}opts.${k}.label`));
      h = `<div class="lvask"><div>${text}</div><div class="lvopts">${V.options(L, r).map(o => `<button data-a="pick,${o.k}"${o.off ? ' disabled' : ''}>${word(o.k)}</button>`).join('')}</div><span class="cd"></span></div>`;
    }
    put(box, h); const cd = box.querySelector('.cd'); if (cd) cd.style.width = Math.max(0, (c.until - r.t) / c.life) * 100 + '%';   /* const-ok 百分比 */
  };
  const clock = () => {
    const c = V.clock(L, r.t), hr = c.hour, days = 7;   /* const-ok 一周七天 */
    put($('.lvwhen'), `<b>${esc(t('day_n', { n: c.day + 1 }))}</b> ${esc(U.lvDay(c.day))}${L.weeks.length > 1 ? ` · ${esc(t('week_n', { n: r.w + 1 }))}` : ''}${c.fast ? ' ⏩' : ''}<span class="dots" aria-hidden="true">${Array.from({ length: days }, (_, i) => `<i class="${i < c.day ? 'past' : i === c.day ? 'on' : ''}"></i>`).join('')}</span>`);
    { const [a, b] = U.skyAt(hr), n = $('.lvroom'), sky = `linear-gradient(${a}, ${b})`; if (n._sky !== sky) { n._sky = sky; n.style.background = sky; } }
    if (!pic.deep) pic.light(hr);
    $('.lvplay').hidden = !paused; put($('.lvplay'), `<i aria-hidden="true">▶</i><span><b>${esc(t('go_on'))} <kbd>${esc(t('space'))}</kbd></b><small>${esc(t('paused'))}</small></span>`); $('.lvframe').classList.toggle('halt', paused);
    if (pic.deep && !!pic.gone !== !!c.away) { pic.gone = !!c.away; const v = c.away ? 'top' : CY.game.cfg.ui.story_camera || 'top'; if (pic.view !== v) pic.setView(v); views(); }   /* 人出了门，跟着 TA 就只剩空墙：先从上面看家里，回来再换回去 */
    $('.lvaway').hidden = !c.away; if (c.away) put($('.lvaway'), `${L.look.cast.me.age < CY.levelWays.doc().grown ? '🎒' : '💼'} ${esc(t('me_out', { at: U.oclock(L.away[1]) }))}`);
  };
  /* 新发生的事：谁走到谁身边，出什么声音，记哪一行 */
  /* 点了却没有马上做的，当场说一句等到几时；这周做不成的也说 */
  const ask = (f, later) => { if (paused) nudge(); const n = r.uid, was = r.cur, ok = f(); if (later) return; if (!ok) return note(esc(t('over_hint')), true); const c = r.cur === was && r.q.find(q => q.k > n); if (c) { const z = V.forecast(L, r).find(q => q.k === c.k); note(`${label(c.act, c)} · ${esc(V.waits(L, r, c) ? t('wait_meal') : U.oclock(V.clock(L, z.start).hour))}`); } };
  /* 停着的时候点了事：排得上，可是时间没在走，让正中那个键闪一下 */
  const nudge = () => { const n = $('.lvplay'); n.classList.remove('nudge'); void n.offsetWidth; n.classList.add('nudge'); };
  const note = (s, warn) => { notes.unshift(`<p${warn ? ' class="lvwarn"' : ''}>${s}</p>`); notes.length = Math.min(notes.length, 4); };   /* const-ok 只留几行 */
  /* 做完当场看得见：谁的心或肚子好了多少 */
  const gain = e => { const n = e.who && $(`.cx[data-k="${e.who}"] .pops`); if (!n) return; const pct1 = v => Math.round(v * 100), list = [[pct1(e.mind), 'mind', '♥'], [pct1(e.food), 'body', '🍚']].filter(q => q[0] > 0); if (!list.length) return; const b = document.createElement('span'); b.className = 'lvgain'; b.innerHTML = list.map(q => `<i class="wt-${q[1]}">${q[2]} +${q[0]}</i>`).join(' '); n.appendChild(b); setTimeout(() => b.remove(), 2200); };   /* const-ok 百分比，毫秒 */
  const NEWS = {
    call: () => CY.sound.sfx('ask'), card: () => CY.sound.sfx('event'), more: e => { note(x(`meters.${e.m}.ask.${e.line}`)); CY.sound.sfx('ask'); },
    slept: () => note('🤫 ' + esc(t('baby_down'))),
    paused: e => note(esc(t('put_by', { name: V.text(L, 'acts.' + e.act) }))), woke: e => note('☀️ ' + esc(t(e.times ? 'woke_up' : 'woke', { h: U.lvNum(e.hours), n: e.times }))), skipped: () => note('🍲 ' + esc(t('ate_late')), true), atecold: () => {},
    bump: e => note(t('bumped', { name: label(e.act) })), warm: e => { if (V.data.said.warm) return; V.data.said.warm = true; note(t('warm', { name: label(e.act) })); },
    worse: e => { note(esc(t('more', { name: V.text(L, `meters.${e.m}.name`), amount: t('amount', { n: Math.floor(r.meters[e.m]), unit: V.text(L, `meters.${e.m}.unit`) }) })), true); CY.sound.sfx('event'); },
    late: e => { note('⏰ ' + label(e.act), true); CY.sound.sfx('event'); }, cover: e => { spell[e.who] = { id: 'v' + e.n, act: DO3[e.act] || e.act, until: performance.now() + 2600 }; if (cast().includes(e.who)) fx(e.who, FX[e.act] || (C.job(e.act) ? 'clean' : 'hand')); if (e.item) note(`${icon(e.act)} ${esc(t('chore_by', { name: CY.levelWays.name(L, e.who), job: V.text(L, 'acts.' + e.act) }))}`); },
    chore: e => { note(`${icon(e.job)} ${x('acts.' + e.job)} · ${esc(t('chore_own', { name: CY.levelWays.name(L, e.owner) }))}`); CY.sound.sfx('ask'); }, chored: e => { if (cast().includes(e.who)) fx(e.who, 'clean'); },
    slip: e => { const a = L.meters[e.m].from; if (a in L.look.cast) note(esc(t('missed', { name: V.text(L, `acts.${a}`) }))); },
    worked: e => { const full = e.part >= 1; if (e.who === 'me' || full) note(esc(t((CY.levelWork.lesson(L, e.who) ? 'studied' : 'worked') + (full ? '_full' : ''), { name: CY.levelWays.name(L, e.who), n: pct(e.part) }))); },
    missed: e => { note(esc(t(e.near ? 'missed_near' : 'missed', { name: V.text(L, `people.${e.p}.name`) }))); }, passed: e => { if (sur(e.s).miss) note(esc(t('passed'))); }, silent: () => note(esc(t('silent')), true),
    botch: e => { note('💫 ' + t('botch', { name: label(e.act) }), true); CY.sound.sfx('event'); },
    worn: () => { note(esc(t('worn')), true); CY.sound.sfx('event'); }, badnight: () => note('🌙 ' + esc(t('badnight'))),
    lost: e => { note(x(e.text), true); }, help: e => { note(x('help.label')); const P = plan(); if (P.help_act) spell[L.help.who || 'help'] = { id: 'h' + e.n, act: P.help_act, until: performance.now() + 9000 }; },   /* const-ok 毫秒 */
    done: e => { const k = where(e.act), who = cast().includes(k) ? k : 'me'; fx(who, W.bringTo(e.act) ? 'feed' : FX[e.act] || 'hand'); gain(e); CY.sound.sfx('done'); },
    meal: e => { if (e.hot) { for (const k of e.here) if (cast().includes(k)) fx(k, 'feed'); } else { note('🍲 ' + esc(t('ate_cold')), true); } },
    sent: e => { note('🍲 ' + esc(t('food_sent', { name: CY.levelWays.name(L, e.who) }))); spell[e.who] = { id: 's' + e.n, act: 'cook', until: performance.now() + 6000 }; CY.sound.sfx('done'); },
    net: e => { note(x(`net.${e.i}.say`)); spell[e.from] = { id: 'n' + e.n, act: e.to ? 'with' : (plan().net || {})[e.i] || 'home', face: e.to, until: performance.now() + 5000 }; if (e.to) near[e.to] = performance.now() + 5000;   /* const-ok 毫秒 */
      fx(e.to || e.from, 'hand'); CY.sound.sfx('done'); },
  };
  const news = () => { for (const e of r.log) if (e.n > seen) { seen = e.n; if (NEWS[e.kind]) NEWS[e.kind](e); } put($('.lvfeed'), notes.join('')); };
  const paint = () => { const z = V.settle(L, r); clock(); news(); speeds(); names(z); meters(z); bubbles(); card(); person(); actions(); dial.paint(); list.paint(); room_for(); list.more(); sync(); hint(); };
  const keep = () => { if (r && !r.over) V.keep(L, r); };
  /* 走到了才算开始：人还在路上，这件事不往前走，钟也放慢，别的人照常。出门的，出了大门才算。电话拿起来就是，不用走 */
  let trip = { k: 0, s: 0 };
  const walking = dt => {
    const c = r.cur, A = T().arrive, me = life && life.people.me; if (!c || c.there || r.card) return false; if (trip.k !== c.k) { trip = { k: c.k, s: 0 }; return true; }
    trip.s += dt; const out = D.outside(L, c), far_ = me && !me.gone && (out || me.path.length > 0 || !!me.wait || !me.arrived); if (!me || V.isPhone(L, c.act) || !far_ || trip.s >= A.wait) { V.there(r); return false; } return true;
  };
  const beat = () => {
    const now = performance.now(), was = prev; let dt = Math.min(1, (now - prev) / 1000) * V.speed() * (open && !(r && r.card) ? T().slow : 1); prev = now;   /* const-ok 毫秒 */
    if (paused || held || loading || look) return;
    const late = walking(Math.min(1, (now - was) / 1000)); if (late) dt *= T().arrive.slow;   /* const-ok 毫秒 */
    for (; dt > 0 && !r.over; dt -= STEP) { if (auto() && !open) V.auto(L, r); if (late) V.onWay(L, r, Math.min(STEP, dt)); V.tick(L, r, Math.min(STEP, dt)); }   /* 点开着谁就先不替你动 */
    if (r.over) { const f = doneCb, w = r; U.levelRoom.stop(true); return f(w); }
    paint();
    if (r.t - kept > T().save) { kept = r.t; keep(); }
  };
  /* 一周日历盖在屋子上，开着的时候时间停着 */
  const week = on => {
    const n = $('.lvweekbox'), was = n.hidden, y = n.firstElementChild ? n.firstElementChild.scrollTop : 0, on_ = document.activeElement && n.contains(document.activeElement) ? document.activeElement.dataset.a : null; if (on && was) U.lifeWeek.open(V.clock(L, r.t).day); n.hidden = !on; look = on; prev = performance.now(); if (pic) pic.pause(paused || held || on); $('.lvframe').inert = on;
    if (!on) { n.innerHTML = ''; $('.lvwk').focus({ preventScroll: true }); return; }
    n.innerHTML = `<div class="lvpaper" role="dialog" aria-modal="true" aria-labelledby="wkh"><button class="lvx" data-a="week,0" aria-label="${esc(t('shut'))}">×</button>${U.lifeWeek.html({ L, log: r.day.log, ate: r.day.ate, slept: r.day.slept, end: V.abs(L, r.t) })}</div>`; n.firstElementChild.scrollTop = y; const b = on_ && n.querySelector(`[data-a="${on_}"]`) || n.querySelector('[aria-pressed=true]'); if (b) b.focus({ preventScroll: true });
  };
  const pause = on => { paused = on; prev = performance.now(); if (loading) return; held3.clear(); if (pic) pic.pause(on || held); paint(); if (on) keep(); };

  U.levelRoom = {
    html,
    start(body, level, run, hold, done) {
      host = body; L = level; r = run; doneCb = done; paused = hold; notes = []; last = {}; open = null; list.wire(); seen = r.uid; kept = r.t; prev = performance.now();
      home = {}; spell = {}; near = {}; idle = 0; look = false; move_in(); timer = setInterval(beat, STEP * 1000);   /* const-ok 毫秒 */
      const begin = () => { loading = false; prev = performance.now(); labels(); paint(); if (paused) { life.snap(); if (pic.set) pic.set(); const mine = pic; setTimeout(() => { if (host && pic === mine && paused) paint(); }, 200); } keep(); }/* const-ok 毫秒，人摆好了，话再贴着人放一遍 */, plain = () => { if (pic) pic.close(); pic = null; for (const s of ['.lvframe', '.lvroom']) $(s).classList.remove('d3'); for (const s of ['canvas', '.lvload', '.lvviews']) if ($(s)) $(s).remove(); flat(); begin(); };
      if (!want3d(L)) return plain();
      loading = true; const mine = body.firstElementChild; load3d().then(mod => { if (host !== body || body.firstElementChild !== mine) return; build3(mod); $('.lvload').remove(); begin(); }).catch(e => { console.warn('3D', e); if (host === body && body.firstElementChild === mine) plain(); });   /* 画不了 3D 就画 2D */
    },
    /* 开头页就先把 3D 取来，开始时不用等 */
    warm(level) { if (want3d(level)) load3d().catch(() => {}); },
    turn(n = 1) { if (pic && pic.deep && !V.clock(L, r.t).away) U.levelRoom.act('view', [VIEWS[(VIEWS.indexOf(pic.view) + n + VIEWS.length) % VIEWS.length]]); },   /* 下一个视角 */
    /* 对话框盖在上面时停住，和玩家自己按的停一下各管各的 */
    hold(on) { held = on; if (!host) return; held3.clear(); prev = performance.now(); if (pic) pic.pause(paused || on); if (on && !loading) keep(); },
    /* 设置里改了一项：换画面要重新搭房间，其余只重画，这一周都接着原来的 */
    refresh(k) {
      if (!host) return; const deep = $('.lvframe').classList.contains('d3');
      if (k === 'story_view' && want3d(L) !== deep) { const [body, level, run, stopped, done, said] = [host, L, r, paused, doneCb, notes]; U.levelRoom.stop(); const top = body.querySelector('.lvtop'); body.innerHTML = html(level); if (top) body.querySelector('.lvhud').append(top); U.levelRoom.start(body, level, run, stopped, done); notes = said; return; }
      if (loading) return; if (k === 'language') { notes = []; labels(); if (pic.deep) views(); }
      if (k === 'figure' && !pic.deep) pic.redraw();
      paint();
    },
    stop(over) { if (!host) return; clearInterval(timer); list.stop(); held3.clear(); if (pic) pic.close(); pic = null; if (!over && !loading) keep(); loading = false; host = r = null; },
    act(a, args) {
      if (!host) return;
      if (a === 'view') { if (pic && pic.deep) { pic.setView(args[0]); setCfg('story_camera', args[0]); views(); } return; }
      if (a === 'auto') { setCfg('story_auto', String(!auto())); return speeds(); }
      if (a === 'turn') return U.levelRoom.turn(+args[0]);
      if (a === 'pace') { const all = V.speeds(), k = all[all.indexOf(V.speedKey()) + +args[0]]; if (k) setCfg('story_speed', k); return speeds(); }
      if (a === 'speed') { setCfg('story_speed', args[0]); return speeds(); }
      if (loading || held) return;
      if (a === 'def') { V.setDef(L, args[0]); return paint(); }
      if (a === 'pause') return pause(!paused);
      if (a === 'week') return week(args[0] !== '0'); if (U.lifeWeek.act(a, args)) return week(true);
      if (a === 'who') {
        open = args[0] && open !== args[0] ? args[0] : null;
        if (open && open !== 'me' && (r.well.p[open] || far(open))) CY.sound?.dialogue(L.id + ':' + open);
        return paint();
      }
      if (a === 'call' || a === 'act' || a === 'phone' || a === 'later' || a === 'wait') open = null;
      if (a === 'call' || a === 'later') { const o = r.open.find(q => q.id === +args[0]); if (o) ask(() => V.order(L, r, o.act, o.id, null, null, a === 'later'), a === 'later'); }
      else if (a === 'act') ask(() => V.order(L, r, args[0]));
      else if (a === 'wait') V.order(L, r, args[0], null, null, null, true);
      else if (a === 'phone') ask(() => V.order(L, r, L.phone.act, null, null, args[0]));
      else if (list.act(a, args)) { /* 排着的那一列自己做了 */ }
      else if (a === 'pick') V.choose(L, r, args[0]);
      else if (a === 'ask') V.askHelp(L, r);
      paint();
    },
    esc: () => !!host && ((!$('.lvweekbox').hidden && (week(false), true)) || list.esc() || (!!open && (open = null, paint(), true))),
    /* 故事里此刻是不是夜里，没在过日子时是 null；音乐跟着它换弹法 */
    night: () => (host && r ? V.nightAt(L, V.abs(L, r.t)) : null),
    /* 开头页也用同一种图标 */
    icon: (l, a) => ICON[a] || (a in l.look.cast ? U.face(U.lookOf(l, a)) : '🤝'),   /* const-ok 表情 */
    /* 点家人的身子、头上的名字也算去找他 */
    tap(ev) { if (!host || !pic) return; { const n = pic.deep && !held && ev.target.closest('.lvroom .cx[data-k] .nm'); if (n) tap({ who: n.parentElement.dataset.k }); } if (pic.deep || pic.dragged || held || ev.target.closest('button')) return; const n = ev.target.closest('.lvroom .cx[data-k]'), q = ev.target.closest('.scene [data-at]'); if (n) tap({ who: n.dataset.k }); else if (q) tap({ at: q.dataset.at }); },
  };
  document.addEventListener('visibilitychange', () => { if (host && document.hidden && !paused) pause(true); });
})(globalThis.CY = globalThis.CY || {});
