/* 一章一个的独有时刻：最后一周过完、照片贴上之前。背后垫着这一章的照片，一句一句亮起来或暗下去；有的地方等你点一下，不点也会往下走。
   走到哪一拍由 V.momentTick 和 V.momentTap 说了算，这里只画。U.moment.start(放哪, 关, 照片, 做完以后) */
(function (CY) {
  const V = CY.level, U = CY.ui = CY.ui || {}, X = U.moment = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc;
  let on = null;
  X.stop = () => { if (on) cancelAnimationFrame(on.raf); on = null; };
  X.hold = x => { if (on) on.held = x; };
  X.html = photo => `<div class="lvmoment"><div class="mpic">${photo}<i class="mdark"></i></div><div class="msay"><p aria-live="polite"></p><div class="mdo"></div></div><button class="mskip" data-a="momentSkip">${esc(t('skip'))}</button></div>`;
  const paint = () => {
    const { L, m, el } = on, b = L.moment[m.i], P = `moment.${m.i}.`, key = m.i + (m.say || ''); if (on.key === key) return; on.key = key;
    if (b.dark !== undefined) el.querySelector('.mdark').style.opacity = b.dark;
    el.querySelector('.mpic').classList.toggle('pulse', !!b.pulse);
    const p = el.querySelector('p'); p.textContent = V.text(L, P + (m.say || 'text')); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in');
    const wait = b.label && (!m.say || m.say === 'early'), box = el.querySelector('.mdo'), had = box.firstChild; if (!wait) box.textContent = ''; else if (!had) { box.innerHTML = `<button class="lvgo primary" data-a="momentTap">${esc(V.text(L, P + 'label'))}</button>`; box.firstChild.focus({ preventScroll: true }); }
  };
  X.tap = () => { if (!on) return; if (V.momentTap(on.L, on.m)) CY.sound.sfx('done'); paint(); };
  X.skip = () => { if (!on) return; const { then } = on; X.stop(); then(); };
  X.start = (root, L, then) => {
    X.stop(); const D = V.rules().moment, me = on = { L, m: V.moment(L), el: root.querySelector('.lvmoment'), then, last: performance.now(), beat: 0, held: false };
    me.el.style.setProperty('--beat', D.beat + 's'); me.el.querySelector('.mdark').style.opacity = D.dark; me.el.querySelector('.mskip').focus({ preventScroll: true });
    const step = now => {
      if (on !== me) return; const dt = Math.min(.1, (now - me.last) / 1000); me.last = now;   /* const-ok 毫秒换成秒；页面在后台回来时不跳 */
      if (!me.held) {
        V.momentTick(L, me.m, dt); if (me.m.over) return X.skip(); paint();
        if (L.moment[me.m.i].pulse && (me.beat += dt) >= D.beat) { me.beat = 0; CY.sound.sfx('heart'); }
      }
      me.raf = requestAnimationFrame(step);
    };
    paint(); me.raf = requestAnimationFrame(step);
  };
})(globalThis.CY = globalThis.CY || {});
