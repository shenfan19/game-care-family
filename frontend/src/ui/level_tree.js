/* 一生这条路：从上往下走，天从清晨走到夜里。一站是一章，一盏灯，过完就亮，旁边写着年岁、章名和一句话；过完的贴上那张照片。
   路边虚线接着的几盏是没有走的那条路。站和次序照 levels.yaml 的 road。U.lifeTree.html() 出按钮，paint(box) 量好宽度再画路。只画，不知道规则 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {}, X = U.lifeTree = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const ROW = 92, HEAD = 64, FOOT = 80, NARROW = 560, LEAN = 46, DAWN = 5.9, DUSK = 21.4;   /* const-ok 像素：一站多高、头尾留多少、窄到多少只排一边、灯离正中多远；从几点走到几点 */
  const stops = () => Object.entries(V.nodes()), high = () => HEAD + (stops().length - 1) * ROW + FOOT, y = i => HEAD + i * ROW;
  const dice = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   /* const-ok 随机数，每次画得一样 */
  /* 一句话：没过的写开头第一句，过完的写结局第一句 */
  const first = s => (s.match(/^.*?[。！？.!?](?=\s|[^\d]|$)/) || [s])[0];

  X.html = (now, half) => {
    const seen = V.life().seen, at = V.life().at;
    const list = stops().map(([n, o], i) => {
      V.visit(n); const L = V.get(n), how = seen[n], w = half[n], state = w !== undefined ? t('at_week', { n: w + 1 }) : how === 'done' ? t('seen_through') : how === 'fail' ? t('carried') : '', title = V.text(L, 'title'), line = first(V.text(L, how === 'done' ? 'done.text' : 'intro')), shot = how === 'done' ? U.album.photo(n, 'end') : '';
      return `<button class="stop ${i % 2 ? 'r' : 'l'}${how === 'done' ? ' lit' : how ? ' dim' : ''}${n === now ? ' now' : ''}${o.what ? ' what' : ''}" data-a="open,${n}" style="top:${y(i)}px" aria-haspopup="dialog" aria-label="${esc([t('age', { n: o.age }), title, state, o.what ? t('what_if') : ''].filter(Boolean).join(' · '))}"><i></i><span class="card">${shot ? `<span class="shot">${shot}</span>` : ''}<span class="tx"><b><u>${o.age}</u> ${esc(title)}</b><small>${o.what ? `<em>${esc(t('what_if'))}</em> ` : ''}${esc(line)}</small>${state && how !== 'done' ? `<small class="st">${esc(state)}</small>` : ''}</span></span></button>`;   /* const-ok 单双分两边 */
    }).join(''); V.life().at = at;
    return `<div class="lvroad" style="height:${high()}px"><div class="land" aria-hidden="true"></div>${list}</div>`;
  };

  const draw = box => {
    const w = box.clientWidth, S = stops(), H = high(), slim = w < NARROW, rnd = dice(41); if (!w) return; box.classList.toggle('slim', slim);
    /* 灯在哪：宽屏左右错开，窄屏都靠左；没走的那几盏离路远一点 */
    const lamp = i => { const side = i % 2 ? 1 : -1, what = S[i][1].what; return slim ? [what ? 50 : 26 + side * 7, y(i)] : [w / 2 + side * (what ? LEAN + 34 : LEAN), y(i)]; };   /* const-ok 像素 */
    const main = S.map((s, i) => i).filter(i => !S[i][1].what), at = main.map(lamp), pts = [[at[0][0], -20], ...at, [at[at.length - 1][0], H + 20]];   /* const-ok 路从画外来，往画外去 */
    const road = 'M' + pts[0].join(' ') + pts.slice(1).map((p, i) => { const q = pts[i], m = (q[1] + p[1]) / 2; return `C${q[0]} ${m} ${p[0]} ${m} ${p[0]} ${p[1]}`; }).join('');   /* const-ok 贝塞尔 */
    const twig = S.map((s, i) => { if (!s[1].what) return ''; const [x, py] = lamp(i), a = main.filter(k => k < i).pop(), from = lamp(a); return `<path d="M${from[0]} ${from[1]}C${from[0]} ${(from[1] + py) / 2} ${x} ${(from[1] + py) / 2} ${x} ${py}" class="twig"/>`; }).join('');   /* const-ok 贝塞尔 */
    const hour = k => DAWN + (DUSK - DAWN) * k, sky = Array.from({ length: 25 }, (_, i) => `<stop offset="${i / 24}" stop-color="${U.skyAt(hour(i / 24))[i < 6 || i > 19 ? 0 : 1]}"/>`).join('');   /* const-ok 二十五段天色 */
    let art = '';
    for (let i = 0; i < 70; i++) { const py = H * (0.8 + rnd() * 0.2), px = rnd() * w; art += `<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="${(0.6 + rnd() * 1.1).toFixed(1)}" fill="#fff8dc" opacity="${((py / H - 0.8) * 4.2 * rnd()).toFixed(2)}"/>`; }   /* const-ok 星星，越往下越多 */
    /* 路两边的树：先是花，再是绿，再黄，最后落光 */
    const LEAF = ['#f2bcc6', '#a9cf8c', '#7fae72', '#d9a24e', '#b8684a'];   /* const-ok 叶色 */
    if (!slim) for (let i = 0; i < 26; i++) { const k = (i + rnd() * 0.6) / 26, py = 30 + k * (H - 60), px = w / 2 + (rnd() - 0.5) * 60, s = 0.8 + rnd() * 0.5, bare = k > 0.8; if (main.some(j => Math.hypot(lamp(j)[0] - px, y(j) - py) < 40)) continue; const c = LEAF[Math.min(LEAF.length - 1, Math.floor(k * LEAF.length))]; art += `<g transform="translate(${px.toFixed(0)} ${py.toFixed(0)}) scale(${s.toFixed(2)})" opacity=".85"><path d="M0 0V-14M0 -8L-5 -14M0 -9L5 -15" stroke="#7a5d48" stroke-width="2" fill="none"/>${bare ? '' : `<circle cx="0" cy="-20" r="9" fill="${c}"/><circle cx="-6" cy="-15" r="6" fill="${c}"/><circle cx="6" cy="-15" r="6" fill="${c}"/>`}</g>`; }   /* const-ok 树 */
    box.querySelector('.land').innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}"><defs><linearGradient id="lifesky" x1="0" y1="0" x2="0" y2="1">${sky}</linearGradient></defs><rect width="${w}" height="${H}" fill="url(#lifesky)"/>${art}<path d="${road}" class="edge"/><path d="${road}" class="way"/>${twig}</svg>`;
    [...box.querySelectorAll('.stop')].forEach((n, i) => { const [x] = lamp(i); n.style.setProperty('--x', x + 'px'); });
  };
  let box = null, wide = 0; window.addEventListener('resize', () => { if (box && box.isConnected && box.clientWidth !== wide) { wide = box.clientWidth; draw(box); } });
  X.paint = host => { box = host.querySelector('.lvroad'); if (box) { wide = box.clientWidth; draw(box); } };
})(globalThis.CY = globalThis.CY || {});
