/* 一生这条路：从脚下弯弯曲曲往远处走，近的大远的小，尽头是一间亮着灯的房子。一站是一章，一枚关卡章：圆里是这个岁数的你，角上是第几关；过了换成绿色的勾，正等着的那一关最大、会跳，插着牌子。旁边写年岁和章名，故事点开看。
   站和次序照 levels.yaml 的 road，最前面的那一站最近。U.lifeTree.html() 出按钮，paint(box) 量好大小再画。只画，不知道规则 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {}, X = U.lifeTree = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const NARROW = 560, LOW = 660, ROOM = 118, SKY = 0.2, FOOT = 56, TOP = 34, FAR = 0.5, TURN = 1.2, LEAN = 0.7;   /* const-ok 像素和比例：窄到多少路靠左；最矮多高、上下留多少；天占几成；头尾离边多远；最远一站离前一站是最近那段的几成；每站拐多少、从哪边起头 */
  const stops = () => Object.entries(V.nodes());
  const dice = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   /* const-ok 随机数，每次画得一样 */

  X.html = (now, half) => {
    const seen = V.life().seen, at = V.life().at;
    const list = stops().map(([n, o], i) => {
      V.visit(n); const L = V.get(n, undefined, null, null), how = seen[n], w = half[n], title = V.text(L, 'title'), kind = w !== undefined ? 'half' : how === 'done' ? 'done' : how === 'fail' ? 'fail' : n === now ? 'go' : '', state = kind ? t('stop_' + kind) : '';
      return `<button class="stop${how === 'done' ? ' lit' : how ? ' dim' : ''}${w !== undefined ? ' half' : ''}${n === now ? ' now' : ''}" data-a="open,${n}" title="${esc(state || title)}" aria-haspopup="dialog" aria-label="${esc([t('stop_n', { n: i + 1 }), t('age', { n: o.age }), title, state].filter(Boolean).join(' · '))}"><i><span class="av">${U.levelRoom.icon(L, 'me')}</span><em>${how === 'done' ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5 8.3 15 16 5.5"/></svg>' : i + 1}</em></i><span class="tag"><span><u>${esc(t('age', { n: o.age }))}</u>${esc(title)}</span>${state && kind !== 'done' ? `<small>${esc(state)}</small>` : ''}</span></button>`;
    }).join(''); V.life().at = at;
    return `<div class="lvroad"><div class="land" aria-hidden="true"></div>${list}</div>`;
  };

  /* 过了几关 */
  X.count = () => { const S = stops(), n = S.filter(([k]) => V.life().seen[k] === 'done').length; return `<div class="lvgot"><b>${esc(t('stop_count', { n, all: S.length }))}</b><span class="lvgoti" aria-hidden="true">${S.map(([k]) => `<i class="${V.life().seen[k] === 'done' ? 'on' : ''}"></i>`).join('')}</span></div>`; };

  const draw = box => {
    const w = box.clientWidth, S = stops(), last = S.length - 1, slim = w < NARROW, rnd = dice(77), host = box.closest('#levels'); if (!w) return;
    const H = Math.max(LOW, host.clientHeight - ROOM), sky = H * SKY; box.style.height = H + 'px'; box.classList.toggle('slim', slim);
    /* 第 i 站在哪：越远挨得越近。k 是近大远小的比例，1 在脚下 */
    const steps = Array.from({ length: last }, (_, i) => 1 - (1 - FAR) * i / (last - 1)), sum = steps.reduce((a, b) => a + b, 0), span = H - FOOT - sky - TOP;   /* const-ok 从近到远 */
    const ys = steps.reduce((a, g) => [...a, a[a.length - 1] - g / sum * span], [H - FOOT]), yOf = i => { const a = Math.max(0, Math.min(last - 1, Math.floor(i))), y = ys[a] + (ys[a + 1] - ys[a]) * (i - a); return Math.max(sky + 4, y); };   /* const-ok 不越过地平线 */
    const kOf = y => 0.3 + 0.7 * Math.max(0, (y - sky) / (H - sky)), mid = slim ? w * 0.27 : w * 0.5, wide = slim ? w * 0.13 : Math.min(w * 0.24, 230);   /* const-ok 透视和左右摆多宽 */
    const at = i => { const y = yOf(i), k = kOf(y); return [mid + wide * k * Math.sin(i * TURN + LEAN), y, k]; };
    /* 路面：沿着中线取点，两边让开半个路宽 */
    const line = Array.from({ length: 181 }, (_, j) => at(-0.9 + j / 180 * (last + 1.5))), fat = (slim ? 30 : 46), left = [], right = [];   /* const-ok 取点数、从画外起头、路宽 */
    line.forEach(([x, y, k], j) => { const a = line[Math.max(0, j - 1)], b = line[Math.min(line.length - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, r = fat * k * k; left.push([x - dy / q * -r, y + dx / q * -r * 0.5]); right.push([x + dy / q * -r, y - dx / q * -r * 0.5]); });   /* const-ok 横着的那段看起来窄一半 */
    const path = pts => pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), way = `M${path(left)}L${path(right.reverse())}Z`;
    /* 天：傍晚。远处的山、星星和那间房子 */
    const [a1, a2] = U.skyAt(19.4), end = at(last + 0.6), hs = slim ? 0.8 : 1.05;   /* const-ok 傍晚的钟点 */
    const hill = (up, c, seed) => { const r = dice(seed), n = 9; let d = `M0 ${sky + 6}`; let px = 0, py = sky - up * r(); d += `L0 ${py}`; for (let i = 1; i <= n; i++) { const x = w * i / n, y = sky - up * (0.25 + r() * 0.75); d += `Q${px + (x - px) / 2} ${Math.min(py, y) - up * 0.25} ${x} ${y}`; px = x; py = y; } return `<path d="${d}L${w} ${sky + 6}Z" fill="${c}"/>`; };   /* const-ok 山的轮廓 */
    let stars = ''; for (let i = 0; i < 46; i++) stars += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * sky * 0.62).toFixed(0)}" r="${(0.5 + rnd()).toFixed(1)}" fill="#fff6d8" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;   /* const-ok 星星 */
    const home = `<g transform="translate(${end[0].toFixed(1)} ${(sky + 9).toFixed(1)}) scale(${hs})"><circle cy="-14" r="70" fill="url(#lifeglow)"/><path d="M-22 0V-20H22V0Z" fill="#e9c08a"/><path d="M-28 -19 0 -39 28 -19Z" fill="#9b4f37"/><path d="M11 -35V-43H17V-30Z" fill="#7c4531"/><path d="M-5 0V-13H5V0Z" fill="#6f4430"/><path d="M-17 -15h8v8h-8zM9 -15h8v8h-8z" fill="#fff0a8"/></g>`;   /* const-ok 房子 */
    /* 两边的树和草：从近到远，花开、长绿、变黄、落光。让开路和牌子 */
    const LEAF = ['#f3b9c5', '#9cc983', '#6fa468', '#d99a45', '#b2603f'], side = i => (slim || at(i)[0] >= mid ? 1 : -1), tags = S.map((_, i) => { const [x, y, k] = at(i); return [side(i) > 0 ? x - 30 : x - 260 * (0.55 + 0.45 * k), side(i) > 0 ? x + (slim ? w : 260) * (0.55 + 0.45 * k) : x + 30, y - 30 * k, y + 26 * k]; });   /* const-ok 叶色；牌子大约占多大 */
    const roadAt = y => line.filter(p => Math.abs(p[1] - y) < 12).map(p => p[0]), things = [];   /* const-ok 同一高度的路 */
    for (let i = 0; i < 420 && things.length < (slim ? 34 : 92); i++) {   /* const-ok 试多少次、最多种几棵 */
      const u = rnd(), y = sky + 10 + (H - sky - 14) * Math.pow(u, 1.5), k = kOf(y), x = rnd() * w, tree = rnd() < 0.55, R = roadAt(y);   /* const-ok 远处密一点 */
      if (R.some(q => Math.abs(q - x) < fat * k * 1.25 + 14 * k) || tags.some(b => x > b[0] - 16 * k && x < b[1] && y > b[2] && y - (tree ? 46 * k : 8) < b[3])) continue; if (Math.abs(x - end[0]) < 60 && y < sky + 40) continue; things.push([x, y, k, tree, rnd()]);   /* const-ok 让开多少 */
    }
    const old = y => (H - y) / (H - sky), art = things.sort((a, b) => a[1] - b[1]).map(([x, y, k, tree, r]) => {
      const o = old(y), g = `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(k * (0.85 + r * 0.4)).toFixed(2)})">`, c = LEAF[Math.min(LEAF.length - 1, Math.floor((o + (r - 0.5) * 0.12) * LEAF.length))] || LEAF[0];   /* const-ok 大小和颜色有一点不一样 */
      if (!tree) return `${g}<path d="M-6 0Q-5 -8 -8 -12M0 0V-14M6 0Q5 -7 9 -11" stroke="${o < 0.6 ? '#6f9a52' : '#a08a50'}" stroke-width="2" fill="none"/>${o < 0.4 ? `<circle cx="0" cy="-15" r="3" fill="${r < 0.5 ? '#ffe08a' : '#fff3f6'}"/>` : ''}</g>`;   /* const-ok 草和花 */
      return `${g}<ellipse cx="4" cy="1" rx="20" ry="4" fill="#23301f" opacity=".18"/><path d="M0 0V-26M0 -14L-9 -26M0 -17L9 -29" stroke="#6d4f3b" stroke-width="4" fill="none" stroke-linecap="round"/>${o > 0.86 ? '<path d="M-9 -26L-13 -36M9 -29L12 -39M0 -26L-2 -40" stroke="#6d4f3b" stroke-width="2.4" fill="none"/>' : `<circle cy="-40" r="16" fill="${c}"/><circle cx="-12" cy="-30" r="11" fill="${c}"/><circle cx="12" cy="-31" r="11" fill="${c}"/><circle cx="-4" cy="-44" r="7" fill="#fff" opacity=".16"/>`}</g>`;   /* const-ok 树 */
    }).join('');
    box.querySelector('.land').innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}"><defs><linearGradient id="lifesky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33436b"/><stop offset=".55" stop-color="${a1}"/><stop offset="1" stop-color="${a2}"/></linearGradient><linearGradient id="lifeland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d8a6a"/><stop offset=".35" stop-color="#a8a868"/><stop offset="1" stop-color="#93bd72"/></linearGradient><linearGradient id="lifeway" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b877"/><stop offset="1" stop-color="#f5e3bf"/></linearGradient><radialGradient id="lifeglow"><stop offset="0" stop-color="#ffe49a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe49a" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${sky + 8}" fill="url(#lifesky)"/>${stars}${hill(sky * 0.42, '#6f6b86', 5)}${hill(sky * 0.24, '#7f7a72', 9)}<rect y="${sky}" width="${w}" height="${H - sky}" fill="url(#lifeland)"/><path d="${way}" fill="url(#lifeway)" stroke="#8a6a45" stroke-opacity=".4" stroke-width="2"/>${home}${art}</svg>`;   /* const-ok 颜色 */
    [...box.querySelectorAll('.stop')].forEach((n, i) => { const [x, y, k] = at(i), r = side(i) > 0; n.classList.toggle('l', !r); n.style.cssText = `top:${y.toFixed(1)}px;${r ? 'left' : 'right'}:${(r ? x : w - x).toFixed(1)}px;--k:${(0.5 + 0.5 * k).toFixed(3)};--most:${Math.floor((r ? w - x : x) - 34)}px;z-index:${last + 1 - i}`; });   /* const-ok 远处的牌子最小一半多一点 */
  };
  let box = null, was = ''; const size = () => box.clientWidth + '/' + box.closest('#levels').clientHeight;
  window.addEventListener('resize', () => { if (box && box.isConnected && size() !== was) { was = size(); draw(box); } });
  X.paint = host => { box = host.querySelector('.lvroad'); if (box) { was = size(); draw(box); } };
})(globalThis.CY = globalThis.CY || {});
