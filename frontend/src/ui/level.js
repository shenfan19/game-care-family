/* 故事关的各页：一生那条路、周头、结局、相册（level_album.js）。点路上的一站，弹出一张纸，写着这一章、谁在、能选什么，确认就直接开始。盖在房间上面的一整页，关掉就回到启动界面。
   时间在走的那一页是 level_room.js，规则在 src/core/level.js。 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  let el = null, L = null, view = null, last = null, opener = null, behind = null, from = 'stories';

  const x = p => esc(V.text(L, p));
  const sep = () => t('sep');
  const meters = () => Object.keys(L.meters);
  const name = k => x(`people.${k}.name`);
  /* 一份拆成几小件以后会有零头，留一位小数 */
  U.lvTimes = k => `${new Intl.NumberFormat(CY.i18n.lang).format(V.times(k))}×`;
  U.lvNum = n => String(Math.round(n * 10) / 10);   /* const-ok 一位小数 */
  const amount = (k, n) => esc(t('amount', { n, unit: V.text(L, `meters.${k}.unit`) }));
  const big = (act, text, main, off) => `<button class="lvgo${main ? ' primary' : ''}" data-a="${esc(act)}"${off ? ' disabled' : ''}>${esc(text)}</button>`;
  const near = s => Object.keys(L.people).map(k => `<div class="lvrow"><b>${name(k)}</b><span>${x(`people.${k}.say.${V.band(s.people[k])}`)}</span></div>`).join('') + `<div class="lvrow"><b>${esc(CY.levelWays.me(L))}</b><span>${x('me.say.' + V.band(s.me))}</span></div>`;
  /* 按真实次数来的关：周末报一周一共几次、你做了几次 */
  const tally = r => (r && r.tally ? `<h2>${esc(t('tally_h'))}</h2><div class="card">${Object.keys(r.tally).map(k => { const c = r.tally[k]; return `<div class="lvline"><span>${L.care[k].icon} ${x('acts.' + k)}</span><b>${esc(t('tally', { all: c.you + c.other, you: c.you }))}${c.late ? ' · ' + esc(t('tally_late', { n: c.late })) : ''}</b></div>`; }).join('')}</div>` : '');
  /* 细账收在一处，想看再点开；没撑住的那一周直接摊开，好看出是哪一条先见底 */
  const books = (r, html) => (html ? `<details class="lvbooks"${r.fail ? ' open' : ''}><summary>${esc(t('books'))}</summary>${html}</details>` : '');
  /* 每个人睡得怎样，和这一周的日历 */
  const week = r => { const w = r.logs[r.logs.length - 1]; if (!w || !w.log) return ''; return `<div class="lvwkin">${U.lifeWeek.html({ L, ...w })}</div>`; };
  const fact = () => `<div class="lvfact"><p>${x('fact.text')}</p><p class="mute">${esc(t('source'))}${L.fact.sources.map((s, i) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${x(`fact.sources.${i}.name`)}</a>`).join(' · ')}</p></div>`;

  const { title, picture } = U.album;
  const words = e => {
    if (e.fail) return V.endText(L, e, 'text');
    const far = Object.keys(L.people).filter(k => !V.isClose(e.people[k])).map(k => V.text(L, `people.${k}.far`));
    if (!V.isClose(e.me)) far.push(t('far_me'));
    return [V.text(L, 'done.text'), ...far].join(sep());
  };

  /* 这一章要问的：你是谁，再加至多两件。答过的就是默认，后面的章接着用 */
  const ask = q => { const c = V.chosen(q, L.id); return `<div class="lvrow" role="group" aria-label="${esc(t('q.' + q.id))}"><b>${esc(t('q.' + q.id))}</b><span class="lvopts">${q.options.map(o => `<button data-a="answer,${q.id},${o}" aria-pressed="${o === c}">${esc(t(`opt.${q.id}.${o}`))}</button>`).join('')}</span></div>`; };
  const knobs = () => { const qs = V.asks(L.id); return qs.length ? `<div class="lvq lvill" role="group" aria-label="${esc(t('knobs_h'))}">${qs.map(ask).join('')}</div>` : ''; };

  /* 自己来，还是开着自动：就是屋里那个开关，在这里先说一声，记住上次选的 */
  const autoOn = () => CY.ini.bool(CY.game.cfg, 'ui', 'story_auto'), setAuto = on => { const c = CY.game.cfg; c.ui = c.ui || {}; c.ui.story_auto = String(on); CY.game.saveCfg(); };
  const hands = () => { const on = autoOn(); return `<div class="lvq lvill" role="group" aria-label="${esc(t('hands_h'))}"><div class="lvrow"><b>${esc(t('hands_h'))}</b><span class="lvopts">${[false, true].map(k => `<button data-a="hands,${k}" aria-pressed="${k === on}">${esc(t(k ? 'hands_auto' : 'hands_own'))}</button>`).join('')}</span></div><p class="mute">${esc(t(on ? 'hands_auto_note' : 'hands_own_note'))}</p></div>`; };

  /* 家里每个人：点开一个，选他这一周怎么过，也可以让他病一场，你自己也算，每人最多 each 样。默认是章里写好的那样，都好好的 */
  let ill = [], sick = null, sheet = false, shot = null, guide = -1, story = false;
  const Q = CY.levelIll;
  const illFact = (l, d) => { const at = `list.${d.id}.`, itx = p => esc(Q.text(l, at + p, d)); return `<div class="lvfact"><p><b>${itx('name')} · ${esc(t('ill_signs'))}</b></p><ul>${d.def.signs.map((_, i) => `<li>${itx(`signs.${i}`)}</li>`).join('')}</ul><p class="mute">${esc(t('ill_not_advice'))} ${esc(t('source'))}${d.def.sources.map((s, i) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${itx(`sources.${i}.name`)}</a>`).join(' · ')}</p></div>`; };
  const illName = id => `${Q.doc().list[id].icon} ${esc(CY.tOr(`illness.list.${id}.name`, Q.doc().list[id].name))}`;
  const illOf = (l, who, id) => ({ who, id, def: Q.doc().list[id], she: l.look.cast[who].pronoun === 'she' });
  const Y = CY.levelWays, WAY = { stay: '🏠', desk: '💻', work: '💼', school: '🎒', visit: '👋', none: '🧳' };
  const wayOf = (l, k, w) => (w === 'work' && l.look.cast[k].age < Y.doc().grown ? 'school' : w), wayName = (l, k, w) => `${WAY[wayOf(l, k, w)]} ${esc(t('way.' + wayOf(l, k, w)))}`;
  const wayHours = (l, k, w) => { const h = Y.hours(l, k, w); return h ? `${U.oclock(h[0])}–${U.oclock(h[1])}` : ''; };
  const wayNow = (l, now, k) => (k in now.look.cast ? Y.of(now, k) : 'none');
  const folkPick = () => {
    const base = V.get(L.id, undefined, null, null), now = V.get(L.id, undefined, null), can = Q.who(now), D = Q.doc(), folk = Object.keys(base.look.cast).sort((a, b) => base.look.cast[a].age - base.look.cast[b].age);
    const of = k => ill.filter(q => q.who === k), one = folk.find(k => k === sick), opts = one ? Y.options(base, one) : [], ids = one ? (can.find(w => w.k === one) || { ids: [] }).ids : [], full = one && of(one).length >= Q.each(), at = one && wayNow(base, now, one);
    return `<div class="lvq lvill lvways" role="group" aria-label="${esc(t('ways_h'))}"><b>${esc(t('ways_h'))}</b><span class="mute">${esc(D.closed.includes(L.id) ? t('ways_only') : t('ways_note'))}</span>
      <div class="lvfolk">${folk.map(k => `<button data-a="sick,${k}" class="${wayNow(base, now, k) === 'none' ? 'off' : ''}" aria-expanded="${sick === k}"><span class="av">${U.levelRoom.icon(base, k)}</span><span><span><b>${esc(Y.name(base, k))}</b> <u>${esc(ageOf(base.look.cast[k].age))}</u></span><small>${wayName(base, k, wayNow(base, now, k))}${of(k).length ? ' · ' + of(k).map(q => illName(q.id)).join(' ') : ''}</small></span></button>`).join('')}</div>
      ${!one ? '' : `<div class="lvpick"><div class="lvrow" role="group" aria-label="${esc(t('way_row'))}"><b>${esc(t('way_row'))}</b><span class="lvopts">${opts.map(w => `<button data-a="way,${one},${w}" aria-pressed="${w === at}">${wayName(base, one, w)}${wayHours(base, one, w) ? `<small>${esc(wayHours(base, one, w))}</small>` : ''}</button>`).join('') || `<span class="mute">${wayName(base, one, at)} · ${esc(t('way_fixed'))}</span>`}</span></div>
      ${opts.length ? `<p class="mute">${esc(t((one === 'me' && at !== 'stay' ? 'way_me.' : 'way_n.') + wayOf(base, one, at)))}${wayAfter(now, one, at) ? ' ' + esc(wayAfter(now, one, at)) : ''}</p>` : ''}
      ${!ids.length ? (Q.spared(base).includes(one) ? `<p class="mute">${esc(t('ill_spared'))}</p>` : '') : `<div class="lvrow" role="group" aria-label="${esc(t('ill_row'))}"><b>${esc(t('ill_row'))}</b><span class="lvopts">${ids.map(id => { const on = of(sick).some(q => q.id === id); return `<button data-a="ill,${sick},${id}" data-tip="${sick},${id}" aria-describedby="lvtip" aria-pressed="${on}"${full && !on ? ' aria-disabled="true"' : ''}>${illName(id)}</button>`; }).join('')}</span></div>`}
      ${of(sick).map(q => `<div class="lvrow lvpicked"><b>${illName(q.id)}</b><span class="lvopts">${D.levels.map(k => `<button data-a="illLevel,${q.who},${q.id},${k}" aria-pressed="${q.level === k}">${esc(t('ill_' + k))}</button>`).join('')}</span>${U.levelPedia.link('ill:' + q.id)}</div>`).join('')}</div>`}</div>`;
  };
  /* 停在半路的一章：和原来不同的几个人写一行 */
  /* 停在星期几几点；还没开始过的一周只写第几周 */
  const stopped = u => (u.now ? (c => `${U.lvDay(c.day)} ${U.oclock(c.hour)}`)(V.clock(L, u.now.t)) : '');
  /* 他这样过一周，家里跟着变的几处：平日晚饭归谁，午饭有没有人做，出门跑的事挤到哪天 */
  const wayAfter = (now, k, w) => {
    const W = CY.levelWell; if (w === 'none') { const who = Y.order(now, 'cook', 0, W.mealsAt(now, 0)[2])[0]; return who ? t('way_cook', { name: Y.name(now, who) }) : ''; }   /* const-ok 三顿里的晚饭 */
    if (k !== 'me' || w !== 'work') return ''; const noon = W.mealsAt(now, 0)[1], home = q => q !== 'me' && !V.isOut(now, q, { day: 0, hour: noon });   /* const-ok 三顿里的午饭 */
    return [!Y.order(now, 'cook', 0, noon).some(home) && Object.keys(now.look.cast).some(q => q !== 'baby' && home(q)) ? t('way_lunch') : '', Object.keys(now.meters).some(m => CY.levelDay.office(now, now.meters[m].from)) ? t('way_errand') : ''].filter(Boolean).join(sep() || ' ');
  };
  const waysNow = () => (L.picks ? `<p class="lvtags">${Object.keys(L.picks).map(k => { const base = V.get(L.id, undefined, null, null); return `<span>${esc(Y.name(base, k))} · ${wayName(base, k, L.picks[k])}</span>`; }).join('')}</p>` : '');
  /* 悬停、焦点到了或选中一样病，冒一个气泡：是什么，日子会怎样变 */
  const tip = b => {
    const old = el && el.querySelector('.lvtip'); if (old) old.remove(); if (!b || !L) return;
    const [who, id] = b.dataset.tip.split(','), l = V.get(L.id, undefined, null), q = illOf(l, who, id), say = k => { const s = Q.text(l, `list.${id}.${k}`, q); return typeof s === 'string' ? s : ''; }, n = document.createElement('div'), P = el.querySelector('.lvpaper');
    n.className = 'lvtip'; n.id = 'lvtip'; n.setAttribute('role', 'tooltip'); n.innerHTML = `<b>${illName(id)}</b><p>${esc(say('about'))}</p><p>${esc(say('life'))}</p>${q.def.isolate ? `<p>🚪 ${esc(t(who === 'me' ? 'ill_iso_me' : 'ill_iso'))}</p>` : ''}`; P.appendChild(n);
    const a = b.getBoundingClientRect(), p = P.getBoundingClientRect(), gap = 8, x = Math.max(gap, Math.min(p.width - n.offsetWidth - gap, a.left - p.left + a.width / 2 - n.offsetWidth / 2)), up = a.top - p.top - n.offsetHeight - gap;   /* const-ok 像素，居中 */
    n.style.left = x + 'px'; n.style.top = (up > 0 ? up : a.bottom - p.top + gap) + P.scrollTop + 'px';
  };
  /* 这一章特别的地方，收在那一行里：什么到头就失败，一天几次，上了年纪，史实 */
  const special = () => `<p class="lvtags"><b>${esc(t('limits_h'))}</b><span>${esc(t('body'))}</span><span>${esc(t('mind'))}</span>${V.showing(L).filter(k => L.meters[k].type !== 'risk').map(k => `<span>${esc(V.good(L, k))}${k === (L.infant || {}).meter && CY.levelInfant.can(L) ? '' : ` · ${amount(k, L.meters[k].limit)}`}</span>`).join('')}</p>${V.sleepsBadly(L) ? `<p>💪 ${esc(t('pep_old'))}</p>` : ''}${L.care ? `<p>${esc(t('how_care'))}</p><p class="lvtags">${V.freq(L).map(f => `<span>${L.care[f.k].icon} ${x('acts.' + f.k)}${f.guess ? ' *' : ''} · ${esc(t('freq', { n: f.n, m: f.min }))}</span>`).join('')}</p><p class="mute">${esc(t('freq_note'))}</p>` : ''}${fact()}`;
  const ageOf = n => (n >= 1 ? t('age', { n }) : t('months', { n: Math.max(1, Math.round(n * 12)) }));   /* const-ok 一年十二个月 */
  /* 一段话的头一句 */
  const first = s => (s.match(/^[\s\S]*?(?:[。！？]|[.!?…](?=\s|$))[」”»’"]*/) || [s])[0];
  /* 弹出的那张纸：点开一个结就是它，只有一句话、几样能选的和开始，别的收在一行里。停在半路的先给接着过 */
  const paper = () => {
    const u = V.run(L), w = u.week, on = !u.fresh && (w || u.now), P = `weeks.${w}.`, n = V.path().includes(L.id) ? V.nodes()[V.nodeOf(L.id)] : null, all = V.text(L, 'intro'), lead = first(all), rest = all.slice(lead.length).trim();
    return `<div class="lvsheet"><div class="lvpaper" role="dialog" aria-modal="true" aria-labelledby="lvph"><button class="lvx" data-a="shut" aria-label="${esc(t('shut'))}">×</button>
      <h2 id="lvph">${n ? `<u>${esc(t('age', { n: n.age }))}</u> ` : ''}${x('title')}</h2><p>${esc(lead)}${on && L.weeks.length > 1 ? ` · ${esc(t('at_week', { n: w + 1 }))}` : ''}</p>
      ${on ? waysNow() : knobs() + folkPick()}${on ? (L.ills || []).map(q => `<p>${esc(t(q.who === 'me' ? 'ill_now_me' : 'ill_now', { name: Q.name(L, q.who), ill: Q.text(L, `list.${q.id}.name`, q) }))}</p>`).join('') : ''}
      ${hands()}
      <details class="lvmore"><summary>${esc(t('sheet_more'))}</summary>${rest ? `<p>${esc(rest)}</p>` : ''}${V.recall(L).map(i => `<p>${x(`life.recall.${i}.text`)}</p>`).join('')}<p>${x(P + 'text')}</p>${special()}<p class="mute">${esc(t('note'))}</p></details>
      <div class="lvsure">${!on && Y.unwatched(L) ? `<p class="lvwarnbox" role="alert">⚠ ${esc(t('way_alone'))}</p>` : ''}${on ? big('begin', t('restart')) + big('resume', stopped(u) ? t('resume_at', { at: stopped(u) }) : t('resume', { n: w + 1 }), true) : big('begin', t('start'), true, Y.unwatched(L))}</div></div></div>`;
  };

  /* ---------- 各页 ---------- */
  const PAGES = {
    /* 一生是一条往远处去的路，铺满一屏，每一站都点得开；别的按钮都浮在天空里 */
    home() {
      const half = Object.fromEntries(V.halfway().map(([n, w]) => [n, w])), going = Object.keys(half).find(n => V.nodes()[n]), now = going || V.next();
      const pin = (act, icon, k) => `<button class="icon" data-a="${act}" title="${esc(t(k))}" aria-label="${esc(t(k))}">${icon}<span>${esc(t(k))}</span></button>`;
      L = null; return `<div class="lvmain"><div class="lvsky"><button class="icon" data-a="leave" title="${esc(t('back'))} · Esc" aria-label="${esc(t('back'))}">←<span>${esc(t('back'))}</span></button><div class="lvname"><h1>${esc(t('path_h'))}</h1>${U.lifeTree.count()}</div><span class="lvtools">${pin('life', '🎞️', 'life_btn')}${pin('guide,0', '<b>?</b>', 'howto')}${V.free() ? `<button class="icon" data-a="days" title="${esc(CY.t('title.days'))}" aria-label="${esc(CY.t('title.days'))}">🏠</button>` : ''}</span></div>${U.lifeTree.html(now, half)}</div>`;
    },
    album: () => `<button class="lvx" data-a="leave" aria-label="${esc(t('shut'))}">×</button>${U.album.html()}`,
    /* 一周的开头：上一周怎么样，这一周是什么事。点了才开始走时间 */
    brief() {
      const { state: s, week: w } = V.run(L), P = `weeks.${w}.`, r = last && last.level === L.id && last.week === w - 1 ? last : null, out = [];
      if (r) {
        if (V.guestOn(L, r.week)) { const guest = V.guestText(L, 'name'); out.push([r.host ? t('guest_host', { name: V.text(L, `people.${r.host}.name`), guest }) : t('guest_slept', { guest }), t('guest_bye', { bye: V.text(L, 'guest.bye'), gift: V.guestText(L, 'souvenir') })].join(sep())); }
        for (const k in L.people) { const d = r.state.people[k] - r.before.people[k]; out.push([t(d > 0 ? 'closer' : d < 0 ? 'away' : 'same', { name: V.text(L, `people.${k}.name`) }), V.text(L, `people.${k}.say.${V.band(s.people[k])}`)].join(sep())); }
        out.push(V.text(L, 'me.say.' + V.band(s.me)));
      }
      return `<p class="mute">${x('title')} · ${x('who')}</p>${r ? `<h2>${esc(t('week_done', { n: w }))}</h2><div class="card">${out.map(p => `<p>${esc(p)}</p>`).join('')}</div>${tally(r)}` : ''}
        <h1>${esc(t('week_n', { n: w + 1 }))} · ${x(P + 'title')}</h1><p>${x(P + 'text')}</p>
        <div class="card">${V.showing(L).map(k => `<div class="lvline"><span>${esc(V.good(L, k))}</span><b>${amount(k, U.lvNum(Math.max(0, L.meters[k].limit - s.meters[k])) + ' / ' + L.meters[k].limit)}</b></div>`).join('')}<p class="mute">${esc(t('limits_note'))}</p></div><h2>${esc(t('idle_h'))}</h2><div class="lvidle" role="group" aria-label="${esc(t('idle_h'))}">${U.lvIdle(L, a => U.levelRoom.icon(L, a))}</div><p class="mute">${esc(t('idle_note'))}</p>${big('go', t('go'), true)}`;
    },
    live: () => U.levelRoom.html(L),
    moment: () => U.moment.html(U.album.photo(L.id, last.ending)),
    end() {
      const gone = q => { const o = V.emptied(L, q), ill = (L.ills || []).find(i => i.key === o.meter); return ill ? `${CY.levelWays.name(L, ill.who)} · ${Q.text(L, `list.${ill.id}.name`, ill)}` : o.meter ? V.good(L, o.meter) : `${CY.levelWays.name(L, o.who)} · ${t(o.what)}`; };
      const r = last, e = r.ending, on = V.path().includes(L.id), to = V.after(on ? V.nodeOf(L.id) : L.id), at = V.life().at, nx = to.map(n => { if (on) V.visit(n); return [n, V.text(V.get(V.levelOf(n)), 'title')]; }); V.life().at = at;
      return `${on && !r.fail ? `<div class="lvshot">${U.album.photo(L.id, e)}</div>` : picture(e)}<h1>${esc(title(e))}</h1>${r.fail ? `<p class="lvempty">${esc(t('emptied', { name: gone(e) }))}</p>` : ''}<p>${esc(words(e))}</p>${r.told ? U.lifeStory.told(L.id, r.told) : ''}
        ${r.fail ? '' : `<div class="card">${near(r.state)}${meters().filter(k => L.meters[k].type === 'debt').map(k => `<div class="lvrow"><b>${x('acts.' + L.meters[k].from)}</b><span>${r.state.meters[k] ? esc(t('owed', { amount: t('amount', { n: U.lvNum(r.state.meters[k]), unit: V.text(L, `meters.${k}.unit`) }) })) : esc(t('paid'))}</span></div>`).join('')}</div>`}
        ${books(r, U.lifeCurve.html({ L, curve: r.curve, from: r.from, meals: r.meals, name: k => esc(CY.levelWays.name(L, k)), icon: k => U.levelRoom.icon(L, k) }) + week(r) + tally(r))}${r.bonds.length ? `<h2>${esc(t('bonds_h'))}</h2><div class="card">${r.bonds.map(i => `<p>${x(`net.${i}.say`)}</p>`).join('')}</div>` : ''}
        ${r.badges.length ? `<h2>${esc(t('weeks_h'))}</h2><div class="card">${r.badges.map(b => { const i = L.badges.indexOf(b); return `<p><b>${x(`badges.${i}.name`)}</b> ${x(`badges.${i}.text`)}</p>`; }).join('')}</div>` : ''}
        ${fact()}${(L.ills || []).map(q => illFact(L, q)).join('')}${r.fail ? big('resume', t('retry'), true) + (autoOn() ? '' : big('ease', t('retry_auto'))) + (on ? big('carry', t('carry_on')) : '') : ''}${r.fail && on ? '' : `${nx.map(([n, name]) => big('open,' + n, t('next', { title: name }), !r.fail)).join('')}${on && !nx.length ? big('life', t('life_btn'), true) : ''}`}${big('home', t('others'))}`;
    },
  };

  /* 右上角每页都有百科、关于、声音和设置，回首页在设置里，和平常日子是同一个对话框、同一个小下拉 */
  const shell = () => {
    const gear = CY.t('hdr.settings'); el.setAttribute('aria-label', t('path_h'));
    el.querySelector('.lvtop').innerHTML = `<span class="lvtools"><button class="icon" data-a="pedia" title="${esc(t('pedia'))}" aria-label="${esc(t('pedia'))}">📖</button><button class="icon" data-a="about" title="${esc(CY.t('hdr.about'))}" aria-label="${esc(CY.t('hdr.about'))}">ℹ️</button><button class="icon" data-a="sound" id="lvSound"></button><button class="icon" data-a="settings" title="${esc(gear)} · Esc" aria-label="${esc(gear)}">⚙</button></span>`;
    U.soundIcon(el.querySelector('#lvSound'));
  };
  /* 把那张纸铺上或收起；开着时底下的树点不到 */
  const lay = () => {
    const old = el.querySelector('.lvsheet:not(.lvweekbox)'), y = old ? old.firstElementChild.scrollTop : 0, open = old && [...old.querySelectorAll('.lvmore')].map(q => q.open); if (old) old.remove(); el.querySelector('.lvwrap').inert = sheet || !!shot || guide >= 0 || story; U.lifeStory.stop(); if (guide >= 0) { el.insertAdjacentHTML('beforeend', U.levelGuide.html(guide)); el.querySelector('.lvsure .primary').focus({ preventScroll: true }); return; } if (shot) { el.insertAdjacentHTML('beforeend', U.album.big(shot)); el.querySelector('.lvsheet .lvx').focus({ preventScroll: true }); return; }
    if (story) { el.insertAdjacentHTML('beforeend', `<div class="lvsheet lvlifebox"><div class="lvpaper" role="dialog" aria-modal="true" aria-label="${esc(t('life_btn'))}"><button class="lvx" data-a="shut" aria-label="${esc(t('shut'))}">×</button><div></div></div></div>`); U.lifeStory.start(el.querySelector('.lvlifebox .lvpaper > div')); el.querySelector('.lvlifebox .lvx').focus({ preventScroll: true }); return; }   /* 这一生：铺在路上的一张纸，和相册一样 */
    if (!sheet) return;
    el.insertAdjacentHTML('beforeend', paper()); const n = el.querySelector('.lvpaper'); if (open) [...n.querySelectorAll('.lvmore')].forEach((q, i) => { if (open[i]) q.open = true; }); n.scrollTop = y; U.levelRoom.warm(L);
  };
  const shut = () => { if (guide >= 0) return ACTS.guide(U.levelGuide.pages); if (shot) { const b = el.querySelector(`.lvbody [data-a="photo,${shot}"]`); shot = null; lay(); if (b) b.focus({ preventScroll: true }); return; } if (story) { story = false; lay(); el.querySelector('.lvsky [data-a="life"]').focus({ preventScroll: true }); return; } sheet = false; const n = L && V.path().includes(L.id) ? V.nodeOf(L.id) : L && L.id; L = null; lay(); const b = n && el.querySelector(`.lvbody [data-a="open,${n}"]`); if (b) b.focus({ preventScroll: true }); };
  const again = s => { L = V.get(L.id); lay(); const b = el.querySelector(s); if (b) b.focus({ preventScroll: true }); };
  /* 点开一个人，选项露在眼前：它在纸的下沿外就滚上来，点的那个头像还留着 */
  const reveal = () => { const P = el.querySelector('.lvpaper'), n = P && P.querySelector('.lvpick'), b = P && P.querySelector('.lvfolk [aria-expanded=true]'), s = P && P.querySelector('.lvsure'); if (!n || !b) return; const gap = 8, low = n.getBoundingClientRect().bottom - s.getBoundingClientRect().top + gap, high = b.getBoundingClientRect().top - P.getBoundingClientRect().top - gap; if (low > 0) P.scrollTop += Math.min(low, Math.max(0, high)); };   /* const-ok 像素 */
  const draw = still => {
    const body = el.querySelector('.lvbody'), top = el.querySelector('.lvtop'), wrap = el.querySelector('.lvwrap'); if (top.parentNode !== wrap) wrap.prepend(top);
    body.innerHTML = PAGES[view](); const hud = body.querySelector('.lvhud, .lvsky'); if (hud) hud.querySelector('.lvname') ? hud.querySelector('.lvname').after(hud.querySelector('.lvtools'), top) : hud.append(top);   /* 路和过日子的那两页，这排按钮也在画面里 */
    if (view === 'home') { U.lifeTree.paint(body); lay(); } if (view === 'end') U.lifeCurve.wire(body);
    if (still) return; if (sheet && view === 'home') { el.scrollTop = 0; return (el.querySelector('.lvsure .primary:not(:disabled)') || el.querySelector('.lvpaper .lvx')).focus({ preventScroll: true }); }
    el.scrollTop = 0; if (view === 'home') { const n = body.querySelector('.stop.now') || body.querySelector('.stop'); return n && n.focus({ preventScroll: true }); } const h = body.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const go = v => { U.levelRoom.stop(); U.moment.stop(); U.lifeStory.stop(); U.levelGuide.stop(); if (v !== 'home') { sheet = false; story = false; lay(); } view = v; { const b = el.querySelector('[data-a=settings]'), gear = CY.t('hdr.settings'); if (b) b.title = v === 'home' || v === 'album' ? gear : `${gear} · Esc`; } el.dataset.view = v; el.classList.toggle('lvlive', v === 'live'); if (v === 'brief' && L) U.levelRoom.warm(L); draw(); };
  const live = (r, paused) => { go('live'); U.levelGuide.tour(el); U.levelRoom.start(el.querySelector('.lvbody'), L, r, paused, done => { last = Object.assign(V.close(L, done), { level: L.id }); if (last.end && !last.fail && V.moment(L)) { go('moment'); U.moment.start(el.querySelector('.lvbody'), L, () => go('end')); } else go(last.end ? 'end' : 'brief'); }); };
  /* 结局页上的日历换人换天，只重画它自己 */
  const week2 = (a, v) => { if (view === 'live') return U.levelRoom.act(a, [v]); U.lifeWeek.act(a, [v]); const n = el.querySelector('.lvwkin'); n.outerHTML = week(last); const b = el.querySelector(`.lvwkin [data-a="${a},${v}"]`); if (b) b.focus({ preventScroll: true }); };
  const atEnd = () => { const n = last && last.end && !last.shown && V.path().includes(last.level) && V.nodes()[last.level]; return !!n && !n.to.length && !!V.life().seen[last.level]; };
  const ACTS = {
    leave: () => U.closeLevels(),
    /* 走到头的那一章，离开时先把这一生放一遍 */
    home: () => { if (view === 'end' && atEnd()) return ACTS.life(); sheet = false; shot = null; story = false; go('home'); }, shut,
    guide: n => { guide = +n < U.levelGuide.pages ? +n : -1; if (guide < 0) U.levelGuide.read(); lay(); if (guide < 0) { const b = el.querySelector('.lvsky [data-a="guide,0"]'); if (b) b.focus({ preventScroll: true }); } },
    tour: n => U.levelGuide.step(el, +n),
    answer: (q, o) => { V.answer(q, o, L.id); ill = ill.filter(p => Q.fits(V.get(L.id, undefined, null), p)); again(`[data-a="answer,${q},${o}"]`); },
    life: () => { if (last) last.shown = true; U.lifeStory.open(); sheet = false; shot = null; L = null; if (view !== 'home') go('home'); story = true; lay(); },
    lifeAt: n => U.lifeStory.at(+n), lifePlay: () => U.lifeStory.play(), lifeGive: () => U.lifeStory.give(), lifeSave: () => U.lifeStory.save(), lifeNew: () => { if (!U.lifeStory.renew()) return; V.newLife(); last = null; story = false; go('home'); },
    carry: () => { V.carryOn(L, last.ending, last.told); const to = V.after(V.nodeOf(L.id)); if (to.length === 1) ACTS.open(to[0]); else if (atEnd()) ACTS.life(); else go('home'); },
    days: () => { if (V.free()) { U.closeLevels(); U.enterDays(); } },
    photo: id => { shot = id; lay(); },
    open: n => { const at = view === 'home'; ill = []; sick = null; story = false; if (!at) go('home'); L = V.get(V.visit(n)); sheet = true; lay(); (el.querySelector('.lvsure .primary:not(:disabled)') || el.querySelector('.lvpaper .lvx')).focus({ preventScroll: true }); },
    sick: k => { sick = sick === k ? null : k; again(`[data-a="sick,${k}"]`); reveal(); },
    way: (k, w) => { V.setWay(L.id, k, w); ill = ill.filter(p => Q.fits(V.get(L.id, undefined, null), p)); again(`[data-a="way,${k},${w}"]`); },
    ill: (who, id) => { const had = ill.findIndex(q => q.who === who && q.id === id); if (had >= 0) ill.splice(had, 1); else if (ill.filter(q => q.who === who).length < Q.each()) ill.push({ who, id, level: Q.doc().levels[0] }); const s = `[data-a="ill,${who},${id}"]`; again(s); tip(el.querySelector(s)); },
    illLevel: (who, id, k) => { ill.find(q => q.who === who && q.id === id).level = k; again(`[data-a="illLevel,${who},${id},${k}"]`); },
    begin: () => { V.begin(L, ill); L = V.get(L.id); last = null; ACTS.go(); },
    hands: k => { setAuto(k === 'true'); lay(); el.querySelector(`[data-a="hands,${k}"]`).focus({ preventScroll: true }); },
    ease: () => { setAuto(true); ACTS.resume(); },
    /* 停在半周的接着过，时间先停着 */
    resume: () => { const u = V.run(L); if (u.now) live(u.now, true); else ACTS.go(); },
    go: () => { const u = V.run(L); live(V.start(L, u.state, u.week), false); },
    def: a => { if (view === 'live') return U.levelRoom.act('def', [a]); V.setDef(L, a); draw(true); const b = el.querySelector(`[data-a="def,${a}"]`); if (b) b.focus({ preventScroll: true }); },
    wkwho: k => week2('wkwho', k), wkday: d => week2('wkday', d), wkonly: k => week2('wkonly', k),
    momentTap: () => U.moment.tap(), momentSkip: () => U.moment.skip(),
    settings: () => U.settingsDialog(), about: () => U.aboutDialog(), pedia: id => U.storyPedia(id),
    sound: () => U.soundPopover(el.querySelector('#lvSound'), true),
  };
  /* 对话框开着时故事关在它下面：时间停住，键盘只在对话框里；关掉以后和打开之前一样，原来就停着的还停着 */
  U.levelsBehind = on => {
    U.levelRoom.hold(on); U.moment.hold(on); U.lifeStory.hold(on); if (!el) return;
    const was = el.inert; if (on && !was) behind = document.activeElement; el.inert = on;
    if (on) { const c = document.querySelector('#modal select, #modal button, #modal input'); if (c) c.focus({ preventScroll: true }); } else if (was) (behind && behind.isConnected && el.contains(behind) ? behind : el.querySelector('[data-a=settings]')).focus({ preventScroll: true });
  };
  /* 在设置里改了一项：语言换字，时间在走的那一页接着原来的进度 */
  U.refreshLevels = k => { if (!el) return; if (k === 'language') shell(); if (view === 'live') U.levelRoom.refresh(k); else if (view === 'moment') { go('moment'); U.moment.start(el.querySelector('.lvbody'), L, () => go('end')); } else { const was = L; draw(true); if (sheet) { L = was; lay(); } } };
  /* 换了数据文件夹：手上这一周属于原来那份，不能写进新的，回到选人家的一页 */
  U.reloadLevels = async () => { if (!el) return; U.levelRoom.stop(true); U.moment.stop(); U.lifeStory.stop(); await V.load(); last = null; sheet = false; shot = null; story = false; go('home'); };
  U.closeLevels = () => { if (!el) return; U.closePopover(); U.levelRoom.stop(); U.moment.stop(); U.lifeStory.stop(); U.levelGuide.stop(); guide = -1; story = false; el.remove(); el = null; document.body.classList.remove('lvopen'); U.titleInert(false); const b = document.querySelector(`#title [data-ti="${from}"]`) || opener; if (b) b.focus(); };
  U.levelsOpen = () => !!el;
  U.openLevels = async page => {
    if (el) return;
    from = page === 'album' ? 'album' : 'stories';
    opener = document.activeElement; U.closePopover && U.closePopover();
    await V.load();
    el = document.createElement('div'); el.id = 'levels'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="lvwrap"><div class="lvtop"></div><div class="lvbody"></div></div>`; shell();
    sheet = false; document.body.appendChild(el); document.body.classList.add('lvopen'); U.titleInert(true);
    el.addEventListener('click', ev => {
      if (view === 'album' && U.outside(el, ev)) return U.closeLevels();   /* 相册是铺在首页上的一张纸，点旁边就收起 */
      const b = ev.target.closest('button[data-a]'); if (ev.target.classList.contains('lvsheet')) return U.outside(ev.target, ev) && (view === 'live' ? U.levelRoom.esc() : shut()); if (ev.target.closest('.lvtour') && !ev.target.closest('.lvsay')) return U.levelGuide.end(); if (!b) return U.levelRoom.tap(ev); if (b.disabled) return;
      const act = b.dataset.a, [a, ...args] = act.split(',');
      if (ACTS[a]) ACTS[a](...args); else U.levelRoom.act(a, args);
    });
    for (const k of ['pointerover', 'focusin']) el.addEventListener(k, ev => { const b = ev.target.closest('[data-tip]'); if (b && !(k === 'pointerover' && ev.pointerType !== 'mouse')) tip(b); });
    el.addEventListener('pointerout', ev => { if (ev.pointerType === 'mouse' && ev.target.closest('[data-tip]')) tip(null); }); el.addEventListener('focusout', ev => { if (ev.target.closest('[data-tip]')) tip(null); });
    last = null; guide = page !== 'album' && U.levelGuide.fresh() ? 0 : -1; go(page === 'album' ? 'album' : 'home'); if (guide >= 0) lay();
  };
  const typing = () => /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName);
  /* 空格在屋里只管停和走，松开时不再当成按了焦点上的按钮 */
  document.addEventListener('keyup', e => { if (el && view === 'live' && e.code === 'Space' && !typing() && !U.dialogOpen()) e.preventDefault(); });
  document.addEventListener('keydown', e => {
    if (!el || e.defaultPrevented || U.dialogOpen()) return;   /* 对话框和小下拉先接 Esc，见 header.js */
    if (e.key === 'Escape') { e.preventDefault(); if (U.levelGuide.touring()) U.levelGuide.end(); else if (sheet || shot || story || guide >= 0) shut(); else if (view === 'album' || view === 'home') U.closeLevels(); else if (!(view === 'live' && U.levelRoom.esc())) U.settingsDialog(); }   /* 没有开着的小窗了：相册和路回到首页，过日子的那几页打开设置，回首页也在那里 */
    else if (view === 'live' && (e.key === 'p' || e.code === 'Space') && !typing()) { e.preventDefault(); if (!e.repeat) U.levelRoom.act('pause', []); }
    else if (e.key === 'v' && view === 'live') U.levelRoom.turn();
    else if (e.key === 'Tab') { const f = [...(el.querySelector('.lvsheet:not([hidden]), .lvtour') || el).querySelectorAll('button:not(:disabled), a[href], input, summary')].filter(q => q.getClientRects().length), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
})(globalThis.CY = globalThis.CY || {});
