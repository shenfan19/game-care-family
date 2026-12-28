/* 屋里左上角的钟：一圈是二十四小时，正午在上，半夜在下，颜色就是那个时辰的天色。指针走到哪就是几点。
   排好的事是圈上的一段弧，图标可以沿着圈拖到别的钟点，拖出去是放下，也可以把卡片拖进来。正在做的事写在钟心，外面一圈是做了多少。
   只画 V.forecast 给的东西；拖动的手感和挪的规矩都在 level_line.js 里，这里只管把指针换成钟点。
   U.skyAt(h) 是某个钟点的天色，屋子后面的底色也用它。 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, DAY = 24, TURN = 360;   /* const-ok 一天和一圈 */
  /* 钟点、天顶、天边 */
  const SKY = [[0, '#1b2344', '#343d68'], [4.8, '#2a3159', '#5b5577'], [6.2, '#8d86a8', '#f6b58f'], [7.6, '#cfe0ea', '#fde3b8'], [10, '#cfe6f3', '#fbf4e2'], [15, '#d5e8f1', '#fdf0d2'], [17, '#f3d3a3', '#fbcf8c'], [18.4, '#c98a86', '#f59b5e'], [19.8, '#59507f', '#c27a72'], [21.2, '#262e57', '#4c4a77'], [24, '#1b2344', '#343d68']];   /* const-ok 天色 */
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, k) => { const [x, y] = [rgb(a), rgb(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join()})`; };   /* const-ok 十六进制颜色 */
  U.skyAt = hour => { const h = ((hour % DAY) + DAY) % DAY, i = Math.max(1, SKY.findIndex(s => s[0] > h)), [a, b] = [SKY[i - 1], SKY[i]], k = (h - a[0]) / (b[0] - a[0]); return [blend(a[1], b[1], k), blend(a[2], b[2], k)]; };
  /* 一天里的六段，各有名字 */
  const PART = [[5, 'late'], [8, 'dawn'], [11, 'morning'], [13, 'noon'], [17, 'afternoon'], [19.5, 'dusk'], [23, 'evening'], [24, 'late']], FACE = { late: '🌙', dawn: '🌅', morning: '🌤️', noon: '☀️', afternoon: '🌤️', dusk: '🌇', evening: '🌙' };   /* const-ok 钟点 */
  U.partOf = h => PART.find(p => h < p[0])[1];
  U.partIcon = h => FACE[U.partOf(h)];
  /* 一件事要多久：不到一小时说分，其余说小时，半小时一档 */
  U.lasts = h => (h < 0.96 ? t('mins', { n: Math.max(5, Math.round(h * 12) * 5) }) : t('hours', { n: new Intl.NumberFormat(CY.i18n.lang, { maximumFractionDigits: 1 }).format(Math.round(h * 2) / 2) }));   /* const-ok 五分钟一档 */

  U.levelClock = room => {
    const { $, put, icon, label } = room, R = { ring: 88, work: 66, pin: 66, prog: 41 }, C = 100;   /* const-ok 表盘的半径，整个盘 200 */
    const deg = h => ((h % DAY) / DAY) * TURN + 180, xy = (h, r) => { const a = (deg(h) - 90) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };   /* const-ok 正午在上 */
    const arc = (a, b, r) => { const [x0, y0] = xy(a, r), [x1, y1] = xy(b, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${b - a > DAY / 2 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };   /* const-ok 半圈以上走大弧 */
    const html = () => `<div class="lvclock" role="group"><div class="ckface"></div><div class="ckback"></div><div class="ckarcs"></div><div class="ckhand"><i></i></div><div class="ckmid"></div><div class="ckpins"></div></div>`;
    const face = () => {
      const n = $('.ckface'); if (n._on) return; n._on = true; const stops = Array.from({ length: 49 }, (_, i) => `${U.skyAt(i / 2)[1]} ${(i / 48 * TURN).toFixed(1)}deg`); n.style.background = `conic-gradient(from 180deg, ${stops.join()})`;   /* const-ok 半小时一个颜色 */
    };
    const paint = look => {
      const { L, r } = room.run(), now = V.abs(L, r.t); face();
      const marks = []; for (let h = 0; h < DAY; h++) { const big = h % 6 === 0, [x0, y0] = xy(h, 98), [x1, y1] = xy(h, big ? 90 : 94); marks.push(`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}"/>`); if (big) { const [x, y] = xy(h, 84); marks.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${h ? '' : 'n'}">${h}</text>`); } }   /* const-ok 刻度 */
      put($('.ckback'), `<svg viewBox="0 0 200 200">${L.away ? `<path class="ckaway" d="${arc(L.away[0], L.away[1], R.ring)}"/>` : ''}<g>${marks.join('')}</g></svg>`);
      const F = V.forecast(L, look).filter(f => V.abs(L, f.start) < now + DAY - 1), hours = f => [V.abs(L, f.start), Math.max(V.abs(L, f.end), V.abs(L, f.start) + 0.4)], c = look.cur, done = c ? Math.max(0, Math.min(1, (r.t - c.from) / (c.until - c.from))) : 0;   /* const-ok 太短的画宽一点 */
      const due = look.open.filter(o => ![c, ...look.q].filter(Boolean).some(q => q.item === o.id)).map(o => { const h = V.abs(L, o.until), [a, b] = [xy(h, 78), xy(h, 98)]; return `<path class="ckdue" d="M${a.map(v => v.toFixed(1)).join(' ')}L${b.map(v => v.toFixed(1)).join(' ')}"/>`; });   /* const-ok 期限 */
      put($('.ckarcs'), `<svg viewBox="0 0 200 200"><circle class="cktrack" cx="100" cy="100" r="${R.work}"/>${c ? `<path class="ckcur" d="${arc(V.abs(L, c.from), Math.max(V.abs(L, c.until), V.abs(L, c.from) + 0.4), R.work)}"/>` : ''}${F.map((f, i) => { const q = look.q.find(o => o.k === f.k); return `<path class="ckarc${q.item || q.sure ? ' urgent' : ''}${f.late ? ' late' : ''}" d="${arc(...hours(f), R.work)}"/>`; }).join('')}${due.join('')}</svg>`);
      $('.ckhand').style.transform = `rotate(${deg(now).toFixed(1)}deg)`;
      /* 图标靠在自己那段弧的正中，挤着的往后让 */
      let last = -1e9; const wide = 2.9;   /* const-ok 图标占的钟点 */
      put($('.ckpins'), F.map(f => { const [a, b] = hours(f), h = Math.max((a + b) / 2, last + wide), [x, y] = xy(h, R.pin), q = look.q.find(o => o.k === f.k), at = room.time(a); last = h; if (h > now + DAY - 1) return ''; const say = [label(f.act), at, U.lasts(b - a)].join(' · '); return `<button class="ckpin${q.item || q.sure ? ' urgent' : ''}${f.late ? ' late' : ''}${look !== r && room.held() === f.k ? ' held' : ''}" data-a="drop,${f.k}"${q.sure ? ' disabled' : ''} title="${say}" aria-label="${say}" style="left:${(x / 2).toFixed(1)}%;top:${(y / 2).toFixed(1)}%"><span class="qi">${icon(f.act)}</span></button>`; }).join(''));   /* const-ok 两百分之一 */
      const hour = now % DAY, pc = Math.round(done * 100), lazy = !c && V.idling(L, r);   /* const-ok 百分比 */
      put($('.ckmid'), `<svg viewBox="0 0 100 100">${c ? `<circle class="ckbar" cx="50" cy="50" r="46"/><circle class="ckdone" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="${pc} 100"/>` : ''}</svg><b>${room.time(now)}</b><span>${U.partIcon(hour)} ${esc(t('part_' + U.partOf(hour)))}</span><em>${c ? `${label(c.act)} ${pc}%` : lazy ? label(lazy) : ''}</em>`);
    };
    /* 指针在盘上时是从现在起一天里的哪个钟点；不在盘上是 null */
    const hourAt = ev => {
      const q = $('.lvclock').getBoundingClientRect(), dx = ev.clientX - q.left - q.width / 2, dy = ev.clientY - q.top - q.height / 2, d = Math.hypot(dx, dy) / (q.width / 2); if (d > 1.12 || d < 0.2) return null;   /* const-ok 盘心和盘边 */
      const { L, r } = room.run(), now = V.abs(L, r.t), h = ((Math.atan2(dy, dx) * 180 / Math.PI + 90 - 180) / TURN * DAY + 2 * DAY) % DAY, day = Math.floor(now / DAY) * DAY; return day + h < now ? day + h + DAY : day + h;   /* const-ok 角度换钟点 */
    };
    return { html, paint, hourAt };
  };
})(globalThis.CY = globalThis.CY || {});
