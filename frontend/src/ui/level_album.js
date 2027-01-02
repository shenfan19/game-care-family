/* 相册：路上每一章一张，过完就贴上那一章的结局；没过的是一张空相纸，写着年岁和章名。小成就只有文字，在结局页里。
   照片是 templates/album.yaml 的 ready 里写着的那几章的 webp，还没画好的先用代码画一张顶着。
   U.album.photo(章, 哪一次的结局) 出图，html() 出整页，big(章) 出放大的一张。只画，不知道规则 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {}, X = U.album = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, FILE = 'templates/album.yaml';
  let read = null;
  X.doc = () => { const src = G.T()[FILE]; if (src === undefined) throw new Error('缺少配置 ' + FILE); if (!read || read.src !== src) read = { src, doc: jsyaml.load(src) }; return read.doc; };
  const file = id => `${X.doc().folder}/${id}.webp`;
  X.files = () => X.doc().ready.map(file);   /* 画好的照片，离线运行包也要带上 */
  const of = e => V.get(e.level, e.life, e.ill || null);   /* 按画下来时的样子 */
  X.title = e => (e.fail ? V.endText(of(e), e, 'title') : V.text(of(e), 'done.title'));

  /* ---------- 代码画的结局：人站得近还是远随结局变 ---------- */
  const person = (px, y, h, c, sit) => { const b = sit ? h * .72 : h; return `<g><circle cx="${px}" cy="${y - b}" r="${h * .13}" fill="#e6bd98"/><path d="M${px - h * .17} ${y} v-${b * .62} q${h * .17} -${h * .2} ${h * .34} 0 v${b * .62} z" fill="${c}"/></g>`; };
  const PROP = {
    house: '<rect x="10" y="28" width="96" height="140" fill="#b98f73"/><rect x="42" y="106" width="34" height="62" fill="#6f4f3f"/><rect x="24" y="44" width="24" height="26" fill="#f7e6b0"/><rect x="68" y="44" width="24" height="26" fill="#f7e6b0"/>',
    tree: '<rect x="52" y="90" width="12" height="80" fill="#7a5c45"/><circle cx="58" cy="72" r="42" fill="#7d9a78"/><circle cx="88" cy="92" r="26" fill="#8dab86"/>',
    window: '<rect x="24" y="30" width="96" height="86" fill="#5d6f86"/><circle cx="96" cy="54" r="11" fill="#f8efcf"/><path d="M72 30v86M24 73h96" stroke="#f3e9df" stroke-width="5"/>',
    table: '<rect x="24" y="34" width="76" height="60" fill="#f7e6b0"/><path d="M62 34v60" stroke="#c9ab7c" stroke-width="4"/>',
  };
  const TALL = { son: 80, kid: 58, wife: 88, elder: 90, man: 96, gran: 80, friend: 90, mom: 90, girl: 90, pa: 94, bro: 58, sis: 44, gpa: 88, kin: 88, sick: 90, nai: 84, ye: 90, po: 84, gong: 90 };
  X.picture = e => {
    const l = of(e), k = l.look, box = body => `<svg class="lvpic" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(X.title(e))}">${body}</svg>`;
    if (e.fail) return box(`<rect width="400" height="220" fill="#c9d3d4"/><rect y="165" width="400" height="55" fill="#aab7b8"/><rect x="250" y="35" width="90" height="130" fill="#8fa1a4"/><rect x="262" y="50" width="66" height="50" fill="#f3e3b0"/><rect x="60" y="150" width="130" height="10" fill="#6d7c7f"/><path d="M70 160v25M180 160v25" stroke="#6d7c7f" stroke-width="5"/>${person(125, 152, 78, k.me, true)}`);
    let nx = 262, fx = 36, body = '';
    for (const p in l.people) if (p in e.people) { const h = TALL[p] || 88; if (V.isClose(e.people[p])) { body += person(nx, 192, h, k.people[p]); nx += 40; } else { body += person(fx, 172, h * .6, k.people[p]); fx += 34; } }
    const extra = k.extra === 'crib' ? '<rect x="168" y="160" width="46" height="30" rx="6" fill="#f3e9df"/><circle cx="182" cy="160" r="8" fill="#e6bd98"/>' : k.extra === 'dad' ? person(186, 192, 88, '#777d86') : '';
    const table = k.prop === 'table' ? '<rect x="160" y="172" width="190" height="10" fill="#7a5c45"/><path d="M174 182v30M336 182v30" stroke="#7a5c45" stroke-width="6"/><ellipse cx="220" cy="170" rx="16" ry="4" fill="#fffdf8"/><ellipse cx="284" cy="170" rx="16" ry="4" fill="#fffdf8"/>' : '';
    return box(`<rect width="400" height="220" fill="${k.sky}"/><rect y="168" width="400" height="52" fill="${k.ground}"/>${PROP[k.prop]}${extra}${person(232, 192, k.tall || 92, k.me, !V.isClose(e.me))}${body}${table}`);
  };
  /* 这一章最好的一次结局：近处的人最多的那张 */
  const best = id => Object.values(V.data.pics).filter(e => e && e.level === id && good(e) && !e.fail).sort((a, b) => near(b) - near(a))[0], near = e => Object.values(e.people).filter(V.isClose).length + V.isClose(e.me);
  const good = e => V.ids().includes(e.level) && (e.fail ? V.FALLS.includes(e.fail) || of(e).meters[e.fail] : ((a, b) => a.every(k => b.includes(k)) || b.every(k => a.includes(k)))(Object.keys(of(e).people), Object.keys(e.people)));   /* 章里后来添了人，从前的照片照认 */
  const got = id => best(id) || (V.life().seen[id] === 'done' || G.DEVTOOLS ? {} : null);   /* 开发者模式里十一张都翻开，不写进存档 */
  X.photo = (id, e) => { const D = X.doc(); if (D.ready.includes(id)) return `<img src="${file(id)}?v=${CY.meta.version}" alt="" loading="lazy">`; const q = e || best(id); return q && q.level ? X.picture(q) : ''; };
  X.count = () => { const all = Object.keys(V.nodes()); return { n: all.filter(got).length, all: all.length }; };
  X.html = () => {
    const T = V.nodes(), C = X.count(), at = V.life().at;
    const shot = id => { V.visit(id); const L = V.get(id), has = got(id), name = `<b><u>${esc(t('age', { n: T[id].age }))}</u>${esc(V.text(L, has ? 'done.title' : 'title'))}</b>`; return has ? `<button class="photo" data-a="photo,${id}">${X.photo(id)}${name}</button>` : `<div class="photo none"><span>?</span>${name}</div>`; };
    const wall = Object.keys(T).map(shot).join(''); V.life().at = at;
    const rest = Object.values(V.data.pics).filter(e => e && good(e) && (e.fail || !T[e.level]));
    const gifts = V.ids().filter(id => V.data.gifts[id]).map(id => { const L = V.get(id); return `<p>${esc(V.guestText(L, 'souvenir'))} · ${esc(V.guestText(L, 'name'))}</p>`; }).join('');
    return `<h1>${esc(t('album_h'))} <small>${C.n} / ${C.all}</small></h1><p class="mute">${esc(t('album_note'))}</p><div class="shots">${wall}</div>${rest.length ? `<section class="apage"><h2>${esc(t('album_else'))}</h2><div class="shots">${rest.map(e => `<figure class="photo">${X.picture(e)}<b>${esc(V.text(of(e), 'title'))} · ${esc(X.title(e))}</b></figure>`).join('')}</div></section>` : ''}${gifts ? `<h2>${esc(t('gifts_h'))}</h2><div class="card">${gifts}</div>` : ''}`;
  };
  X.big = id => { const L = V.get(id); return `<div class="lvsheet"><div class="lvpaper bigpic" role="dialog" aria-modal="true" aria-labelledby="lvph"><button class="lvx" data-a="shut" aria-label="${esc(t('shut'))}">×</button>${X.photo(id)}<h2 id="lvph">${esc(V.text(L, 'done.title'))}</h2><p>${esc(V.text(L, 'done.text'))}</p></div></div>`; };
})(globalThis.CY = globalThis.CY || {});
