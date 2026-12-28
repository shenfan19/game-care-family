/* 启动界面：打开游戏先到这里，选故事关、平常日子、相册、设置或关于。盖在房间上面，家里的时钟照走。
   网址带 onboard=0 时跳过，直接进房间。 */
(function (CY) {
  const G = CY.game, I = CY.i18n, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t(k, v), esc = U.esc;
  let el = null, entered = false;

  /* 停在半路的那一关，写在故事关按钮下面 */
  const running = () => {
    const V = CY.level, ids = V.data ? V.ids().filter(id => { const u = V.run(V.get(id)); return !u.fresh && (u.week || u.now); }) : [];
    if (!ids.length) return '';
    const L = V.get(ids[0]); return V.text(L, 'title') + ' · ' + t('level.at_week', { n: V.run(L).week + 1 });
  };
  U.drawTitle = () => {
    if (!el) return;
    if (U.tagN === undefined) U.tagN = Math.floor(Math.random() * U.tagCount());
    const sub = I.lang.startsWith('zh') ? `<span class="tisub">${esc(I.lang === 'zh-TW' ? CY.meta.chineseTitleTW : CY.meta.chineseTitle)}</span>` : '';
    el.setAttribute('aria-label', CY.meta.app);
    el.innerHTML = `<main class="tiart"><h1>Care <em>for</em> You${sub}</h1><p>${esc(t('tag.' + (U.tagN + 1)))}</p>
      <nav><button class="begin" data-ti="stories"><b>${esc(t('level.btn'))}</b><small>${esc(running() || t('level.path_h'))}</small><small>${esc(CY.level.pace())}</small></button>
        <button data-ti="days"><b>${esc(t('title.days'))}</b><small>${esc(t('title.days_note'))}</small><small>${esc(CY.game.paceText())}</small></button>
        <button data-ti="album">${esc(t('level.album_h'))}</button><button data-ti="settings">${esc(t('hdr.settings'))}</button><button data-ti="about">${esc(t('hdr.about'))}</button></nav></main>
      <select id="tilang" aria-label="${esc(t('set.lang'))}">${Object.keys(I.names).map(l => `<option value="${l}"${l === I.lang ? ' selected' : ''}>${esc(I.names[l])}</option>`).join('')}</select>
      <span class="tiver">v${esc(CY.meta.version)}</span>`;
    el.querySelector('#tilang').onchange = async e => { G.cfg.ui = G.cfg.ui || {}; G.cfg.ui.language = e.target.value; await G.saveCfg(); await U.applyLang(); const s = el && el.querySelector('#tilang'); if (s) s.focus(); };
    el.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => ACTS[b.dataset.ti]());
  };
  const house = on => { const app = document.getElementById('app'); app.inert = on; document.body.classList.toggle('tiopen', on); };
  /* 进平常日子：第一次进来先走原来的开局 */
  U.enterDays = () => {
    if (el) { el.remove(); el = null; }
    house(false);
    if (entered) return;
    entered = true;
    if (!G.people.length) U.onboard();
    else if (!G.world.intro_done) U.introDialog();
    else if (U.afterStart) U.afterStart();
  };
  const ACTS = { stories: () => U.openLevels('home'), album: () => U.openLevels('album'), days: () => U.enterDays(), settings: () => U.settingsDialog(), about: () => U.aboutDialog() };
  U.openTitle = async () => {
    if (el) return;
    U.closePopover(); U.closeDialog();
    await CY.level.load();
    el = document.createElement('div'); el.id = 'title'; el.setAttribute('role', 'region');
    document.body.appendChild(el); house(true); U.drawTitle();
    el.querySelector('.begin').focus({ preventScroll: true });
  };
  U.titleOpen = () => !!el;
  /* 故事关盖在上面时，启动界面不接键盘 */
  U.titleInert = on => { if (el) { el.inert = on; if (!on) U.drawTitle(); } };
})(globalThis.CY = globalThis.CY || {});
