const assert = require('node:assert/strict');
const { CY, G } = require('./harness');
const I = CY.i18n, V = CY.level;
(async () => {
  await G.load();
  for (const lang of ['ja', 'ko', 'fr', 'es', 'de', 'ru']) {
    I.set(lang);
    for (const key of Object.keys(I.packs.en).filter(k => k.startsWith('pedia.'))) {
      assert.ok(I.packs[lang][key]?.trim(), lang + ' ' + key);
    }
    for (const id of V.ids()) {
      const L = V.get(id);
      for (const key of Object.keys(I.packs.en)) {
        if (key.startsWith('level.' + id + '.') && /^(variants\.\d+\.set\.)?(title|intro|who|weeks\.\d+\.(title|text))$/.test(key.slice(id.length + 7)))
          assert.ok(I.packs[lang][key]?.trim(), lang + ' ' + key);
      }
      for (const path of ['title', 'who', 'intro', ...L.weeks.flatMap((_, i) => ['weeks.' + i + '.title', 'weeks.' + i + '.text'])]) {
        const line = V.text(L, path);
        assert.ok(line && !/[{}|]/.test(line), lang + ' ' + id + ' ' + path + ' ' + line);
      }
    }
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
