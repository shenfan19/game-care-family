/* 故事关的各页：一生那条路、周头、结局、相册（level_album.js）。点路上的一站，弹出一张纸，写着这一章、谁在、能选什么，确认就直接开始。盖在房间上面的一整页，关掉就回到启动界面。
   时间在走的那一页是 level_room.js，规则在 src/core/level.js。 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  let el = null, L = null, view = null, last = null, opener = null, from = 'stories';

  const x = p => esc(V.text(L, p));
  const sep = () => t('sep');
  const meters = () => Object.keys(L.meters);
  const name = k => x(`people.${k}.name`);
  /* 一份拆成几小件以后会有零头，留一位小数 */
  U.lvNum = n => String(Math.round(n * 10) / 10);   /* const-ok 一位小数 */
  const amount = (k, n) => esc(t('amount', { n, unit: V.text(L, `meters.${k}.unit`) }));
  const big = (act, text, main, off) => `<button class="lvgo${main ? ' primary' : ''}" data-a="${esc(act)}"${off ? ' disabled' : ''}>${esc(text)}</button>`;
  const near = s => Object.keys(L.people).map(k => `<div class="lvrow"><b>${name(k)}</b><span>${x(`people.${k}.say.${V.band(s.people[k])}`)}</span></div>`).join('') + `<div class="lvrow"><b>${esc(t('you'))}</b><span>${x('me.say.' + V.band(s.me))}</span></div>`;
  /* 按真实次数来的关：开头列一天几次，周末报一周一共几次、你做了几次 */
  const freq = () => (L.care ? `<h2>${esc(t('freq_h'))}</h2><div class="card">${V.freq(L).map(f => `<div class="lvline"><span>${L.care[f.k].icon} ${x('acts.' + f.k)}${f.guess ? ' *' : ''}</span><b>${esc(t('freq', { n: f.n, m: f.min }))}</b></div>`).join('')}<p class="mute">${esc(t('freq_note'))}</p></div>` : '');
  const tally = r => (r && r.tally ? `<h2>${esc(t('tally_h'))}</h2><div class="card">${Object.keys(r.tally).map(k => { const c = r.tally[k]; return `<div class="lvline"><span>${L.care[k].icon} ${x('acts.' + k)}</span><b>${esc(t('tally', { all: c.you + c.other, you: c.you }))}</b></div>`; }).join('')}<p>${esc(t('tally_night', { n: r.wakes, h: Math.round(r.up) }))}</p></div>` : '');
  const fact = () => `<div class="lvfact"><p>${x('fact.text')}</p><p class="mute">${esc(t('source'))}${L.fact.sources.map((s, i) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${x(`fact.sources.${i}.name`)}</a>`).join(' · ')}</p></div>`;

  const { title, picture } = U.album;
  const words = e => {
    if (e.fail) return V.endText(L, e, 'text');
    const far = Object.keys(L.people).filter(k => !V.isClose(e.people[k])).map(k => V.text(L, `people.${k}.far`));
    if (!V.isClose(e.me)) far.push(t('far_me'));
    return [V.text(L, 'done.text'), ...far].join(sep());
  };

  /* 这一章要问的：你是谁，再加至多两件。答过的就是默认，后面的章接着用 */
  let sure = false;
  const ask = q => { const c = V.chosen(q, L.id); return `<div class="lvrow" role="group" aria-label="${esc(t('q.' + q.id))}"><b>${esc(t('q.' + q.id))}</b><span class="lvopts">${q.options.map(o => `<button data-a="answer,${q.id},${o}" aria-pressed="${o === c}">${esc(t(`opt.${q.id}.${o}`))}</button>`).join('')}</span></div>`; };
  const knobs = () => { const qs = V.asks(L.id); return qs.length ? `<div class="lvq lvill" role="group" aria-label="${esc(t('knobs_h'))}"><b>${esc(t('knobs_h'))}</b>${qs.map(ask).join('')}</div>` : ''; };

  /* 可以让合适的家人病一场：谁、什么病、轻重，最多选 most 样。默认都好好的 */
  let ill = [], sheet = false, shot = null;
  const Q = CY.levelIll;
  const illFact = (l, d) => { const at = `list.${d.id}.`, itx = p => esc(Q.text(l, at + p, d)); return `<div class="lvfact"><p><b>${itx('name')} · ${esc(t('ill_signs'))}</b></p><ul>${d.def.signs.map((_, i) => `<li>${itx(`signs.${i}`)}</li>`).join('')}</ul><p class="mute">${esc(t('ill_not_advice'))} ${esc(t('source'))}${d.def.sources.map((s, i) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${itx(`sources.${i}.name`)}</a>`).join(' · ')}</p></div>`; };
  const illName = id => `${Q.doc().list[id].icon} ${esc(CY.tOr(`illness.list.${id}.name`, Q.doc().list[id].name))}`;
  const illPick = () => {
    const base = V.get(L.id, undefined, null), who = Q.who(base); if (!who.length) return '';
    const D = Q.doc(), has = (w, id) => ill.some(q => q.who === w && q.id === id), full = ill.length >= Q.most(), l = ill.length && Q.lay(base, ill);
    return `<details class="lvmore lvsick"${ill.length ? ' open' : ''}><summary>${esc(t('ill_h'))}</summary><div class="lvill" role="group" aria-label="${esc(t('ill_h'))}"><span class="mute">${esc(t('ill_most', { n: Q.most() }))}</span>
      ${who.map(w => `<div class="lvrow"><b>${esc(V.text(base, `people.${w.k}.name`))}</b><span class="lvopts">${w.ids.map(id => `<button data-a="ill,${w.k},${id}" aria-pressed="${has(w.k, id)}"${full && !has(w.k, id) ? ' disabled' : ''}>${illName(id)}</button>`).join('')}</span></div>`).join('')}
      ${ill.map((q, i) => `<div class="lvrow lvpicked"><b>${esc(V.text(base, `people.${q.who}.name`))} · ${illName(q.id)}</b><span class="lvopts">${D.levels.map(k => `<button data-a="illLevel,${i},${k}" aria-pressed="${q.level === k}">${esc(t('ill_' + k))}</button>`).join('')}</span><p>${esc(Q.text(l, `list.${q.id}.about`, l.ills[i]))}</p></div>`).join('')}</div></details>`;
  };
  /* 一定在的和看你选的人。现在不在的淡一点 */
  const castRow = () => {
    const C = V.castOf(L.id), chip = k => { const l = C.of[k], in_ = C.here.includes(k), n = k === 'me' ? t('you') : V.text(l, k in l.people ? `people.${k}.name` : k in l.acts ? `acts.${k}` : 'who') ; return `<span class="lvchip${in_ ? '' : ' off'}"><span class="av">${U.levelRoom.icon(l, k)}</span>${esc(k === 'baby' ? t('baby') : n)}<small>${esc(ageOf(l.look.cast[k].age))}</small></span>`; };
    return `<div class="lvcast"><b>${esc(t('cast_must'))}</b><span>${C.must.map(chip).join('')}</span></div>${C.maybe.length ? `<div class="lvcast"><b>${esc(t('cast_maybe'))}</b><span>${C.maybe.map(chip).join('')}</span></div>` : ''}`;
  };
  const ageOf = n => (n >= 1 ? t('age', { n }) : t('months', { n: Math.max(1, Math.round(n * 12)) }));   /* const-ok 一年十二个月 */
  /* 弹出的那张纸：点开一个结就是它。停在半路的先给接着过 */
  const paper = () => {
    const u = V.run(L), w = u.week, on = !u.fresh && (w || u.now), P = `weeks.${w}.`, n = V.path().includes(L.id) ? V.nodes()[V.nodeOf(L.id)] : null;
    return `<div class="lvsheet"><div class="lvpaper" role="dialog" aria-modal="true" aria-labelledby="lvph"><button class="lvx" data-a="shut" aria-label="${esc(t('shut'))}">×</button>
      <h2 id="lvph">${x('title')}</h2><p class="mute">${n ? esc(t('age', { n: n.age })) + ' · ' : x('who') + ' · '}${esc(t('hard.' + L.hard))} · ${esc(t(L.weeks.length === 1 ? 'one_week' : 'weeks', { n: L.weeks.length }))}${on ? ` · ${esc(t('at_week', { n: w + 1 }))}` : ''}</p>
      <p>${x('intro')}</p>${V.recall(L).map(i => `<p>${x(`life.recall.${i}.text`)}</p>`).join('')}<p><b>${esc(t('week_n', { n: w + 1 }))} · ${x(P + 'title')}</b> ${x(P + 'text')}</p>${L.gentle ? `<p>${esc(t('gentle'))}</p>` : ''}
      ${on ? '' : knobs() + castRow()}${on ? (L.ills || []).map(q => `<p>${esc(t('ill_now', { name: V.text(L, `people.${q.who}.name`), ill: Q.text(L, `list.${q.id}.name`, q) }))}</p>`).join('') : illPick()}
      <details class="lvmore"><summary>${esc(t('more_h'))}</summary><p>${esc(t('how'))}</p><p>${esc(t('how_auto'))}</p><p>${esc(t('how_well'))}</p><p>${esc(t('how_axis'))}</p>${L.care ? `<p>${esc(t('how_care'))}</p>` : ''}<p class="mute">🔋 ${esc(t('pep_note'))}${V.sleepsBadly(L) ? (/。$/.test(t('pep_note')) ? '' : ' ') + esc(t('pep_old')) : ''}<br>⏱ ${esc(V.pace(L))}</p>
        <div class="card">${meters().map(k => `<div class="lvline"><span>${x(`meters.${k}.name`)}</span><b>${amount(k, L.meters[k].limit)}</b></div>`).join('')}<p class="mute">${esc(t('limits_note'))}</p></div>${fact()}${freq()}${ill.length && !on ? (l => l.ills.map(q => illFact(l, q)).join(''))(Q.lay(V.get(L.id, undefined, null), ill)) : ''}</details>
      <div class="lvsure">${on ? big('begin', t('restart')) + big('resume', t('resume', { n: w + 1 }), true) : big('begin', t('start'), true)}</div></div></div>`;
  };

  /* ---------- 各页 ---------- */
  const PAGES = {
    /* 一生是一条往远处去的路，每一站都点得开；旁边是接着过和自由模式 */
    home() {
      const half = Object.fromEntries(V.halfway().map(([n, w]) => [n, w])), going = Object.keys(half).find(n => V.nodes()[n]), now = going || V.next(), seen = V.life().seen, C = U.album.count();
      const at = V.life().at, name = now && (V.visit(now), V.text(V.get(now), 'title')); V.life().at = at;
      const side = `<aside class="lvaside"><h1>${esc(t('path_h'))}</h1><p class="mute">${esc(t('path_note'))}</p>${now ? big('open,' + now, t('next', { title: name }), true) : ''}
        <button class="lvcard" data-a="days"><b>${esc(CY.t('title.days'))}</b><span class="mute">${esc(CY.t('title.days_note'))}</span></button>
        <p class="mute lvcount">📷 ${C.n} / ${C.all}</p>${Object.keys(seen).length ? big('newlife', t(sure ? 'new_life_sure' : 'new_life')) : ''}</aside>`;
      L = null; return `<div class="lvhome">${side}<div class="lvmain">${U.lifeTree.html(now, half)}<p class="mute">${esc(t('note'))}</p></div></div>`;
    },
    album: () => U.album.html(),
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
        <div class="card">${meters().map(k => `<div class="lvline"><span>${x(`meters.${k}.name`)}</span><b>${amount(k, U.lvNum(s.meters[k]) + ' / ' + L.meters[k].limit)}</b></div>`).join('')}<p class="mute">${esc(t('limits_note'))}</p></div><h2>${esc(t('idle_h'))}</h2><div class="lvidle" role="group" aria-label="${esc(t('idle_h'))}">${U.lvIdle(L, a => U.levelRoom.icon(L, a))}</div><p class="mute">${esc(t('idle_note'))}</p>${big('go', t('go'), true)}`;
    },
    live: () => U.levelRoom.html(L),
    moment: () => U.moment.html(U.album.photo(L.id, last.ending)),
    end() {
      const r = last, e = r.ending, on = V.path().includes(L.id), to = V.after(on ? V.nodeOf(L.id) : L.id), at = V.life().at, nx = to.map(n => { if (on) V.visit(n); return [n, V.text(V.get(V.levelOf(n)), 'title')]; }); V.life().at = at;
      return `${on && !r.fail ? `<div class="lvshot">${U.album.photo(L.id, e)}</div>` : picture(e)}<h1>${esc(title(e))}</h1><p>${esc(words(e))}</p>
        ${r.fail ? '' : `<div class="card">${near(r.state)}${meters().filter(k => L.meters[k].type === 'debt').map(k => `<div class="lvrow"><b>${x('acts.' + L.meters[k].from)}</b><span>${r.state.meters[k] ? esc(t('owed', { amount: t('amount', { n: U.lvNum(r.state.meters[k]), unit: V.text(L, `meters.${k}.unit`) }) })) : esc(t('paid'))}</span></div>`).join('')}</div>`}
        ${U.lifeCurve.html({ curve: r.curve, from: r.from, meals: r.meals, name: k => (k === 'me' ? esc(t('you')) : k === 'baby' ? esc(t('baby')) : x(k in L.people ? `people.${k}.name` : `acts.${k}`)), icon: k => U.levelRoom.icon(L, k) })}
        ${tally(r)}${r.bonds.length ? `<h2>${esc(t('bonds_h'))}</h2><div class="card">${r.bonds.map(i => `<p>${x(`net.${i}.say`)}</p>`).join('')}</div>` : ''}
        ${r.badges.length ? `<h2>${esc(t('weeks_h'))}</h2><div class="card">${r.badges.map(b => { const i = L.badges.indexOf(b); return `<p><b>${x(`badges.${i}.name`)}</b> ${x(`badges.${i}.text`)}</p>`; }).join('')}</div>` : ''}
        ${fact()}${(L.ills || []).map(q => illFact(L, q)).join('')}${r.fail ? big('resume', t('retry'), true) + (on ? big('carry', t('carry_on')) : '') : ''}${r.fail && on ? '' : `${nx.map(([n, name]) => big('open,' + n, t('next', { title: name }), !r.fail)).join('')}`}${big('home', t('others'))}`;
    },
  };

  /* 顶上一条每页都有：回首页，设置和声音，和平常日子是同一个对话框、同一个小下拉 */
  const shell = () => {
    const gear = CY.t('hdr.settings'); el.setAttribute('aria-label', t('path_h'));
    el.querySelector('.lvtop').innerHTML = `<button data-a="exit">← ${esc(t('back'))}</button><span class="lvtools"><button class="icon" data-a="settings" title="${esc(gear)}" aria-label="${esc(gear)}">⚙</button><button class="icon" data-a="sound" id="lvSound"></button></span>`;
    U.soundIcon(el.querySelector('#lvSound'));
  };
  /* 把那张纸铺上或收起；开着时底下的树点不到 */
  const lay = () => {
    const old = el.querySelector('.lvsheet'), y = old ? old.firstElementChild.scrollTop : 0, open = old && [...old.querySelectorAll('.lvmore')].map(q => q.open); if (old) old.remove(); el.querySelector('.lvwrap').inert = sheet || !!shot; if (shot) { el.insertAdjacentHTML('beforeend', U.album.big(shot)); el.querySelector('.lvsheet .lvx').focus({ preventScroll: true }); return; } if (!sheet) return;
    el.insertAdjacentHTML('beforeend', paper()); const n = el.querySelector('.lvpaper'); if (open) [...n.querySelectorAll('.lvmore')].forEach((q, i) => { if (open[i]) q.open = true; }); n.scrollTop = y; U.levelRoom.warm(L);
  };
  const shut = () => { if (shot) { const b = el.querySelector(`.lvbody [data-a="photo,${shot}"]`); shot = null; lay(); if (b) b.focus({ preventScroll: true }); return; } sheet = false; const n = L && V.path().includes(L.id) ? V.nodeOf(L.id) : L && L.id; L = null; lay(); const b = n && el.querySelector(`.lvbody [data-a="open,${n}"]`); if (b) b.focus({ preventScroll: true }); };
  const again = s => { L = V.get(L.id); lay(); const b = el.querySelector(s); if (b) b.focus({ preventScroll: true }); };
  const draw = still => {
    const body = el.querySelector('.lvbody');
    body.innerHTML = PAGES[view](); if (view === 'home') { U.lifeTree.paint(body); lay(); } if (view === 'end') U.lifeCurve.wire(body);
    if (still) return; if (sheet && view === 'home') { el.scrollTop = 0; return el.querySelector('.lvsure .primary').focus({ preventScroll: true }); }
    el.scrollTop = 0; if (view === 'home') { const n = body.querySelector('.stop.now') || body.querySelector('.stop'); return n && n.focus({ preventScroll: true }); } const h = body.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const go = v => { U.levelRoom.stop(); U.moment.stop(); if (v !== 'home') { sheet = false; lay(); } view = v; el.dataset.view = v; el.classList.toggle('lvlive', v === 'live'); if (v === 'brief' && L) U.levelRoom.warm(L); draw(); };
  const live = (r, paused) => { go('live'); U.levelRoom.start(el.querySelector('.lvbody'), L, r, paused, done => { last = Object.assign(V.close(L, done), { level: L.id }); if (last.end && !last.fail && V.moment(L)) { go('moment'); U.moment.start(el.querySelector('.lvbody'), L, () => go('end')); } else go(last.end ? 'end' : 'brief'); }); };
  const ACTS = {
    home: () => { sure = false; sheet = false; shot = null; go('home'); }, shut,
    answer: (q, o) => { V.answer(q, o, L.id); ill = ill.filter(p => Q.fits(V.get(L.id, undefined, null), p)); again(`[data-a="answer,${q},${o}"]`); },
    carry: () => { V.carryOn(L, last.ending); const to = V.after(V.nodeOf(L.id)); if (to.length === 1) ACTS.open(to[0]); else go('home'); },
    /* 清空前再问一次：同一个按钮换成说明，再按才算 */
    newlife: () => { if (sure) { V.newLife(); last = null; sure = false; return go('home'); } sure = true; const y = el.scrollTop; draw(true); el.scrollTop = y; el.querySelector('[data-a=newlife]').focus({ preventScroll: true }); },
    days: () => { U.closeLevels(); U.enterDays(); },
    photo: id => { shot = id; lay(); },
    open: n => { const at = view === 'home'; ill = []; if (!at) go('home'); L = V.get(V.visit(n)); sheet = true; lay(); el.querySelector('.lvsure .primary').focus({ preventScroll: true }); },
    ill: (who, id) => { const had = ill.findIndex(q => q.who === who && q.id === id); if (had >= 0) ill.splice(had, 1); else if (ill.length < Q.most()) ill.push({ who, id, level: Q.doc().levels[0] }); again(`[data-a="ill,${who},${id}"]`); },
    illLevel: (i, k) => { ill[i].level = k; again(`[data-a="illLevel,${i},${k}"]`); },
    begin: () => { V.begin(L, ill); L = V.get(L.id); last = null; ACTS.go(); },
    /* 停在半周的接着过，时间先停着 */
    resume: () => { const u = V.run(L); if (u.now) live(u.now, true); else ACTS.go(); },
    go: () => { const u = V.run(L); live(V.start(L, u.state, u.week), false); },
    def: a => { if (view === 'live') return U.levelRoom.act('def', [a]); V.setDef(L, a); draw(true); const b = el.querySelector(`[data-a="def,${a}"]`); if (b) b.focus({ preventScroll: true }); },
    momentTap: () => U.moment.tap(), momentSkip: () => U.moment.skip(),
    settings: () => U.settingsDialog(),
    sound: () => U.soundPopover(el.querySelector('#lvSound'), true),
  };
  /* 对话框开着时故事关在它下面：时间停住，键盘只在对话框里；关掉以后和打开之前一样，原来就停着的还停着 */
  U.levelsBehind = on => {
    U.levelRoom.hold(on); U.moment.hold(on); if (!el) return;
    const was = el.inert; el.inert = on;
    if (on) { const c = document.querySelector('#modal select, #modal button, #modal input'); if (c) c.focus({ preventScroll: true }); } else if (was) el.querySelector('[data-a=settings]').focus({ preventScroll: true });
  };
  /* 在设置里改了一项：语言换字，时间在走的那一页接着原来的进度 */
  U.refreshLevels = k => { if (!el) return; if (k === 'language') shell(); if (view === 'live') U.levelRoom.refresh(k); else if (view === 'moment') { go('moment'); U.moment.start(el.querySelector('.lvbody'), L, () => go('end')); } else { const was = L; draw(true); if (sheet) { L = was; lay(); } } };
  /* 换了数据文件夹：手上这一周属于原来那份，不能写进新的，回到选人家的一页 */
  U.reloadLevels = async () => { if (!el) return; U.levelRoom.stop(true); U.moment.stop(); await V.load(); last = null; sheet = false; shot = null; go('home'); };
  U.closeLevels = () => { if (!el) return; U.closePopover(); U.levelRoom.stop(); U.moment.stop(); el.remove(); el = null; document.body.classList.remove('lvopen'); U.titleInert(false); const b = document.querySelector(`#title [data-ti="${from}"]`) || opener; if (b) b.focus(); };
  U.openLevels = async page => {
    if (el) return;
    from = page === 'album' ? 'album' : 'stories';
    opener = document.activeElement; U.closePopover && U.closePopover();
    await V.load();
    el = document.createElement('div'); el.id = 'levels'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="lvwrap"><div class="lvtop"></div><div class="lvbody"></div></div>`; shell();
    sheet = false; document.body.appendChild(el); document.body.classList.add('lvopen'); U.titleInert(true);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-a]'); if (ev.target.classList.contains('lvsheet')) return shut(); if (!b) return U.levelRoom.tap(ev); if (b.disabled) return;
      const act = b.dataset.a, [a, ...args] = act.split(',');
      if (a === 'exit') return U.closeLevels();
      if (ACTS[a]) ACTS[a](...args); else U.levelRoom.act(a, args);
    });
    last = null; go(page === 'album' ? 'album' : 'home');
  };
  const typing = () => /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName);
  /* 空格在屋里只管停和走，松开时不再当成按了焦点上的按钮 */
  document.addEventListener('keyup', e => { if (el && view === 'live' && e.code === 'Space' && !typing() && !U.dialogOpen()) e.preventDefault(); });
  document.addEventListener('keydown', e => {
    if (!el || e.defaultPrevented || U.dialogOpen()) return;   /* 对话框和小下拉先接 Esc，见 header.js */
    if (e.key === 'Escape') { e.preventDefault(); if (sheet || shot) shut(); else if (!(view === 'live' && U.levelRoom.esc())) U.closeLevels(); }
    else if (view === 'live' && (e.key === 'p' || e.code === 'Space') && !typing()) { e.preventDefault(); if (!e.repeat) U.levelRoom.act('pause', []); }
    else if (e.key === 'v' && view === 'live') U.levelRoom.turn();
    else if (e.key === 'Tab') { const f = [...(el.querySelector('.lvsheet') || el).querySelectorAll('button:not(:disabled), a[href], input, summary')].filter(q => q.getClientRects().length), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
})(globalThis.CY = globalThis.CY || {});
