/* The tune as written: every bar whole, every note named, every left hand inside its chord, and the melody at home with the harmony under it. */
const fs = require('fs'), path = require('path'), jsyaml = require('../vendor/js-yaml.min.js');
const D = jsyaml.load(fs.readFileSync(path.join(__dirname, '../config/templates/music.yaml'), 'utf8')); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('失败 ' + m); } };
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, semi = n => { const q = /^([A-G])(b?)(\d)$/.exec(n); ok(q, '不认得的音 ' + n); return q ? N[q[1]] - (q[2] ? 1 : 0) + 12 * (+q[3] + 1) : 0; };
for (const [k, v] of Object.entries(D.chords)) { ok(v.length === 4, k + ' 不是四个音'); const m = v.map(semi); ok(m.every((x, i) => !i || x > m[i - 1]), k + ' 没有从低到高'); }
for (const h of Object.values(D.hands)) ok(h.length === 6 && h.every(k => k === null || (k >= 0 && k < 4)), '左手的数不对');
let strong = 0, inside = 0, bars = 0, last = null, leap = 0; for (const p of D.order) { ok(D.parts[p], '没有这一段 ' + p); for (const [c, line] of D.parts[p]) { bars++; const q = line.split(' '); ok(q.length === 6, `${p} 一小节不是六个八分音 ${line}`); ok(c === null || D.chords[c], '没有这个和弦 ' + c); q.forEach((n, i) => { if (n === '.') return; const s = semi(n); if (last !== null) leap = Math.max(leap, Math.abs(s - last)); last = s; if (!i && c) { strong++; if (D.chords[c].some(x => semi(x) % 12 === s % 12)) inside++; } }); } }
console.log(`${bars} 小节，白天 ${(bars * 6 * D.day.beat).toFixed(0)} 秒一遍，夜里 ${(bars * 6 * D.night.beat).toFixed(0)} 秒；重拍上的音在和弦里 ${inside}/${strong}，最大的跳 ${leap} 个半音`); ok(inside / strong > 0.7, '重拍太多不在和弦里'); ok(leap <= 12, '跳得太远');
console.log(bad ? `失败 ${bad} 项` : '全部通过'); process.exit(bad ? 1 : 0);
