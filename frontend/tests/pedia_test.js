/* 故事关的百科和日历：条目、出处、三种语言的文字齐不齐，病的页面拼不拼得出，日历是不是一天一列。用法：node tests/pedia_test.js */
const { CY, ctx } = require('./harness'), fs = require('fs'), path = require('path'), vm = require('vm'); globalThis.CY = CY; globalThis.jsyaml = ctx.jsyaml; CY.ui = CY.ui || {}; CY.ui.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const f of ['level_clock.js', 'level_week.js', 'level_pedia.js']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../src/ui', f), 'utf8'));
let failed = 0; const check = (name, ok, detail = '') => { if (!ok) failed++; if (!ok || process.argv.includes('-v')) console.log((ok ? '通过 ' : '失败 ') + name + '  ' + detail); };
const X = CY.levelPedia, D = X.doc(), I = CY.levelIll.doc(), U = CY.ui; U.lasts = U.lasts || (h => h * 60 + ' min'); U.lvDay = U.lvDay || (d => 'day' + d); U.levelRoom = { icon: () => '' };
const grouped = Object.values(D.groups).flat();
check('每个条目都在目录里', Object.keys(D.list).every(k => grouped.includes(k)) && grouped.every(k => D.list[k]), grouped.join());
check('现实里的话都有出处', Object.entries(D.list).every(([, a]) => !a.real || (a.from || []).length), '');
const used = new Set(Object.values(D.list).flatMap(a => [...(a.from || []), ...(a.basis || []).flatMap(q => q.from || [])])); check('出处都用得上也找得到', [...used].every(k => D.sources[k] && /^https:/.test(D.sources[k].url)) && Object.keys(D.sources).every(k => used.has(k)), '');
check('费力的数都有', Object.values(D.list).every(a => !a.met || CY.levelFatigue.doc().met.acts[a.met] > 0 && (!a.at || CY.levelFatigue.doc().met.levels[a.at][a.met] > 0)));
const want = [['who'], ...Object.entries(D.list).flatMap(([k, a]) => [['list', k, 'name'], ...(a.real || []).map((_, i) => ['list', k, 'real', i]), ...(a.game || []).map((_, i) => ['list', k, 'game', i]), ...(a.see || []).map((_, i) => ['list', k, 'see', i]), ...(a.basis || []).map((_, i) => ['list', k, 'basis', i])]), ...Object.keys(D.sources).map(k => ['sources', k, 'name'])].map(p => 'pedia.' + p.join('.'));
for (const lang of ['en', 'zh-TW']) { const miss = want.filter(k => k !== 'pedia.who' && !(k in CY.i18n.packs[lang])); check('译文齐全 ' + lang, !miss.length, miss.slice(0, 5).join()); const have = Object.keys(CY.i18n.packs[lang]).filter(k => /^pedia\.(list|sources|who)/.test(k) && !want.includes(k)); check('没有多余的译文 ' + lang, !have.length, have.slice(0, 5).join()); }
/* 每样病都有统计数据，每条都有出处，九种语言齐全 */
for (const [id, d] of Object.entries(I.list)) { check(id + ' 有统计数据和出处', (d.facts || []).length > 0 && d.facts.every(f => f.say && f.name && /^https:/.test(f.url)));
  for (const lang of ['zh-TW', 'en', 'fr', 'es', 'de', 'ja', 'ko', 'ru']) check(`${id} 的数据有 ${lang} 译文`, d.facts.every((_, i) => ['say', 'name'].every(q => CY.i18n.packs[lang][`illness.list.${id}.facts.${i}.${q}`]))); }
/* 精力、心情、工作：每条规则要么有出处，要么写明是游戏设定；九种语言齐全 */
for (const k of ['tired', 'mind', 'work']) { const b = D.list[k].basis || []; check(k + ' 写明了规则从哪里来', b.some(q => q.from) && b.some(q => !q.from) && (X.body(k).match(/class="pset"/g) || []).length === b.filter(q => !q.from).length); for (const lang of ['zh-TW', 'en', 'fr', 'es', 'de', 'ja', 'ko', 'ru']) check(`${k} 的来源有 ${lang} 译文`, b.every((_, i) => CY.i18n.packs[lang][`pedia.list.${k}.basis.${i}`])); }
const was = CY.i18n.lang;
for (const lang of ['zh-CN', 'zh-TW', 'en', 'fr', 'es', 'de', 'ja', 'ko', 'ru']) {
  CY.i18n.lang = lang; const all = X.list(); check('目录 ' + lang, all.length === grouped.length + Object.keys(I.list).length && all.every(e => e.name && e.icon), String(all.length));
  const bad = all.filter(e => /\{|undefined|level\.|pedia\.|illness\./.test(X.body(e.id).replace(/<[^>]*>/g, ' ').replace(/https?:\S+/g, ''))); check('正文没有漏字 ' + lang, !bad.length, bad.map(e => e.id).join());
}
CY.i18n.lang = 'en'; check('英文句首大写', !/(>|[.!?] )the patient/.test(Object.keys(I.list).map(k => X.body('ill:' + k)).join('')) && />The patient/.test(X.body('ill:fever')), (X.body('ill:fever').match(/.{12}he patient/g) || []).join(' | ')); CY.i18n.lang = was;
/* 日历：看一个人七天七列，还没到的那几天点不了；看全家一人一列 */
{ const V = CY.level; V.save = () => {}; V.data = { version: 1, runs: {}, live: {}, pics: {}, badges: {}, gifts: {}, defs: {}, said: {}, life: { seen: {}, bonds: {}, did: {} } }; const L = V.get('newborn'), log = { me: [[0, 'sleep'], [30, 'eat']], ta: [[0, 'sleep']] };
  U.lifeWeek.open(1); const cols = h => (h.match(/class="wkcol"/g) || []).length, one = U.lifeWeek.html({ L, log, end: 40 }); check('一天一列', cols(one) === 7 && (one.match(/wkcol"[^>]* disabled/g) || []).length === 5 && /style="top:/.test(one), String(cols(one))); U.lifeWeek.act('wkwho', ['all']); check('全家一人一列', cols(U.lifeWeek.html({ L, log, end: 40 })) === 2); }
console.log(failed ? `${failed} 项没过` : '全部通过'); process.exit(failed ? 1 : 0);
