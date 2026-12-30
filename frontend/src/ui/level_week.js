/* 一周日历：每个人的时间花在哪。看一个人是一天一列，看全家是同一天一人一列，从上往下是零点到二十四点；下面每类只有一行，写颜色和一共多久，什么时候做的看图。
   平常合计整周，点一天只算那天，再点一次回到整周；点一类，图上只亮这一类。
   记录来自 level_day.js 的 r.day.log，这里只画。过日子时从钟旁边打开，时间停着；结局页上也有一份。
   U.lifeWeek.html({ L, log, end }) 出图；act(名字, 参数) 换人、换天、换类，返回真就要重画 */
(function (CY) {
  const V = CY.level, D = CY.levelDay, U = CY.ui = CY.ui || {}, X = U.lifeWeek = {};
  const t = (k, v) => CY.t('level.' + k, v), esc = U.esc, DAY = 24, ALL = 'all';   /* const-ok 一天 24 小时 */
  let who = 'me', day = null, only = null, now = 0;
  /* 每一样算哪一类；做的是哪件事，再看 day.yaml 的 sorts，那里没写的是陪人和照顾 */
  const KIND = { bed: 'home', sleep: 'sleep', nap: 'sleep', tobed: 'up', woken: 'up', awake: 'up', cry: 'cry', worn: 'sleep', eat: 'eat', mind: 'care', call: 'care', out: 'out', home: 'out', desk: 'work' }, SORTS = ['sleep', 'up', 'cry', 'eat', 'care', 'work', 'out', 'home'];
  const kind = what => { const [a, b] = what.split(/:(.*)/); if (KIND[a]) return KIND[a]; if (!['do', 'idle', 'with', 'turn'].includes(a)) return 'home'; const S = D.doc().sorts; return b[0] === '!' ? 'work' : Object.keys(S).find(k => S[k].includes(b)) || 'care'; };
  /* 接着的同一类并成一段 */
  const runs = list => list.reduce((a, q) => { const k = kind(q.what), z = a[a.length - 1]; if (z && z.k === k) z.to = q.to; else a.push({ k, from: q.from, to: q.to }); return a; }, []);
  const nameOf = (L, k) => CY.levelWays.name(L, k);
  const at = h => U.oclock(h % DAY, 12);   /* const-ok 五分钟一格 */
  /* 一列：上面零点，下面二十四点 */
  const col = (list, label, d, on) => `<button class="wkcol" data-a="wkday,${d}" aria-pressed="${on}"${list ? '' : ' disabled'}><b>${esc(label)}</b><span class="wkbar">${runs(list || []).map(q => `<i class="wk-${q.k}${only && only !== q.k ? ' dim' : ''}" style="top:${(q.from / DAY * 100).toFixed(2)}%;height:${((q.to - q.from) / DAY * 100).toFixed(2)}%" title="${esc(`${t('g_' + q.k)} ${at(q.from)}–${at(q.to)}`)}"></i>`).join('')}</span></button>`;   /* const-ok 百分比 */
  /* 每类一行：颜色、名字、一共多久 */
  X.hours = list => { const h = {}; for (const q of list) { const k = kind(q.what); h[k] = (h[k] || 0) + q.to - q.from; } return h; };
  const total = list => { const h = X.hours(list); return `<ul class="wksum">${SORTS.filter(k => h[k]).map(k => `<li><button data-a="wkonly,${k}" aria-pressed="${only === k}"><i class="wk-${k}"></i><span>${esc(t('g_' + k))}</span><b>${esc(U.lasts(h[k]))}</b></button></li>`).join('')}</ul>`; };
  /* 每晚睡多久，夜里起来几次，吃了几顿 */
  X.sums = (k, { log, ate, slept, end }) => { const n = k === 'me' && slept && slept.length ? slept : D.nights(log[k], end); return { h: n.length ? n.reduce((a, q) => a + q.h, 0) / n.length : 0, up: n.reduce((a, q) => a + q.up, 0), ate: (ate || {})[k] || [0, 0, 0] }; };
  const small = ({ log, end }) => { const all = D.daysOf(log.baby, end).flat(), h = all.reduce((a, q) => a + q.to - q.from, 0); return h ? all.filter(q => q.what === 'sleep').reduce((a, q) => a + q.to - q.from, 0) / h * DAY : 0; };
  const one = n => String(Math.round(n * 10) / 10);   /* const-ok 一位小数 */
  X.sum = (k, w) => { if (k === 'baby') { const h = small(w); return h ? t('wk_baby', { h: one(h) }) : ''; } const q = X.sums(k, w), all = q.ate[0] + q.ate[1] + q.ate[2]; return [q.h ? t('wk_sleep', { h: one(q.h) }) : '', q.up ? t('wk_up', { n: q.up }) : '', all ? t('wk_meals', { n: all }) : '', q.ate[1] ? t('wk_out', { n: q.ate[1] }) : '', q.ate[2] ? t('wk_cold', { n: q.ate[2] }) : ''].filter(Boolean).join(' · '); };
  X.open = d => { who = 'me'; day = only = null; now = d; };
  X.html = ({ L, log, ate, slept, end }) => {
    const folk = Object.keys(log), days = Object.fromEntries(folk.map(k => [k, D.daysOf(log[k], end)])), last = Math.min(6, Math.floor((end - 1e-6) / DAY)); if (who !== ALL && !folk.includes(who)) who = 'me'; if (day !== null) day = Math.min(day, last); const one_ = day === null ? Math.min(now, last) : day;   /* const-ok 周日；浮点误差 */
    const tabs = [ALL, ...folk].map(k => `<button data-a="wkwho,${k}" aria-pressed="${k === who}">${k === ALL ? '' : `<span class="av">${U.levelRoom.icon(L, k)}</span>`}${esc(k === ALL ? t('wk_all') : nameOf(L, k))}</button>`).join('');
    /* 一周七天都有一列，还没到的空着 */
    const cols = who === ALL ? folk.map(k => col(days[k][one_], nameOf(L, k), one_, false)).join('') : Array.from({ length: 7 }, (_, d) => col(d <= last ? days[who][d] : null, U.lvDay(d), d, d === day)).join('');
    const pick = who !== ALL ? '' : `<div class="lvopts">${Array.from({ length: last + 1 }, (_, d) => `<button data-a="wkday,${d}" aria-pressed="${d === one_}">${esc(U.lvDay(d))}</button>`).join('')}</div>`;
    const all = who === ALL ? folk.flatMap(k => days[k][one_]) : day === null ? days[who].flat() : days[who][day];
    return `<section class="lvweek"><h2 id="wkh">${esc(t('wk_h'))}</h2><p class="mute">${esc(t('wk_note'))}</p><div class="wkwho" role="group">${tabs}</div>${pick}${who === ALL ? '' : `<p>${esc(X.sum(who, { log, ate, slept, end }))}</p>`}
      <div class="wkgrid"><div class="wkaxis" aria-hidden="true"><b></b><span>${[0, 6, 12, 18, 24].map(h => `<i style="top:${h / DAY * 100}%">${h}</i>`).join('')}</span></div>${cols}</div>
      ${who === ALL ? `<p class="wkkey">${SORTS.filter(k => all.some(q => kind(q.what) === k)).map(k => `<span><i class="wk-${k}"></i>${esc(t('g_' + k))}</span>`).join('')}</p>` : `<h3>${esc(day === null ? t('wk_total') : U.lvDay(day))}</h3>${total(all)}`}</section>`;   /* const-ok 刻度 */
  };
  X.act = (a, args) => { if (a === 'wkwho') { who = args[0]; only = null; if (who === ALL && day !== null) { now = day; day = null; } } else if (a === 'wkday') { if (who === ALL) now = +args[0], day = null; else day = day === +args[0] ? null : +args[0]; } else if (a === 'wkonly') only = only === args[0] ? null : args[0]; else return false; return true; };
})(globalThis.CY = globalThis.CY || {});
