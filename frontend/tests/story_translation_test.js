const assert = require('node:assert/strict');
const { CY, G } = require('./harness');
const I = CY.i18n, V = CY.level;
(async () => {
  await G.load();
  const complete = new Set(['seven', 'nest', 'solo', 'pair', 'alone', 'ward', 'expecting', 'helpers']);
  const arity = Object.fromEntries(V.rules().life.questions.map(q => [q.id, q.options.length]));
  arity.mate = 3;
  for (const lang of ['ja', 'ko', 'fr', 'es', 'de', 'ru']) {
    I.set(lang);
    for (const key of Object.keys(I.packs.en).filter(k => k.startsWith('pedia.'))) {
      assert.ok(I.packs[lang][key]?.trim(), lang + ' ' + key);
    }
    for (const id of V.ids()) {
      const L = V.get(id);
      for (const key of Object.keys(I.packs.en)) {
        if (!key.startsWith('level.' + id + '.')) continue;
        const value = I.packs[lang][key];
        if (value !== undefined) {
          const rest = value.replace(/\{([a-z+]+):([^{}]*)\}/g, (_, field, options) => {
            const max = field.split('+').reduce((n, f) => n * arity[f], 1);
            assert.ok(options.split('|').length <= max, lang + ' ' + key + ' ' + field);
            return '';
          });
          assert.doesNotMatch(rest, /[{}|]/, lang + ' ' + key);
        }
        if (complete.has(id) || /^(variants\.\d+\.set\.)?(title|intro|who|weeks\.\d+\.(title|text))$/.test(key.slice(id.length + 7)))
          assert.ok(I.packs[lang][key]?.trim(), lang + ' ' + key);
      }
      for (const path of ['title', 'who', 'intro', ...L.weeks.flatMap((_, i) => ['weeks.' + i + '.title', 'weeks.' + i + '.text'])]) {
        const line = V.text(L, path);
        assert.ok(line && !/[{}|]/.test(line), lang + ' ' + id + ' ' + path + ' ' + line);
      }
    }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
