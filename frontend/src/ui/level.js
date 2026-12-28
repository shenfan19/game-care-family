/* 故事关的各页：选哪一家、周头、结局、相册。点一个结或一家，弹出一张纸，写着这一章、谁在、能选什么，确认就直接开始。盖在房间上面的一整页，关掉就回到启动界面。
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

  /* ---------- 结局画面：一关一张底图，人站得近还是远随结局变 ---------- */
  const person = (px, y, h, c, sit) => { const b = sit ? h * .72 : h; return `<g><circle cx="${px}" cy="${y - b}" r="${h * .13}" fill="#e6bd98"/><path d="M${px - h * .17} ${y} v-${b * .62} q${h * .17} -${h * .2} ${h * .34} 0 v${b * .62} z" fill="${c}"/></g>`; };
  const PROP = {
    house: '<rect x="10" y="28" width="96" height="140" fill="#b98f73"/><rect x="42" y="106" width="34" height="62" fill="#6f4f3f"/><rect x="24" y="44" width="24" height="26" fill="#f7e6b0"/><rect x="68" y="44" width="24" height="26" fill="#f7e6b0"/>',
    tree: '<rect x="52" y="90" width="12" height="80" fill="#7a5c45"/><circle cx="58" cy="72" r="42" fill="#7d9a78"/><circle cx="88" cy="92" r="26" fill="#8dab86"/>',
    window: '<rect x="24" y="30" width="96" height="86" fill="#5d6f86"/><circle cx="96" cy="54" r="11" fill="#f8efcf"/><path d="M72 30v86M24 73h96" stroke="#f3e9df" stroke-width="5"/>',
    table: '<rect x="24" y="34" width="76" height="60" fill="#f7e6b0"/><path d="M62 34v60" stroke="#c9ab7c" stroke-width="4"/>',
  };
  const TALL = { son: 80, kid: 58, wife: 88, elder: 90, man: 96, gran: 80, friend: 90, mom: 90, girl: 90, pa: 94, bro: 58, sis: 44, gpa: 88 };
  const lv = e => V.get(e.level, e.life, e.ill || null);   /* 相册里的画按画下来时的回答 */
  const title = e => (e.fail ? V.endText(lv(e), e, 'title') : V.text(lv(e), 'done.title'));
  const picture = e => {
    const l = lv(e), k = l.look, box = body => `<svg class="lvpic" viewBox="0 0 400 220" role="img" aria-label="${esc(title(e))}">${body}</svg>`;
    if (e.fail) return box(`<rect width="400" height="220" fill="#c9d3d4"/><rect y="165" width="400" height="55" fill="#aab7b8"/><rect x="250" y="35" width="90" height="130" fill="#8fa1a4"/><rect x="262" y="50" width="66" height="50" fill="#f3e3b0"/><rect x="60" y="150" width="130" height="10" fill="#6d7c7f"/><path d="M70 160v25M180 160v25" stroke="#6d7c7f" stroke-width="5"/>${person(125, 152, 78, k.me, true)}`);
    let nx = 262, fx = 36, body = '';
    for (const p in l.people) { const h = TALL[p] || 88; if (V.isClose(e.people[p])) { body += person(nx, 192, h, k.people[p]); nx += 40; } else { body += person(fx, 172, h * .6, k.people[p]); fx += 34; } }
    const extra = k.extra === 'crib' ? '<rect x="168" y="160" width="46" height="30" rx="6" fill="#f3e9df"/><circle cx="182" cy="160" r="8" fill="#e6bd98"/>' : k.extra === 'dad' ? person(186, 192, 88, '#777d86') : '';
    const table = k.prop === 'table' ? '<rect x="160" y="172" width="190" height="10" fill="#7a5c45"/><path d="M174 182v30M336 182v30" stroke="#7a5c45" stroke-width="6"/><ellipse cx="220" cy="170" rx="16" ry="4" fill="#fffdf8"/><ellipse cx="284" cy="170" rx="16" ry="4" fill="#fffdf8"/>' : '';
    return box(`<rect width="400" height="220" fill="${k.sky}"/><rect y="168" width="400" height="52" fill="${k.ground}"/>${PROP[k.prop]}${extra}${person(232, 192, k.tall || 92, k.me, !V.isClose(e.me))}${body}${table}`);
  };
  const words = e => {
    if (e.fail) return V.endText(L, e, 'text');
    const far = Object.keys(L.people).filter(k => !V.isClose(e.people[k])).map(k => V.text(L, `people.${k}.far`));
    if (!V.isClose(e.me)) far.push(t('far_me'));
    return [V.text(L, 'done.text'), ...far].join(sep());
  };

  /* 这一章里能选的：你是谁、家里有谁。树不跟着变，变的是这一章 */
  let sure = false;
  const ask = q => { const c = V.chosen(q, L.id); return `<div class="lvrow" role="group" aria-label="${esc(t('q.' + q.id))}"><b>${esc(t('q.' + q.id))}</b><span class="lvopts">${V.optionsOf(q, L.id).map(o => `<button data-a="answer,${q.id},${o}" aria-pressed="${o === c}">${esc(t(`opt.${q.id}.${o}`))}</button>`).join('')}</span></div>`; };
  const knobs = () => { const qs = V.asks(L.id); return qs.length ? `<div class="lvq lvill" role="group" aria-label="${esc(t('knobs_h'))}"><b>${esc(t('knobs_h'))}</b>${qs.map(ask).join('')}</div>` : ''; };

  /* 可以让合适的家人病一场：谁、什么病、轻重，最多选 most 样。默认都好好的 */
  let ill = [], sheet = false;
  const Q = CY.levelIll;
  const illFact = (l, d) => { const at = `list.${d.id}.`, itx = p => esc(Q.text(l, at + p, d)); return `<div class="lvfact"><p><b>${itx('name')} · ${esc(t('ill_signs'))}</b></p><ul>${d.def.signs.map((_, i) => `<li>${itx(`signs.${i}`)}</li>`).join('')}</ul><p class="mute">${esc(t('ill_not_advice'))} ${esc(t('source'))}${d.def.sources.map((s, i) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${itx(`sources.${i}.name`)}</a>`).join(' · ')}</p></div>`; };
  const illName = id => `${Q.doc().list[id].icon} ${esc(CY.tOr(`illness.list.${id}.name`, Q.doc().list[id].name))}`;
  const illPick = () => {
    const base = V.get(L.id, undefined, null), who = Q.who(base); if (!who.length) return '';
    const D = Q.doc(), has = (w, id) => ill.some(q => q.who === w && q.id === id), full = ill.length >= Q.most(), l = ill.length && Q.lay(base, ill);
    return `<div class="lvq lvill" role="group" aria-label="${esc(t('ill_h'))}"><b>${esc(t('ill_h'))}</b><span class="mute">${esc(t('ill_most', { n: Q.most() }))}</span>
      ${who.map(w => `<div class="lvrow"><b>${esc(V.text(base, `people.${w.k}.name`))}</b><span class="lvopts">${w.ids.map(id => `<button data-a="ill,${w.k},${id}" aria-pressed="${has(w.k, id)}"${full && !has(w.k, id) ? ' disabled' : ''}>${illName(id)}</button>`).join('')}</span></div>`).join('')}
      ${ill.map((q, i) => `<div class="lvrow lvpicked"><b>${esc(V.text(base, `people.${q.who}.name`))} · ${illName(q.id)}</b><span class="lvopts">${D.levels.map(k => `<button data-a="illLevel,${i},${k}" aria-pressed="${q.level === k}">${esc(t('ill_' + k))}</button>`).join('')}</span><p>${esc(Q.text(l, `list.${q.id}.about`, l.ills[i]))}</p></div>`).join('')}</div>`;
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
      ${on ? '' : castRow() + knobs()}${on ? (L.ills || []).map(q => `<p>${esc(t('ill_now', { name: V.text(L, `people.${q.who}.name`), ill: Q.text(L, `list.${q.id}.name`, q) }))}</p>`).join('') : illPick()}
      <details class="lvmore"><summary>${esc(t('more_h'))}</summary><p>${esc(t('how'))}</p><p>${esc(t('how_well'))}</p><p>${esc(t('how_axis'))}</p>${L.care ? `<p>${esc(t('how_care'))}</p>` : ''}<p class="mute">🔋 ${esc(t('pep_note'))}${V.sleepsBadly(L) ? (/。$/.test(t('pep_note')) ? '' : ' ') + esc(t('pep_old')) : ''}<br>⏱ ${esc(V.pace(L))}</p>
        <div class="card">${meters().map(k => `<div class="lvline"><span>${x(`meters.${k}.name`)}</span><b>${amount(k, L.meters[k].limit)}</b></div>`).join('')}<p class="mute">${esc(t('limits_note'))}</p></div>${fact()}${freq()}${ill.length && !on ? (l => l.ills.map(q => illFact(l, q)).join(''))(Q.lay(V.get(L.id, undefined, null), ill)) : ''}</details>
      <div class="lvsure">${on ? big('begin', t('restart')) + big('resume', t('resume', { n: w + 1 }), true) : big('begin', t('start'), true)}</div></div></div>`;
  };

  /* ---------- 各页 ---------- */
  const PAGES = {
    /* 一生是一棵固定的树，每个结都点得开；下面是自己的家和别人家的几周 */
    home() {
      const { side } = V.rules(), half = Object.fromEntries(V.halfway().map(([n, w]) => [n, w])), going = Object.keys(half).find(n => V.nodes()[n]), now = going || V.next(), seen = V.life().seen;
      const card = id => { L = V.get(id); const u = V.run(L), on = !u.fresh && (u.week || u.now); return `<button class="lvcard${V.passed(id) ? ' lvdone' : ''}" data-a="open,${id}"><b>${x('title')}</b><span class="mute">${x('who')} · ${esc(t('hard.' + L.hard))} · ${esc(t(L.weeks.length === 1 ? 'one_week' : 'weeks', { n: L.weeks.length }))}</span>${on ? `<span>${esc(t('at_week', { n: u.week + 1 }))}</span>` : V.passed(id) ? `<span class="lvok">✓ ${esc(t('seen_through'))}</span>` : ''}</button>`; };
      const at = V.life().at, name = now && (V.visit(now), V.text(V.get(V.levelOf(now)), 'title')); V.life().at = at;
      const html = `<h1>${esc(t('path_h'))}</h1><p>${esc(t('path_note'))}</p>${U.lifeTree.html(now, half)}${now ? `<div class="lvgoing">${big('open,' + now, t('next', { title: name }), true)}</div>` : ''}${Object.keys(seen).length ? big('newlife', t(sure ? 'new_life_sure' : 'new_life')) : ''}
        <h2>${esc(CY.t('title.days'))}</h2><div class="lvlist"><button class="lvcard" data-a="days"><b>${esc(CY.t('title.days'))}</b><span class="mute">${esc(CY.t('title.days_note'))}</span><span class="mute">⏱ ${esc(G.paceText())}</span></button></div>
        <h2>${esc(t('title'))}</h2><p>${esc(t('intro', { n: side.length }))}</p><div class="lvlist">${side.map(card).join('')}</div><p class="mute">${esc(t('note'))}</p>${big('album', t('album_h'))}`;
      L = null; return html;
    },
    album() {
      const d = V.data, ids = V.ids();
      const pics = Object.values(d.pics).filter(e => e && ids.includes(e.level) && (e.fail ? e.fail === 'well' || lv(e).meters[e.fail] : Object.keys(lv(e).people).every(k => k in e.people)));
      const gifts = ids.filter(id => d.gifts[id]).map(id => { L = V.get(id); return `<p>${esc(V.guestText(L, 'souvenir'))} · ${esc(V.guestText(L, 'name'))}</p>`; }).join('');
      const did = ids.flatMap(id => { L = V.get(id); return L.badges.map((b, i) => ((d.badges[id] || []).includes(b.id) ? `<p><b>${x(`badges.${i}.name`)}</b><br>${x(`badges.${i}.text`)}</p>` : '')); }).join('');
      L = null;
      return `<h1>${esc(t('album_h'))}</h1>${pics.length ? `<div class="lvgal">${pics.map(e => `<figure>${picture(e)}<figcaption class="mute">${esc(V.text(lv(e), 'title'))} · ${esc(title(e))}</figcaption></figure>`).join('')}</div>` : `<p>${esc(t('album_empty'))}</p>`}
        ${gifts ? `<h2>${esc(t('gifts_h'))}</h2><div class="card">${gifts}</div>` : ''}${did ? `<h2>${esc(t('did_h'))}</h2><div class="card">${did}</div>` : ''}${big('home', t('path_h'), !pics.length)}`;
    },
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
    end() {
      const r = last, e = r.ending, on = V.path().includes(L.id), to = V.after(on ? V.nodeOf(L.id) : L.id), at = V.life().at, nx = to.map(n => { if (on) V.visit(n); return [n, V.text(V.get(V.levelOf(n)), 'title')]; }); V.life().at = at;
      return `${picture(e)}<h1>${esc(title(e))}</h1><p>${esc(words(e))}</p>
        ${r.fail ? '' : `<div class="card">${near(r.state)}${meters().filter(k => L.meters[k].type === 'debt').map(k => `<div class="lvrow"><b>${x('acts.' + L.meters[k].from)}</b><span>${r.state.meters[k] ? esc(t('owed', { amount: t('amount', { n: U.lvNum(r.state.meters[k]), unit: V.text(L, `meters.${k}.unit`) }) })) : esc(t('paid'))}</span></div>`).join('')}</div>`}
        ${U.lifeCurve.html({ curve: r.curve, from: r.from, meals: r.meals, name: k => (k === 'me' ? esc(t('you')) : k === 'baby' ? esc(t('baby')) : x(k in L.people ? `people.${k}.name` : `acts.${k}`)), icon: k => U.levelRoom.icon(L, k) })}
        ${tally(r)}${r.bonds.length ? `<h2>${esc(t('bonds_h'))}</h2><div class="card">${r.bonds.map(i => `<p>${x(`net.${i}.say`)}</p>`).join('')}</div>` : ''}
        ${r.badges.length ? `<h2>${esc(t('weeks_h'))}</h2><div class="card">${r.badges.map(b => { const i = L.badges.indexOf(b); return `<p><b>${x(`badges.${i}.name`)}</b><br>${x(`badges.${i}.text`)}</p>`; }).join('')}</div>` : ''}
        ${fact()}${(L.ills || []).map(q => illFact(L, q)).join('')}${r.fail ? big('resume', t('retry'), true) + (on ? big('carry', t('carry_on')) : '') : ''}${r.fail && on ? '' : `${nx.length > 1 ? `<h2>${esc(t('fork_h'))}</h2>` : ''}${nx.map(([n, name]) => big('open,' + n, nx.length > 1 ? name : t(on ? 'next' : 'other', { title: name }), !r.fail)).join('')}`}${big('home', t('others'))}`;
    },
  };

  /* 顶上一条每页都有：回首页，设置和声音，和平常日子是同一个对话框、同一个小下拉 */
  const shell = () => {
    const gear = CY.t('hdr.settings'); el.setAttribute('aria-label', t('title'));
    el.querySelector('.lvtop').innerHTML = `<button data-a="exit">← ${esc(t('back'))}</button><span class="lvtools"><button class="icon" data-a="settings" title="${esc(gear)}" aria-label="${esc(gear)}">⚙</button><button class="icon" data-a="sound" id="lvSound"></button></span>`;
    U.soundIcon(el.querySelector('#lvSound'));
  };
  /* 把那张纸铺上或收起；开着时底下的树点不到 */
  const lay = () => {
    const old = el.querySelector('.lvsheet'), y = old ? old.firstElementChild.scrollTop : 0, open = old && old.querySelector('.lvmore').open; if (old) old.remove(); el.querySelector('.lvwrap').inert = sheet; if (!sheet) return;
    el.insertAdjacentHTML('beforeend', paper()); const n = el.querySelector('.lvpaper'); n.scrollTop = y; if (open) n.querySelector('.lvmore').open = true; U.levelRoom.warm(L);
  };
  const shut = () => { sheet = false; const n = L && V.path().includes(L.id) ? V.nodeOf(L.id) : L && L.id; L = null; lay(); const b = n && el.querySelector(`.lvbody [data-a="open,${n}"]`); if (b) b.focus({ preventScroll: true }); };
  const again = s => { L = V.get(L.id); lay(); const b = el.querySelector(s); if (b) b.focus({ preventScroll: true }); };
  const draw = still => {
    const body = el.querySelector('.lvbody');
    body.innerHTML = PAGES[view](); if (view === 'home') { U.lifeTree.paint(body); lay(); } if (view === 'end') U.lifeCurve.wire(body);
    if (still) return; if (sheet && view === 'home') { el.scrollTop = 0; return el.querySelector('.lvsure .primary').focus({ preventScroll: true }); }
    el.scrollTop = 0; if (view === 'home') { const n = body.querySelector('.knot.now') || body.querySelector('.knot'); if (n) el.scrollTop = Math.max(0, n.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight * 0.55); return n && n.focus({ preventScroll: true }); } const h = body.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const go = v => { U.levelRoom.stop(); if (v !== 'home') { sheet = false; lay(); } view = v; el.dataset.view = v; el.classList.toggle('lvlive', v === 'live'); if (v === 'brief' && L) U.levelRoom.warm(L); draw(); };
  const live = (r, paused) => { go('live'); U.levelRoom.start(el.querySelector('.lvbody'), L, r, paused, done => { last = Object.assign(V.close(L, done), { level: L.id }); go(last.end ? 'end' : 'brief'); }); };
  const ACTS = {
    home: () => { sure = false; sheet = false; go('home'); }, shut,
    answer: (q, o) => { V.answer(q, o, L.id); ill = ill.filter(p => Q.fits(V.get(L.id, undefined, null), p)); again(`[data-a="answer,${q},${o}"]`); },
    carry: () => { V.carryOn(L, last.ending); const to = V.after(V.nodeOf(L.id)); if (to.length === 1) ACTS.open(to[0]); else go('home'); },
    /* 清空前再问一次：同一个按钮换成说明，再按才算 */
    newlife: () => { if (sure) { V.newLife(); last = null; sure = false; return go('home'); } sure = true; const y = el.scrollTop; draw(true); el.scrollTop = y; el.querySelector('[data-a=newlife]').focus({ preventScroll: true }); },
    days: () => { U.closeLevels(); U.enterDays(); },
    album: () => go('album'),
    open: n => { const at = view === 'home'; ill = []; if (!at) go('home'); L = V.get(V.visit(n)); sheet = true; lay(); el.querySelector('.lvsure .primary').focus({ preventScroll: true }); },
    ill: (who, id) => { const had = ill.findIndex(q => q.who === who && q.id === id); if (had >= 0) ill.splice(had, 1); else if (ill.length < Q.most()) ill.push({ who, id, level: Q.doc().levels[0] }); again(`[data-a="ill,${who},${id}"]`); },
    illLevel: (i, k) => { ill[i].level = k; again(`[data-a="illLevel,${i},${k}"]`); },
    begin: () => { V.begin(L, ill); L = V.get(L.id); last = null; ACTS.go(); },
    /* 停在半周的接着过，时间先停着 */
    resume: () => { const u = V.run(L); if (u.now) live(u.now, true); else ACTS.go(); },
    go: () => { const u = V.run(L); live(V.start(L, u.state, u.week), false); },
    def: a => { if (view === 'live') return U.levelRoom.act('def', [a]); V.setDef(L, a); draw(true); const b = el.querySelector(`[data-a="def,${a}"]`); if (b) b.focus({ preventScroll: true }); },
    settings: () => U.settingsDialog(),
    sound: () => U.soundPopover(el.querySelector('#lvSound'), true),
  };
  /* 对话框开着时故事关在它下面：时间停住，键盘只在对话框里；关掉以后和打开之前一样，原来就停着的还停着 */
  U.levelsBehind = on => {
    U.levelRoom.hold(on); if (!el) return;
    const was = el.inert; el.inert = on;
    if (on) { const c = document.querySelector('#modal select, #modal button, #modal input'); if (c) c.focus({ preventScroll: true }); } else if (was) el.querySelector('[data-a=settings]').focus({ preventScroll: true });
  };
  /* 在设置里改了一项：语言换字，时间在走的那一页接着原来的进度 */
  U.refreshLevels = k => { if (!el) return; if (k === 'language') shell(); if (view === 'live') U.levelRoom.refresh(k); else { const was = L; draw(true); if (sheet) { L = was; lay(); } } };
  /* 换了数据文件夹：手上这一周属于原来那份，不能写进新的，回到选人家的一页 */
  U.reloadLevels = async () => { if (!el) return; U.levelRoom.stop(true); await V.load(); last = null; sheet = false; go('home'); };
  U.closeLevels = () => { if (!el) return; U.closePopover(); U.levelRoom.stop(); el.remove(); el = null; document.body.classList.remove('lvopen'); U.titleInert(false); const b = document.querySelector(`#title [data-ti="${from}"]`) || opener; if (b) b.focus(); };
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
  document.addEventListener('keydown', e => {
    if (!el || e.defaultPrevented || U.dialogOpen()) return;   /* 对话框和小下拉先接 Esc，见 header.js */
    if (e.key === 'Escape') { e.preventDefault(); if (sheet) shut(); else if (!(view === 'live' && U.levelRoom.esc())) U.closeLevels(); }
    else if (e.key === 'p' && view === 'live') U.levelRoom.act('pause', []);
    else if (e.key === 'v' && view === 'live') U.levelRoom.turn();
    else if (e.key === 'Tab') { const f = [...(el.querySelector('.lvsheet') || el).querySelectorAll('button:not(:disabled), a[href], input, summary')].filter(q => q.getClientRects().length), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
})(globalThis.CY = globalThis.CY || {});
