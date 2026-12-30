/* 屋里左上角的钟：十二小时一圈，和墙上的钟一样。盘边的颜色是接下来十二个钟头的天色，所以分得出上午下午。
   排好的事是盘上的一段弧，红线是喊声的期限；钟心写几点和正在做的事。只画 V.forecast 给的东西。
   U.skyAt(h) 是某个钟点的天色，屋子后面的底色和一生那条路也用它；U.oclock(h) 把钟点写成十二小时制 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, DAY = 24, HALF = 12, TURN = 360;   /* const-ok 一天、半天和一圈 */
  /* 钟点、天顶、天边 */
  const SKY = [[0, '#1b2344', '#343d68'], [4.8, '#2a3159', '#5b5577'], [6.2, '#8d86a8', '#f6b58f'], [7.6, '#cfe0ea', '#fde3b8'], [10, '#cfe6f3', '#fbf4e2'], [15, '#d5e8f1', '#fdf0d2'], [17, '#f3d3a3', '#fbcf8c'], [18.4, '#c98a86', '#f59b5e'], [19.8, '#59507f', '#c27a72'], [21.2, '#262e57', '#4c4a77'], [24, '#1b2344', '#343d68']];   /* const-ok 天色 */
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, k) => { const [x, y] = [rgb(a), rgb(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join()})`; };   /* const-ok 十六进制颜色 */
  U.skyAt = hour => { const h = ((hour % DAY) + DAY) % DAY, i = Math.max(1, SKY.findIndex(s => s[0] > h)), [a, b] = [SKY[i - 1], SKY[i]], k = (h - a[0]) / (b[0] - a[0]); return [blend(a[1], b[1], k), blend(a[2], b[2], k)]; };
  /* 一天里的几段，各有名字 */
  const PART = [[5, 'late'], [8, 'dawn'], [11, 'morning'], [13, 'noon'], [17, 'afternoon'], [19.5, 'dusk'], [23, 'evening'], [24, 'late']], FACE = { late: '🌙', dawn: '🌅', morning: '🌤️', noon: '☀️', afternoon: '🌤️', dusk: '🌇', evening: '🌙' };   /* const-ok 钟点 */
  U.partOf = h => PART.find(p => h < p[0])[1];
  U.partIcon = h => FACE[U.partOf(h)];
  /* 十二小时制，十分钟一格；上午下午怎么写照各语言的习惯 */
  U.oclock = (h, n = 6) => { const m = Math.floor((h % DAY) * n + 1e-6) * (60 / n); return new Intl.DateTimeFormat(CY.i18n.lang, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1, 0, m))); };   /* const-ok 十分钟一格 */
  /* 一件事要多久：不到一小时说分，其余说小时，半小时一档 */
  U.lasts = h => (h < 0.96 ? t('mins', { n: Math.max(5, Math.round(h * 12) * 5) }) : t('hours', { n: new Intl.NumberFormat(CY.i18n.lang, { maximumFractionDigits: 1 }).format(Math.round(h * 2) / 2) }));   /* const-ok 五分钟一档 */

  U.levelClock = room => {
    const { $, put, label } = room, R = 70, C = 100;   /* const-ok 表盘的半径，整个盘 200 */
    const deg = h => ((h % HALF) / HALF) * TURN, xy = (h, r) => { const a = (deg(h) - 90) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r].map(v => v.toFixed(1)); };   /* const-ok 十二点在上 */
    const arc = (a, b) => `M${xy(a, R).join(' ')}A${R} ${R} 0 ${b - a > HALF / 2 ? 1 : 0} 1 ${xy(b, R).join(' ')}`;   /* const-ok 半圈以上走大弧 */
    const html = () => `<div class="lvclock" role="img"><div class="ckface"></div><div class="ckback"><svg viewBox="0 0 200 200">${Array.from({ length: HALF }, (_, i) => { const h = i + 1, [x0, y0] = xy(h, 98), [x1, y1] = xy(h, 93), [x, y] = xy(h, 86); return `<path d="M${x0} ${y0}L${x1} ${y1}"/><text x="${x}" y="${y}" data-h="${h}">${h}</text>`; }).join('')}</svg></div><div class="ckarcs"></div><div class="ckhand"><i></i></div><div class="ckmid"></div></div>`;   /* const-ok 刻度 */
    let shown = null;
    /* 指针扫过的地方换成半天以后的天色 */
    const face = now => {
      const at = Math.floor(now * 2) / 2, n = $('.ckface'); if (n._at === at && shown === n) return; n._at = at; shown = n;   /* const-ok 半小时换一次 */
      const stops = Array.from({ length: 49 }, (_, i) => { const p = i / 4, ahead = ((p - now) % HALF + HALF) % HALF; return `${U.skyAt(now + ahead)[1]} ${(i / 48 * TURN).toFixed(1)}deg`; }); n.style.background = `conic-gradient(${stops.join()})`;   /* const-ok 一刻钟一个颜色 */
      for (const x of $('.ckback').querySelectorAll('text')) { const ahead = ((+x.dataset.h - now) % HALF + HALF) % HALF, h = (now + ahead) % DAY; x.classList.toggle('n', h >= 19.5 || h < 5.6); }   /* const-ok 天黑的钟点用浅字 */
    };
    const paint = () => {
      const { L, r } = room.run(), now = V.abs(L, r.t), end = now + HALF - 0.2, c = r.cur, clip = (a, b) => (a >= end ? '' : arc(a, Math.min(end, Math.max(b, a + 0.3)))); face(now);   /* const-ok 太短的画宽一点 */
      const due = r.open.filter(o => ![c, ...r.q].filter(Boolean).some(q => q.item === o.id)).map(o => V.abs(L, o.until)).filter(h => h < end).map(h => `<path class="ckdue" d="M${xy(h, 60).join(' ')}L${xy(h, 80).join(' ')}"/>`);   /* const-ok 期限 */
      const F = V.forecast(L, r).map((f, i) => { const d = clip(V.abs(L, f.start), V.abs(L, f.end)); return d && `<path class="ckarc${r.q[i].item || r.q[i].sure ? ' urgent' : ''}${f.late ? ' late' : ''}${i % 2 ? ' odd' : ''}" d="${d}"/>`; });   /* const-ok 相邻两件深浅不同 */
      put($('.ckarcs'), `<svg viewBox="0 0 200 200"><circle class="cktrack" cx="100" cy="100" r="${R}"/>${c ? `<path class="ckcur" d="${clip(now, V.abs(L, c.until))}"/>` : ''}${F.join('')}${due.join('')}</svg>`);
      $('.ckhand').style.transform = `rotate(${deg(now).toFixed(1)}deg)`;
      const hour = now % DAY; put($('.ckmid'), `<b>${esc(U.oclock(hour))}</b><span>${U.partIcon(hour)} ${esc(t('part_' + U.partOf(hour)))}</span>${c ? `<em>${label(c.act, c)}</em>` : ''}`); $('.lvclock').setAttribute('aria-label', U.oclock(hour));
    };
    return { html, paint };
  };
})(globalThis.CY = globalThis.CY || {});
