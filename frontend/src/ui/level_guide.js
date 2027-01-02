/* 玩法只讲一次：第一次打开「一生」有几页入场介绍，第一次过日子有几句导引，指着界面上的东西说。
   看过没有记在 V.data.said；路边的「怎么玩」随时再看。 */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  const PAGES = [['🛤️', 'path_h', 'path_note'], ['🕰️', 'guide_time', 'how'], ['❤️', 'guide_well', 'how_well']];
  /* 指着哪一处，说什么 */
  const STEPS = [['.lvacts', () => t('tour_people')], ['.lvnext', () => t('how_axis')], ['.lvmeters', () => t('pep_tip') + (/[。]$/.test(t('pep_tip')) ? '' : ' ') + t('limits_note')], ['.lvviews', () => t('tour_look')], ['.lvauto', () => t('how_auto')]];
  let box = null, wait = null;
  const said = k => { V.data.said[k] = true; V.save(); };
  const foot = (i, n, act) => `<div class="lvsure"><span class="mute" aria-hidden="true">${i + 1} / ${n}</span><button data-a="${act}" class="lvgo primary">${esc(t(i < n - 1 ? 'next_page' : 'got_it'))}</button></div>`;
  U.levelGuide = {
    fresh: () => !V.data.said.intro, pages: PAGES.length, read: () => said('intro'),
    html: i => { const [icon, head, text] = PAGES[i]; return `<div class="lvsheet"><div class="lvpaper lvintro" role="dialog" aria-modal="true" aria-labelledby="lvph"><button class="lvx" data-a="shut" aria-label="${esc(t('skip'))}">×</button><div class="lvbig" aria-hidden="true">${icon}</div><h2 id="lvph">${esc(t(head))}</h2><p>${esc(t(text))}</p>${foot(i, PAGES.length, 'guide,' + (i + 1))}</div></div>`; },
    /* 屋子搭好了才开始。说着的时候时间停着 */
    tour(el) {
      if (V.data.said.tour) return; clearInterval(wait);
      wait = setInterval(() => { if (!el.isConnected || !el.querySelector('.lvframe')) return clearInterval(wait); if (el.querySelector('.lvload') || !el.querySelector('.lvacts .rcard')) return; clearInterval(wait); U.levelRoom.hold(true); U.levelGuide.step(el, 0); }, 200);   /* const-ok 毫秒 */
    },
    touring: () => !!box,
    step(el, i) {
      if (box) box.remove(); box = null; const S = STEPS.filter(([q]) => el.querySelector(q)); if (i >= S.length) return U.levelGuide.end();
      const [at, say] = S[i], n = el.querySelector(at); n.scrollIntoView({ block: 'nearest' });
      box = document.createElement('div'); box.className = 'lvtour'; box.innerHTML = `<i class="lvspot"></i><div class="lvsay" role="dialog" aria-modal="true" aria-label="${esc(t('howto'))}"><button class="lvx" data-a="tour,${STEPS.length}" aria-label="${esc(t('skip'))}">×</button><p>${esc(say())}</p>${foot(i, S.length, 'tour,' + (i + 1))}</div>`; el.appendChild(box);
      const q = n.getBoundingClientRect(), s = box.querySelector('.lvspot'), b = box.querySelector('.lvsay'), W = window.innerWidth, H = window.innerHeight, pad = 6, gap = 14, top = Math.max(pad, q.top), low = Math.min(H - pad, q.bottom);   /* const-ok 像素 */
      s.style.cssText = `left:${q.left - pad}px;top:${top - pad}px;width:${q.width + pad * 2}px;height:${low - top + pad * 2}px`;   /* const-ok 两边 */
      const w = b.offsetWidth, h = b.offsetHeight, y = low + gap + h < H ? low + gap : top - gap - h > 0 ? top - gap - h : Math.max(pad, Math.min(H - h - pad, q.top)), beside = low + gap + h >= H && top - gap - h <= 0, x = beside ? q.right + pad + gap : q.left + q.width / 2 - w / 2;   /* 上下都放不下就放右边 */   /* const-ok 居中 */
      b.style.left = Math.max(pad, Math.min(W - w - pad, x)) + 'px'; b.style.top = y + 'px'; b.querySelector('.primary').focus({ preventScroll: true });
    },
    end() { if (box) box.remove(); box = null; said('tour'); U.levelRoom.hold(false); },
    stop() { clearInterval(wait); if (box) box.remove(); box = null; },
  };
})(globalThis.CY = globalThis.CY || {});
