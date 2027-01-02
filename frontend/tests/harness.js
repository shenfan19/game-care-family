/* 测试和仿真共用的载入：把页面脚本按顺序放进一个虚拟环境，用内存代替浏览器存储。 */
const fs = require('fs'), vm = require('vm'), path = require('path'), zlib = require('zlib');
const ctx = vm.createContext({ console, Math, Date, JSON, RegExp, Promise, AbortController, setInterval, clearInterval, setTimeout, clearTimeout, TextEncoder, TextDecoder, Blob, Response, DecompressionStream, Uint8Array, DataView, ArrayBuffer, fetch: undefined });
ctx.globalThis = ctx;
const root = path.join(__dirname, '..');
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
for (const f of ['vendor/js-yaml.min.js', 'src/core/meta.js', 'src/core/i18n.js', 'locales/zh-CN.js', 'locales/en.js', 'locales/zh-TW.js', 'locales/fr.js', 'locales/ja.js', 'locales/ko.js', 'locales/es.js', 'locales/de.js', 'locales/ru.js', 'locales/play_zh-CN.js', 'locales/play_en.js', 'locales/play_de.js', 'locales/play_es.js', 'locales/play_fr.js', 'locales/play_ja.js', 'locales/play_ko.js', 'locales/play_zh-TW.js', 'locales/play_ru.js', 'locales/level_ui.js', 'locales/level_en.js', 'locales/level_zh-TW.js', 'locales/level_ja.js', 'locales/illness_ja.js', 'locales/pedia_ja.js', 'locales/level_ko.js', 'locales/illness_ko.js', 'locales/pedia_ko.js', 'locales/level_fr.js', 'locales/illness_fr.js', 'locales/pedia_fr.js', 'locales/level_es.js', 'locales/illness_es.js', 'locales/pedia_es.js', 'locales/level_de.js', 'locales/illness_de.js', 'locales/pedia_de.js', 'locales/level_ru.js', 'locales/illness_ru.js', 'locales/pedia_ru.js', 'locales/illness_en.js', 'locales/illness_zh-TW.js', 'locales/pedia_en.js', 'locales/pedia_zh-TW.js', 'src/core/ini.js', 'src/core/store.js', 'src/core/archive.js']) run(f);
/* 内存存储代替浏览器存储，zip 读写用真实实现 */
const mem = new Map();
ctx.__mem = mem;
vm.runInContext(`
  Object.assign(CY.store, {
    backend: { label: 'memory' },
    read: async p => (globalThis.__mem.has(p) ? globalThis.__mem.get(p) : null),
    list: async () => [...globalThis.__mem.keys()],
    write: async (p, t) => { globalThis.__mem.set(p, t); },
    readYaml: async p => { const t = globalThis.__mem.get(p); return t === undefined ? null : jsyaml.load(t); },
    writeYaml: async (p, o) => { globalThis.__mem.set(p, jsyaml.dump(o, { lineWidth: -1 })); },
    wipe: async () => { globalThis.__mem.clear(); },
    removeDir: async p => { for (const k of [...globalThis.__mem.keys()]) if (k === p || k.startsWith(p + '/')) globalThis.__mem.delete(k); },
  });`, ctx);
for (const f of ['src/data/content.js', 'src/data/cards_packed.js', 'src/data/content_more.js', 'src/data/content_en.js', 'src/data/content_pets.js', 'src/data/content_react.js', 'src/data/content_life.js', 'src/data/content_traits.js', 'src/data/content_age.js', 'locales/content_zh-TW.js', 'locales/content_ja.js', 'locales/content_ko.js', 'locales/content_fr.js', 'locales/content_es.js', 'locales/content_de.js', 'src/data/templates_packed.js', 'src/data/seed.js', 'src/data/lm_seed.js', 'src/data/packs_packed.js', 'src/data/references.js', 'src/data/visitors.js', 'src/data/visitors_packed.js', 'src/data/visitors_cards.js', 'src/data/houses.js', 'src/ai/ai.js', 'src/ai/account.js', 'src/core/game.js', 'src/core/modules.js', 'src/core/directives.js', 'src/core/arcs.js', 'src/core/time.js', 'src/core/economy.js', 'src/core/level.js', 'src/core/level_ways.js', 'src/core/level_ill.js', 'src/core/level_well.js', 'src/core/level_day.js', 'src/core/level_infant.js', 'src/core/level_fatigue.js', 'src/core/level_chores.js', 'src/core/level_work.js', 'src/core/level_mind.js', 'src/core/level_visit.js', 'src/core/level_trips.js', 'src/world/house.js', 'src/world/house_life.js', 'src/core/settle.js', 'src/core/visitors.js', 'src/core/household.js', 'src/core/agents.js', 'src/opt/dispatch_policy.js', 'src/opt/opt_host.js', 'src/core/dispatch.js', 'src/core/ledger.js', 'src/core/clock.js', 'src/core/curves.js', 'src/backend/protocol.js', 'src/backend/local.js', 'src/backend/local_plan.js', 'src/backend/http.js', 'src/backend/core_convert.js', 'src/backend/core_assign.js', 'src/backend/core_sources.js', 'src/backend/core_needs.js', 'src/backend/core_remote.js', 'src/backend/lm.js', 'src/backend/packs.js', 'src/backend/index.js', 'src/backend/api.js', 'src/world/world.js', 'src/world/iso.js', 'src/world/avatar.js', 'src/ui/home3d.js']) run(f);
const CY = ctx.CY, G = CY.game;
/* 共享核心是 ES 模块，浏览器里用动态 import 载入，测试环境在虚拟环境外载入后放进去。CARE_LEGACY_INTEGRATOR=1 时不放，疾病模型仍用旧积分器，做新旧对比用 */
if (!process.env.CARE_LEGACY_INTEGRATOR) CY.LMCore = require(path.join(root, 'src/backend/lm_sim/index.js')).LMCore;
/* 小包后端与 opt 宿主用 frontend/lm 里由 LM 部署的运行时 lm-sim、lm-opt，同样在虚拟环境外载入 */
CY.lmSim = require(path.join(root, 'lm/runtime/sim/index.js'));
CY.opt.runtime = require(path.join(root, 'lm/runtime/opt/index.js'));
/* 测试和仿真默认用加速模式（120 倍）：几分钟走完一天。普通模式（一比一）由专门的测试覆盖 */
{ const cfg = CY.ini.parse(CY.seed.files()['settings.ini']); cfg.time = cfg.time || {}; cfg.time.mode = 'fast'; cfg.time.fast_speed = '2'; mem.set('settings.ini', CY.ini.stringify(cfg)); }
/* 默认不设休息日：在家办公的人周日有一部分时间休息，位置会随日期变，测试不能看哪天跑就变。休息日由专门的测试打开 */
{ const T = G.T, k = 'templates/engine.yaml'; let last; G.T = () => { const f = T(); if (f !== last) { last = f; f[k] = f[k].replace(/rest_day: \d+/, 'rest_day: -1'); } return f; }; }   /* 换语言会重新生成模板，每次都要关 */
module.exports = { ctx, CY, G, root, fs, vm, path, zlib, mem };
