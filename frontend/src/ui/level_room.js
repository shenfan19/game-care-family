/* 故事关里时间在走的那一页：和平常日子一样的房间，家人头上冒出话，点了你就过去。
   规则全在 src/core/level.js，这里每 0.1 秒推一次时间、按 r 画图，把点按交回去。 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const STEP = 0.1, ZONE = 'living';
  /* 房间里的位置，格子坐标：家人待着的地方，做各样事的地方 */
  const SPOTS = [[1.0, 7.3], [2.6, 5.0], [6.9, 6.6], [0.9, 5.4], [5.7, 5.4], [3.2, 7.6]];
  const PLACE = { home: [7.2, 5.6], cook: [6.6, 5.5], work: [4.9, 6.2], study: [4.9, 6.2], rest: [2.7, 6.0], self: [2.2, 7.2], play: [2.2, 7.2], door: [7.3, 7.5], lead: [5.1, 7.4] };
  const ICON = { home: '🧺', cook: '🍳', work: '💼', study: '📚', rest: '🛋️', self: '🌿', play: '⚽', baby: '🍼', night: '🌙', guest: '🚪', event: '❗', run: '🏥', pack: '🧳', ask: '🙋' };
  const FX = { home: 'clean', cook: 'feed', rest: 'soothe', self: 'medicine', play: 'play', baby: 'feed', ask: 'water', nappy: 'clean', soothe: 'soothe', pill: 'water', wound: 'medicine', meal: 'feed', wash: 'clean' };
  let d3 = null, loading = false, home = {}, spell = {}, near = {}, idle = 0, lazing = null;   /* 3D 画面；家人待在哪；谁正临时做什么 */
  let host = null, L = null, r = null, timer = null, prev = 0, paused = false, held = false, seen = 0, kept = 0, moved = 0, doneCb = null, pos = {}, notes = [], last = {};

  const x = p => esc(V.text(L, p));
  const T = () => V.rules().live;
  const sur = id => V.rules().surprises.find(q => q.id === id);
  const $ = s => host.querySelector(s);
  /* 屋里有谁：你、家人，还有不会自己走动的宝宝或老人 */
  const cast = () => Object.keys(L.look.cast);
  const figure = (k, l = L, m = mood(k)) => { const c = l.look.cast[k], look = l.look; return { species: { id: 'human' }, state: { mood: m }, person: { id: 'lv-' + l.id + '-' + k, age: c.age, pronoun: c.pronoun, appearance: { hair_color: c.hair, hair_style: c.pronoun === 'she' ? (c.age >= 60 ? 'bun' : 'long') : 'short', cloth: k === 'me' ? look.me : look.people[k] || '#a9b7c4' } } }; };   /* const-ok 造型 */
  const mood = k => { const c = V.rules().scale; return k === 'me' ? r.s.me / c.max : k in r.s.people ? r.s.people[k] / c.max : 0.6; };   /* const-ok 表情 */
  const nameOf = k => (k === 'me' ? esc(t('you')) : x(k in L.people ? `people.${k}.name` : `acts.${k}`));
  const label = act => (act[0] === '!' ? esc(t('sur.' + act.slice(1))) : x('acts.' + act));
  const line = o => (o.kind === 'care' ? x(`care.${o.act}.ask.${o.line}`) : o.kind === 'task' ? x(`meters.${o.m}.ask.${o.line}`) : o.kind === 'wish' ? x(`people.${o.p}.ask.${o.line}`) : esc(t('sur.' + o.s)));
  /* 一声喊画在谁头上：人就在人头上，家务在做家务的地方，突发的小事在门口 */
  const careOf = act => (L.care || {})[act];
  const where = act => (act[0] === '!' ? 'door' : careOf(act) ? careOf(act).on : act in L.look.cast ? act : act in PLACE ? act : 'lead');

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
  /* ---------- 3D 画面 ----------
     src/world3d/room.js 只管画，这里告诉它谁在做什么、几点了；气泡、名字、任务卡和 2D 用同一套 */
  const VIEWS = ['top', 'third', 'first'], VIEW_ICON = { top: '🏠', third: '🚶', first: '👁️' };
  const cfg = k => CY.ini.get(G.cfg, 'ui', k), setCfg = (k, v) => { G.cfg.ui = G.cfg.ui || {}; G.cfg.ui[k] = v; G.saveCfg(); };
  const want3d = l => !!l.look.d3 && cfg('story_view') !== '2d' && typeof WebGL2RenderingContext !== 'undefined' && location.protocol !== 'file:';
  const load3d = () => import(new URL('src/world3d/room.js?v=' + CY.meta.version, document.baseURI).href);
  const DO3 = { meal: 'cook', wash: 'home' };   /* 其余的动作名和 3D 里一样 */
  /* 每关的屋子、谁平时待在哪、谁白天出门、怎样陪，都在关卡的 look.d3 里 */
  const plan = () => L.look.d3, kin = () => cast().filter(k => k !== 'me' && k !== 'baby');
  const pick = (list, n) => list[n % list.length];
  const look3 = (k, c = L.look.cast[k]) => ({ age: c.age, she: c.pronoun === 'she', hair: c.hair, top: c.top || (k === 'me' ? L.look.me : L.look.people[k] || '#a9b7c4'), apron: c.apron, skin: c.skin, bottom: c.bottom, hairStyle: c.style, wear: c.wear, belly: c.belly, start: k === 'me' ? 'lead' : (plan().home[k] || ['door'])[0] });   /* const-ok 造型 */
  /* 白天上班上学的不在家；喊了你，或你去找他，就在家 */
  const isOut = (k, c) => V.isOut(L, k, c);
  const sync3 = () => {
    const P = plan(), c = V.clock(L, r.t), night = c.fast && !c.away, asleep = night && !r.cur && !r.open.some(o => !L.care || o.kind === 'care'), tasks = {}, now = performance.now(), here = [], cur = r.cur, lazy = V.idling(L, r);
    const on = cur ? careOf(cur.act) ? careOf(cur.act).on : cur.act : null, withWho = cur && !careOf(cur.act) && kin().includes(cur.act) ? cur.act : null, way = withWho ? pick((P.with || {})[withWho] || ['sit'], Math.round(cur.from)) : null;
    const work = act => (act[0] === '!' ? 'door' : P.do && P.do[act] ? pick(P.do[act], cur ? Math.round(cur.from) : c.day) : DO3[act] || act);
    if (r.out) tasks.me = { id: 'out', act: 'rest' };
    else if (cur) { tasks.me = { id: 'c' + cur.from, act: withWho ? (way === 'walk' ? 'escort' : 'with') : work(cur.act), hurry: true, face: on === 'baby' || kin().includes(on) ? on : null }; idle = now; }
    else if (asleep) tasks.me = { id: 'night' + c.day, act: P.night.me };
    else if (lazy) { const who = kin().includes(lazy), gone = who && isOut(lazy, c); tasks.me = { id: 'lazy' + lazy + c.day + gone, act: gone ? 'sofa' : who ? 'with' : work(lazy), face: who && !gone ? lazy : null }; idle = 0; }
    else if (now - idle > 1300) { const call = [...r.open].sort((a, b) => a.until - b.until).map(o => where(o.act)).find(k => k === 'baby' || kin().includes(k)); tasks.me = { id: 'idle' + idle, act: 'lead', face: call || null }; }   /* const-ok 毫秒，刚做完先站一会儿；有人喊就站起来看过去 */
    if (!c.away || cur) here.push('me');
    for (const k of kin()) {
      const s = spell[k], called = r.open.some(o => where(o.act) === k) || on === k, busy = s && s.until > now; if (called || busy) near[k] = now + 5000; if (!isOut(k, c) || near[k] > now) here.push(k); else continue;   /* const-ok 毫秒，说完话再出门 */
      const spot = called && P.called && P.called[k] || home[k] || P.home[k][0];
      if (withWho === k && way !== 'sit') tasks[k] = { id: 'w' + cur.from, act: { walk: 'stroll', play: 'play', teach: 'study' }[way], hurry: way !== 'walk' };
      else if (busy && !called) tasks[k] = { id: s.id, act: s.act, hurry: true, face: s.face };
      else if (night) tasks[k] = called ? { id: 'up', act: (P.called || {})[k] || P.home[k][0] } : { id: 'sleep', act: P.night[k] };
      else tasks[k] = { id: 'at' + spot, act: spot, face: on === k ? 'me' : null };
    }
    const s = spell.help, cover = r.cover && r.cover.some(q => V.abs(L, r.t) < q.until);
    if (P.help && (cover || s && s.until > now)) { here.push('help'); tasks.help = s && s.until > now ? { id: s.id, act: s.act, hurry: true } : night ? { id: 'hs', act: 'doze' } : { id: 'ht', act: 'table' }; }
    if (P.guest && (r.card && r.card.kind === 'guest' || spell.guest && spell.guest.until > now)) { here.push('guest'); if (r.card && r.card.kind === 'guest') { spell.guest = { until: now + 25000 }; tasks.guest = { id: 'g0', act: 'enter' }; } else tasks.guest = { id: 'g1', act: r.host in L.people && here.includes(r.host) ? 'with' : 'table', face: r.host }; }   /* const-ok 毫秒，来客坐一会儿再走 */
    const low = q => (q <= 2 ? -0.6 : 0), moods = { me: low(r.s.me) }; for (const k in L.people) moods[k] = low(r.s.people[k]);   /* const-ok 表情 */
    d3.sync({ hour: c.hour % 24, dark: asleep, crying: r.open.some(o => where(o.act) === 'baby'), meBusy: !!cur || asleep || !!r.out || c.away, meFace: tasks.me ? tasks.me.face : null, tasks, moods, here });   /* const-ok 一天 24 小时 */
  };
  const frame3 = () => {
    if (!host || !d3) return;
    for (const n of host.querySelectorAll('.cx')) { const p = d3.at(n.dataset.k), c = $('canvas'), low = c.clientHeight - (+c.dataset.foot) - 12; if (p.y > low) p.y = low; if (!p.off) p.off = p.x < 46 ? -1 : p.x > c.clientWidth - 46 ? 1 : 0; n.classList.toggle('away', d3.gone(n.dataset.k)); n.style.left = p.x.toFixed(1) + 'px'; n.style.top = p.y.toFixed(1) + 'px'; const s = p.off ? (p.off < 0 ? 'left' : 'right') : ''; if (n.dataset.off !== s) n.dataset.off = s; const nm = n.querySelector('.nm'), half = nm && nm.half || 0; if (half) nm.style.marginLeft = (Math.max(half + 4, Math.min(c.clientWidth - half - 4, p.x)) - p.x).toFixed(1) + 'px'; }   /* const-ok 名牌不出框 */
    /* 镜头转得快时，气泡每一帧都压回框里 */
    const box = $('.lvroom').getBoundingClientRect(), gap = 4, out = [...host.querySelectorAll('.cx .bubble')].map(b => { const q = b.getBoundingClientRect(); return [b, Math.max(box.left + gap - q.left, 0) || Math.min(box.right - gap - q.right, 0), Math.max(box.top + gap - q.top, 0) || Math.min(box.bottom - gap - q.bottom, 0)]; });   /* const-ok 像素 */
    for (const [b, dx, dy] of out) if (Math.abs(dx) > 1 || Math.abs(dy) > 1) { const [x, y] = (b.style.translate || '0 0').split(' ').map(v => parseFloat(v) || 0); b.style.translate = `${x + dx}px ${(y || 0) + dy}px`; }
  };
  /* 点了人或东西：有人在喊就去应，没人喊就是自己想去 */
  const tap3 = ({ who, at: spot }) => {
    if (!host || paused) return; const k = who || (plan().beds || {})[spot] || spot, taken = [r.cur, ...r.q].filter(Boolean).map(c => c.item);
    const o = r.open.filter(q => !taken.includes(q.id) && (where(q.act) === k || (k === 'home' && where(q.act) === 'cook'))).sort((a, b) => a.until - b.until)[0];
    if (o) U.levelRoom.act('call', [o.id]); else if (k !== 'me' && k in L.acts && !careOf(k)) U.levelRoom.act('act', [k]);
  };
  const views = () => put($('.lvviews'), VIEWS.map(v => `<button data-a="view,${v}" aria-pressed="${d3.view === v}" title="${esc(t('view_' + v))}">${VIEW_ICON[v]} <span>${esc(t('view_' + v))}</span></button>`).join(''));
  const build3 = mod => {
    const people = Object.fromEntries(['me', ...kin()].map(k => [k, look3(k)])); for (const k of ['help', 'guest']) if (plan()[k]) people[k] = { ...look3(k, plan()[k]), start: 'door', gone: true };
    $('.stage').innerHTML = [...cast(), 'home', 'cook', 'work', 'door'].map(k => (k in L.look.cast
      ? `<div class="cx${k === 'me' ? ' lead' : ''}" data-k="${k}"><div class="fx"></div><div class="pops"><div class="slot"></div></div><div class="nm"></div></div>` : `<div class="cx lvplace" data-k="${k}"><div class="pops"><div class="slot"></div></div></div>`)).join('');
    pos = Object.fromEntries(cast().map(k => [k, [0, 0]])); const c = $('canvas'); c.dataset.foot = small() ? 0 : 134;   /* const-ok 像素，被任务卡和时间轴盖住的一条 */
    d3 = mod.open(c, { cast: people, plan: plan().room, baby: 'baby' in L.look.cast && (L.look.cast.baby.age > 0.4 ? 'big' : 'small'), view: VIEWS.includes(cfg('story_camera')) ? cfg('story_camera') : 'top', onTap: tap3, onFrame: frame3 }); d3.pause(paused || held); views();
  };
  const at = (n, g) => { const W = CY.world, q = W.project('home', g[0], g[1]); n.style.left = q.x / W.vw('home') * 100 + '%'; n.style.top = q.y / W.vh('home') * 100 + '%'; n.style.setProperty('--z', Math.round(q.y)); };   /* const-ok 百分比 */
  const move = (k, g) => {
    if (d3) return; const n = $(`.cx[data-k="${k}"]`), old = pos[k]; if (!n) return;
    if (old && Math.abs(old[0] - g[0]) + Math.abs(old[1] - g[1]) < 0.05) return;   /* const-ok 几乎没动 */
    pos[k] = g; at(n, g);
    const dir = old ? CY.world.dirOf(g[0] - old[0], g[1] - old[1]) : '';
    draw(k, dir || 'sw', dir ? '' : 'stand');
    if (!dir) return;
    n.classList.add('walking'); clearTimeout(n._w); n._w = setTimeout(() => { if (!host) return; n.classList.remove('walking'); face(k); }, 1100);   /* const-ok 与样式里走路的时长一致 */
  };
  /* 画一个人；--hd 是头顶离画框顶边有多远，气泡贴着头顶，和平常日子的算法一样 */
  const draw = (k, dir, pose) => {
    if (d3) return; const n = $(`.cx[data-k="${k}"]`); if (!n) return; n.querySelector('.body').innerHTML = CY.avatar(figure(k), dir, pose);
    const ims = [...n.querySelectorAll('.body image')].map(q => parseFloat(q.getAttribute('y'))).filter(v => !isNaN(v)), top = n.querySelector('.body svg[data-top]');
    n.style.setProperty('--hd', Math.max(0, (ims.length ? Math.min(...ims) : top ? +top.dataset.top : 0) / 130).toFixed(3));   /* const-ok 画框高度 */
  };
  const face = k => draw(k, k.length % 2 ? 'se' : 'sw', k === 'me' && ['rest', 'work', 'study'].includes(r.cur ? r.cur.act : lazing) ? 'sit' : 'stand');   /* const-ok 左右各一半 */
  /* 站到他左边或右边，屏幕上错开一个身位，不出房间 */
  const beside = g => (g[0] + 0.75 <= 7.6 && g[1] - 0.65 >= 4.9 ? [g[0] + 0.75, g[1] - 0.65] : [Math.max(0.7, g[0] - 0.75), Math.min(7.7, g[1] + 0.65)]);   /* const-ok 房间坐标 */
  const fx = (k, act) => { const n = $(`.cx[data-k="${k}"] .fx`); if (n) { n.innerHTML = U.fxMarkup(act, 'human'); clearTimeout(n._t); n._t = setTimeout(() => { n.innerHTML = ''; }, U.fxDuration); } };

  /* 全在一个画框里：上面是时间和红线，中间是房间，下面是能做的事，最底下是时间轴 */
  const html = l => { const deep = want3d(l); return `<div class="lvframe${deep ? ' d3' : ''}"><div class="lvhead"><b class="lvwhen"></b><div class="lvday"><i></i></div><div class="lvspeed" role="group"></div><button data-a="pause" class="lvpause"></button></div>
    <div class="lvmeters"></div>
    <div class="room iso hasscene lvroom${deep ? ' d3' : ''}">${deep ? `<canvas aria-hidden="true"></canvas><p class="lvload">${esc(t('loading'))}</p><div class="lvviews" role="group"></div>` : ''}<div class="scene"></div><div class="stage"></div><div class="lvstop" hidden><button class="primary" data-a="pause"></button></div></div>
    <div class="lvdock"><div class="lvacts"></div></div><div class="lvcardbox" aria-live="assertive"></div>${axis.html()}</div>
    <div class="lvfeed" role="log" aria-live="polite"></div>`; };

  /* 不随时间变的几处字，换语言时重写 */
  const labels = () => { for (const [s, k] of [['.lvviews', 'level.view'], ['.lvspeed', 'set.story_speed'], ['.lvtl', 'level.axis']]) if ($(s)) $(s).setAttribute('aria-label', CY.t(k)); };
  /* 快慢：各档的倍数在 YAML 里，选了哪档写进设置 */
  const speeds = () => put($('.lvspeed'), V.speeds().map(k => { const name = CY.t('story_speed.' + k); return `<button data-a="speed,${k}" aria-pressed="${k === V.speedKey()}" aria-label="${esc(name)}" title="${esc(name + ' · ' + V.pace(L, k))}"><b>${V.speed(k)}×</b> <span>${esc(name)}</span></button>`; }).join(''));

  const build = () => {
    const W = CY.world, room = $('.lvroom'), f = U.camFrame(ZONE);
    room.style.aspectRatio = W.vw('home') + ' / ' + W.vh('home'); room.style.setProperty('--zoom', f.s.toFixed(3));   /* const-ok 小数位 */
    for (const s of ['.scene', '.stage']) $(s).style.transform = `scale(${f.s}) translate(${-f.x * 100}%, ${-f.y * 100}%)`;   /* const-ok 百分比 */
    $('.stage').innerHTML = [...cast(), 'home', 'work', 'door'].map(k => (k in L.look.cast
      ? `<div class="cx${k === 'me' ? ' lead' : ''}" data-k="${k}"><div class="body"></div><div class="fx"></div><div class="pops"><div class="slot"></div></div><div class="nm"></div></div>`
      : `<div class="cx lvplace" data-k="${k}"><div class="pops"><div class="slot"></div></div></div>`)).join('');
    pos = {};
    cast().forEach((k, i) => { if (k === 'me') move(k, PLACE.lead); else move(k, SPOTS[i - 1]); });
    for (const k of ['home', 'work', 'door']) at($(`.cx[data-k="${k}"]`), PLACE[k]);
  };

  /* 气泡：每人头上只留最急的一件，其余收成数字；几个人同时喊，最急的展开成话，会叠住它的收成小标，点了一样过去 */
  const bubbles = () => {
    const taken = [r.cur, ...r.q].filter(Boolean).map(c => c.item), by = {};
    for (const o of r.open) { let k = where(o.act); if (!$(`.cx[data-k="${k}"]`)) k = ['cook', 'home'].includes(k) ? 'home' : 'me'; (by[k] = by[k] || []).push(o); }
    const all = [...host.querySelectorAll('.cx')].map(n => { const list = (by[n.dataset.k] || []).sort((a, b) => a.until - b.until), o = list.find(q => !taken.includes(q.id)) || list[0]; return { n, list, o, going: !!o && taken.includes(o.id) }; });
    const wide = small() ? 136 : 172, open = [], W = CY.world, box = $('.lvroom').getBoundingClientRect(), zoom = U.camFrame(ZONE).s * box.width / W.vw('home');   /* const-ok 气泡的宽，像素 */
    for (const q of all.filter(a => a.o && !a.going).sort((a, b) => a.o.until - b.o.until)) {
      const g = pos[q.n.dataset.k] || PLACE[q.n.dataset.k], c = d3 ? d3.at(q.n.dataset.k) : W.project('home', g[0], g[1]), X = Math.max(wide / 2, Math.min(box.width - wide / 2, d3 ? c.x : c.x * zoom - U.camFrame(ZONE).x * W.vw('home') * zoom)), Y = d3 ? c.y : c.y * zoom;
      q.full = open.every(e => Math.abs(e[0] - X) > wide || Math.abs(e[1] - Y) > 120); if (q.full) open.push([X, Y]);   /* const-ok 气泡加人的高，像素 */
    }
    for (const { n, list, o, going, full } of all) {
      const h = !o ? '' : `<button class="bubble ${going ? 'chip' : full ? 'lvcall ' + o.kind : 'chip lvcall ' + o.kind}" data-a="call,${o.id}" aria-label="${line(o)}">${going ? '…' : !full ? `${o.kind === 'surprise' ? sur(o.s).icon : o.kind === 'care' ? icon(o.act) : o.kind === 'task' ? ICON.event : '💬'}<span class="cd"></span>` : `${o.kind === 'surprise' || o.kind === 'care' ? icon(o.act) + ' ' : ''}${line(o)}${list.length > 1 ? ` <span class="mute">+${list.length - 1}</span>` : ''}<span class="cd"></span>`}</button>`;
      if (put(n.querySelector('.slot'), h)) n.classList.toggle('talk', !!o);
      const cd = n.querySelector('.cd'); if (cd) { const p = Math.max(0, (o.until - r.t) / o.life); cd.style.width = p * 100 + '%'; n.classList.toggle('lvlate', p < 0.35); } else n.classList.remove('lvlate');   /* const-ok 剩三分之一变色 */
    }
    if (host.querySelector('.bubble')) { for (const b of host.querySelectorAll('.cx .bubble')) b.style.translate = ''; U.fitBubbles($('.lvroom'), 4); spread(); }   /* const-ok 贴边留一点空 */
  };
  /* 压回框里以后仍叠着的再让一次：展开的话先占位，小标往旁边最近的空处挪 */
  const spread = () => {
    const box = $('.lvroom').getBoundingClientRect(), gap = 3, seen = [];   /* const-ok 像素 */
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
  const names = z => {
    if (!d3) { const n = $('.cx[data-k=me]'), off = V.clock(L, r.t).away && !r.cur ? 'hidden' : ''; if (n.style.visibility !== off) n.style.visibility = off; }   /* 上学去了，不在屋里；3D 由 here 管 */
    for (const k of cast()) {
      const n = $(`.cx[data-k="${k}"] .nm`), known = k === 'me' || k in L.people; if (!known) { put(n, `<b>${nameOf(k)}</b>`); continue; }
      const now = k === 'me' ? r.s.me : r.s.people[k], to = k === 'me' ? z.state.me : z.state.people[k], word = to > now ? 'closer' : to < now ? 'away' : 'same';
      put(n, `<b>${nameOf(k)}</b> <span class="lvto ${to > now ? 'up' : to < now ? 'down' : ''}" title="${k === 'me' ? '' : esc(t(word, { name: V.text(L, `people.${k}.name`) }))}">${to > now ? '↑' : to < now ? '↓' : '·'}</span><div class="bar mood"><i style="width:${mood(k) * 100}%"></i></div>`); if (d3) n.half = n.offsetWidth / 2;
    }
  };
  /* 红线：上限几份就几格，按份连着填。平时不写数字，只剩最后一格时才写还能漏几次；刚涨的那一截闪一下 */
  const meters = z => {
    const now = performance.now(); let rang = false;
    put($('.lvmeters'), Object.keys(L.meters).map(m => {
      const q = V.risk(L, r, m, z), n = Math.min(q.limit, q.n), old = last[m]; if (old && n > old.n) Object.assign(old, { from: old.n, up: now }); if (old && q.hot && !old.hot) rang = true;
      const o = last[m] = Object.assign(old || {}, { n, hot: q.hot }), up = o.up && now - o.up < 600, name = x(`meters.${m}.name`), cut = (v, i) => Math.max(0, Math.min(1, v - i)) * 100;   /* const-ok 毫秒，百分比 */
      const word = !q.hot ? '' : q.type === 'streak' ? t('left_streak') : q.pay ? t('left_pay', { n: q.pay }) : t(q.type === 'debt' ? 'left_debt' : 'left_count', { n: q.left });
      return `<div class="lvmeter ${q.type}${q.hot ? ' hot' : ''}${up ? ' up' : ''}"><span class="mn">${q.hot ? '⚠ ' : ''}${name}</span><span class="mb" role="img" aria-label="${name}${esc(t('comma'))}${U.lvNum(n)} / ${q.limit}">${Array.from({ length: q.limit }, (_, i) => `<i><b style="width:${cut(n, i)}%"></b>${up && cut(n, i) > cut(o.from, i) ? `<u style="left:${cut(o.from, i)}%;width:${cut(n, i) - cut(o.from, i)}%"></u>` : ''}</i>`).join('')}${q.type === 'streak' ? `<em>${esc(t('week_unit'))}</em>` : ''}</span>${word ? `<span class="mt">${esc(word)}</span>` : ''}</div>`;
    }).join(''));
    if (rang) { const f = $('.lvframe'); f.classList.remove('ring'); void f.offsetWidth; f.classList.add('ring'); }
  };
  /* 攒着没做的有几件 */
  const owed = a => Object.keys(L.meters).filter(m => L.meters[m].from === a && L.meters[m].type === 'debt').reduce((s, m) => s + Math.ceil(r.meters[m] / V.part(L, m)), 0);
  /* 头像每画一次里面的编号都不同，同一张脸只画一次，不然每次比较都像是换了内容 */
  const faces = new Map(), portrait = k => { const id = [L.id, k, mood(k), CY.figure].join('/'); if (!faces.has(id)) faces.set(id, CY.avatar(figure(k))); return faces.get(id); };
  const small = () => window.innerWidth <= 480;   /* const-ok 与样式里的窄屏一致 */
  const icon = a => (a[0] === '!' ? sur(a.slice(1)).icon : careOf(a) ? careOf(a).icon : ICON[a] || (a in L.look.cast ? portrait(a) : '🤝'));
  const axis = U.levelLine({ $, put, icon, label, small, run: () => ({ L, r }), ready: () => !!host && !loading && !held, act: (a, args) => U.levelRoom.act(a, args) });
  /* 急需的：有人在喊、有账要补的是彩色，带件数；其余灰色，也能点，点了就算自己安排的 */
  const actions = () => {
    put($('.lvacts'), Object.keys(L.acts).map(a => { const n = r.open.filter(o => o.act === a).length + owed(a), who = a in L.look.cast; return `<button class="rcard ${n ? 'calling' : 'calm'}" data-a="act,${a}" title="${label(a)}"${V.canOrder(L, r, a) ? '' : ' disabled'}><span class="av">${icon(a)}</span><span class="rn">${label(a)}</span>${who ? `<span class="bar mood"><i style="width:${mood(a) * 100}%"></i></span>` : ''}${n ? `<b class="lvn">${n}</b>` : ''}</button>`; }).join('')
      + (L.help && r.w >= (L.help.from || 0) ? `<button class="lvhelp" data-a="ask"${V.canHelp(L, r) ? '' : ' disabled'}>🙋 ${x('help.label')}</button>` : ''));
    for (const b of $('.lvacts').querySelectorAll('.rcard')) b.style.setProperty('--warm', V.warmth(L, r, b.dataset.a.slice(4)) * 100 + '%');   /* const-ok 去掉 act, 四个字；百分比 */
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
  const weekday = d => new Intl.DateTimeFormat(CY.i18n.lang, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + d)));   /* const-ok 2024-01-01 是周一 */
  const clock = () => {
    const c = V.clock(L, r.t), hr = c.hour;
    put($('.lvwhen'), `${esc(t('week_n', { n: r.w + 1 }))} · ${esc(weekday(c.day))} ${String(Math.floor(hr)).padStart(2, '0')}:00${c.fast ? ' ⏩' : ''}`); $('.lvday i').style.width = Math.min(1, r.t / V.length(L)) * 100 + '%';   /* const-ok 钟点两位数，百分比 */
    if (!d3) { const night = hr >= 20 || hr < 6, look = night ? 21 : hr >= 17 ? 18 : 12, sc = $('.scene');   /* const-ok 天色 */
    if (sc.dataset.h !== String(look)) { sc.dataset.h = look; sc.innerHTML = CY.iso.svg('home', look, U.zoneDef(ZONE).rooms).replace(/\bwc(\d+)/g, 'lvwc$1'); $('.lvroom').style.setProperty('--tint', night ? 'rgba(40,45,100,.22)' : look === 18 ? 'rgba(255,150,80,.10)' : 'transparent'); } }   /* const-ok 天色 */
    put($('.lvpause'), esc(t(paused ? 'go_on' : 'pause'))); $('.lvstop').hidden = !paused; put($('.lvstop button'), esc(t('go_on')));
  };
  /* 新发生的事：谁走到谁身边，出什么声音，记哪一行 */
  const note = (s, warn) => { notes.unshift(`<p${warn ? ' class="lvwarn"' : ''}>${s}</p>`); notes.length = Math.min(notes.length, 4); };   /* const-ok 只留几行 */
  const NEWS = {
    call: () => CY.sound.sfx('ask'), card: () => CY.sound.sfx('event'), more: e => { note(x(`meters.${e.m}.ask.${e.line}`)); CY.sound.sfx('ask'); },
    bump: e => note(t('bumped', { name: label(e.act) })), warm: e => { if (V.data.said.warm) return; V.data.said.warm = true; note(t('warm', { name: label(e.act) })); },
    worse: e => { note(esc(t('more', { name: V.text(L, `meters.${e.m}.name`), amount: t('amount', { n: Math.floor(r.meters[e.m]), unit: V.text(L, `meters.${e.m}.unit`) }) })), true); CY.sound.sfx('event'); },
    late: e => { note('⏰ ' + label(e.act), true); CY.sound.sfx('event'); }, cover: e => { if (d3) spell[e.who] = { id: 'v' + e.n, act: DO3[e.act] || e.act, until: performance.now() + 2600 }; if (e.who in pos) fx(e.who, FX[e.act] || 'hand'); },
    slip: e => { const a = L.meters[e.m].from; if (a in L.look.cast) note(esc(t('missed', { name: V.text(L, `acts.${a}`) }))); },
    missed: e => note(esc(t('missed', { name: V.text(L, `people.${e.p}.name`) }))), passed: e => { if (sur(e.s).miss) note(esc(t('passed'))); }, silent: () => note(esc(t('silent')), true),
    lost: e => { note(x(e.text), true); move('me', PLACE.rest); }, help: e => { note(x('help.label')); const P = d3 && plan(); if (P && P.help_act) spell[L.help.who || 'help'] = { id: 'h' + e.n, act: P.help_act, until: performance.now() + 9000 }; },   /* const-ok 毫秒 */
    go: e => { const k = where(e.act); move('me', k === 'me' || k === 'lead' ? PLACE.lead : k in pos ? beside(pos[k]) : PLACE[k]); },
    done: e => { const k = where(e.act), who = k in pos ? k : 'me'; fx(who, FX[e.act] || 'hand'); face('me'); CY.sound.sfx('done'); },
    net: e => { note(x(`net.${e.i}.say`)); if (d3) { spell[e.from] = { id: 'n' + e.n, act: e.to ? 'with' : (plan().net || {})[e.i] || 'home', face: e.to, until: performance.now() + 5000 }; if (e.to) near[e.to] = performance.now() + 5000; }   /* const-ok 毫秒 */
      if (e.to) { move(e.from, beside(pos[e.to])); fx(e.to, 'hand'); } else fx(e.from, 'hand'); CY.sound.sfx('done'); },
  };
  const news = () => { for (const e of r.log) if (e.n > seen) { seen = e.n; if (NEWS[e.kind]) NEWS[e.kind](e); } put($('.lvfeed'), notes.join('')); };
  /* 没事的时候家人自己换个地方待着；正在喊你的、你正在陪的不动 */
  const wander = () => {
    if (r.t - moved < T().wander) return; moved = r.t; if (d3) { for (const k of kin()) home[k] = pick(plan().home[k], Math.floor(Math.random() * 99)); return; }
    const free = Object.keys(L.people).filter(k => !r.open.some(o => o.act === k) && !(r.cur && r.cur.act === k)); if (!free.length) return;
    const used = Object.values(pos), empty = SPOTS.filter(s => used.every(q => Math.hypot(q[0] - s[0], q[1] - s[1]) > 0.8));   /* const-ok 不站到别人身上 */
    if (empty.length) move(free[Math.floor(Math.random() * free.length)], empty[Math.floor(Math.random() * empty.length)]);
  };
  const paint = () => { const z = V.settle(L, r); clock(); news(); speeds(); names(z); meters(z); bubbles(); card(); actions(); axis.paint(); if (d3) sync3(); else laze(); };
  /* 2D 里没事时自己走过去坐下或拿起活，一有人喊就站起来 */
  const laze = () => {
    const a = V.idling(L, r); if (a === lazing) return; lazing = a; if (r.cur) return; const who = a in L.people;
    if (a) move('me', who && !isOut(a, V.clock(L, r.t)) ? beside(pos[a]) : who ? PLACE.rest : PLACE[a] || PLACE.lead); else face('me');
  };
  const keep = () => { if (r && !r.over) V.keep(L, r); };
  const beat = () => {
    const now = performance.now(); let dt = Math.min(1, (now - prev) / 1000) * V.speed(); prev = now;   /* const-ok 毫秒 */
    if (paused || held || loading) return;
    for (; dt > 0 && !r.over; dt -= STEP) V.tick(L, r, Math.min(STEP, dt));
    if (r.over) { const f = doneCb, w = r; U.levelRoom.stop(true); return f(w); }
    wander(); paint();
    if (r.t - kept > T().save) { kept = r.t; keep(); }
  };
  const pause = on => { paused = on; prev = performance.now(); if (loading) return; if (d3) d3.pause(on || held); paint(); if (on) keep(); };

  U.levelRoom = {
    html,
    start(body, level, run, hold, done) {
      host = body; L = level; r = run; doneCb = done; paused = hold; notes = []; last = {}; axis.wire(); seen = r.uid; kept = moved = r.t; prev = performance.now();
      home = {}; spell = {}; near = {}; idle = 0; lazing = null; timer = setInterval(beat, STEP * 1000);   /* const-ok 毫秒 */
      const begin = () => { loading = false; prev = performance.now(); labels(); paint(); keep(); }, flat = () => { d3 = null; for (const s of ['.lvframe', '.lvroom']) $(s).classList.remove('d3'); for (const s of ['canvas', '.lvload', '.lvviews']) if ($(s)) $(s).remove(); build(); begin(); };
      if (!want3d(L)) return flat();
      loading = true; const mine = body.firstElementChild; load3d().then(mod => { if (host !== body || body.firstElementChild !== mine) return; build3(mod); $('.lvload').remove(); begin(); }).catch(e => { console.warn('3D', e); if (host === body && body.firstElementChild === mine) flat(); });   /* 画不了 3D 就用原来的画面 */
    },
    /* 开头页就先把 3D 取来，开始时不用等 */
    warm(level) { if (want3d(level)) load3d().catch(() => {}); },
    turn() { if (d3) U.levelRoom.act('view', [VIEWS[(VIEWS.indexOf(d3.view) + 1) % VIEWS.length]]); },   /* 下一个视角 */
    /* 对话框盖在上面时停住，和玩家自己按的停一下各管各的 */
    hold(on) { held = on; if (!host) return; prev = performance.now(); if (d3) d3.pause(paused || on); if (on && !loading) keep(); },
    /* 设置里改了一项：换画面要重新搭房间，其余只重画，这一周都接着原来的 */
    refresh(k) {
      if (!host) return; const deep = $('.lvframe').classList.contains('d3');
      if (k === 'story_view' && want3d(L) !== deep) { const [body, level, run, stopped, done, said] = [host, L, r, paused, doneCb, notes]; U.levelRoom.stop(); body.innerHTML = html(level); U.levelRoom.start(body, level, run, stopped, done); notes = said; return; }
      if (loading) return; if (k === 'language') { notes = []; labels(); if (d3) views(); }
      if (k === 'figure') cast().forEach(face);
      paint();
    },
    stop(over) { if (!host) return; clearInterval(timer); axis.stop(); if (d3) d3.close(); d3 = null; if (!over && !loading) keep(); loading = false; host = r = null; },
    act(a, args) {
      if (!host) return;
      if (a === 'view') { if (d3) { d3.setView(args[0]); setCfg('story_camera', args[0]); views(); } return; }
      if (a === 'speed') { setCfg('story_speed', args[0]); return speeds(); }
      if (loading || held) return;
      if (a === 'defs') return axis.choose();
      if (a === 'def') { V.setDef(L, args[0]); axis.shut(); return paint(); }
      if (a === 'pause') return pause(!paused);
      if (paused) pause(false);
      if (a === 'call') { const o = r.open.find(q => q.id === +args[0]); if (o) V.order(L, r, o.act, o.id); }
      else if (a === 'act') V.order(L, r, args[0]);
      else if (axis.act(a, args)) { /* 时间轴自己做了 */ }
      else if (a === 'pick') V.choose(L, r, args[0]);
      else if (a === 'ask') V.askHelp(L, r);
      paint();
    },
    esc: () => !!host && axis.esc(),
    /* 开头页也用同一种图标 */
    icon: (l, a) => ICON[a] || (a in l.look.cast ? CY.avatar(figure(a, l, 0.6)) : '🤝'),   /* const-ok 表情 */
    /* 点家人的身子也算去找他 */
    tap(ev) { const n = ev.target.closest('.cx[data-k]'); if (host && n && n.dataset.k in L.acts && !ev.target.closest('button')) U.levelRoom.act('act', [n.dataset.k]); },
  };
  document.addEventListener('visibilitychange', () => { if (host && document.hidden && !paused) pause(true); });
})(globalThis.CY = globalThis.CY || {});
