/* 故事关的百科：左边是条目，右边是这一条的说明，窄屏先看条目，点开看说明，和平常日子的百科（knowledge.js）同一个样子。
   身体和做的事写在 config/templates/pedia.yaml，译文在 locales/pedia_<语言>.js；病的那几页从 illness.yaml 现成的说明、要做的事、该去医院的征兆和出处拼成，不另写一份。
   开着的时候是一个对话框，时间停着。U.storyPedia(编号) 打开，编号是 tired 这样的条目，或 ill:flu 这样的病 */
(function (CY) {
  const G = CY.game, U = CY.ui = CY.ui || {}, X = U.levelPedia = CY.levelPedia = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = s => U.esc(s), Q = () => CY.levelIll;
  let parsed = {}, cur = null;
  X.doc = () => { const src = G.T()['templates/pedia.yaml']; if (src === undefined) throw new Error('缺少配置 templates/pedia.yaml'); return (parsed.src === src ? parsed : (parsed = { src, doc: jsyaml.load(src) })).doc; };
  const tx = (path, zh) => CY.tOr('pedia.' + path, zh);
  const ILL = 'ill:', illId = id => id.slice(ILL.length);
  const head = s => `<h4>${esc(s)}</h4>`, paras = a => a.map(p => `<p>${esc(p)}</p>`).join('');
  const links = a => (a.length ? head(t('pedia_from')) + `<ul class="krefs">${a.map(q => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener noreferrer">${esc(q.name)}</a></li>`).join('')}</ul>` : '');
  /* 目录：两组条目，再加全部的病 */
  X.list = () => {
    const D = X.doc(), I = Q().doc(), out = [];
    for (const g in D.groups) for (const id of D.groups[g]) out.push({ id, group: t('pedia_' + g), icon: D.list[id].icon, name: tx(`list.${id}.name`, D.list[id].name) });
    for (const id in I.list) out.push({ id: ILL + id, group: CY.t('pedia.g_conds'), icon: I.list[id].icon, name: Q().wiki(id, 'name') });
    return out;
  };
  /* 条里的规则和数从哪里来：有研究的跟着链接，游戏自己定的写明是设定 */
  const basis = (id, a) => (a.basis ? head(t('pedia_basis')) + `<ul class="pfacts">${a.basis.map((q, i) => `<li>${esc(tx(`list.${id}.basis.${i}`, q.say))} ${q.from ? q.from.map(k => `<a href="${esc(X.doc().sources[k].url)}" target="_blank" rel="noopener noreferrer">${esc(tx(`sources.${k}.name`, X.doc().sources[k].name))}</a>`).join(' · ') : `<b class="pset">${esc(t('pedia_set'))}</b>`}</li>`).join('')}</ul>` : '');
  const article = id => {
    const D = X.doc(), a = D.list[id], of = k => (a[k] || []).map((p, i) => tx(`list.${id}.${k}.${i}`, p)), game = [...of('game'), ...(a.say || []).map(k => t(k))], M = CY.levelFatigue.doc().met, met = a.met && (a.at ? M.levels[a.at] : M.acts)[a.met];
    return (a.real ? head(CY.t('pedia.f_real')) + paras(of('real')) : '') + head(CY.t('pedia.f_game')) + paras(game) + (met ? `<p class="mute">${esc(t('pedia_met', { n: new Intl.NumberFormat(CY.i18n.lang).format(met) }))}</p>` : '') + (a.see ? head(t('pedia_doctor')) + paras(of('see')) + `<p class="mute">${esc(t('ill_not_advice'))}</p>` : '') + basis(id, a) + links((a.from || []).map(k => ({ name: tx(`sources.${k}.name`, D.sources[k].name), url: D.sources[k].url })));
  };
  const illness = id => {
    const d = Q().doc().list[id], w = k => Q().wiki(id, k);
    return `<p>${esc(w('about'))}</p>${head(t('pedia_numbers'))}<ul class="pfacts">${d.facts.map((f, i) => `<li>${esc(w(`facts.${i}.say`))} <a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(w(`facts.${i}.name`))}</a></li>`).join('')}</ul>${head(t('pedia_life'))}<p>${esc(w('life'))}</p>${d.isolate ? `<p>🚪 ${esc(t('ill_iso'))}</p>` : ''}
      ${head(t('pedia_needs'))}<ul>${Object.keys(d.needs).map(k => `<li>${d.needs[k].icon} ${esc(w(`needs.${k}.name`))} · ${esc(U.lasts(d.needs[k].minutes / 60))}</li>`).join('')}</ul>
      ${head(t('ill_signs'))}<ul>${d.signs.map((_, i) => `<li>${esc(w(`signs.${i}`))}</li>`).join('')}</ul><p class="mute">${esc(t('ill_not_advice'))}</p>${links(d.sources.map((s, i) => ({ name: w(`sources.${i}.name`), url: s.url })))}`;   /* const-ok 一小时 60 分钟 */
  };
  X.body = id => (id.startsWith(ILL) ? illness(illId(id)) : article(id));
  /* 指到某一条的小按钮 */
  X.link = (id, text) => `<button class="lvwiki" data-a="pedia,${esc(id)}">📖 ${esc(text || t('pedia'))}</button>`;
  U.storyPedia = id => {
    const all = X.list(), groups = [...new Set(all.map(e => e.group))];
    const dlg = U.dialog(`<h2 style="margin-top:0">${esc(t('pedia'))}</h2><div class="pedia lvpedia"><nav class="pnav" aria-label="${esc(t('pedia'))}"><input type="search" class="psearch" placeholder="${esc(CY.t('pedia.search'))}" aria-label="${esc(CY.t('pedia.search'))}">${groups.map(g => `<div class="pg"><div class="pgh">${esc(g)}</div>${all.filter(e => e.group === g).map(e => `<button class="pi" data-pid="${esc(e.id)}">${e.icon} ${esc(e.name)}</button>`).join('')}</div>`).join('')}<p class="mute pnone" hidden>${esc(t('pedia_none'))}</p></nav><div class="pbody" tabindex="0"></div></div>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button id="kclose" class="primary">${esc(CY.t('btn.close'))}</button></div>`, true);
    const root = dlg.querySelector('.pedia'), body = dlg.querySelector('.pbody'), items = [...dlg.querySelectorAll('[data-pid]')];
    /* 搜名字，也搜正文 */
    const texts = {}, textOf = b => { const k = b.dataset.pid; if (!texts[k]) { const n = document.createElement('div'); n.innerHTML = X.body(k); texts[k] = (b.textContent + ' ' + n.textContent).toLowerCase(); } return texts[k]; };
    const select = (to, show) => {
      const e = all.find(q => q.id === to) || all[0]; cur = e.id; root.classList.toggle('show-body', show);
      for (const b of items) { const on = b.dataset.pid === e.id; b.classList.toggle('on', on); b.setAttribute('aria-current', String(on)); if (on) b.scrollIntoView({ block: 'nearest' }); }
      body.innerHTML = `<button class="pback">${esc(CY.t('pedia.back'))}</button><h3>${e.icon} ${esc(e.name)}</h3>${X.body(e.id)}`; body.scrollTop = 0;
      body.querySelector('.pback').onclick = () => { root.classList.remove('show-body'); items.find(b => b.dataset.pid === cur).focus(); };
    };
    for (const b of items) b.onclick = () => select(b.dataset.pid, true);
    dlg.querySelector('#kclose').onclick = U.closeDialog;
    dlg.querySelector('.psearch').oninput = ev => { const q = ev.target.value.trim().toLowerCase(); for (const b of items) b.hidden = !!q && !textOf(b).includes(q); for (const g of dlg.querySelectorAll('.pg')) g.hidden = ![...g.querySelectorAll('[data-pid]')].some(b => !b.hidden); dlg.querySelector('.pnone').hidden = items.some(b => !b.hidden); };
    select(id || cur, !!id); items.find(b => b.dataset.pid === cur).focus({ preventScroll: true });
  };
})(globalThis.CY = globalThis.CY || {});
