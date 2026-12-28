/* 故事里每个人的头像：只画头和肩，小到三十几像素也认得出是谁。发色、衣服和 3D 里的人一样，年纪和性别看发型、眼镜、胡子和脸形。
   U.face(c, mood)：c 是 look.cast 的一项（age、pronoun、hair、top、skin、apron），mood 0 到 1 只管嘴和眉。同样的输入画出来一模一样。只画，不知道规则 */
(function (CY) {
  const U = CY.ui = CY.ui || {};
  const HAIR = { black: '#2f2723', brown: '#744a2c', auburn: '#96472a', blond: '#d9b464', gray: '#a9a49c', grey: '#a9a49c', white: '#ece8e0' }, INK = '#3a2b25';   /* const-ok 颜色 */
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');   /* const-ok 十六进制颜色 */
  /* 下面都是 64 见方的画布上的坐标 */
  const BACK = {
    long: h => `<path d="M16 27Q15 9 32 8Q49 9 48 27L50 47Q49 52 43 51L21 51Q15 52 14 47Z" fill="${h}"/>`,
    bob: h => `<path d="M15 28Q14 9 32 8Q50 9 49 28L49 39Q48 44 42 43L22 43Q16 44 15 39Z" fill="${h}"/>`,
    bun: h => `<circle cx="32" cy="8.5" r="7" fill="${h}"/><path d="M17 30Q15 12 32 11Q49 12 47 30L45 36L19 36Z" fill="${h}"/>`,
    tail: h => `<path d="M44 14Q59 14 57 31Q56 42 50 45Q52 34 46 27Z" fill="${h}"/><path d="M17 30Q15 10 32 9Q49 10 47 30Z" fill="${h}"/>`,
    pigs: h => `<ellipse cx="11.5" cy="33" rx="6" ry="9.5" transform="rotate(14 11.5 33)" fill="${h}"/><ellipse cx="52.5" cy="33" rx="6" ry="9.5" transform="rotate(-14 52.5 33)" fill="${h}"/><circle cx="15" cy="25" r="2.6" fill="#e5694f"/><circle cx="49" cy="25" r="2.6" fill="#e5694f"/>`,
  };
  const FRONT = {
    long: h => `<path d="M17.5 30Q16 11 32 10.5Q48 11 46.5 30Q45 21 36 17Q27 22 20 23Q18 26 17.5 30Z" fill="${h}"/>`,
    bob: h => `<path d="M17.5 31Q15 11 32 10Q49 11 46.5 31Q46 23 42 20.5L22 20.5Q18 23 17.5 31Z" fill="${h}"/>`,
    bun: h => `<path d="M18 29Q17 12.5 32 12Q47 12.5 46 29Q44 19.5 32 18Q20 19.5 18 29Z" fill="${h}"/>`,
    tail: h => `<path d="M17.5 29Q16 10.5 32 10Q48 10.5 46.5 29Q44 20 38 18L35 22L31 18L27 22L24 18.5Q19 21 17.5 29Z" fill="${h}"/>`,
    pigs: h => `<path d="M16.5 29Q16 10.5 32 10Q48 10.5 47.5 29Q46 20 40 19Q36 22.5 32 19Q28 22.5 24 19Q18 20 16.5 29Z" fill="${h}"/>`,
    short: h => `<path d="M17 28Q14.5 9.5 31 8Q49.5 7.5 47 28Q45.5 20 41 18.5Q31 21 24 16.5Q19 20 17 28Z" fill="${h}"/>`,
    messy: h => `<path d="M16.5 29Q14 13 22 10L24 6L28 9L33 5.5L36 9L42 8Q51 14 47.5 29Q46 22 41 19L37 22L32 18.5L27 22L23 19Q18 22 16.5 29Z" fill="${h}"/>`,
    thin: h => `<path d="M16 33Q14 22 19 17Q19.5 24 18.5 33Z" fill="${h}"/><path d="M48 33Q50 22 45 17Q44.5 24 45.5 33Z" fill="${h}"/><path d="M21 15Q26 9.5 34 10.5Q41 11 43 15Q32 11.5 21 15Z" fill="${h}"/>`,
    tuft: h => `<path d="M28 13Q30 6 35 9Q31 9.5 33 13.5Z" fill="${h}"/>`,
  };
  const SKIN = '#f6d6bd', TOP = '#a9b7c4';   /* const-ok 颜色 */
  /* 几岁梳什么头 */
  const cut = (age, she) => (age < 2 ? 'tuft' : she ? (age < 13 ? 'pigs' : age < 23 ? 'tail' : age < 43 ? 'long' : age < 62 ? 'bob' : 'bun') : age < 13 ? 'messy' : age < 66 ? 'short' : 'thin');   /* const-ok 年纪 */
  U.face = (c, mood = 0.6) => {   /* const-ok 表情 */
    const she = c.pronoun === 'she', age = c.age, h = HAIR[c.hair] || HAIR.black, skin = c.skin || SKIN, top = c.top || TOP, dark = mix(skin, '#a0522d', 0.3), style = cut(age, she), small = age < 13, baby = age < 2, old = age >= 62;   /* const-ok 年纪和颜色 */
    const brow = old ? mix(h, '#8d857b', 0.35) : mix(h, INK, 0.3), up = (mood - 0.5) * 9, ey = small ? 32.5 : 30.5, er = small ? 2.7 : 2.2, gap = small ? 7.2 : 6.4;   /* const-ok 画布单位 */
    const head = small ? `<ellipse cx="32" cy="29.5" rx="${baby ? 16.5 : 15.5}" ry="${baby ? 15 : 15.5}" fill="${skin}"/>` : she ? `<path d="M18 26Q18 12 32 12Q46 12 46 26Q46 37 39 42.5Q32 47 25 42.5Q18 37 18 26Z" fill="${skin}"/>` : `<path d="M17.5 26Q17.5 11.5 32 11.5Q46.5 11.5 46.5 26L45.5 36Q43 44.5 36 46L28 46Q21 44.5 18.5 36Z" fill="${skin}"/>`;   /* const-ok 画布单位 */
    const body = baby ? `<path d="M8 64Q9 44 32 43Q55 44 56 64Z" fill="${mix(top, '#ffffff', 0.45)}"/><path d="M14 52Q32 44 50 52" fill="none" stroke="${top}" stroke-width="2.5"/>`
      : `<path d="M6 64Q7 50.5 22 48.5L42 48.5Q57 50.5 58 64Z" fill="${top}"/><path d="M24.5 48Q32 57 39.5 48L39 45L25 45Z" fill="${mix(skin, dark, 0.35)}"/>${she || small ? `<path d="M23 48.5Q32 60 41 48.5" fill="none" stroke="${mix(top, '#ffffff', 0.45)}" stroke-width="2.2"/>` : `<path d="M23 48L32 58L27 61L19.5 50Z" fill="${mix(top, '#ffffff', 0.5)}"/><path d="M41 48L32 58L37 61L44.5 50Z" fill="${mix(top, '#ffffff', 0.5)}"/>`}${c.apron ? '<path d="M20 64L22 52L25 52L26 58L38 58L39 52L42 52L44 64Z" fill="#fbf6ea"/>' : ''}`;   /* const-ok 衣领，画布单位和颜色 */
    const eyes = [-1, 1].map(s => `<ellipse cx="${32 + s * gap}" cy="${ey}" rx="${er}" ry="${er * 1.25}" fill="${INK}"/><circle cx="${32 + s * gap + 0.8}" cy="${ey - 1}" r=".8" fill="#ffffff"/><path d="M${32 + s * (gap - 3.4)} ${ey - 6 - up * 0.15}Q${32 + s * gap} ${ey - 7.6} ${32 + s * (gap + 3.4)} ${ey - 5.4 + (mood < 0.4 ? 1.4 : 0)}" fill="none" stroke="${brow}" stroke-width="${she || small ? 1.4 : 2.2}" stroke-linecap="round"/>`).join('');   /* const-ok 画布单位 */
    const lines = old ? `<path d="M22 36.5Q23.5 38.5 23 41M42 36.5Q40.5 38.5 41 41M27 22.5Q32 21 37 22.5" fill="none" stroke="${dark}" stroke-width="1" stroke-linecap="round" opacity=".7"/>` : '';   /* const-ok 画布单位 */
    const glasses = old && she ? `<g fill="#ffffff33" stroke="#7b5a3c" stroke-width="1.3"><circle cx="${32 - gap}" cy="${ey}" r="5"/><circle cx="${32 + gap}" cy="${ey}" r="5"/><path d="M30.6 ${ey - 1}h2.8"/></g>` : '';   /* const-ok 画布单位 */
    const tash = old && !she ? `<path d="M25 39Q28.5 35.5 32 37.5Q35.5 35.5 39 39Q35.5 40.5 32 39.5Q28.5 40.5 25 39Z" fill="${mix(h, '#ffffff', 0.2)}"/>` : '', my = small ? 38 : tash ? 42 : 39.5;   /* const-ok 画布单位 */
    const ears = `<ellipse cx="${small ? 16.5 : 17.5}" cy="31" rx="2.6" ry="4" fill="${dark}"/><ellipse cx="${small ? 47.5 : 46.5}" cy="31" rx="2.6" ry="4" fill="${dark}"/>`;   /* const-ok 画布单位 */
    return `<svg viewBox="0 0 64 64" class="face" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="${mix(top, '#fffaf0', 0.72)}"/><g style="clip-path:circle(32px at 32px 32px)">${BACK[style] ? BACK[style](h) : ''}${body}${style === 'long' || style === 'bob' ? '' : ears}${head}<g fill="#ef8f7d" opacity="${small ? 0.5 : 0.32}"><circle cx="${32 - gap - 3}" cy="${ey + 5.5}" r="3"/><circle cx="${32 + gap + 3}" cy="${ey + 5.5}" r="3"/></g>${eyes}<path d="M31 ${ey + 4.5}q1 1 2 0" fill="none" stroke="${dark}" stroke-width="1.2" stroke-linecap="round"/>${lines}${tash}<path d="M27.5 ${(my - up * 0.12).toFixed(1)}Q32 ${(my + up).toFixed(1)} 36.5 ${(my - up * 0.12).toFixed(1)}" fill="none" stroke="#8c3b32" stroke-width="1.8" stroke-linecap="round"/>${FRONT[style](h)}${glasses}</g></svg>`;   /* const-ok 画布单位 */
  };
})(globalThis.CY = globalThis.CY || {});
