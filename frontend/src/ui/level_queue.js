/* 钟下面那一列：正在做的在最上面，往下是排着的，从上往下一件一件做。点一件马上做，拖一拖换先后，点 × 放下；吃饭、睡觉、空着时自己找的事也在这里，一样点 × 停下，没吃完的、没睡够的列在它下面；答应了的带锁，动不了。
   只画 V.forecast 给的东西，挪和放下都交回 V.move、V.cancel；拖动时先在一份副本上试排给人看。停着的时候一样能排。
   room 是外面那一页给的：{ $, put, icon, label, run(), act(a, args), ready() }。规则在 src/core/level.js */
(function (CY) {
  const V = CY.level, G = CY.game, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, SLIP = 6;   /* const-ok 像素：挪过这么远才算拖 */

  U.levelQueue = room => {
    const { $, put } = room; let g = null;
    const html = () => '<div class="lvqueue" role="group"><div class="qnow"></div><div class="qneed"></div><div class="qlist"></div><p class="qmore" hidden></p><p class="qdate"></p><span class="qread" aria-live="polite"></span></div>';
    const tell = (...s) => { $('.qread').innerHTML = s.join(' · '); };
    const urgent = c => !!(c.item || c.sure), held = (L, r, c) => (c.held ? t('q_held', { n: Math.round((c.part ?? V.warmth(L, r, c.act)) * 100) }) : '');   /* const-ok 百分比 */
    /* 手上没有点过的事时在做什么：吃饭、睡觉、洗漱、自己找的事，都和别的事一样带 ×；出门上学、累倒了放不下，带锁 */
    const FACE = { eat: '🍚', wash: '🪥', sleep: '😴', nap: '😴', woken: '🌙', tobed: '🛏️', out: '🎒', worn: '💤' }, pct = v => Math.round(v * 100);   /* const-ok 百分比 */
    const line = (icon, name, note, tail, a = 'cur') => `<div class="qrow idle" data-a="${a}"${a === 'cur' ? '' : ' tabindex="0" role="button"'}><span class="qi">${icon}</span><span class="qn">${name}${note ? `<small>${esc(note)}</small>` : ''}</span>${tail || ''}</div>`;
    const rest = (L, r) => {
      const w = CY.levelDay.now(L, r, 'me'), is = V.doing(L, r), lazy = V.idling(L, r), name = lazy ? room.label(lazy) : esc(t('st_' + (is || w))), cut = is ? `<button class="qx" data-a="stop" aria-label="${esc(t('stop'))}${esc(t('comma'))}${name}">×</button>` : '';
      if (is === 'idle') return line(room.icon(lazy), name, t('idle_h'), cut); if (is) return line(FACE[is], name, '', cut); if (w in FACE) return line(FACE[w], name, '', '<i class="qx">🔒</i>');
      { const d = CY.levelWays.atWork(L, r); if (d) return line(d.act ? room.icon(d.act) : '💻', d.act ? room.label(d.act) : esc(t('way.desk')), t('until', { at: U.oclock(d.until) })); }   /* 被喊走又坐回来的，也写着在工作 */
      if (r.day.risen && V.clock(L, r.t).fast) return line('🌙', esc(t('st_risen')), '', `<button class="qx" data-a="stop" aria-label="${esc(t('need_sleep'))}">×</button>`); return r.still ? line('…', esc(t('idle_short')), t('idle_again'), '', 'goon') : line('…', esc(t('idle_short')), t(V.idleOff(L) ? 'idle_off' : 'idle_h'));
    };
    /* 你自己欠着的：没吃完的饭、没睡够的觉。手空了自己会去，不用点；× 是算了 */
    /* 做饭、吃饭、洗碗是一套：你做的这一顿还没走到的几步，先在这里露个面，轮到了自己就去 */
    const step = q => { const eat = q.what === 'table', name = esc(t(eat ? 'need_meal' : 'job.dishes')), note = esc(!eat ? t('need_wash') : q.at === null ? t(q.pan ? 'need_then' : 'need_gather') : t('need_table', { at: U.oclock(q.at) })); return `<div class="qrow idle" role="group" aria-label="${name} · ${note}" title="${name} · ${note}"><span class="qi">${eat ? FACE.eat : room.icon('dishes')}</span><span class="qn">${name}<small>${note}</small></span></div>`; };
    const need = q => { if (q.what === 'table' || q.what === 'dishes') return step(q); const night = q.what === 'sleep' && !q.n, name = esc(t(q.what === 'sleep' && !night ? 'st_nap' : 'need_' + q.what)), note = esc(q.what === 'eat' ? `${t('need_left', { n: pct(q.n) })} · ${t(q.join ? 'need_join' : 'need_soon')}` : night ? t('need_after') : t('need_short', { n: U.lvNum(Math.round(q.n * 2) / 2) }) + ' · ' + t('need_soon')); return `<div class="qrow idle" role="group" aria-label="${name} · ${note}" title="${name} · ${note}"><span class="qi">${FACE[q.what]}</span><span class="qn">${name}<small>${note}</small></span>${night ? '' : `<button class="qx" data-a="forgo,${q.what}" aria-label="${esc(t('drop'))}${esc(t('comma'))}${name}">×</button>`}</div>`; };   /* const-ok 半小时一格 */
    /* 排着却还不动手的：早应了的做饭等到钟点下锅，不急的等吃完饭 */
    const waits = (L, r, c) => (c.meal && c.at > V.abs(L, r.t) ? t('wait_pan', { at: U.oclock(c.at % 24) }) : V.waits(L, r, c) ? t('wait_meal') : ''), group = (L, r, c) => (waits(L, r, c) ? 'q_wait' : urgent(c) ? 'q_in' : 'q_own');   /* const-ok 一天 24 小时 */
    const row = (L, r, f, i) => {
      const c = r.q[i], why = c.sure ? t('sure_hint') : f.over ? t('over_hint') : f.late ? t('late_hint') : '', at = esc(waits(L, r, c) || U.oclock(V.clock(L, f.start).hour)), name = [room.label(c.act, c), at, esc(why)].filter(Boolean).join(' · ');
      return `<div class="qrow${c.item || c.sure ? ' urgent' : ''}${f.late || f.over ? ' late' : ''}${c.sure ? ' sure' : ''}${g && g.moved && g.k === c.k ? ' held' : ''}" data-k="${c.k}" data-a="row,${c.k}" tabindex="0" role="group" aria-label="${name}" title="${esc(why || t('queue_drag'))}"><span class="qi">${room.icon(c.act)}</span><span class="qn">${room.label(c.act, c)}<small>${f.late || f.over ? '⏰ ' + esc(why) : esc(held(L, r, c)) || at}</small></span>${c.sure ? '<i class="qx">🔒</i>' : `<button class="qx" data-a="drop,${c.k}" aria-label="${esc(t('drop'))}${esc(t('comma'))}${room.label(c.act, c)}">×</button>`}</div>`;
    };
    const paint = () => {
      const { L, r } = room.run(), look = g && g.view ? g.view : r, c = r.cur, F = V.forecast(L, look), p = c ? Math.round((CY.levelInfant.part(r) ?? V.doneOf(L, c, r.t)) * 100) : 0;   /* const-ok 百分比 */
      put($('.qnow'), c ? `<div class="qrow on${c.item || c.sure ? ' urgent' : ''}" data-a="cur" style="--p:${p}%"><span class="qi">${room.icon(c.job || c.act)}</span><span class="qn">${room.label(c.act, c)}<small>${c.there || V.isPhone(L, c.act) ? `${p}%` : esc(CY.t('level.on_way'))}</small></span>${c.sure ? '<i class="qx">🔒</i>' : `<button class="qx" data-a="drop,${c.k}" aria-label="${esc(t('drop'))}${esc(t('comma'))}${room.label(c.act, c)}">×</button>`}</div>`
        : rest(L, r));
      put($('.qneed'), V.needs(L, r).map(need).join(''));
      put($('.qlist'), F.map((f, i) => (!i || group(L, look, look.q[i]) !== group(L, look, look.q[i - 1]) ? `<p class="qh">${esc(t(group(L, look, look.q[i])))}</p>` : '') + row(L, look, f, i)).join('') || (c ? '' : `<p class="qhint">${esc(t(CY.ini.bool(G.cfg, 'ui', 'story_auto') ? 'auto_note' : 'queue_hint'))}</p>`));
      /* 日历上本来就知道的下一件约 */
      const d = V.marks(L, r).filter(m => m.kind === 'date' && m.t > r.t).sort((a, b) => a.t - b.t)[0], k = d && V.clock(L, d.t + 1e-6);   /* const-ok 正好在边上时算那一天 */
      put($('.qdate'), d ? `🚩 ${esc(U.lvDay(k.day))} ${esc(U.oclock(k.hour))} ${esc(t('date'))}` : '');
    };
    /* 清单放不下时，写还有几件没露出来 */
    const more = () => { const n = $('.lvqueue .qlist'), m = $('.qmore'); if (!n || !m) return; const low = n.getBoundingClientRect().bottom, k = [...n.querySelectorAll('.qrow')].filter(b => { const q = b.getBoundingClientRect(); return (q.top + q.bottom) / 2 > low; }).length; m.hidden = !k; put(m, k ? esc(t('q_more', { n: k })) : ''); };   /* const-ok 露出一半就算看得见 */
    const act = (a, args) => {
      const { L, r } = room.run(), k = +args[0];
      if (a === 'drop') { const c = [r.cur, ...r.q].find(q => q && q.k === k); if (c && V.cancel(L, r, k)) tell(room.label(c.act, c), esc(t('put_down'))); }
      else if (a === 'place') { if (V.move(L, r, k, { index: args[1] })) { const f = V.forecast(L, r).find(q => q.k === k); if (f) tell(room.label(f.act, r.q.find(q => q.k === k)), esc(U.oclock(V.clock(L, f.start).hour))); } else tell(esc(t('over_hint'))); }
      else if (a === 'now') { const c = r.q.find(q => q.k === k); if (c && V.now(L, r, k)) tell(room.label(c.act, c)); else if (c) { const w = `${room.label(c.act, c)} · ${esc(waits(L, r, c) || U.oclock(V.clock(L, V.forecast(L, r).find(q => q.k === k).start).hour))}`; tell(w); room.note(w); } }
      else if (a === 'stop') { if (V.stop(L, r)) tell(esc(t('put_down'))); } else if (a === 'goon') V.goOn(r); else if (a === 'forgo') V.forgo(L, r, args[0]);
      else return a === 'row' || a === 'cur';
      return true;
    };
    const drop = () => { if (g) clearInterval(g.roll); g = null; };
    /* 拖到清单的上下沿，清单自己滚 */
    const EDGE = 18, HOP = 6;   /* const-ok 像素 */
    const roll = () => { const n = $('.lvqueue .qlist'); if (!g || !g.moved || !n) return; const q = n.getBoundingClientRect(), was = n.scrollTop; n.scrollTop += g.at < q.top + EDGE ? -HOP : g.at > q.bottom - EDGE ? HOP : 0; if (n.scrollTop !== was) drag({ clientY: g.at }); };
    const rolled = () => { const n = $('.lvqueue .qlist'); return n ? n.scrollTop : 0; };
    /* 手里这件该排第几：看指针越过了哪几件的正中 */
    const drag = ev => {
      const { L, r } = room.run(); if (!r.q.some(c => c.k === g.k)) return drop();
      const i = g.mid.filter(q => q.k !== g.k && q.y < ev.clientY + rolled()).length, copy = JSON.parse(JSON.stringify(r)); g.to = i; g.view = V.move(L, copy, g.k, { index: i }) ? copy : null; paint();
    };
    const wire = () => {
      const f = $('.lvqueue'); f.querySelector('.qlist').addEventListener('scroll', more, { passive: true });
      /* 停着的「空着」：整行都点得动 */
      const own = ev => { const b = ev.target.closest('.qrow[role=button]'); if (!b || ev.target.closest('button') || !room.ready()) return; const [a, ...args] = b.dataset.a.split(','); room.act(a, args); };
      f.addEventListener('click', own);
      f.addEventListener('pointerdown', ev => {
        const b = ev.target.closest('.qlist .qrow'); if (!b || ev.button || ev.target.closest('button') || b.classList.contains('sure') || !room.ready()) return;
        g = { id: ev.pointerId, k: +b.dataset.k, y: ev.clientY, mid: [...f.querySelectorAll('.qlist .qrow')].map(n => { const q = n.getBoundingClientRect(); return { k: +n.dataset.k, y: q.top + q.height / 2 + rolled() }; }), at: ev.clientY, roll: setInterval(roll, 40) };   /* const-ok 正中 */
        try { f.setPointerCapture(g.id); } catch (e) { /* 指针已经没了 */ }
      });
      f.addEventListener('pointermove', ev => { if (!g || ev.pointerId !== g.id) return; if (!g.moved && Math.abs(ev.clientY - g.y) < SLIP) return; g.moved = true; g.at = ev.clientY; drag(ev); });
      f.addEventListener('pointerup', ev => { if (!g || ev.pointerId !== g.id) return; const { k, to, moved, view } = g; drop(); if (moved && view) room.act('place', [k, to]); else if (!moved) room.act('now', [k]); else paint(); });   /* 没拖，就是点：马上做它 */
      f.addEventListener('pointercancel', () => { if (g) { drop(); paint(); } });
      f.addEventListener('keydown', ev => {
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[role=button]')) { ev.preventDefault(); return own(ev); }
        const b = ev.target.closest('.qlist .qrow'), to = { ArrowUp: -1, ArrowDown: 1 }[ev.key]; if (!b || ev.target !== b || !(to || ['Delete', 'Backspace', 'Enter'].includes(ev.key))) return;
        ev.preventDefault(); const k = +b.dataset.k, i = room.run().r.q.findIndex(c => c.k === k); if (ev.key === 'Enter') room.act('now', [k]); else if (!to) room.act('drop', [k]); else if (i + to >= 0) room.act('place', [k, i + to]);
      });
    };
    return { html, wire, paint, more, act, stop: drop, esc() { if (g && g.moved) { drop(); paint(); return true; } return false; } };
  };
  U.lvDay = d => new Intl.DateTimeFormat(CY.i18n.lang, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + d)));   /* const-ok 2024-01-01 是周一 */
  /* 没事的时候做什么：一排小图标，周头页和自己的小卡上是同一排 */
  U.lvIdle = (L, icon) => `<button data-a="def," aria-pressed="${!V.picked(L) && !V.idleOff(L)}"><span class="qi">🔀</span><span>${esc(t('idle_mix'))}</span></button>` + V.idleActs(L).map(a => `<button data-a="def,${a}" aria-pressed="${a === V.picked(L)}" title="${esc(V.text(L, 'acts.' + a))}"><span class="qi">${icon(a)}</span><span class="qn">${esc(V.text(L, 'acts.' + a))}</span></button>`).join('') + `<button data-a="def,${V.OFF}" aria-pressed="${V.idleOff(L)}"><span class="qi">🚫</span><span class="qn">${esc(t('idle_off'))}</span></button>`;
})(globalThis.CY = globalThis.CY || {});
