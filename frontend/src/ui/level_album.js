/* 相册：路上每一章一页，一张结局、每件小成就各一张。没拿到的是一张空相纸，写着名字；拿到了就贴上照片。
   照片是 templates/album.yaml 的 ready 里写着的那几张 webp，还没画好的先用代码画一张顶着。
   U.album.photo(章, 'end' 或小成就的编号, 哪一次的结局) 出图，html() 出整页，big() 出放大的一张。只画，不知道规则 */
(function (CY) {
  const G = CY.game, V = CY.level, U = CY.ui = CY.ui || {}, X = U.album = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, FILE = 'templates/album.yaml';
  let read = null;
  X.doc = () => { const src = G.T()[FILE]; if (src === undefined) throw new Error('缺少配置 ' + FILE); if (!read || read.src !== src) read = { src, doc: jsyaml.load(src) }; return read.doc; };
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
  const TALL = { son: 80, kid: 58, wife: 88, elder: 90, man: 96, gran: 80, friend: 90, mom: 90, girl: 90, pa: 94, bro: 58, sis: 44, gpa: 88 };
  X.picture = e => {
    const l = of(e), k = l.look, box = body => `<svg class="lvpic" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(X.title(e))}">${body}</svg>`;
    if (e.fail) return box(`<rect width="400" height="220" fill="#c9d3d4"/><rect y="165" width="400" height="55" fill="#aab7b8"/><rect x="250" y="35" width="90" height="130" fill="#8fa1a4"/><rect x="262" y="50" width="66" height="50" fill="#f3e3b0"/><rect x="60" y="150" width="130" height="10" fill="#6d7c7f"/><path d="M70 160v25M180 160v25" stroke="#6d7c7f" stroke-width="5"/>${person(125, 152, 78, k.me, true)}`);
    let nx = 262, fx = 36, body = '';
    for (const p in l.people) { const h = TALL[p] || 88; if (V.isClose(e.people[p])) { body += person(nx, 192, h, k.people[p]); nx += 40; } else { body += person(fx, 172, h * .6, k.people[p]); fx += 34; } }
    const extra = k.extra === 'crib' ? '<rect x="168" y="160" width="46" height="30" rx="6" fill="#f3e9df"/><circle cx="182" cy="160" r="8" fill="#e6bd98"/>' : k.extra === 'dad' ? person(186, 192, 88, '#777d86') : '';
    const table = k.prop === 'table' ? '<rect x="160" y="172" width="190" height="10" fill="#7a5c45"/><path d="M174 182v30M336 182v30" stroke="#7a5c45" stroke-width="6"/><ellipse cx="220" cy="170" rx="16" ry="4" fill="#fffdf8"/><ellipse cx="284" cy="170" rx="16" ry="4" fill="#fffdf8"/>' : '';
    return box(`<rect width="400" height="220" fill="${k.sky}"/><rect y="168" width="400" height="52" fill="${k.ground}"/>${PROP[k.prop]}${extra}${person(232, 192, k.tall || 92, k.me, !V.isClose(e.me))}${body}${table}`);
  };
  /* 小成就还没有照片时：那一章的天色，你和这件事里的那个人 */
  const pair = (L, b) => {
    const q = b.if, c = q.choice && L.weeks[q.choice[0]].events[q.choice[1]].opts[[].concat(q.choice[2])[0]], who = [...Object.keys(q.person_min || {}), q.act_every_week, c && c.act, ...Object.keys((c && c.bond) || {}), 'baby' in L.look.cast && 'baby', ...Object.keys(L.people)].find(k => k && k !== 'me' && k in L.look.cast);
    const face = (k, x) => `<svg x="${x}" y="54" width="118" height="118">${U.face(U.lookOf(L, k), 0.9)}</svg>`;   /* const-ok 画布单位和表情 */
    return `<svg class="lvpic" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="220" fill="${L.look.sky}"/><rect y="150" width="400" height="70" fill="${L.look.ground}"/>${face('me', who ? 76 : 141)}${who ? face(who, 206) : ''}</svg>`;   /* const-ok 画布单位 */
  };
  /* 这一章最好的一次结局：近处的人最多的那张 */
  const best = id => Object.values(V.data.pics).filter(e => e && e.level === id && good(e) && !e.fail).sort((a, b) => near(b) - near(a))[0], near = e => Object.values(e.people).filter(V.isClose).length + V.isClose(e.me);
  const good = e => V.ids().includes(e.level) && (e.fail ? e.fail === 'well' || of(e).meters[e.fail] : Object.keys(of(e).people).every(k => k in e.people));
  const got = (id, slot) => (slot === 'end' ? best(id) || (V.life().seen[id] === 'done' ? {} : null) : (V.data.badges[id] || []).includes(slot));
  const words = (id, slot) => { const L = V.get(id), i = L.badges.findIndex(b => b.id === slot); return slot === 'end' ? [V.text(L, 'done.title'), V.text(L, 'done.text')] : [V.text(L, `badges.${i}.name`), V.text(L, `badges.${i}.text`)]; };
  const slots = id => ['end', ...V.raw(id).badges.map(b => b.id)];
  X.photo = (id, slot, e) => {
    const D = X.doc(), key = `${id}_${slot}`; if (D.ready.includes(key)) return `<img src="${D.folder}/${key}.webp?v=${CY.meta.version}" alt="" loading="lazy">`;
    if (slot !== 'end') { const L = V.get(id); return pair(L, L.badges.find(b => b.id === slot)); } const q = e || best(id); return q && q.level ? X.picture(q) : '';
  };
  X.count = () => { const all = Object.keys(V.nodes()).flatMap(id => slots(id).map(s => !!got(id, s))); return { n: all.filter(Boolean).length, all: all.length }; };
  X.html = () => {
    const T = V.nodes(), C = X.count(), at = V.life().at, shot = (id, s) => { const has = got(id, s), [name] = words(id, s); return has ? `<button class="photo${s === 'end' ? ' main' : ''}" data-a="photo,${id},${s}">${X.photo(id, s)}<b>${esc(name)}</b></button>` : `<div class="photo none${s === 'end' ? ' main' : ''}"><span>?</span><b>${s === 'end' ? esc(t('album_end')) : esc(name)}</b></div>`; };
    const pages = Object.keys(T).map(id => { V.visit(id); const have = slots(id).filter(s => got(id, s)).length; return `<section class="apage"><h2><u>${T[id].age}</u> ${esc(V.text(V.get(id), 'title'))}<small>${have} / ${slots(id).length}</small></h2><div class="shots">${slots(id).map(s => shot(id, s)).join('')}</div></section>`; }).join(''); V.life().at = at;
    const rest = Object.values(V.data.pics).filter(e => e && good(e) && (e.fail || !T[e.level]));
    const gifts = V.ids().filter(id => V.data.gifts[id]).map(id => { const L = V.get(id); return `<p>${esc(V.guestText(L, 'souvenir'))} · ${esc(V.guestText(L, 'name'))}</p>`; }).join('');
    return `<h1>${esc(t('album_h'))} <small>${C.n} / ${C.all}</small></h1><p class="mute">${esc(t('album_note'))}</p>${pages}${rest.length ? `<section class="apage"><h2>${esc(t('album_else'))}</h2><div class="shots">${rest.map(e => `<figure class="photo">${X.picture(e)}<b>${esc(V.text(of(e), 'title'))} · ${esc(X.title(e))}</b></figure>`).join('')}</div></section>` : ''}${gifts ? `<h2>${esc(t('gifts_h'))}</h2><div class="card">${gifts}</div>` : ''}`;
  };
  X.big = (id, slot) => { const [name, text] = words(id, slot); return `<div class="lvsheet"><div class="lvpaper bigpic" role="dialog" aria-modal="true" aria-labelledby="lvph"><button class="lvx" data-a="shut" aria-label="${esc(t('shut'))}">×</button>${X.photo(id, slot)}<h2 id="lvph">${esc(name)}</h2><p>${esc(text)}</p></div></div>`; };
})(globalThis.CY = globalThis.CY || {});
