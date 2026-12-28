/* 故事关底边的时间轴：左端永远是现在，安排好的事是一个个块，整条往左流。横轴按规则秒走，夜里快进，自然就窄。
   只画 V.forecast 和 V.marks 给的东西，挪和放下都交回 V.move、V.order、V.cancel；拖动时先在一份副本上试排给人看。
   room 是外面那一页给的：{ $, put, icon, label, run(), act(a, args), small() }。规则在 src/core/level.js */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const MIN = 44, GAP = 2, NAMED = 62, SLIP = 8, HOLD = 400, OPEN = 4000, LIFT = 48, OUT = 34;   /* const-ok 像素与毫秒：块的最小宽、块距、写得下名字的宽、算拖动的位移、长按、菜单留多久、影子抬高、离开多远算拖出去 */
  const T = () => V.rules().live;

  U.levelLine = room => {
    const { $, put } = room;
    let g = null, menu = null, shut = 0, eat = 0, pps = 0, drawn = '', shown = null;   /* 手里拖着的，开着的小菜单；一秒几像素 */

    const html = () => '<div class="lvtl" role="group"><div class="tlnow"></div><div class="tlrail"><div class="tlflow"><div class="tlback"></div><div class="tlsoft"></div><div class="tlq"></div></div><div class="tlpins"></div><p class="tlhint"></p></div><p class="tlsay"></p><div class="tlmenu" role="group" hidden></div><span class="tlread" aria-live="polite"></span></div>';
    const clock = (L, s) => { const h = V.clock(L, s).hour; return String(Math.floor(h + 1e-6)).padStart(2, '0') + ':00'; };   /* const-ok 钟点两位数，浮点误差 */
    const px = s => (s * pps).toFixed(1) + 'px';

    /* 一周的刻度、夜里和上学，只随宽度、关卡和语言重画 */
    const back = L => {
      const key = [L.id, pps, CY.i18n.lang].join('/'); if (key === drawn) return; drawn = key;
      const day = d => new Intl.DateTimeFormat(CY.i18n.lang, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + d))), step = room.small() ? 4 : 3, up = T().day[0]; let out = '';   /* const-ok 2024-01-01 是周一；每几小时写一次钟点 */
      for (const s of V.spans(L)) {
        if (s.fast) { out += `<i class="tlband ${s.away ? 'away' : 'night'}" style="left:${px(s.t)};width:${px(s.end - s.t)}"><span>${esc(t(s.away ? 'school' : 'night'))}</span></i>`; continue; }
        for (let h = s.from; h < s.to; h++) { const word = h === up ? day(s.day) : h % step ? '' : h + ':00', at = s.t + (h - s.from) / (s.to - s.from) * (s.end - s.t); out += `<i class="tltick${word ? ' long' : ''}" style="left:${px(at)}">${word ? `<span>${esc(word)}</span>` : ''}</i>`; }
      }
      put($('.tlback'), out);
    };
    /* 块怎么摆：最窄 MIN，挤开的往右让；放不进眼前这一段的收到右端，仍然点得到 */
    const lay = (L, r, edge) => {
      let right = -1e9; const all = V.forecast(L, r).map((f, i) => { const at = f.start * pps, long = (f.end - f.start) * pps, x = Math.max(at, right + GAP), w = Math.max(MIN, long); right = x + w; return { ...f, c: r.q[i], at, long, x, w }; });   /* const-ok 比一切都小 */
      let n = 0; while (n < all.length && all[all.length - 1 - n].x + MIN > edge - n * (MIN + GAP)) n++;
      const flow = all.slice(0, all.length - n), end = flow[flow.length - 1]; if (end) end.w = Math.max(MIN, Math.min(end.w, edge - n * (MIN + GAP) - GAP * 2 - end.x)); return { flow, pins: all.slice(all.length - n) };
    };
    const block = (L, r, b, pin) => {
      const c = b.c, urgent = c.item || c.sure || !(c.act in L.acts), why = c.sure ? t('sure_hint') : b.over ? t('over_hint') : b.late ? t('late_hint') : t('drop'), name = [room.label(c.act), clock(L, b.start), esc(why)].join(' · '), wide = !pin && b.w >= NAMED;
      return `<button data-a="drop,${c.k}"${c.sure ? ' disabled' : ''} class="tlb${urgent ? ' urgent' : ''}${c.sure ? ' sure' : ''}${b.late ? ' late' : ''}${b.over ? ' over' : ''}${g && g.moved && (g.k || g.mine) === c.k ? ' held' : ''}" title="${name}" aria-label="${name}"${pin ? '' : ` style="left:${b.x.toFixed(1)}px;width:${b.w.toFixed(1)}px"`}><span class="qi">${room.icon(c.act)}</span>${wide ? `<span class="qn">${room.label(c.act)}</span>` : ''}${b.late ? '<i class="ql">⏰</i>' : ''}<i class="qx">${c.sure ? '🔒' : '×'}</i></button>`;
    };
    /* 块真正占的那一段、日历上的事、喊声的期限 */
    const soft = (L, r, from, to, flow) => {
      const out = [], bar = (cls, a, w, more = '') => out.push(`<i class="${cls}" style="left:${a.toFixed(1)}px;width:${w.toFixed(1)}px">${more}</i>`), near = m => (m.end || m.t) >= from && m.t <= to;
      for (const m of V.marks(L, r).filter(near)) {
        if (m.kind === 'lost') bar('tlband lost', m.t * pps, (m.end - m.t) * pps, `<span>${esc(t('lost_band'))}</span>`);
        else if (m.kind === 'date') out.push(`<i class="tlflag" style="left:${px(m.t)}" title="${esc(t('date'))}"><span>🚩${Math.floor(V.clock(L, m.t).hour + 1e-6)}:00 ${esc(t('date'))}</span></i>`);   /* const-ok 浮点误差 */
        else out.push(`<i class="tlcare" style="left:${px(m.t)}">${room.icon(m.act)}</i>`);
      }
      if (r.cur && !r.out) bar('tlcur', r.cur.from * pps, (r.cur.until - r.cur.from) * pps);
      for (const b of flow) { bar('tlbar' + (b.c.item || b.c.sure ? ' urgent' : ''), b.at, b.long); if (b.x - b.at > MIN / 4) bar('tlink', b.at, b.x - b.at); }   /* const-ok 挤开一点点不画线 */
      const taken = [r.cur, ...r.q].filter(Boolean).map(c => c.item), due = [];
      for (const o of r.open.filter(o => !taken.includes(o.id) && o.until <= to).sort((a, b) => a.until - b.until)) { const last = due[due.length - 1]; if (last && (o.until - last.t) * pps < T().line.merge) last.n++; else due.push({ t: o.until, act: o.act, n: 1 }); }
      for (const d of due.slice(0, room.small() ? 3 : due.length)) out.push(`<i class="tldue${(d.t - r.t) * pps < 9 ? ' edge' : ''}" style="left:${px(d.t)}"><span>${room.icon(d.act)}</span>${d.n > 1 ? `<b>${d.n}</b>` : ''}</i>`);   /* const-ok 手机最多画三个；9 是小头像的半宽 */
      put($('.tlsoft'), out.join(''));
    };
    const now = (L, r) => {
      const c = r.cur, a = V.def(L), n = $('.tlnow');
      put(n, c ? `<button data-a="drop,${c.k}"${c.sure ? ' disabled' : ''} class="running${c.item || c.sure ? ' urgent' : ''}" title="${room.label(c.act)} · ${esc(t(c.sure ? 'sure_hint' : 'drop'))}" aria-label="${room.label(c.act)} · ${esc(t(c.sure ? 'sure_hint' : 'drop'))}"><span class="qi">${room.icon(c.act)}</span><span class="qn">${Math.round(Math.max(0, Math.min(1, (r.t - c.from) / (c.until - c.from))) * 100)}%</span><i class="qx">${c.sure ? '🔒' : '×'}</i></button>`
        : `<span class="tldef" title="${esc(t('idle_h'))}"><span class="qi">${room.icon(a)}</span><span class="qn">${esc(t('idle_short'))}</span></span>`);
      if (c) n.firstElementChild.style.setProperty('--progress', Math.max(0, Math.min(1, (r.t - c.from) / (c.until - c.from))) * 100 + '%');   /* const-ok 百分比 */
    };
    const paint = () => {
      const { L, r } = room.run(), look = g && g.moved && g.view ? g.view : r, box = $('.tlrail'), width = box.clientWidth, span = (room.small() ? T().line.hours_small : T().line.hours) * T().hour; if (!width) return;
      if (shown !== r) { shown = r; drop(); shutMenu(); }
      pps = width / span; back(L); const at = g ? g.t : r.t, spot = lay(L, look, (at + span) * pps);
      $('.tlflow').style.transform = `translateX(${(-at * pps).toFixed(1)}px)`; $('.tlflow').classList.toggle('still', !!g);
      if (room.dial) room.dial.paint(look); now(L, look); soft(L, look, at, at + span, spot.flow); put($('.tlq'), spot.flow.map(b => block(L, look, b)).join('')); put($('.tlpins'), spot.pins.map(b => block(L, look, b, true)).join(''));
      const all = [look.cur, ...look.q].filter(Boolean), over = [...spot.flow, ...spot.pins].some(b => b.over);
      put($('.tlhint'), all.length || r.w || r.open.length ? '' : esc(t('axis_hint'))); put($('.tlsay'), [all.some(c => c.sure) && '🔒 ' + t('sure_hint'), over && t('over_hint')].filter(Boolean).map(esc).join(' · '));
      if (menu) drawMenu(L, r);
    };

    /* ---------- 小菜单：长按一块出三个按钮，点「现在」的空位换没事时做什么 ---------- */
    const drawMenu = (L, r) => {
      const m = $('.tlmenu'), host = $('.lvtl').getBoundingClientRect(), from = menu.kind === 'def' ? $('.lvdef') : $(`.lvtl [data-a="drop,${menu.k}"]`);
      if (!from || (menu.kind === 'block' && !r.q.some(c => c.k === menu.k))) return shutMenu();
      put(m, menu.kind === 'def' ? U.lvIdle(L, room.icon) : [['sooner', '◀ '], ['later', ''], ['put_down', '× ']].map(([a, s]) => `<button data-a="${a === 'put_down' ? 'drop' : a},${menu.k}"><span>${s}${esc(t(a))}${a === 'later' ? ' ▶' : ''}</span></button>`).join(''));
      m.hidden = false; m.setAttribute('aria-label', menu.kind === 'def' ? t('idle_h') : room.label(menu.act)); const q = from.getBoundingClientRect(); if (!g) m.style.left = Math.max(0, Math.min(host.width - m.offsetWidth, q.left - host.left + q.width / 2 - m.offsetWidth / 2)) + 'px';   /* const-ok 对着块的正中 */
    };
    const shutMenu = () => { clearTimeout(shut); if (!menu) return; menu = null; const m = $('.tlmenu'); if (m) m.hidden = true; };
    const openMenu = x => { menu = x; clearTimeout(shut); if (x.kind === 'block') shut = setTimeout(shutMenu, OPEN); paint(); };

    /* ---------- 挪 ---------- */
    const read = k => { const { L, r } = room.run(), f = V.forecast(L, r).find(q => q.k === k), c = f || (r.cur && r.cur.k === k ? r.cur : null); if (c) tell(room.label(c.act), clock(L, f ? f.start : r.t)); };
    const tell = (...s) => { $('.tlread').innerHTML = s.join(' · '); };
    const nudge = (k, by, whole) => {
      const { L, r } = room.run(), F = V.forecast(L, r), i = F.findIndex(f => f.k === k); if (i < 0) return;
      const at = V.abs(L, F[i].start), before = V.abs(L, i ? F[i - 1].end : r.cur ? r.cur.until : r.t), slack = at - before >= T().line.snap;
      const ok = V.move(L, r, k, !whole || (by < 0 && !slack) ? { index: i + by } : { at: at + by * T().line.snap }); if (ok) read(k); else tell(esc(t('over_hint')));
    };
    /* 外面那一页收到的点按，时间轴自己认得的在这里做 */
    const act = (a, args) => {
      const { L, r } = room.run(), k = +args[0];
      if (a === 'drop') { const c = [r.cur, ...r.q].find(q => q && q.k === k); shutMenu(); if (c && V.cancel(L, r, k)) tell(room.label(c.act), esc(t('put_down'))); }
      else if (a === 'sooner' || a === 'later') { nudge(k, a === 'later' ? 1 : -1, true); openMenu(menu || { kind: 'block', k }); }
      else if (a === 'shift') nudge(k, +args[1], args[2] === '1');
      else if (a === 'place') { const ok = args[2] === 'card' ? V.order(L, r, args[0], null, args[1]) : V.move(L, r, k, args[1]); if (ok) read(args[2] === 'card' ? r.q.concat(r.cur || []).reduce((m, c) => Math.max(m, c.k), 0) : k); else tell(esc(t('over_hint'))); }
      else return false;
      return true;
    };

    /* ---------- 手：点一下是放下，横着拖是挪，按住不动出菜单；从卡片拖上来是放到某一刻 ---------- */
    const drop = () => { if (!g) return; clearTimeout(g.wait); if (g.ghost) g.ghost.remove(); const n = $('.lvtl'); if (n) n.classList.remove('bad', 'aim'); g = null; };
    const drag = ev => {
      const { L, r } = room.run(), box = $('.tlrail').getBoundingClientRect(), line = $('.lvtl').getBoundingClientRect(), frame = $('.lvframe').getBoundingClientRect();
      const x = ev.clientX - g.off, hour = room.dial && room.dial.hourAt(ev), over = hour !== null || ev.clientY > line.top - OUT && ev.clientY < line.bottom + OUT && ev.clientX > line.left - OUT && ev.clientX < line.right + OUT;
      g.ghost.style.transform = `translate(${ev.clientX - MIN / 2 - frame.left}px, ${ev.clientY - frame.top - (g.touch ? LIFT + MIN / 2 : MIN / 2)}px)`;   /* const-ok 影子正中对着指针 */
      const s = hour !== null ? V.tOf(L, hour) : Math.max(r.t, g.t + (x - box.left) / pps), left = s * pps, copy = JSON.parse(JSON.stringify(r)), call = r.q.some(c => c.k === g.k && c.item) && r.open.find(o => o.id === r.q.find(c => c.k === g.k).item);
      /* 先后看指针越过了哪几块的中线，按拖之前的样子算：小事画得比真的宽，按钟点算会错一位。指针还压在前一块上就贴着它，过去了才算推后 */
      const here = g.t * pps + ev.clientX - box.left, index = lay(L, r, Infinity).flow.filter(b => b.k !== g.k && b.x + b.w / 2 < here).length, prev = lay(L, { ...r, q: r.q.filter(c => c.k !== g.k) }, Infinity).flow[index - 1];   /* const-ok 块的正中 */
      const was = prev && lay(L, r, Infinity).flow.find(b => b.k === prev.k), gap = was && here < was.x + was.w ? 0 : left - (prev ? prev.x + prev.w : Math.max(r.t, r.cur ? r.cur.until : 0) * pps);
      g.to = !over ? null : hour !== null ? { at: hour } : gap >= T().line.snap * T().hour * pps ? { index, at: V.abs(L, s) } : { index }; const fine = over && (g.k ? V.move(L, copy, g.k, g.to) : V.order(L, copy, g.act, null, g.to)); if (!g.k) g.mine = fine ? Math.max(...[copy.cur, ...copy.q].filter(Boolean).map(c => c.k)) : 0;
      if (g.k && !over) copy.q = copy.q.filter(c => c.k !== g.k);
      g.view = copy; $('.lvtl').classList.toggle('bad', !!over && (!fine || (!!call && s > call.until))); $('.lvtl').classList.toggle('aim', !!over); g.ghost.classList.toggle('out', !over); paint();
    };
    const wire = () => {
      const f = $('.lvframe'), line = $('.lvtl');
      f.addEventListener('pointerdown', ev => {
        eat = 0; if (g) { eat = performance.now(); drop(); return paint(); } if (menu && !ev.target.closest('.tlmenu') && !ev.target.closest('[data-a=defs]')) shutMenu(); if (ev.button) return;
        const b = ev.target.closest('.tlb, .ckpin, .tlnow button, .lvacts .rcard:not(.lvdef)'); if (!b || b.disabled || !room.ready()) return;
        const [a, v] = b.dataset.a.split(','), q = b.getBoundingClientRect(); g = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, touch: ev.pointerType === 'touch', t: room.run().r.t, off: b.matches('.tlb') ? ev.clientX - q.left : MIN / 2, icon: b.querySelector('.qi, .av').innerHTML, fixed: b.matches('.tlnow button') };   /* const-ok 卡片拖出来的影子对着正中 */
        if (a === 'act' || a === 'who') g.act = v; else g.k = +v; if (b.matches('.tlb, .ckpin')) g.wait = setTimeout(() => { if (!g || g.moved) return; const c = room.run().r.q.find(q => q.k === g.k); if (c) { g.long = true; openMenu({ kind: 'block', k: c.k, act: c.act }); } }, HOLD);
      });
      f.addEventListener('pointermove', ev => {
        if (!g || ev.pointerId !== g.id || g.fixed) return;
        if (!g.moved) {
          const dx = Math.abs(ev.clientX - g.x), dy = Math.abs(ev.clientY - g.y); if ((g.touch && g.k ? dx : Math.hypot(dx, dy)) < SLIP) return;
          g.moved = true; clearTimeout(g.wait); shutMenu(); try { f.setPointerCapture(g.id); } catch (e) { /* 指针已经没了 */ }
          g.ghost = document.createElement('div'); g.ghost.className = 'tlghost'; g.ghost.innerHTML = `<span class="qi">${g.icon}</span>`; f.appendChild(g.ghost);
        }
        drag(ev);
      });
      f.addEventListener('pointerup', ev => {
        if (!g || ev.pointerId !== g.id) return; const { k, act: a, to, moved, long } = g; if (moved || long) eat = performance.now(); drop();
        if (moved && to) room.act('place', [k || a, to, k ? 'block' : 'card']); else if (moved && k) room.act('drop', [k]); else paint();
      });
      f.addEventListener('pointercancel', ev => { if (g && ev.pointerId === g.id) { drop(); paint(); } });
      f.addEventListener('click', ev => { if (eat && performance.now() - eat < HOLD) { eat = 0; ev.stopPropagation(); ev.preventDefault(); } }, true);
      f.addEventListener('touchmove', ev => { if (g && g.moved) ev.preventDefault(); }, { passive: false });   /* 已经在拖了，往上拖出去时页面不跟着滚 */
      f.addEventListener('contextmenu', ev => { if (ev.target.closest('.lvtl, .lvacts')) ev.preventDefault(); });
      line.addEventListener('keydown', ev => {
        const b = ev.target.closest('.tlb'), to = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (!b || !(to || ev.key === 'Delete' || ev.key === 'Backspace')) return;
        ev.preventDefault(); const k = b.dataset.a.split(',')[1]; if (to) room.act('shift', [k, to, ev.shiftKey ? '1' : '']); else room.act('drop', [k]);
      });
    };
    return {
      html, wire, paint, act, stop() { drop(); clearTimeout(shut); menu = null; shown = null; drawn = ''; },
      held: () => (g && g.moved ? g.k || g.mine : 0),
      choose() { if (menu && menu.kind === 'def') shutMenu(); else openMenu({ kind: 'def' }); paint(); }, shut: shutMenu,
      /* Esc 先收起手里的和菜单 */
      esc() { if (g && g.moved) { eat = performance.now(); drop(); paint(); return true; } if (menu) { shutMenu(); paint(); return true; } return false; },
    };
  };
  /* 没事的时候做什么：一排小图标，开头页和时间轴上是同一排 */
  U.lvIdle = (L, icon) => V.idleActs(L).map(a => `<button data-a="def,${a}" aria-pressed="${a === V.def(L)}" title="${esc(V.text(L, 'acts.' + a))}"><span class="qi">${icon(a)}</span><span class="qn">${esc(V.text(L, 'acts.' + a))}</span></button>`).join('');
})(globalThis.CY = globalThis.CY || {});
