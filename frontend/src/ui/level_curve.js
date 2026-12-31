/* 结局页上每个人这几周的身和心：一人一小张图，两条线，横着是一天天。数来自 level_well.js 存下的 r.well.tr。
   U.lifeCurve.html({ L, curve, from, meals, name, icon }) 出图，wire(box) 接上指着看数。只画，不知道规则。 */
(function (CY) {
  const V = CY.level, W = CY.levelWell, U = CY.ui = CY.ui || {}, X = U.lifeCurve = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const B = { w: 320, h: 116, l: 6, r: 70, t: 10, b: 22 };   /* const-ok 画布：宽高和四边 */
  const DAY = 24;   /* const-ok 一天 24 小时 */
  const px = (i, n) => B.l + (B.w - B.l - B.r) * (n > 1 ? i / (n - 1) : 0), py = v => B.t + (B.h - B.t - B.b) * (1 - v / 100);   /* const-ok 百分数 */
  /* 一周从周一早上到周日夜里，有 per() 个点；下一周从上一周的末点接着 */
  let hours = null;   /* 主角这一章的一天从几点到几点 */
  const per = () => { const T = hours || V.rules().live.day; return Math.floor((6 * DAY + T[1] - T[0]) / W.doc().sample); };   /* const-ok 周日是第七天 */
  /* 一周的末点是周日夜里，不算下一周的周一 */
  const spot = i => { const wk = Math.max(0, Math.ceil(i / per()) - 1), h = (i - wk * per()) * W.doc().sample + V.rules().live.day[0]; return { wk, d: Math.floor(h / DAY), h: h % DAY }; };
  const dayName = (i, from) => { const q = spot(i); return { week: q.wk + from + 1, day: new Intl.DateTimeFormat(CY.i18n.lang, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + q.d))) }; };   /* const-ok 2024-01-01 是周一 */
  const when = (i, from) => { const q = dayName(i, from); return `${t('week_n', { n: q.week })} · ${q.day}`; };
  const hue = own => [own ? 'pep' : 'body', 'mind'];   /* 你自己的第一条是精力；早先存下的没有它，还画身体 */
  const one = (list, name, icon, from, own) => {
    const HUE = hue(own);
    const n = list.length, line = j => list.map((p, i) => `${i ? 'L' : 'M'}${px(i, n).toFixed(1)} ${py(p[j]).toFixed(1)}`).join(''), last = list[n - 1], gap = 13, ys = last.map(py); if (Math.abs(ys[0] - ys[1]) < gap) { const m = (ys[0] + ys[1]) / 2, up = ys[0] <= ys[1] ? 0 : 1; ys[up] = m - gap / 2; ys[1 - up] = m + gap / 2; }   /* const-ok 两个尾数不叠 */
    const low = V.rules().live.hot * 100, many = n - 1 > per();   /* const-ok 百分数 */
    /* 一周的图标每一天，几周的只标每周开头 */
    const starts = list.map((_, i) => i).filter(i => i < n - 1 && (many ? i % per() === 0 : i === 0 || spot(i).d !== spot(i - 1).d)), ticks = starts.map(i => `<line class="cvday" x1="${px(i, n)}" x2="${px(i, n)}" y1="${B.t}" y2="${B.h - B.b}"/><text x="${px(i, n) + 2}" y="${B.h - 7}">${esc(many ? t('week_n', { n: Math.floor(i / per()) + from + 1 }) : dayName(i, from).day)}</text>`).join('');   /* const-ok 画布上的小距离 */
    const worst = HUE.map((_, j) => list.reduce((a, p, i) => (p[j] < list[a][j] ? i : a), 0)), j = list[worst[0]][0] <= list[worst[1]][1] ? 0 : 1, at = worst[j], v = list[at][j];
    const told = v <= V.rules().live.fair * 100 ? t('curve_low', { when: when(at, from), what: t(HUE[j]), n: v }) : t('curve_fine');   /* const-ok 百分数 */
    return `<figure class="cv" data-n="${n}" data-list="${list.map(p => p.join(':')).join(',')}" data-from="${from}" data-own="${own ? 1 : ''}"><figcaption><span class="cvface">${icon}</span><b>${name}</b><span class="mute">${esc(told)}</span></figcaption>
      <svg viewBox="0 0 ${B.w} ${B.h}" role="img" aria-label="${name} ${esc(told)}">${ticks}<rect class="cvlow" x="${B.l}" width="${B.w - B.l - B.r}" y="${py(low)}" height="${py(0) - py(low)}"/><line class="cvbase" x1="${B.l}" x2="${B.w - B.r}" y1="${py(0)}" y2="${py(0)}"/>
      ${HUE.map((k, i) => `<path class="cv-${k}" d="${line(i)}"/><circle class="cv-${k}" cx="${px(n - 1, n)}" cy="${py(last[i])}" r="4"/><text class="cvend" x="${B.w - B.r + 8}" y="${ys[i] + 4}">${esc(t(k))} ${last[i]}</text>`).join('')}<line class="cvhair" y1="${B.t}" y2="${B.h - B.b}" hidden/></svg><span class="cvtip" hidden></span></figure>`;   /* const-ok 画布上的小距离 */
  };
  X.html = ({ L, curve: raw, from, meals, name, icon }) => {
    const own = k => k === 'me' && raw.me.every(p => p[2] !== undefined);
    const curve = Object.fromEntries(Object.entries(raw).map(([k, a]) => [k, a.map(p => V.barPoint(own(k) ? p : p.slice(0, 2)))]));   /* 和过日子时的条同一套数，0 就是见底 */
    hours = V.dayOf(L);
    const who = Object.keys(curve).filter(k => curve[k].length > 1); if (!who.length) return '';
    const len = curve[who[0]].length, rows = curve[who[0]].map((_, i) => i).filter(i => i === len - 1 || i + 1 < len && (spot(i).d !== spot(i + 1).d));   /* 每天夜里的数 */
    return `<h2>${esc(t('curve_h'))}</h2><p class="cvkey">${raw.me && own('me') ? `<span><i class="cv-pep"></i>${esc(t('pep'))}</span>` : ''}<span><i class="cv-body"></i>${esc(t('body'))}</span><span><i class="cv-mind"></i>${esc(t('mind'))}</span><span><i class="cvlow"></i>${esc(t('curve_band'))}</span></p>${meals[0] + meals[1] ? `<p>🍲 ${esc(t('curve_meals', { hot: meals[0], cold: meals[1] }))}</p>` : ''}
      <div class="cvs">${who.map(k => one(curve[k], name(k), icon(k), from, own(k))).join('')}</div>
      <details class="cvtable"><summary>${esc(t('curve_table'))}</summary><div><table><thead><tr><th></th>${who.map(k => `<th>${name(k)}<br><small>${esc(t(hue(own(k))[0]))} / ${esc(t('mind'))}</small></th>`).join('')}</tr></thead><tbody>${rows.map(i => `<tr><th>${esc(when(i % per() ? i : i - 1, from))}</th>${who.map(k => { const p = curve[k][i] || curve[k][curve[k].length - 1]; return `<td>${p[0]} / ${p[1]}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  };
  X.wire = box => {
    for (const f of box.querySelectorAll('.cv')) {
      const svg = f.querySelector('svg'), hair = f.querySelector('.cvhair'), tip = f.querySelector('.cvtip'), list = f.dataset.list.split(',').map(p => p.split(':').map(Number)), n = list.length, from = +f.dataset.from;
      const off = () => { hair.setAttribute('hidden', ''); tip.hidden = true; };
      svg.addEventListener('pointermove', ev => {
        const q = svg.getBoundingClientRect(), k = B.w / q.width, i = Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - q.left) * k - B.l) / (B.w - B.l - B.r) * (n - 1)))), x = px(i, n);
        hair.removeAttribute('hidden'); hair.setAttribute('x1', x); hair.setAttribute('x2', x); tip.hidden = false; const h = spot(i).h;
        tip.textContent = `${when(i, from)} ${String(h).padStart(2, '0')}:00 · ${t(hue(f.dataset.own)[0])} ${list[i][0]} · ${t('mind')} ${list[i][1]}`; tip.style.left = Math.max(0, Math.min(q.width - tip.offsetWidth, x / k - tip.offsetWidth / 2)) + 'px';   /* const-ok 钟点两位数，放在正中 */
      });
      svg.addEventListener('pointerleave', off);
    }
  };
})(globalThis.CY = globalThis.CY || {});
