/* 一周日历：每个人这一周做过什么，来串门的也在内。看一个人是七天七条，看全家是同一天一人一条；下面把这一天逐条写出来。
   记录来自 level_day.js 的 r.day.log，这里只画。过日子时从钟旁边打开，时间停着；结局页上也有一份。
   U.lifeWeek.html({ L, log, end }) 出图；act(名字, 参数) 换人、换天，返回真就要重画 */
(function (CY) {
  const V = CY.level, D = CY.levelDay, U = CY.ui = CY.ui || {}, X = U.lifeWeek = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, DAY = 24, ALL = 'all';   /* const-ok 一天 24 小时 */
  let who = 'me', day = 0;
  /* 每一样算哪一类，颜色按类分；没写的是在家空着 */
  const KIND = { sleep: 'sleep', nap: 'sleep', bed: 'sleep', tobed: 'sleep', woken: 'sleep', eat: 'eat', do: 'do', with: 'do', turn: 'do', mind: 'do', wash: 'home', call: 'do', here: 'do', awake: 'home', idle: 'do', out: 'out', home: 'out' }, LEGEND = ['sleep', 'eat', 'do', 'out', 'home'];
  const PLACE = { cook: 'cook', hang: 'hang', play: 'play', study: 'study', work: 'study', window: 'window', east: 'window', balcony: 'window', lead: 'lead', stroll: 'walk', door: 'walk' };
  const nameOf = (L, k) => (k === 'me' ? t('you') : k === 'baby' ? t('baby') : k in L.look.cast ? V.text(L, k in L.people ? `people.${k}.name` : `acts.${k}`) : V.text(L, `phone.far.${k}.name`));
  const act = (L, a) => (a[0] === '!' ? t('sur.' + a.slice(1)) : a in L.acts ? V.text(L, 'acts.' + a) : t('act_pot'));
  X.word = (L, what) => {
    const [a, b] = what.split(/:(.*)/);
    if (a === 'do') return act(L, b); if (a === 'idle') return t('st_idle', { name: act(L, b) }); if (a === 'at') return t('pl_' + (PLACE[b] || 'rest'));
    if (a === 'with') return b in L.look.cast ? t('st_you') : t('st_with', { name: act(L, b) }); if (a === 'mind') return t('st_mind', { name: nameOf(L, b) }); if (a === 'turn') return b in L.look.cast ? t('st_by', { name: nameOf(L, b) }) : act(L, b);
    return t('st_' + a);
  };
  const kind = what => KIND[what.split(':')[0]] || 'home', at = h => U.oclock(h % DAY);
  const bar = (L, list, label, d, on) => `<button class="wkrow" data-a="wkday,${d}" aria-pressed="${on}"><b>${esc(label)}</b><span class="wkbar">${list.map(q => `<i class="wk-${kind(q.what)}" style="left:${(q.from / DAY * 100).toFixed(2)}%;width:${((q.to - q.from) / DAY * 100).toFixed(2)}%" title="${esc(`${at(q.from)} ${X.word(L, q.what)}`)}"></i>`).join('')}</span></button>`;   /* const-ok 百分比 */
  /* 每晚睡多久，夜里起来几次，吃了几顿 */
  X.sums = (k, { log, ate, slept, end }) => { const n = k === 'me' && slept && slept.length ? slept : D.nights(log[k], end); return { h: n.length ? n.reduce((a, q) => a + q.h, 0) / n.length : 0, up: n.reduce((a, q) => a + q.up, 0), ate: (ate || {})[k] || [0, 0, 0] }; };
  const small = ({ log, end }) => { const all = D.daysOf(log.baby, end).flat(), h = all.reduce((a, q) => a + q.to - q.from, 0); return h ? all.filter(q => q.what === 'sleep').reduce((a, q) => a + q.to - q.from, 0) / h * DAY : 0; };
  const one = n => String(Math.round(n * 10) / 10);   /* const-ok 一位小数 */
  X.sum = (k, w) => { if (k === 'baby') { const h = small(w); return h ? t('wk_baby', { h: one(h) }) : ''; } const q = X.sums(k, w), all = q.ate[0] + q.ate[1] + q.ate[2]; return [q.h ? t('wk_sleep', { h: one(q.h) }) : '', q.up ? t('wk_up', { n: q.up }) : '', all ? t('wk_meals', { n: all }) : '', q.ate[1] ? t('wk_out', { n: q.ate[1] }) : '', q.ate[2] ? t('wk_cold', { n: q.ate[2] }) : ''].filter(Boolean).join(' · '); };
  X.open = d => { who = 'me'; day = d; };
  X.html = ({ L, log, ate, slept, end }) => {
    const folk = Object.keys(log), days = Object.fromEntries(folk.map(k => [k, D.daysOf(log[k], end)])), last = Math.min(6, Math.floor((end - 1e-6) / DAY)); if (who !== ALL && !folk.includes(who)) who = 'me'; day = Math.min(day, last);   /* const-ok 周日；浮点误差 */
    const tabs = [ALL, ...folk].map(k => `<button data-a="wkwho,${k}" aria-pressed="${k === who}">${k === ALL ? '' : `<span class="av">${U.levelRoom.icon(L, k)}</span>`}${esc(k === ALL ? t('wk_all') : nameOf(L, k))}</button>`).join('');
    const rows = who === ALL ? folk.map(k => bar(L, days[k][day], nameOf(L, k), day, false)).join('') : Array.from({ length: last + 1 }, (_, d) => bar(L, days[who][d], U.lvDay(d), d, d === day)).join('');
    const pick = who !== ALL ? '' : `<div class="lvopts">${Array.from({ length: last + 1 }, (_, d) => `<button data-a="wkday,${d}" aria-pressed="${d === day}">${esc(U.lvDay(d))}</button>`).join('')}</div>`;
    const list = who === ALL ? '' : `<ol class="wklist">${days[who][day].map(q => `<li><i class="wk-${kind(q.what)}"></i><time>${esc(at(q.from))}</time><span>${esc(X.word(L, q.what))}</span><small>${esc(U.lasts(q.to - q.from))}</small></li>`).join('')}</ol>`;
    return `<section class="lvweek"><h2 id="wkh">${esc(t('wk_h'))}</h2><p class="mute">${esc(t('wk_note'))}</p><div class="wkwho" role="group">${tabs}</div>${pick}${who === ALL ? '' : `<p>${esc(X.sum(who, { log, ate, slept, end }))}</p>`}
      <div class="wkgrid">${rows}<div class="wkaxis" aria-hidden="true"><b></b><span>${[0, 6, 12, 18, 24].map(h => `<i style="left:${h / DAY * 100}%">${h}</i>`).join('')}</span></div></div>
      <p class="wkkey">${LEGEND.map(k => `<span><i class="wk-${k}"></i>${esc(t('g_' + k))}</span>`).join('')}</p>${who === ALL ? '' : `<h3>${esc(U.lvDay(day))}</h3>`}${list}</section>`;   /* const-ok 刻度 */
  };
  X.act = (a, args) => { if (a === 'wkwho') who = args[0]; else if (a === 'wkday') day = +args[0]; else return false; return true; };
})(globalThis.CY = globalThis.CY || {});
