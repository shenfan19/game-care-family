/* 一生这棵树：根在下面，往上长。结和枝照 levels.yaml 的 tree，永远在同一个地方；结是一盏灯，过完一章就亮。年岁写在左边一列，越往上越大。
   U.lifeTree.html() 出按钮，paint(box) 量好宽度再画树干和叶子，窗口变了重画。只画，不知道规则。 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {}, X = U.lifeTree = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const ROW = 78, HEAD = 54, FOOT = 92, WOOD = [30, 5], SEASON = [['#8fb573', '#b5cf8c', '#efb7bd'], ['#6f9a67', '#86ad74', '#a9c07a'], ['#cf9148', '#dfae5c', '#b9683f']];   /* const-ok 像素：一层多高、树梢和地面留多少、树干从多粗到多细；三段日子的叶色 */
  const NEAR = 0.55;   /* const-ok 几层以内算同一行 */
  const top = () => Math.max(...Object.values(V.nodes()).map(n => n.at[1])), high = () => HEAD + top() * ROW + FOOT, y = r => HEAD + (top() - r) * ROW, x = (c, w) => (c + 0.5) / V.rules().tree.columns * w;   /* const-ok 一格的正中 */
  /* 每次都长成同一个样子 */
  const dice = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   /* const-ok 随机数 */
  const parts = () => V.rules().path.map(p => { const r = Object.entries(V.nodes()).filter(([n]) => p.levels.includes(V.levelOf(n))).map(([, n]) => n.at[1]); return { id: p.id, from: Math.min(...r), to: Math.max(...r) }; });

  X.html = (now, half) => {
    const seen = V.life().seen, at = V.life().at;
    const knot = ([n, o]) => {
      V.visit(n); const L = V.get(V.levelOf(n)), how = seen[n], w = half[n], state = w !== undefined ? t('at_week', { n: w + 1 }) : how === 'done' ? t('seen_through') : how === 'fail' ? t('carried') : '', title = V.text(L, 'title');
      return `<button class="knot${how === 'done' ? ' lit' : how ? ' dim' : ''}${n === now ? ' now' : ''}" data-a="open,${n}" style="left:${(o.at[0] + 0.5) / V.rules().tree.columns * 100}%;top:${y(o.at[1])}px" aria-haspopup="dialog" aria-label="${esc([t('age', { n: o.age }), title, state].filter(Boolean).join(' · '))}"><i></i><b>${esc(title)}</b>${w !== undefined ? `<small>${esc(state)}</small>` : ''}</button>`;   /* const-ok 百分比 */
    };
    /* 左边的年岁：一行一个，太近的只写一个 */
    const ages = Object.values(V.nodes()).sort((a, b) => a.at[1] - b.at[1]).reduce((a, o) => (a.length && (o.at[1] - a[a.length - 1].at[1] < NEAR || o.age === a[a.length - 1].age) ? a : [...a, o]), []).map(o => `<span class="yr" style="top:${y(o.at[1])}px">${o.age}</span>`).join('');
    const list = Object.entries(V.nodes()).map(knot).join(''); V.life().at = at;
    return `<div class="lvtree" style="height:${high()}px"><div class="wood" aria-hidden="true"></div><div class="yrs" aria-hidden="true"><em>${esc(t('age_h'))}</em>${ages}</div>${parts().map(p => `<span class="season" style="top:${y(p.to) - HEAD / 2}px">${esc(t('part.' + p.id))}</span>`).join('')}${list}</div>`;   /* const-ok 挂在这一段的顶上 */
  };

  const draw = box => {
    const w = box.clientWidth, T = V.nodes(), H = high(), P = parts(), rnd = dice(41); if (!w) return;
    const thick = (r, side) => { const k = r / top(); return (WOOD[0] + (WOOD[1] - WOOD[0]) * k ** 0.6) * (side ? 0.5 : 1) * Math.min(1, w / 560); }, tint = r => { const i = P.findIndex(p => r <= p.to + 0.5); return SEASON[i < 0 ? P.length - 1 : i]; };   /* const-ok 粗细和颜色 */
    let wood = '', leaf = '', back = '';
    const trunk = V.nodes(), main = new Set(); { let n = Object.keys(trunk)[0]; while (n) { main.add(n); n = trunk[n].to[0]; } }
    /* 一根枝：竖着出去、竖着接上的曲线，两头粗细不同 */
    const limb = (a, b, w0, w1) => {
      const [x0, y0] = a, [x1, y1] = b, my = (y0 + y1) / 2, L = [], R = [], at = k => { const q = 1 - k; return [q ** 3 * x0 + 3 * q * q * k * x0 + 3 * q * k * k * x1 + k ** 3 * x1, q ** 3 * y0 + 3 * q * q * k * my + 3 * q * k * k * my + k ** 3 * y1]; }, wob = rnd() * 6;   /* const-ok 贝塞尔 */
      for (let i = 0; i <= 14; i++) { const k = i / 14, [px, py] = at(k), [qx, qy] = at(Math.min(1, k + 0.02)), [sx, sy] = at(Math.max(0, k - 0.02)), dx = qx - sx, dy = qy - sy, l = Math.hypot(dx, dy) || 1, h = (w0 + (w1 - w0) * k) / 2 * (1 + Math.sin(k * 7 + wob) * 0.07); L.push([px - dy / l * h, py + dx / l * h]); R.unshift([px + dy / l * h, py - dx / l * h]); }   /* const-ok 取样 */
      return { d: 'M' + [...L, ...R].map(p => p.map(v => v.toFixed(1)).join()).join('L') + 'Z', at };
    };
    const leaves = (px, py, n, far, c) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * far, s = 5 + rnd() * 6; leaf += `<ellipse cx="${(px + Math.cos(a) * d).toFixed(1)}" cy="${(py + Math.sin(a) * d * 0.7).toFixed(1)}" rx="${s.toFixed(1)}" ry="${(s * 0.5).toFixed(1)}" transform="rotate(${(rnd() * 180).toFixed(0)} ${(px + Math.cos(a) * d).toFixed(1)} ${(py + Math.sin(a) * d * 0.7).toFixed(1)})" fill="${c[Math.floor(rnd() * c.length)]}" opacity="${(0.55 + rnd() * 0.4).toFixed(2)}"/>`; } };   /* const-ok 叶子 */
    for (const n in T) for (const k of T[n].to) {
      const a = T[n].at, b = T[k].at, side = !main.has(n) || !main.has(k), [r0, r1] = [a[1], b[1]], q = limb([x(a[0], w), y(r0)], [x(b[0], w), y(r1)], thick(r0, side), thick(r1, side)); wood += `<path d="${q.d}"/>`;
      for (let i = 0; i < (r1 - r0) * 3; i++) { const [px, py] = q.at(rnd()), o = rnd() < 0.5 ? -1 : 1; leaves(px + o * 14, py, r0 < 1 ? 2 : 6, 19, tint((r0 + r1) / 2)); }   /* const-ok 沿枝的叶子 */
    }
    for (const n in T) { const [c, r] = T[n].at, k = r < 1 ? 0.4 : 1, s = tint(r); for (let i = 0; i < 9 * k; i++) { const a = i * 2.4 + rnd(), d = Math.min(52, w * 0.09) * Math.sqrt(rnd()); back += `<circle cx="${(x(c, w) + Math.cos(a) * d * 1.25).toFixed(1)}" cy="${(y(r) + Math.sin(a) * d * 0.6).toFixed(1)}" r="${(17 + rnd() * 12).toFixed(1)}" fill="${s[i % 3 ? 0 : 1]}" opacity=".34"/>`; } if (r) leaves(x(c, w), y(r) - 4, 30, Math.min(72, w * 0.125), s); }   /* const-ok 树冠 */
    const gx = x(T[Object.keys(T)[0]].at[0], w), gy = H - 34, root = limb([gx, gy + 8], [gx, y(0)], thick(0) * 1.9, thick(0));   /* const-ok 树根 */
    const roots = [-1, 1].map(s => `<path d="M${gx + s * 8} ${gy - 16} Q${gx + s * 26} ${gy + 2} ${gx + s * 62} ${gy + 9} Q${gx + s * 24} ${gy + 12} ${gx} ${gy + 9}Z"/>`).join('');   /* const-ok 树根 */
    box.querySelector('.wood').innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}"><defs><linearGradient id="bark" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6d4c38"/><stop offset="1" stop-color="#a07a5a"/></linearGradient></defs>${back}<ellipse cx="${w / 2}" cy="${H + 6}" rx="${w * 0.62}" ry="44" fill="#a9b98a" opacity=".55"/><g fill="url(#bark)">${wood}<path d="${root.d}"/>${roots}</g>${leaf}</svg>`;   /* const-ok 地面 */
  };
  let box = null, wide = 0; window.addEventListener('resize', () => { if (box && box.isConnected && box.clientWidth !== wide) { wide = box.clientWidth; draw(box); } });
  X.paint = host => { box = host.querySelector('.lvtree'); if (box) { wide = box.clientWidth; draw(box); } };
})(globalThis.CY = globalThis.CY || {});
