/* 斜视的房子：用代码画的原创剖面，地面是菱形地砖，后面两面墙高，房间之间是矮墙，家具是方块。
   只画背景，人和主角是另外一层。窗外的天色跟着时间变。 */
(function (CY) {
  const W = CY.world;
  const t = (k, v) => CY.t(k, v);
  const clampHex = n => Math.max(0, Math.min(255, Math.round(n)));
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const to = v => clampHex(f < 1 ? v * f : v + (255 - v) * (f - 1));
    return '#' + [to(r), to(g), to(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  };
  const FLOOR = { bedroom: '#e8d2ae', guest: '#e6d0ac', elder: '#e3cba6', kids: '#ead8b6', toilet: '#cfe3e6', study: '#dcc59f', living: '#ebd7b4', kitchen: '#ece4d2', yard: '#a3cc8e', lawn: '#9fcc86', road: '#8f8f96', ward: '#e2ebed', class: '#e9dfc4', aisle: '#ece6d6', desk: '#dbd7c9' };
  const WALL = { bedroom: '#f3e6d0', guest: '#f1e4cd', elder: '#efe2cb', kids: '#f2e6d2', toilet: '#e3f0f2', study: '#ecdcc0', living: '#f4e8d3', kitchen: '#f2ece0', ward: '#eef4f5', class: '#f1ebd8', aisle: '#f1ede2', desk: '#ece8dc' };
  const WH = 72, LOW = 14;
  const SPR = () => (CY.isoSprites || {}).furn || {};
  const G0 = () => CY.game;

  function sky(hour) {
    if (hour >= 7 && hour < 17) return { c: '#bfe3f5', sun: true };
    if (hour >= 17 && hour < 19.5) return { c: '#f3b98a', sun: true };
    if (hour >= 5 && hour < 7) return { c: '#f0c9a0', sun: false };
    if (hour >= 19.5 && hour < 22) return { c: '#5f73ab', sun: false };
    return { c: '#1f2a55', sun: false, night: true };
  }

  CY.iso = {
    svg(place, hour, only) {   /* only 是房间名列表，有的话只画这几间，像一个单独的小场景 */
      const P = W.PLACES[place], out = [];
      const pt = (gx, gy, z = 0) => { const q = W.project(place, gx, gy); return `${q.x.toFixed(1)},${(q.y - z).toFixed(1)}`; };
      const poly = (pts, fill, extra = '') => out.push(`<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`);
      const box = (x, y, w, d, h, col, z0 = 0) => {
        const top = shade(col, 1.12), l = shade(col, 0.9), r = shade(col, 0.74);
        poly([pt(x, y + d, z0), pt(x + w, y + d, z0), pt(x + w, y + d, z0 + h), pt(x, y + d, z0 + h)], l);
        poly([pt(x + w, y, z0), pt(x + w, y + d, z0), pt(x + w, y + d, z0 + h), pt(x + w, y, z0 + h)], r);
        poly([pt(x, y, z0 + h), pt(x + w, y, z0 + h), pt(x + w, y + d, z0 + h), pt(x, y + d, z0 + h)], top);
      };
      const flat = (x, y, w, d, col) => poly([pt(x, y), pt(x + w, y), pt(x + w, y + d), pt(x, y + d)], col, 'opacity=".9"');
      const ball = (x, y, z, rx, ry, col) => { const [px, py] = pt(x, y, z).split(','); out.push(`<ellipse class="leaf" style="animation-delay:${((px * 7 + py * 3) % 20 / -10).toFixed(1)}s" cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${col}"/>`); };
      const sk = sky(hour); let winN = 0;

      /* 地基的厚度 */
      if (!only) {
        poly([pt(0, P.h, 0), pt(P.w, P.h, 0), pt(P.w, P.h, -16), pt(0, P.h, -16)], '#b79f82');
        poly([pt(P.w, 0, 0), pt(P.w, P.h, 0), pt(P.w, P.h, -16), pt(P.w, 0, -16)], '#9c8668');
      }

      /* 院子：草地上的树和花坛。按房间的前后顺序画，不是最后统一盖上去，不然高的树会盖住前面客房里的家具 */
      const drawYard = () => {
        const r = P.rooms.yard;
        if (only) { box(r.gx, r.gy - 0.08, r.w, 0.14, 24, '#d9c9a8'); box(r.gx - 0.08, r.gy, 0.14, r.h, 24, '#cdbb98'); }
        box(r.gx + 0.3, r.gy + 0.4, 1.8, 0.5, 8, '#7a5538');
        ball(r.gx + 5.15, r.gy + 1.0, 13, 24, 14, '#5f9a58'); ball(r.gx + 4.8, r.gy + 1.0, 19, 15, 10, '#74ad68');
        for (let i = 0; i < 5; i++) ball(r.gx + 0.5 + i * 0.36, r.gy + 0.55, 14, 4, 4, ['#e8707e', '#f2c14e', '#fff', '#c58ae0', '#f2c14e'][i]);
        ball(r.gx + 3.35, r.gy + 1.0, 13, 24, 14, '#5f9a58'); ball(r.gx + 3.0, r.gy + 1.0, 19, 15, 10, '#74ad68');
        box(r.gx + 0.1, r.gy + 3.7, 1.2, 0.12, 14, '#d9c9a8'); box(r.gx + 2.7, r.gy + 3.7, 3.2, 0.12, 14, '#d9c9a8');   /* 前面的矮墙中间留出大门的位置 */
        /* 大门：开在院子前面矮墙的中间，两根门柱托着一根横梁，门口铺一小段路，访客从这里走进来，是家里一直在的东西 */
        {
          const Y = r.gy + 3.76, X0 = r.gx + 1.3, X1 = r.gx + 2.7, Z = 46;
          flat(X0 + 0.1, r.gy + 2.1, X1 - X0 - 0.2, 1.7, '#e6d9bb');
          box(X0 - 0.1, Y - 0.1, 0.2, 0.3, Z, '#8a6a4a'); box(X1 - 0.1, Y - 0.1, 0.2, 0.3, Z, '#8a6a4a');
          box(X0 - 0.14, Y - 0.14, X1 - X0 + 0.28, 0.38, 6, '#6b4a30', Z);
          const [dx, dy] = pt((X0 + X1) / 2, Y, Z - 14).split(',');
          out.push(`<circle cx="${dx}" cy="${dy}" r="4" fill="#f2d27a" stroke="#6b4a30" stroke-width="1"/>`);
        }
      };
      const rooms = Object.entries(P.rooms).sort((a, b) => (a[1].gx + a[1].gy) - (b[1].gx + b[1].gy));
      const shown = only ? rooms.filter(([n]) => only.includes(n)) : rooms;
      const minGx = Math.min(...shown.map(([, r]) => r.gx)), minGy = Math.min(...shown.map(([, r]) => r.gy));
      for (const [name, r] of shown) {
        const x = r.gx, y = r.gy, w = r.w, h = r.h;
        if (only) { poly([pt(x, y + h, 0), pt(x + w, y + h, 0), pt(x + w, y + h, -14), pt(x, y + h, -14)], '#b79f82'); poly([pt(x + w, y, 0), pt(x + w, y + h, 0), pt(x + w, y + h, -14), pt(x + w, y, -14)], '#9c8668'); }
        flat(x, y, w, h, FLOOR[name]);
        /* 地砖的线 */
        let lines = '';
        for (let i = 1; i < w; i++) lines += `M${pt(x + i, y)}L${pt(x + i, y + h)}`;
        for (let j = 1; j < h; j++) lines += `M${pt(x, y + j)}L${pt(x + w, y + j)}`;
        out.push(`<path d="${lines}" stroke="#00000014" stroke-width="1" fill="none"/>`);
        if (name === 'lawn' || name === 'road') {
          const f = (a, b, c, d, e, col, z) => box(x + a, y + b, c, d, e, col, z), fl = (a, b, c, d, col) => flat(x + a, y + b, c, d, col);
          const tree = (a, b) => { f(a, b, 0.3, 0.3, 30, '#8a5a3a'); ball(x + a + 0.15, y + b + 0.15, 52, 34, 26, '#5f9a58'); ball(x + a - 0.1, y + b + 0.15, 60, 22, 18, '#74ad68'); };
          if (name === 'lawn') {
            fl(0, 2.5, 10, 0.9, '#e6d6b0'); fl(6.2, 0.8, 3.2, 1.6, '#8fc3e6');
            f(1.2, 0.7, 1.8, 0.5, 10, '#a57a4a'); f(1.2, 0.6, 1.8, 0.14, 22, '#8a6540');
            tree(0.6, 3.8); tree(8.9, 3.6); tree(4.6, 0.4); tree(9.2, 0.5);
            for (let i = 0; i < 6; i++) ball(x + 2.4 + i * 0.5, y + 4.6, 6, 4, 4, ['#e8707e', '#f2c14e', '#fff', '#c58ae0', '#f2c14e', '#e8707e'][i]);
          } else {
            fl(0, 0, 10, 1.2, '#c8c4bb'); fl(0, 1.2, 10, 3.2, '#6d6d75'); fl(0, 4.4, 10, 1.6, '#c8c4bb');
            for (let i = 0; i < 6; i++) fl(5.4, 1.3 + i * 0.5, 2.2, 0.28, '#f2f2f2');
            /* 街上的车：Kenney Car Kit 的 CC0 模型，两辆停在人行道边，两辆在车道上 */
            const cars = [['city-building-b', 0, 1.0, -0.6], ['city-building-g', 0, 3.2, -0.6], ['city-building-e', 0, 5.4, -0.6], ['city-building-k', 0, 7.8, -0.6], ['car-sedan', 1, 1.9, 0.62], ['car-van', 1, 6.3, 0.62], ['car-taxi', 1, 2.4, 2.05], ['car-ambulance', 3, 7.4, 3.0], ['car-cone', 0, 4.6, 3.9]], cq = [];
            for (const [nm, rot, a2, b2] of cars) { const m = SPR()[nm], e = m && m[rot]; if (!e) continue; const [px, py] = pt(x + a2 - e.cx, y + b2 - e.cz, 0).split(',').map(Number); cq.push({ k: a2 + b2, s: `<image href="assets/iso/furn/${nm}_${rot}.png" x="${(px - e.ax).toFixed(1)}" y="${(py - e.ay).toFixed(1)}" width="${e.w}" height="${e.h}"/>` }); }
            cq.sort((u, v) => u.k - v.k).forEach(it => out.push(it.s));
            f(1.2, 4.9, 0.12, 0.12, 50, '#555'); f(8.6, 4.9, 0.12, 0.12, 50, '#555'); tree(9.2, 5.0);
          }
          continue;
        }
        if (name === 'yard') { drawYard(); continue; }
        const tallBack = only ? y === minGy : y === 0, tallLeft = only ? x === minGx : x === 0;
        const wc = WALL[name];
        /* 后墙（右边那面）和左墙：外墙高，房间之间的矮墙 */
        poly([pt(x, y, 0), pt(x + w, y, 0), pt(x + w, y, tallBack ? WH : LOW), pt(x, y, tallBack ? WH : LOW)], wc, `stroke="#00000022" stroke-width="1"`);
        poly([pt(x, y, 0), pt(x, y + h, 0), pt(x, y + h, tallLeft ? WH : LOW), pt(x, y, tallLeft ? WH : LOW)], shade(wc, 0.92), `stroke="#00000022" stroke-width="1"`);
        /* 窗户 */
        const win = (ax, ay, bx, by) => {
          poly([pt(ax, ay, 30), pt(bx, by, 30), pt(bx, by, 58), pt(ax, ay, 58)], sk.c, 'stroke="#8a7a66" stroke-width="2"');
          const mx = (ax + bx) / 2, my = (ay + by) / 2;
          out.push(`<path d="M${pt(mx, my, 30)}L${pt(mx, my, 58)}M${pt(ax, ay, 44)}L${pt(bx, by, 44)}" stroke="#8a7a66" stroke-width="1.4"/>`);
          /* 窗外的风：几道风丝和一片叶子在窗格里从一边飘到另一边，用窗格裁剪，方向顺着窗子 */
          const cid = 'wc' + (winN++), [x0, y0] = pt(ax, ay, 44).split(',').map(Number), [x1, y1] = pt(bx, by, 44).split(',').map(Number), dx = (x1 - x0) * 0.8, dy = (y1 - y0) * 0.8;
          out.push(`<clipPath id="${cid}"><polygon points="${[pt(ax, ay, 30), pt(bx, by, 30), pt(bx, by, 58), pt(ax, ay, 58)].join(' ')}"/></clipPath><g clip-path="url(#${cid})" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px">`);
          [[36, 0], [43, -1.2], [51, -2.4]].forEach(([z, d], i) => { const [gx, gy] = pt(ax + (bx - ax) * 0.05, ay + (by - ay) * 0.05, z).split(',').map(Number), [ex, ey] = pt(ax + (bx - ax) * 0.3, ay + (by - ay) * 0.3, z).split(',').map(Number); out.push(`<path class="wgust" style="animation-delay:${d}s" d="M${gx},${gy}L${ex},${ey}" stroke="#ffffffcc" stroke-width="1.6" stroke-linecap="round"/>`); });
          const [lx0, ly0] = pt(ax + (bx - ax) * 0.1, ay + (by - ay) * 0.1, 48).split(',').map(Number); out.push(`<ellipse class="wleaf" style="animation-delay:-1.5s" cx="${lx0}" cy="${ly0}" rx="2.6" ry="1.4" fill="#6fae5c"/></g>`);
          if (sk.night) { const [sx, sy] = pt((ax * 3 + bx) / 4, (ay * 3 + by) / 4, 50).split(','); out.push(`<circle cx="${sx}" cy="${sy}" r="3" fill="#f6f1c8"/>`); }
          else if (sk.sun) { const [sx, sy] = pt((ax + bx * 3) / 4, (ay + by * 3) / 4, 50).split(','); out.push(`<circle cx="${sx}" cy="${sy}" r="3.2" fill="#ffe08a"/>`); }
        };
        if (tallBack && name !== 'toilet') win(x + w * 0.28, y, x + w * 0.72, y);
        if (tallLeft && name !== 'toilet' && h >= 4) win(x, y + h * 0.28, x, y + h * 0.72);
        if (name === 'ward') {
          const cx = x + w * 0.5; poly([pt(cx - 0.18, y, 36), pt(cx + 0.18, y, 36), pt(cx + 0.18, y, 62), pt(cx - 0.18, y, 62)], '#d9534f');
          poly([pt(cx - 0.45, y, 46), pt(cx + 0.45, y, 46), pt(cx + 0.45, y, 52), pt(cx - 0.45, y, 52)], '#d9534f');
        }
        /* 家具：Kenney 的 CC0 模型渲染成斜视精灵。坐标是相对房间左上角的格子，精灵的包围盒中心放在这一点；rot 0 面朝 gy 增加（靠后墙），1 面朝 gx 增加（靠左墙），2 面朝 gy 减少，3 面朝 gx 减少；lift 是抬高的像素，桌面上的东西用 */
        const f = (a, b, c, d, e, col, z) => box(x + a, y + b, c, d, e, col, z);
        const fl = (a, b, c, d, col) => flat(x + a, y + b, c, d, col);
        const q = [];
        const spr = (nm, rot, a, b, lift = 0, key) => {
          const m = SPR()[nm], e = m && m[rot]; if (!e) return;
          const [px, py] = pt(x + a - e.cx, y + b - e.cz, 0).split(',').map(Number);
          q.push({ k: key === undefined ? a + b : key, s: `<image href="assets/iso/furn/${nm}_${rot}.png" x="${(px - e.ax).toFixed(1)}" y="${(py - e.ay - lift).toFixed(1)}" width="${e.w}" height="${e.h}"/>` });
        };
        const L = 32;   /* 桌面的高度，像素 */
        /* 睡几个人摆几张床，两个床位里空着的留白，没人睡的房间多摆一盆绿植和一只落地灯，不至于空荡荡 */
        const bedsOrPlants = (room, n) => {
          for (let i = 0; i < 2; i++) {
            if (i < n) spr('bedSingle', 0, 0.7 + i * 1.1, 1.2);
            else if (i === 1 || n === 0) spr(i === 0 ? 'pottedPlant' : 'plantSmall2', 0, 0.7 + i * 1.1, 0.9);
          }
          if (n === 0) spr('lampRoundFloor', 0, 0.45, 2.4);
        };
        if (name === 'bedroom') {
          const nb = W.bedsIn('bedroom');
          spr('rugRound', 0, 2.2, 3.0, 0, -9);
          bedsOrPlants('bedroom', nb);
          spr('bookcaseClosedWide', 1, 0.3, 3.2);
          spr('cardboardBoxOpen', 0, 3.55, 3.2); spr('pillow', 0, 3.55, 3.2, 14, 3.21 + 3.55);
          spr('lampRoundFloor', 0, 3.7, 0.4);
        } else if (name === 'guest') {
          const ng = W.bedCount('guest');
          for (let i = 0; i < 3; i++) {
            const g = W.guestBed(i);
            if (i < ng) spr('bedSingle', 0, g.x, g.y);
            else {   /* 预留的床位：还没买，只画一个虚线框和加号 */
              poly([pt(x + g.x - 0.45, y + g.y - 0.75), pt(x + g.x + 0.45, y + g.y - 0.75), pt(x + g.x + 0.45, y + g.y + 0.75), pt(x + g.x - 0.45, y + g.y + 0.75)], 'none', 'stroke="#8a7a66" stroke-width="1.5" stroke-dasharray="5 4" opacity=".55"');
              const [bx, by] = pt(x + g.x, y + g.y, 0).split(','); out.push(`<text x="${bx}" y="${(+by + 6).toFixed(1)}" font-size="18" text-anchor="middle" fill="#8a7a66" opacity=".6" font-family="system-ui,sans-serif">+</text>`);
            }
          }
          spr('rugRound', 0, 2.0, 6.1, 0, -9); spr('sideTableDrawers', 0, 3.6, 0.35); spr('lampRoundTable', 0, 3.6, 0.35, 22, 3.96);
          spr('bookcaseClosedWide', 1, 0.3, 6.0); spr('pottedPlant', 0, 3.6, 7.4);
        } else if (name === 'kids') {
          bedsOrPlants('kids', W.bedsIn('kids'));
          spr('sideTableDrawers', 0, 2.5, 0.35); spr('lampRoundTable', 0, 2.5, 0.35, 22, 2.86);
          spr('rugRound', 0, 1.5, 3.1, 0, -9); spr('bookcaseClosedWide', 1, 0.3, 3.0);
        } else if (name === 'elder') {
          bedsOrPlants('elder', W.bedsIn('elder'));
          spr('sideTableDrawers', 0, 2.5, 0.35); spr('lampRoundTable', 0, 2.5, 0.35, 22, 2.86);
          spr('rugRound', 0, 1.5, 3.1, 0, -9);
        } else if (name === 'toilet') {
          spr('toilet', 0, 0.55, 0.5); spr('bathroomSink', 0, 1.45, 0.4);
          spr('washer', 1, 0.35, 2.2); spr('shower', 0, 1.4, 3.2);
        } else if (name === 'study') {
          /* 双人办公桌：两张桌子并排，两个人可以同时办公，座位在 world.js 的 study.seat */
          [0.81, 2.19].forEach(cx => { spr('desk', 0, cx, 0.45); spr('computerScreen', 0, cx, 0.35, L, cx + 0.36); spr('computerKeyboard', 0, cx, 0.75, L, cx + 0.76); spr('chairDesk', 2, cx + 0.06, 1.5); });
          spr('bookcaseOpen', 1, 0.3, 2.8); spr('pottedPlant', 0, 2.7, 3.4);
        } else if (name === 'living') {
          spr('rugRound', 0, 1.9, 2.0, 0, -9);
          spr('cabinetTelevision', 1, 0.3, 2.0); spr('televisionModern', 1, 0.3, 2.0, 22, 2.31);
          spr('loungeSofaLong', 3, 3.35, 2.0); spr('tableCoffee', 1, 1.9, 2.0);
          spr('pottedPlant', 0, 0.35, 3.6); spr('lampRoundFloor', 0, 3.6, 0.5);
        } else if (name === 'kitchen') {
          spr('kitchenFridge', 0, 0.5, 0.45); spr('kitchenCabinet', 0, 1.35, 0.45); spr('kitchenSink', 0, 2.2, 0.45); spr('kitchenStove', 0, 3.05, 0.45);
          spr('table', 0, 2.0, 2.4); spr('chair', 0, 1.5, 1.75); spr('chair', 0, 2.5, 1.75); spr('chair', 2, 1.5, 3.05); spr('chair', 2, 2.5, 3.05);
          spr('trashcan', 0, 3.7, 3.5);
          if (G0().tableFood()) { spr('food-bowl-soup', 0, 2.0, 2.4, L, 4.5); spr('food-bread', 0, 1.65, 2.3, L, 4.6); spr('food-apple', 0, 2.4, 2.55, L, 4.7); }
        } else if (name === 'ward') {
          [0.8, 2.8, 4.8, 6.8].forEach((bx, i) => { spr('bedSingle', 0, bx + 0.55, 1.4); if (i < 3) f(bx + 1.5, 0.3, 0.06, 2.4, 44, '#aed0e0'); });
          spr('sideTable', 0, 8.9, 1.0); spr('kitchenFridge', 0, 8.9, 3.8);
        } else if (name === 'aisle') {
          [0.9, 3.0].forEach(bx => { spr('market-shelf-bags', 0, bx + 0.7, 1.2); spr('market-shelf-boxes', 0, bx + 1.9, 1.2); });
          spr('market-shelf-end', 1, 0.5, 3.4); spr('market-freezers-standing', 0, 6.4, 0.8); spr('market-freezers-standing', 0, 7.6, 0.8);
          spr('market-display-fruit', 0, 3.2, 3.4); spr('market-display-bread', 0, 4.6, 3.4);
          spr('market-cash-register', 0, 8.3, 3.8); spr('market-shopping-basket', 0, 6.4, 3.9); spr('market-column', 0, 9.4, 2.4);
        } else if (name === 'class') {
          spr('bookcaseClosedWide', 0, 4.0, 0.45);
          [1.6, 3.4, 5.2].forEach(cx => [1.7, 3.7].forEach(cy => { spr('desk', 0, cx, cy); spr('chairDesk', 2, cx, cy + 0.95); }));
          spr('pottedPlant', 0, 7.4, 0.8);
        } else if (name === 'desk') {
          [1.7, 5.4].forEach(cx => { spr('desk', 0, cx + 0.2, 1.3); spr('computerScreen', 0, cx + 0.2, 1.2, L, cx + 1.6); spr('chairDesk', 2, cx + 0.2, 2.3); });
          spr('pottedPlant', 0, 7.4, 0.8);
        }
        for (const id in CY.house().items) if (G0().owned(id) && !G0().itemAway(id)) for (const e of CY.house().items[id]) if (e.room === name) spr(e.s, e.rot || 0, e.x, e.y, e.lift || 0, e.key);
        /* 展柜里摆着客人留下的纪念品：按拿到的先后排，鼠标停上去显示是谁留的 */
        if (name === 'living' && G0().owned('cabinet') && G0().souvenirs && CY.visitors) {
          const sv = G0().souvenirs(), V = CY.visitors, esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), ids = V.order.filter(id => sv[id]).sort((a2, b2) => sv[a2] - sv[b2]).slice(0, 18);
          const cells = ids.map((id, i) => {
            const [sx, sy] = pt(x + 1.7 - 0.5 + (i % 6) * 0.2, y + 0.62, [13, 37, 60][Math.floor(i / 6)]).split(',');
            return `<text x="${sx}" y="${sy}" font-size="12" text-anchor="middle"><title>${esc(CY.t('visitor.' + id + '.souvenir'))} · ${esc(CY.t('visitor.' + id + '.name'))}</title>${V.cards[id].souvenir.icon}</text>`;
          });
          if (cells.length) q.push({ k: 99, s: cells.join('') });
        }
        q.sort((a2, b2) => a2.k - b2.k).forEach(it => out.push(it.s));
      }
      return `<svg viewBox="0 0 ${W.vw(place)} ${W.vh(place)}" preserveAspectRatio="xMidYMid meet">${out.join('')}</svg>`;
    },
  };

  /* ---------- 故事关的房子：照 src/world/house.js 的户型画，家具和门的位置跟 3D 一样 ----------
     一格是一米。frame 给出画布的大小和从米到画布的换算；house 画房子，能动的门单独留着，leaf 给出一扇门开到几成时的四个角 */
  const UP = 40, HI = 74, INNER = 15, PAD = 26, TOPPAD = 98, LEAF = 40;   /* 一米高、外墙、内墙、四周留白、门扇，画布单位 */
  CY.iso.frame = plan => { const ox = plan.full * 36 + PAD; return { vw: (plan.w + plan.full) * 36 + PAD * 2, vh: (plan.w + plan.full) * 18 + TOPPAD + PAD, at: (x, z, y = 0) => [ox + (x - z) * 36, TOPPAD + (x + z) * 18 - y * UP] }; };
  CY.iso.leaf = (plan, q, open) => {
    const F = CY.iso.frame(plan), p = (x, z, h) => { const [a, b] = F.at(x, z); return a.toFixed(1) + ',' + (b - h).toFixed(1); }; let a, b;
    if (q.kind === 'slide') { const l = q.x - q.w / 2 + open * (q.w / 2 - 0.04); a = [l, q.z]; b = [l + q.w / 2, q.z]; } else { const t = open * 1.5; a = [q.x + q.hinge * q.w / 2, q.z]; b = [a[0] - q.hinge * q.w * Math.cos(t), q.z + q.into * q.w * Math.sin(t)]; }
    return [p(...a, 0), p(...b, 0), p(...b, LEAF), p(...a, LEAF)].join(' ');
  };
  CY.iso.house = (plan, hour, id = 'h') => {
    const F = CY.iso.frame(plan), out = [], look = plan.room, has = k => plan.props.includes(k), tone = look.walls || ['#efe3d3', '#e9e2d2', '#e4e4d6'], rugs = look.rug || ['#c98a70', '#8fa595', '#d9ab84'], sk = sky(hour);
    const pt = (x, z, h = 0) => { const [a, b] = F.at(x, z); return `${a.toFixed(1)},${(b - h).toFixed(1)}`; };
    const mk = (pts, fill, extra = '') => `<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`, tag = at => (at ? ` data-at="${at}"` : '');
    const box = (x, z, w, d, h, col, z0 = 0, at) => mk([pt(x, z + d, z0), pt(x + w, z + d, z0), pt(x + w, z + d, z0 + h), pt(x, z + d, z0 + h)], shade(col, 0.92), tag(at)) + mk([pt(x + w, z, z0), pt(x + w, z + d, z0), pt(x + w, z + d, z0 + h), pt(x + w, z, z0 + h)], shade(col, 0.78), tag(at)) + mk([pt(x, z, z0 + h), pt(x + w, z, z0 + h), pt(x + w, z + d, z0 + h), pt(x, z + d, z0 + h)], shade(col, 1.12), tag(at));
    const flat = (x, z, w, d, col, extra) => mk([pt(x, z), pt(x + w, z), pt(x + w, z + d), pt(x, z + d)], col, extra);
    const disc = (x, z, r, col, h = 0) => { const [a, b] = pt(x, z, h).split(','); return `<ellipse cx="${a}" cy="${b}" rx="${(r * 50.9).toFixed(1)}" ry="${(r * 25.5).toFixed(1)}" fill="${col}"/>`; };
    const dot = (x, z, h, r, col) => { const [a, b] = pt(x, z, h).split(','); return `<circle cx="${a}" cy="${b}" r="${r}" fill="${col}"/>`; }, line = (a, b, col, w = 1.6) => `<path d="M${pt(...a)}L${pt(...b)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    /* 精灵图：朝向按四分之一圈取，包围盒的中心放在这一点 */
    const spr = (nm, yaw, x, z, lift = 0, at, k = 1) => { const e = (SPR()[nm] || {})[((Math.round(yaw / 90) % 4) + 4) % 4]; if (!e) return ''; const [a, b] = pt(x - e.cx * k, z - e.cz * k).split(',').map(Number); return `<image href="assets/iso/furn/${nm}_${((Math.round(yaw / 90) % 4) + 4) % 4}.png" x="${(a - e.ax * k).toFixed(1)}" y="${(b - e.ay * k - lift).toFixed(1)}" width="${(e.w * k).toFixed(1)}" height="${(e.h * k).toFixed(1)}"${tag(at)}/>`; };

    /* 地基和地面 */
    const edge = (x0, x1, z) => mk([pt(x0, z), pt(x1, z), pt(x1, z, -12), pt(x0, z, -12)], '#b79f82'), side = (x, z0, z1) => mk([pt(x, z0), pt(x, z1), pt(x, z1, -12), pt(x, z0, -12)], '#9c8668');
    const B = plan.rooms.balcony, door = plan.doors.find(q => q.kind === 'front'); out.push(edge(0, plan.w, plan.d), side(plan.w, 0, plan.d));
    out.push(flat(door.x - 0.8, door.z, 1.6, 1, '#d8cfc0'), edge(door.x - 0.8, door.x + 0.8, door.z + 1), side(door.x + 0.8, door.z, door.z + 1), flat(door.x - 0.4, door.z + 0.18, 0.8, 0.5, '#9c7b5b'));
    const WET = { kitchen: '#ece4d2', toilet: '#d5e4e6', balcony: '#ddd5c8' }, wood = mix2('#ead2a8', look.floor);
    for (const r of Object.values(plan.rooms)) {
      if (r.open) out.push(edge(r.x, r.x + r.w, r.z + r.d), side(r.x + r.w, r.z, r.z + r.d)); out.push(flat(r.x, r.z, r.w, r.d, WET[r.name] || wood)); let l = '';
      if (WET[r.name]) { for (let i = 0.6; i < r.w; i += 0.6) l += `M${pt(r.x + i, r.z)}L${pt(r.x + i, r.z + r.d)}`; for (let j = 0.6; j < r.d; j += 0.6) l += `M${pt(r.x, r.z + j)}L${pt(r.x + r.w, r.z + j)}`; } else for (let j = 0.4, n = 0; j < r.d; j += 0.4, n++) { l += `M${pt(r.x, r.z + j)}L${pt(r.x + r.w, r.z + j)}`; for (let i = 0.5 + n % 3 * 0.7; i < r.w; i += 2.1) l += `M${pt(r.x + i, r.z + j - 0.4)}L${pt(r.x + i, r.z + j)}`; }
      out.push(`<path d="${l}" stroke="#6b451f1c" stroke-width="1" fill="none"/>`);
    }

    /* 外墙只画后面两面，窗外的天色跟着时间变 */
    let wn = 0;
    const onWall = (q, m, h) => pt(q.dir === 'x' ? m : q.at, q.dir === 'x' ? q.at : m, h);
    for (const q of plan.walls) if (q.outer === 'n' || q.outer === 'w') {
      out.push(mk([onWall(q, q.from, 0), onWall(q, q.to, 0), onWall(q, q.to, HI), onWall(q, q.from, HI)], q.outer === 'n' ? tone[0] : shade(tone[2], 0.95), 'stroke="#00000022"'));
      for (const h of q.holes) if (h.window) {
        const lo = h.sill * 27, hi = h.top * 27, c = (a, y) => onWall(q, a, y), k = id + wn++, [x0, y0] = c(h.from, (lo + hi) / 2).split(',').map(Number), [x1, y1] = c(h.to, (lo + hi) / 2).split(',').map(Number), pane = [c(h.from, lo), c(h.to, lo), c(h.to, hi), c(h.from, hi)];
        out.push(mk(pane, sk.c, 'stroke="#8a7a66" stroke-width="2"'), `<path d="M${c((h.from + h.to) / 2, lo)}L${c((h.from + h.to) / 2, hi)}M${c(h.from, (lo + hi) / 2)}L${c(h.to, (lo + hi) / 2)}" stroke="#8a7a66" stroke-width="1.4"/>`);
        out.push(`<clipPath id="${k}"><polygon points="${pane.join(' ')}"/></clipPath><g clip-path="url(#${k})" style="--dx:${((x1 - x0) * 0.8).toFixed(1)}px;--dy:${((y1 - y0) * 0.8).toFixed(1)}px"><path class="wgust" d="M${x0},${y0}l${((x1 - x0) * 0.25).toFixed(1)},${((y1 - y0) * 0.25).toFixed(1)}" stroke="#ffffffcc" stroke-width="1.6" stroke-linecap="round"/>${sk.night ? dotAt(c(h.from * 0.7 + h.to * 0.3, hi * 0.8 + lo * 0.2), '#f6f1c8') : sk.sun ? dotAt(c(h.from * 0.3 + h.to * 0.7, hi * 0.75 + lo * 0.25), '#ffe08a') : ''}</g>`);
        if (h.curtain) for (const [a, b] of [[h.from - 0.16, h.from + 0.08], [h.to - 0.08, h.to + 0.16]]) out.push(mk([c(a, lo - 7), c(b, lo - 7), c(b, hi + 4), c(a, hi + 4)], look.curtain || '#e7c9b2', 'stroke="#00000018"'));
      }
    }
    for (const q of plan.hung) { const W = plan.walls[q.wall]; if (q.thing === 'pictures' && W.outer === 'n') for (const s of [-1, 1]) out.push(mk([[-0.2, 36], [0.2, 36], [0.2, 58], [-0.2, 58]].map(([a, h]) => onWall(W, q.mid + s * 0.29 + a, h)), s > 0 ? '#dfe7e2' : '#efe3d0', 'stroke="#a57a4a" stroke-width="2"')); }

    /* 一张床：木架、垫子、枕头、照关卡颜色的被子 */
    const bed = (it, w, col) => { const x = it.x - w / 2, z = it.z - 1.03; return box(x, z, w, 0.08, 34, '#a57a4a', 0, it.name) + box(x, z + 0.08, w, 1.98, 13, '#c89a68', 0, it.name) + box(x + 0.03, z + 0.1, w - 0.06, 1.92, 7, '#fbf4e8', 13, it.name) + (w > 1.5 ? [0.27, 0.73] : [0.5]).map(k => box(x + w * k - 0.29, z + 0.16, 0.58, 0.34, 5, '#fffdf8', 20, it.name)).join('') + box(x - 0.01, z + 0.72, w + 0.02, 1.32, 12, col, 12, it.name) + box(x - 0.01, z + 0.6, w + 0.02, 0.18, 13, shade(col, 1.45), 12, it.name); };
    const COL = { bed2: look.bed2 || '#8fb0b4', kidbed: rugs[2], elderbed: rugs[1], elderbed2: rugs[0], guestbed: '#c9b48a', guestbed2: '#a9b7c4' };
    const at = (it, x, z) => { const a = it.yaw * Math.PI / 180; return [it.x + x * Math.cos(a) + z * Math.sin(a), it.z - x * Math.sin(a) + z * Math.cos(a)]; }, turned = (it, w, d) => (Math.round(it.yaw / 90) % 2 ? [d, w] : [w, d]), block = (it, w, d, h, col, z0, name) => { const [a, b] = turned(it, w, d); return box(it.x - a / 2, it.z - b / 2, a, b, h, col, z0, name); };
    const DRAW = {
      bed: it => bed(it, 1.84, look.bed || '#d6a48c'), single: it => bed(it, 1, COL[it.name]) + (it.name === 'bed2' && has('rail') ? line([it.x + 0.5, it.z - 0.2, 14], [it.x + 0.5, it.z - 0.2, 40], '#aab0b4', 2) + line([it.x + 0.5, it.z + 0.5, 14], [it.x + 0.5, it.z + 0.5, 40], '#aab0b4', 2) + line([it.x + 0.5, it.z - 0.2, 40], [it.x + 0.5, it.z + 0.5, 40], '#aab0b4', 2) : '') + (it.name === 'bed2' && has('cane') ? line([it.x + 0.58, it.z + 1.05, 0], [it.x + 0.56, it.z + 0.95, 34], '#8a5a3a', 2.4) : '') + (it.name === 'bed2' && has('crutch') ? line([it.x + 0.44, it.z + 1.1, 0], [it.x + 0.42, it.z + 1.02, 44], '#9aa0a4', 2.4) : ''),
      nightstand: it => spr('sideTableDrawers', 0, it.x, it.z) + spr('lampRoundTable', 0, it.x, it.z, 22), pouf: it => disc(it.x, it.z, 0.2, '#a9b39e') + disc(it.x, it.z, 0.2, '#b9c3ae', 14), drawers: it => block(it, 1, 0.43, 32, '#ead9c2'), shelf: it => block(it, 0.88, 0.28, 32, '#c89a68') + dot(it.x, it.z, 36, 4, '#c98567'),
      bookcase: it => { let s = block(it, 0.88, 0.28, 58, '#c89a68'); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) s += line([...at(it, -0.34 + i * 0.12, 0.15), 6 + r * 18], [...at(it, -0.34 + i * 0.12, 0.15), 17 + r * 18 - i % 3 * 2], ['#b8604e', '#5f86a8', '#e4b65c', '#7a9a80'][(i + r) % 4], 3.4); return s; },
      floorlamp: it => disc(it.x, it.z, 0.16, '#5a4a3e') + line([it.x, it.z, 0], [it.x, it.z, 46], '#5a4a3e', 2) + block(it, 0.3, 0.3, 12, '#f3e2bd', 44), bunk: it => bed(it, 1, COL.bed2 || '#8fb2c4'),
      toybox: it => block(it, 0.58, 0.38, 14, '#e4c48f') + dot(it.x - 0.1, it.z, 17, 4, '#d98d66') + dot(it.x + 0.12, it.z, 17, 4, '#8fb2c4'), suitcase: it => block(it, 0.56, 0.24, 17, '#8a5f45'), plant: it => spr('pottedPlant', 0, it.x, it.z, 0, null, 0.8),
      cot: it => box(it.x - 0.33, it.z - 0.62, 0.66, 1.24, 18, '#fbf6ee', 0, 'baby') + box(it.x - 0.28, it.z - 0.56, 0.56, 1.12, 3, '#dfe9ee', 18, 'baby') + box(it.x - 0.33, it.z - 0.64, 0.66, 0.05, 36, '#f6f1ea', 0, 'baby') + box(it.x + 0.3, it.z - 0.62, 0.03, 1.24, 9, '#f6f1ea', 19, 'baby') + box(it.x - 0.33, it.z + 0.6, 0.66, 0.05, 32, '#f6f1ea', 0, 'baby'),
      changer: it => block(it, 0.94, 0.52, 32, '#ead9c2', 0, 'baby') + block(it, 0.66, 0.42, 4, '#bcd3cf', 32, 'baby'), armchair: it => spr('loungeChair', 0, it.x, it.z, 0, it.name === 'chair' ? 'chair' : null), sofa: it => spr('loungeSofa', it.yaw, it.x, it.z, 0, 'rest'),
      rug: it => disc(it.x, it.z, 1.12, rugs[0]) + disc(it.x, it.z, 1.0, '#e9dcc8') + disc(it.x, it.z, 0.74, rugs[1]) + disc(it.x, it.z, 0.67, '#e9dcc8') + disc(it.x, it.z, 0.35, rugs[2]), coffee: it => disc(it.x, it.z, 0.12, '#00000018') + line([it.x, it.z, 0], [it.x, it.z, 14], '#a57a4a', 3) + disc(it.x, it.z, 0.3, '#a57a4a', 13) + disc(it.x, it.z, 0.3, '#c89a68', 16),
      sideboard: it => block(it, 1.5, 0.38, 26, '#ead9c2') + (has('tv') ? spr('televisionModern', 180, ...at(it, -0.1, 0), 26) : '') + (has('radio') ? spr('radio', 180, ...at(it, 0.55, 0), 26) : ''),
      desk: it => spr('desk', it.yaw, it.x, it.z, 0, 'work') + spr('computerScreen', it.yaw, ...at(it, 0, -0.1), 32, 'work') + spr('computerKeyboard', it.yaw, ...at(it, 0, 0.16), 32, 'work') + (has('books') ? spr('books', 0, ...at(it, 0.42, 0), 32) : ''), stool: it => spr('chairDesk', it.yaw, it.x, it.z, 0, 'work'), chair: it => spr('chair', it.yaw, it.x, it.z), table: it => spr('table', it.yaw, it.x, it.z) + dot(it.x, it.z, 37, 4, '#d9583f') + dot(it.x + 0.1, it.z, 37, 4, '#e4a23c') + (has('flowers') ? line([it.x + 0.4, it.z - 0.2, 32], [it.x + 0.4, it.z - 0.2, 46], '#8fb2c4', 6) + dot(it.x + 0.33, it.z - 0.2, 53, 4, '#e59a8a') + dot(it.x + 0.45, it.z - 0.2, 55, 4, '#f2c765') + dot(it.x + 0.4, it.z - 0.15, 50, 4, '#fff6ea') : '') + (has('melon') ? dot(it.x - 0.35, it.z, 39, 8, '#3f7a4c') : ''),
      fridge: it => spr('kitchenFridge', 0, it.x, it.z, 0, 'cook'), kitchen: it => spr('washer', 0, it.x - 0.77, it.z, 0, 'home') + spr('kitchenSink', 0, it.x - 0.1, it.z, 0, 'home') + spr('kitchenStove', 0, it.x + 0.66, it.z, 0, 'cook'), basin: it => spr('bathroomSink', it.yaw, it.x, it.z), toilet: it => spr('toilet', it.yaw, it.x, it.z), tub: it => block(it, 1.68, 0.73, 20, '#fbfaf6') + block(it, 1.46, 0.52, 1, '#bcdde4', 20),
      rack: it => { let s = ''; for (const a of [-0.42, 0.42]) s += line([...at(it, a, -0.3), 0], [...at(it, a, 0.3), 38], '#f6f1ea', 2) + line([...at(it, a, 0.3), 0], [...at(it, a, -0.3), 38], '#f6f1ea', 2); for (let i = 0; i < 3; i++) { const z = -0.24 + i * 0.24; s += line([...at(it, -0.42, z), 38], [...at(it, 0.42, z), 38], '#e8e2d8', 1.6); for (let k = 0; k < 2; k++) { const [a, b] = at(it, -0.2 + k * 0.4, z), [c, d] = at(it, -0.02 + k * 0.4, z); s += mk([pt(a, b, 37), pt(c, d, 37), pt(c, d, 25), pt(a, b, 25)], ['#d98d66', '#8fb2c4', '#e9c46a', '#fffaf2', '#93a896'][(i * 2 + k) % 5]); } } return s; },
      piano: it => block(it, 1.4, 0.3, 42, '#9a6f50') + (([x, z]) => box(x - 0.12, z - 0.65, 0.24, 1.3, 4, '#f6f1ea', 26))(at(it, 0, 0.2)), fan: it => disc(it.x, it.z, 0.18, '#f6f1ea') + line([it.x, it.z, 0], [it.x, it.z, 40], '#e8e2d8', 2.4) + dot(it.x, it.z, 46, 10, '#a9d0d6') + dot(it.x, it.z, 46, 2.4, '#7fb1bd'), walker: it => [-0.2, 0.2].map(z => line([it.x - 0.18, it.z + z, 0], [it.x - 0.12, it.z + z, 32], '#9aa0a4', 2) + line([it.x + 0.18, it.z + z, 0], [it.x + 0.12, it.z + z, 32], '#9aa0a4', 2) + line([it.x - 0.13, it.z + z, 32], [it.x + 0.13, it.z + z, 32], '#4a4a4e', 2.6)).join('') + line([it.x - 0.12, it.z - 0.2, 30], [it.x - 0.12, it.z + 0.2, 30], '#9aa0a4', 2),
      mat: it => block(it, 0.86, 1.84, 4, '#fbf4e8') + (([x, z]) => box(x - 0.6, z - 0.45, 1.2, 0.9, 4, '#e0b25e', 4))(at(it, 0, 0.3)) + (([x, z]) => box(x - 0.15, z - 0.25, 0.3, 0.5, 4, '#fffdf8', 4))(at(it, 0, -0.72)), reed: it => flat(it.x - 0.85, it.z - 0.57, 1.7, 1.15, '#d9c48c'), ball: it => dot(it.x, it.z, 5, 5.5, '#d9803f'), blocks: it => ['#e4b65c', '#d98d66', '#8fb2c4'].map((c, i) => box(it.x - 0.15 + i * 0.13, it.z - 0.05 + i % 2 * 0.1, 0.1, 0.1, 5, c)).join(''),
    };

    /* 由北往南一排一排画：先是这间北边的矮墙和门，再是家具，近的盖住远的 */
    const T = plan.walls[0].thick, low = (q, a, b) => (q.dir === 'x' ? box(a, q.at - T / 2, b - a, T, INNER, shade(tone[0], 1.02)) : box(q.at - T / 2, a, T, b - a, INNER, shade(tone[1], 1.02)));
    const leaf = q => `<polygon data-door="${q.id}" points="${CY.iso.leaf(plan, q, 0)}" fill="${q.kind === 'slide' ? '#cfe4ea88' : q.kind === 'front' ? '#a9795a' : '#f1e6d6'}" stroke="${q.kind === 'slide' ? '#f6f1ea' : '#8a6a4a'}" stroke-width="1.4"${q.kind === 'front' ? ' data-at="door"' : ''}/>`;
    const list = [];   /* { k: 从远到近, s } */
    const key = (x, z) => { const r = z < plan.rooms.hall.z ? 0 : z < plan.rooms.living.z ? 1 : z < plan.d ? 2 : 3; return r * 100 + x + z; };
    for (const it of plan.items) list.push({ k: it.flat ? key(it.x, it.z) - 20 : key(it.x + (it.w - 1) * 0.2, it.z), s: DRAW[it.thing](it) });
    for (const q of plan.walls) if (!q.outer) { let from = q.from; const cut = (a, b) => { for (let s = a; s < b - 0.01; s = Math.min(b, s + 1)) { const e = Math.min(b, s + 1); list.push({ k: q.dir === 'x' ? key(s, q.at + 0.001) - 10 : key(q.at, (s + e) / 2), s: low(q, s, e) }); } }; for (const h of q.holes) if (h.door) { cut(from, h.from); from = h.to; } cut(from, q.to); }
    for (const q of plan.doors) if (q.kind === 'swing') list.push({ k: key(q.x, q.z + (q.into < 0 ? -0.05 : 0.05)) + (q.into < 0 ? 5 : -5), s: leaf(q) });
    { const S = plan.doors.find(q => q.kind === 'slide'); list.push({ k: 299, s: leaf(S) + mk([pt(S.x, S.z), pt(S.x + S.w / 2, S.z), pt(S.x + S.w / 2, S.z, LEAF), pt(S.x, S.z, LEAF)], '#cfe4ea55', 'stroke="#f6f1ea" stroke-width="1.4"') }); }
    list.sort((a, b) => a.k - b.k).forEach(q => out.push(q.s));
    /* 前面：大门的门框、阳台的推拉门和栏杆 */
    const post = (x, z) => box(x - 0.05, z - 0.05, 0.1, 0.1, LEAF, '#8a6a4a'); out.push(leaf(door), post(door.x - door.w / 2 - 0.05, door.z), post(door.x + door.w / 2 + 0.05, door.z), box(door.x - door.w / 2 - 0.1, door.z - 0.05, door.w + 0.2, 0.1, 4, '#6b4a30', LEAF)); if (has('couplet')) for (const s of [-1, 1]) out.push(mk([[-0.07, 8], [0.07, 8], [0.07, 36], [-0.07, 36]].map(([a, h]) => pt(door.x + s * (door.w / 2 + 0.2) + a, door.z, h)), '#c9382f'));
        { let s = ''; const rail = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.25); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; s += `M${pt(x, z)}L${pt(x, z, 26)}`; } s += `M${pt(x0, z0, 26)}L${pt(x1, z1, 26)}`; }; rail(B.x + B.w, B.z, B.x + B.w, B.z + B.d); rail(B.x, B.z + B.d, B.x + B.w, B.z + B.d); out.push(`<path d="${s}" stroke="#fbf6ee" stroke-width="1.6" fill="none"/>`); }
    return `<svg viewBox="0 0 ${F.vw.toFixed(1)} ${F.vh.toFixed(1)}">${out.join('')}</svg>`;
  };
  const dotAt = (p, col) => { const [x, y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="3.2" fill="${col}"/>`; };
  /* 木地板的颜色：关卡给的颜色叠在木色上，和 3D 里贴图乘颜色一样 */
  const mix2 = (a, b) => (b ? '#' + [1, 3, 5].map(i => clampHex(parseInt(a.slice(i, i + 2), 16) * (parseInt(b.slice(i, i + 2), 16) / 255 * 0.5 + 0.5)).toString(16).padStart(2, '0')).join('') : a);

})(globalThis.CY = globalThis.CY || {});
