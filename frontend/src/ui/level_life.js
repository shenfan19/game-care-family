/* 这一生：从七岁往后，过了的一站一屏，照片和那一周留下的几件真事；还没过的连成一段，只留一个问题，点了就去那一章。最后一屏是合起来的几个数，十一章都经历过才有结尾。
   自己往下放，也能点着走；点了就停下来。几件事是 V.tell 记在 V.data.life.told 里的，早先过完的章没有，就照实说没有。
   U.lifeStory.told(章, 那几件事) 给结局页用。只画，不知道规则 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {}, X = U.lifeStory = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, big = (a, text, main) => `<button class="lvgo${main ? ' primary' : ''}" data-a="${esc(a)}">${esc(text)}</button>`;
  let i = 0, given = false, sure = false, local = false, on = null;
  const S = () => V.rules().story, one = n => new Intl.NumberFormat(CY.i18n.lang, { maximumFractionDigits: 1 }).format(n);
  const dayName = d => new Intl.DateTimeFormat(CY.i18n.lang, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + d)));   /* const-ok 2024-01-01 是周一 */
  const seen = id => V.life().seen[id], ageOf = id => V.nodes()[id].age;

  /* 那一周的几件事写成话，最多三句 */
  const lines = (id, q) => {
    const L = V.get(id, q.life, null, null), name = k => CY.levelWays.name(L, k), out = [], has = p => p && p[0] in L.look.cast;
    if (q.fail) out.push(t('told_fail'));
    if (q.up) out.push(!has(q.whom) ? t('told_up', { n: q.up }) : q.whom[1] >= q.up ? t('told_up_all', { n: q.up, name: name(q.whom[0]) }) : t('told_up_some', { n: q.up, m: q.whom[1], name: name(q.whom[0]) })); else if (q.sleep && q.sleep < S().short) out.push(t('told_sleep', { h: one(q.sleep) }));
    if (q.cold === 1 && q.day >= 0) out.push(t('told_cold_day', { day: dayName(q.day) })); else if (q.cold) out.push(t('told_cold', { n: q.cold })); else if (q.meals) out.push(t('told_warm'));
    if (has(q.with) && q.with[1] >= 1) out.push(t('told_with', { name: name(q.with[0]), h: one(q.with[1]) }));
    return out;
  };
  X.told = (id, q) => { const a = lines(id, q); return a.length ? `<p class="lvtold">${a.map(esc).join('<br>')}</p>` : ''; };

  /* 过了的一站一屏，没过的连成一段，最后一屏收尾 */
  const steps = () => {
    const out = []; for (const id of V.path()) { if (seen(id)) out.push({ id }); else if (out.length && out[out.length - 1].gap) out[out.length - 1].gap.push(id); else out.push({ gap: [id] }); }
    return out.some(q => q.id) ? [...out, { end: true }] : [{ none: true }];
  };
  const photo = id => { const e = Object.values(V.data.pics).filter(q => q && q.level === id && q.fail).pop(); return seen(id) === 'fail' ? (e ? U.album.picture(e) : U.album.photo(id)) : U.album.photo(id); };
  const span = g => (g.length > 1 ? t('life_gap_h', { a: ageOf(g[0]), b: ageOf(g[g.length - 1]) }) : t('life_gap1_h', { a: ageOf(g[0]) }));
  const blank = id => `<button class="lvblank" data-a="open,${id}"><u>${esc(t('age', { n: ageOf(id) }))}</u><span>${esc(t('gap.' + id))}</span></button>`;
  const title = id => { const at = V.life().at; V.visit(id); const x = V.text(V.get(id), 'title'); V.life().at = at; return x; };
  const sums = () => {
    const all = V.path().filter(seen), T = all.map(id => V.life().told[id]).filter(Boolean), add = k => T.reduce((a, q) => a + q[k], 0), up = add('up'), near = add('near'), out = [];
    if (up) out.push(t('sum_up', { n: up }), t('sum_up_you')); if (near >= 1) out.push(t('sum_near', { h: one(Math.round(near)) })); if (T.length && T.length < all.length) out.push(t('sum_part', { n: all.length - T.length })); return out;
  };
  const PAGE = {
    none: () => `<div class="lsbox lsword"><h1>${esc(t('life_none_h'))}</h1><p>${esc(t('life_none'))}</p>${big('open,' + V.path()[0], t('life_first'), true)}</div>`,
    id: ({ id }) => { const q = V.life().told[id]; return `<div class="lsbox"><div class="lspic${seen(id) === 'fail' ? ' dim' : ''}">${photo(id)}</div><div><h1><u>${esc(t('age', { n: ageOf(id) }))}</u>${esc(title(id))}</h1>${q ? X.told(id, q) : `<p class="mute">${esc(t('life_old'))}</p>`}</div></div>`; },
    gap: ({ gap }) => `<div class="lsbox lsword"><h1>${esc(span(gap))}</h1><div class="lsgap">${gap.map(blank).join('')}</div></div>`,
    end() {
      const left = V.path().filter(id => !seen(id)), n = V.path().length - left.length, say = sums().map(x => `<p>${esc(x)}</p>`).join('');
      if (!left.length) { const L = V.get('couple'); return `<div class="lsbox"><div class="lspic">${U.album.photo(V.path()[0])}</div><div><h1>${esc(t('life_end_h'))}</h1>${say}<p>${esc(t('life_end'))}</p>${given ? `<p class="lvtold">${esc(t('life_gave', { name: CY.levelWays.name(L, 'kid') }))}</p>${local ? `<p class="mute">${esc(t('life_nosave'))}</p>` : big('lifeSave', t('life_save'), true)}${big('home', t('others'))}${big('lifeNew', t(sure ? 'new_life_sure' : 'new_life'))}` : big('lifeGive', t('life_give'), true)}</div></div>`; }
      const runs = steps().filter(q => q.gap).map(q => q.gap).sort((a, b) => b.length - a.length)[0], mid = runs[Math.floor(runs.length / 2)];   /* const-ok 最长的那段正中一章 */
      return `<div class="lsbox lsword"><h1>${esc(t('life_btn'))}</h1>${say}<p>${esc(n <= S().few ? t('life_few') : span(runs))}</p>${blank(mid)}${big('home', t('others'))}</div>`;
    },
  };
  const page = () => { const a = steps(); i = Math.max(0, Math.min(a.length - 1, i)); const q = a[i]; return PAGE[q.none ? 'none' : q.id ? 'id' : q.gap ? 'gap' : 'end'](q); };
  /* 十一盏灯：过了的亮着，正看着的那盏大一点；没过的一段共用一屏 */
  const lamps = () => { const a = steps(); if (a.length < 2) return ''; return `<div class="lslamps" role="group" aria-label="${esc(t('life_btn'))}">${V.path().map(id => { const k = a.findIndex(q => q.id === id || (q.gap || []).includes(id)), h = seen(id); return `<button data-a="lifeAt,${k}" class="${h === 'done' ? 'lit' : h ? 'half' : ''}"${k === i ? ' aria-current="step"' : ''} title="${esc(t('age', { n: ageOf(id) }))}" aria-label="${esc(t('age', { n: ageOf(id) }))}"><i></i></button>`; }).join('')}<button data-a="lifeAt,${a.length - 1}" class="home${a[a.length - 1].end && !V.path().some(id => !seen(id)) ? ' lit' : ''}"${i === a.length - 1 ? ' aria-current="step"' : ''} title="${esc(t('life_btn'))}" aria-label="${esc(t('life_btn'))}">⌂</button></div>`; };
  const bar = () => { const n = steps().length; return n < 2 ? '' : `<div class="lsbar"><button data-a="lifeAt,${i - 1}"${i ? '' : ' disabled'} aria-label="${esc(t('life_prev'))}">←</button><button data-a="lifePlay"${i < n - 1 ? '' : ' disabled'}>${on && on.run && i < n - 1 ? '⏸ ' + esc(t('life_stop')) : '▶ ' + esc(t('life_play'))}</button><button data-a="lifeAt,${i + 1}"${i < n - 1 ? '' : ' disabled'} aria-label="${esc(t('life_next'))}">→</button></div>`; };
  X.html = () => `<div class="lvstory">${lamps()}<div class="lspage" aria-live="polite">${page()}</div>${bar()}${V.path().some(seen) && V.path().some(id => !seen(id)) ? `<p class="lsnew"><button data-a="lifeNew">↺ ${esc(t(sure ? 'new_life_sure' : 'new_life'))}</button></p>` : ''}</div>`;

  /* ---------- 存成一张图：十一张照片和合起来的几句话 ---------- */
  X.save = async () => {
    const W = 1200, M = 48, COLS = 4, GAP = 20, w = (W - 2 * M - (COLS - 1) * GAP) / COLS, h = w * 2 / 3, cell = h + 48, ids = V.path(), top = 130, say = [...sums(), t('life_end')], H = top + Math.ceil(ids.length / COLS) * cell + say.length * 40 + M;   /* const-ok 图上的尺寸 */
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#f6f0e6'; g.fillRect(0, 0, W, H);
    const font = (n, b) => { g.font = `${b ? 'bold ' : ''}${n}px system-ui, sans-serif`; }; g.fillStyle = '#33302b'; font(44, true); g.fillText(t('life_btn'), M, 86);   /* const-ok 图上的尺寸 */
    const box = document.createElement('div'); box.innerHTML = ids.map(id => U.album.photo(id)).join('');
    await Promise.all([...box.querySelectorAll('img')].map(q => { q.loading = 'eager'; return q.decode().catch(() => null); }));
    ids.forEach((id, k) => { const x = M + k % COLS * (w + GAP), y = top + Math.floor(k / COLS) * cell, q = box.querySelectorAll('img')[k]; g.fillStyle = '#fffdf8'; g.fillRect(x - 6, y - 6, w + 12, cell - 8); if (q && q.naturalWidth) { g.globalAlpha = seen(id) === 'fail' ? .6 : 1; g.drawImage(q, x, y, w, h); g.globalAlpha = 1; } g.fillStyle = '#a85a32'; font(20); g.fillText(t('age', { n: ageOf(id) }), x, y + h + 26); });   /* const-ok 图上的尺寸 */
    g.fillStyle = '#33302b'; font(26); say.forEach((s, k) => g.fillText(s, M, top + Math.ceil(ids.length / COLS) * cell + 36 + k * 40, W - 2 * M));   /* const-ok 图上的尺寸 */
    try { const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'care-for-you-life.png'; a.click(); } catch (e) { local = true; draw(); }   /* 直接打开本地文件时浏览器不让存 */
  };

  /* ---------- 自己往下放 ---------- */
  /* 换语言会整页重画，每次都找现在的那一块 */
  const rootNow = () => { const q = document.querySelector('#levels .lvstory'); return q && q.parentNode; };
  const draw = () => {
    if (!on) return; on.root = rootNow() || on.root; const was = document.activeElement, a = was && on.root.contains(was) && was.dataset.a, k = a && a.split(',')[0], side = was && was.closest && was.closest('.lsbar') ? [...was.parentNode.children].indexOf(was) : -1, lamp = was && was.closest && was.closest('.lslamps');
    on.root.innerHTML = X.html(); const b = side >= 0 ? on.root.querySelectorAll('.lsbar button')[side] : lamp ? on.root.querySelector('.lslamps [aria-current]') : null;
    if (b && !b.disabled) b.focus({ preventScroll: true }); else if (k) { const h = on.root.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  const wait = () => {
    if (!on) return; clearTimeout(on.timer); const a = steps(); if (!on.run || on.held || i >= a.length - 1) return;
    on.timer = setTimeout(() => { i++; draw(); wait(); }, S()[a[i].gap ? 'gap' : 'stay'] * 1000);   /* const-ok 秒换成毫秒 */
  };
  X.open = () => { i = 0; given = sure = false; };
  X.start = root => { X.stop(); on = { root, run: !matchMedia('(prefers-reduced-motion: reduce)').matches, held: false }; draw(); wait(); };
  X.stop = () => { if (on) clearTimeout(on.timer); on = null; };
  X.hold = x => { if (on) { on.held = x; wait(); } };
  X.at = n => { if (!on) return; i = n; on.run = false; draw(); wait(); };
  X.play = () => { if (!on) return; on.run = !on.run; draw(); wait(); };
  /* 问过一次，再点才真的重来 */
  X.renew = () => { if (sure) return true; sure = true; draw(); return false; };
  X.give = () => { given = true; CY.sound.sfx('done'); draw(); };
})(globalThis.CY = globalThis.CY || {});
