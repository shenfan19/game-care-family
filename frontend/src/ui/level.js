/* 故事关的界面：盖在房间上面的一整页，关掉就回到启动界面。规则在 src/core/level.js，这里只画和点。 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  let el = null, L = null, pick = null, view = null, last = null, opener = null, from = 'stories';

  const x = p => esc(V.text(L, p));
  const sep = () => t('sep');
  const meters = () => Object.keys(L.meters);
  const name = k => x(`people.${k}.name`);
  const amount = (k, n) => esc(t('amount', { n, unit: V.text(L, `meters.${k}.unit`) }));
  const btn = (act, on, text, off) => `<button data-a="${esc(act)}" aria-pressed="${!!on}"${off ? ' disabled' : ''}>${text}</button>`;
  const big = (act, text, main, off) => `<button class="lvgo${main ? ' primary' : ''}" data-a="${esc(act)}"${off ? ' disabled' : ''}>${esc(text)}</button>`;
  const near = s => Object.keys(L.people).map(k => `<div class="lvrow"><b>${name(k)}</b><span>${x(`people.${k}.say.${V.band(s.people[k])}`)}</span></div>`).join('') + `<div class="lvrow"><b>${esc(t('you'))}</b><span>${x('me.say.' + V.band(s.me))}</span></div>`;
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
  const title = e => V.text(V.get(e.level), e.fail ? `meters.${e.fail}.end.title` : 'done.title');
  const picture = e => {
    const l = V.get(e.level), k = l.look, box = body => `<svg class="lvpic" viewBox="0 0 400 220" role="img" aria-label="${esc(title(e))}">${body}</svg>`;
    if (e.fail) return box(`<rect width="400" height="220" fill="#c9d3d4"/><rect y="165" width="400" height="55" fill="#aab7b8"/><rect x="250" y="35" width="90" height="130" fill="#8fa1a4"/><rect x="262" y="50" width="66" height="50" fill="#f3e3b0"/><rect x="60" y="150" width="130" height="10" fill="#6d7c7f"/><path d="M70 160v25M180 160v25" stroke="#6d7c7f" stroke-width="5"/>${person(125, 152, 78, k.me, true)}`);
    let nx = 262, fx = 36, body = '';
    for (const p in l.people) { const h = TALL[p] || 88; if (V.isClose(e.people[p])) { body += person(nx, 192, h, k.people[p]); nx += 40; } else { body += person(fx, 172, h * .6, k.people[p]); fx += 34; } }
    const extra = k.extra === 'crib' ? '<rect x="168" y="160" width="46" height="30" rx="6" fill="#f3e9df"/><circle cx="182" cy="160" r="8" fill="#e6bd98"/>' : k.extra === 'dad' ? person(186, 192, 88, '#777d86') : '';
    const table = k.prop === 'table' ? '<rect x="160" y="172" width="190" height="10" fill="#7a5c45"/><path d="M174 182v30M336 182v30" stroke="#7a5c45" stroke-width="6"/><ellipse cx="220" cy="170" rx="16" ry="4" fill="#fffdf8"/><ellipse cx="284" cy="170" rx="16" ry="4" fill="#fffdf8"/>' : '';
    return box(`<rect width="400" height="220" fill="${k.sky}"/><rect y="168" width="400" height="52" fill="${k.ground}"/>${PROP[k.prop]}${extra}${person(232, 192, k.tall || 92, k.me, !V.isClose(e.me))}${body}${table}`);
  };
  const words = e => {
    if (e.fail) return V.text(L, `meters.${e.fail}.end.text`);
    const far = Object.keys(L.people).filter(k => !V.isClose(e.people[k])).map(k => V.text(L, `people.${k}.far`));
    if (!V.isClose(e.me)) far.push(t('far_me'));
    return [V.text(L, 'done.text'), ...far].join(sep());
  };

  /* ---------- 各页 ---------- */
  const PAGES = {
    home() {
      const d = V.data, ids = V.ids(), rows = ids.map(id => {
        L = V.get(id); const w = d.runs[id] ? V.run(L).week : 0;
        return `<button class="lvcard" data-a="open,${id}"><b>${x('title')}</b><span class="mute">${x('who')} · ${esc(t('hard.' + L.hard))} · ${esc(t('weeks', { n: L.weeks.length }))}</span>${w ? `<span>${esc(t('at_week', { n: w + 1 }))}</span>` : ''}</button>`;
      }).join('');
      L = null;
      return `<h1>${esc(t('title'))}</h1><p>${esc(t('intro', { n: ids.length }))}</p><div class="lvlist">${rows}</div><p class="mute">${esc(t('note'))}</p>${big('album', t('album_h'))}`;
    },
    album() {
      const d = V.data, ids = V.ids();
      const pics = Object.values(d.pics).filter(e => e && ids.includes(e.level) && (!e.fail || V.get(e.level).meters[e.fail]));
      const gifts = ids.filter(id => d.gifts[id]).map(id => { L = V.get(id); return `<p>${esc(V.guestText(L, 'souvenir'))} · ${esc(V.guestText(L, 'name'))}</p>`; }).join('');
      const did = ids.flatMap(id => { L = V.get(id); return L.badges.map((b, i) => ((d.badges[id] || []).includes(b.id) ? `<p><b>${x(`badges.${i}.name`)}</b><br>${x(`badges.${i}.text`)}</p>` : '')); }).join('');
      L = null;
      return `<h1>${esc(t('album_h'))}</h1>${pics.length ? `<div class="lvgal">${pics.map(e => `<figure>${picture(e)}<figcaption class="mute">${esc(V.text(V.get(e.level), 'title'))} · ${esc(title(e))}</figcaption></figure>`).join('')}</div>` : `<p>${esc(t('album_empty'))}</p>`}
        ${gifts ? `<h2>${esc(t('gifts_h'))}</h2><div class="card">${gifts}</div>` : ''}${did ? `<h2>${esc(t('did_h'))}</h2><div class="card">${did}</div>` : ''}${big('home', t('title'), !pics.length)}`;
    },
    open() {
      const w = V.data.runs[L.id] ? V.run(L).week : 0;
      return `<h1>${x('title')}</h1><p class="mute">${x('who')} · ${esc(t('hard.' + L.hard))} · ${esc(t('weeks', { n: L.weeks.length }))}</p><p>${x('intro')}</p>${fact()}
        ${w ? big('resume', t('resume', { n: w + 1 }), true) + big('begin', t('restart')) : big('begin', t('start'), true)}${big('home', t('others'))}`;
    },
    week() {
      const { state: s, week: w } = V.run(L), W = L.weeks[w], lost = V.lost(L, s), P = `weeks.${w}.`;
      const slot = (_, i) => {
        const j = V.eventAt(L, w, i);
        const body = j >= 0 ? W.events[j].opts.map((o, k) => btn(`slot,${i},${k}`, pick.slots[i] === k, x('acts.' + o.act))).join('')
          : lost[i] ? `<span class="mute">${x(lost[i])}</span>` : Object.keys(L.acts).map(k => btn(`slot,${i},${k}`, pick.slots[i] === k, x('acts.' + k))).join('');
        return `<div class="lvrow"><b>${x('slots.' + i)}</b><div class="lvopts">${body}</div></div>`;
      };
      const note = (wi, i) => { const e = L.weeks[wi].events[i], q = `weeks.${wi}.events.${i}.`; return (e.name ? `<b>${x(q + 'name')}</b> ` : '') + x(q + 'note'); };
      const side = W.events.map((e, i) => (e.slot !== undefined ? '' : `<div class="lvrow"><b>${x(`${P}events.${i}.name`)}</b><div class="lvopts">${e.opts.map((o, k) => btn(`side,${i},${k}`, pick.side[i] === k, x(`${P}events.${i}.opts.${k}.label`))).join('')}</div></div>`)).join('');
      const net = V.net(L, s), ok = V.ready(L, s, w, pick);
      let fore = `<p class="mute">${esc(t('fore_wait'))}</p>`;
      if (ok) {
        const r = V.step(L, s, w, pick);
        fore = `<div class="card"><b>${esc(t('fore_h'))}</b>${meters().map(k => `<div class="lvline${r.state.meters[k] >= L.meters[k].limit ? ' lvwarn' : ''}"><span>${x(`meters.${k}.name`)}</span><span>${s.meters[k]} → ${amount(k, r.state.meters[k] + ' / ' + L.meters[k].limit)}</span></div>`).join('')}${r.fail ? `<p class="lvwarn">${esc(t('fore_fail'))}</p>` : ''}</div>`;
      }
      const rules = [...meters().filter(k => L.meters[k].type === 'debt' && W.need[k]).map(k => t('need_new', { n: W.need[k], act: V.text(L, 'acts.' + L.meters[k].from) })),
        ...Object.keys(L.people).map(k => { const p = L.people[k]; return t('rule_person', { name: V.text(L, `people.${k}.name`), up: p.up, hold: p.hold < p.up - 1 ? `${p.hold}–${p.up - 1}` : p.hold }); }),
        t('rule_me', { n: L.me.tire, acts: Object.keys(L.me.gain).map(k => V.text(L, 'acts.' + k)).join(' / ') })].join(sep());
      return `<p class="mute">${x('title')} · ${x('who')}</p><h1>${esc(t('week_n', { n: w + 1 }))} · ${x(P + 'title')}</h1><p>${x(P + 'text')}</p><div class="card">${near(s)}</div>
        ${net.length ? `<h2>${esc(t('net_h'))}</h2><div class="card">${net.map(i => `<p>${x(`net.${i}.say`)}</p>`).join('')}<p class="mute">${esc(t('net_note'))}</p></div>` : ''}
        <h2>${esc(t('limits_h'))}</h2><div class="card">${meters().map(k => `<div class="lvline"><span>${x(`meters.${k}.name`)}</span><b>${amount(k, s.meters[k] + ' / ' + L.meters[k].limit)}</b></div>`).join('')}<p class="mute">${esc(t('limits_note'))}${esc(sep())}${x('tip')}</p></div>
        <h2>${esc(t('this_week'))}</h2>${W.events.map((_, i) => `<p>${note(w, i)}</p>`).join('')}
        ${L.weeks[w + 1] ? `<p class="mute">${esc(t('next_week') + sep())}${L.weeks[w + 1].events.map((_, i) => note(w + 1, i)).join(' ')}</p>` : ''}
        ${V.guestOn(L, w) ? `<div class="card"><b>${esc(t('guest_h'))}</b><p>${x('guest.come')}</p><p class="mute">${esc(V.guestText(L, 'name'))} · ${esc(V.guestText(L, 'era'))}</p><p class="mute">${esc(t('guest_note'))}</p><div class="lvopts">${[...Object.keys(L.people), 'none'].map(k => btn('guest,' + k, pick.guest === k, k === 'none' ? esc(t('guest_none')) : name(k))).join('')}</div></div>` : ''}
        <p class="mute">${esc(rules)}</p><div class="card">${L.slots.map(slot).join('')}${side}
        ${V.nightOn(L, w) ? `<div class="lvrow"><b>${x('night_name')}</b><div class="lvopts">${Object.keys(L.nights).map(k => btn('night,' + k, pick.night === k, x(`nights.${k}.label`), !V.canNight(L, s, k))).join('')}</div></div>` : ''}
        ${L.help && w >= (L.help.from || 0) ? `<div class="lvrow"><b>${esc(t('help_h'))}</b><div class="lvopts">${btn('help', pick.help, x('help.label'), !V.canHelp(L, s, w))}</div></div>` : ''}</div>
        ${fore}${big('go', t('go'), true, !ok)}`;
    },
    after() {
      const r = last, out = [];
      if (V.guestOn(L, r.week)) { const guest = V.guestText(L, 'name'); out.push([r.host ? t('guest_host', { name: V.text(L, `people.${r.host}.name`), guest }) : t('guest_slept', { guest }), t('guest_bye', { bye: V.text(L, 'guest.bye'), gift: V.guestText(L, 'souvenir') })].join(sep())); }
      for (const i of r.did) out.push(V.text(L, `net.${i}.say`));
      for (const k in L.people) { const d = r.state.people[k] - r.before.people[k]; out.push([t(d > 0 ? 'closer' : d < 0 ? 'away' : 'same', { name: V.text(L, `people.${k}.name`) }), V.text(L, `people.${k}.say.${V.band(r.state.people[k])}`)].join(sep())); }
      for (const k of meters()) if (r.delta[k] > 0) out.push(t('more', { name: V.text(L, `meters.${k}.name`), amount: t('amount', { n: r.delta[k], unit: V.text(L, `meters.${k}.unit`) }) }));
      out.push(V.text(L, 'me.say.' + V.band(r.state.me)));
      return `<h1>${esc(t('week_done', { n: r.week + 1 }))}</h1><div class="card">${out.map(p => `<p>${esc(p)}</p>`).join('')}</div>${big('resume', t('next'), true)}`;
    },
    end() {
      const r = last, e = r.ending, ids = V.ids(), nx = V.get(ids[(ids.indexOf(L.id) + 1) % ids.length]);
      return `${picture(e)}<h1>${esc(title(e))}</h1><p>${esc(words(e))}</p>
        ${r.fail ? '' : `<div class="card">${near(r.state)}${meters().filter(k => L.meters[k].type === 'debt').map(k => `<div class="lvrow"><b>${x('acts.' + L.meters[k].from)}</b><span>${r.state.meters[k] ? esc(t('owed', { amount: t('amount', { n: r.state.meters[k], unit: V.text(L, `meters.${k}.unit`) }) })) : esc(t('paid'))}</span></div>`).join('')}</div>`}
        ${r.bonds.length ? `<h2>${esc(t('bonds_h'))}</h2><div class="card">${r.bonds.map(i => `<p>${x(`net.${i}.say`)}</p>`).join('')}</div>` : ''}
        ${r.badges.length ? `<h2>${esc(t('weeks_h'))}</h2><div class="card">${r.badges.map(b => { const i = L.badges.indexOf(b); return `<p><b>${x(`badges.${i}.name`)}</b><br>${x(`badges.${i}.text`)}</p>`; }).join('')}</div>` : ''}
        ${fact()}${r.fail ? big('resume', t('retry'), true) : ''}${big('open,' + nx.id, t('other', { title: V.text(nx, 'title') }), !r.fail)}${big('home', t('others'))}`;
    },
  };

  const draw = keep => {
    const body = el.querySelector('.lvbody');
    body.innerHTML = PAGES[view]();
    if (!keep) { el.scrollTop = 0; const h = body.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  };
  const go = v => { view = v; draw(false); };
  const week = prev => { const r = V.run(L); pick = V.blank(L, r.state, r.week, prev); go('week'); };
  const ACTS = {
    home: () => go('home'),
    album: () => go('album'),
    open: id => { L = V.get(id); go('open'); },
    begin: () => { V.begin(L); week(); },
    resume: () => week(last && last.level === L.id ? last.pick : null),
    go: () => { const p = pick, r = V.play(L, p); if (!r) return; last = Object.assign(r, { level: L.id, pick: p }); go(r.end ? 'end' : 'after'); },
    slot: (i, k) => { pick.slots[+i] = V.eventAt(L, V.run(L).week, +i) >= 0 ? +k : k; },
    side: (i, k) => { pick.side[+i] = +k; },
    night: k => { pick.night = k; },
    guest: k => { pick.guest = k; },
    help: () => { pick.help = !pick.help; },
  };
  const PICKS = ['slot', 'side', 'night', 'guest', 'help'];
  U.closeLevels = () => { if (!el) return; el.remove(); el = null; document.body.classList.remove('lvopen'); U.titleInert(false); const b = document.querySelector(`#title [data-ti="${from}"]`) || opener; if (b) b.focus(); };
  U.openLevels = async page => {
    if (el) return;
    from = page === 'album' ? 'album' : 'stories';
    opener = document.activeElement; U.closePopover && U.closePopover();
    await V.load();
    el = document.createElement('div'); el.id = 'levels'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', t('title'));
    el.innerHTML = `<div class="lvwrap"><div class="lvtop"><button data-a="exit">← ${esc(t('back'))}</button></div><div class="lvbody"></div></div>`;
    document.body.appendChild(el); document.body.classList.add('lvopen'); U.titleInert(true);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-a]'); if (!b || b.disabled) return;
      const act = b.dataset.a, [a, ...args] = act.split(',');
      if (a === 'exit') return U.closeLevels();
      ACTS[a](...args);
      if (PICKS.includes(a)) { draw(true); const n = [...el.querySelectorAll('[data-a]')].find(q => q.dataset.a === act); if (n) n.focus({ preventScroll: true }); }
    });
    last = null; go(page === 'album' ? 'album' : 'home');
  };
  document.addEventListener('keydown', e => {
    if (!el) return;
    const m = document.getElementById('modal'); if (m && m.style.display !== 'none' && m.innerHTML) return;
    if (e.key === 'Escape') { e.preventDefault(); U.closeLevels(); }
    else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button:not(:disabled), a[href]')], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
})(globalThis.CY = globalThis.CY || {});
