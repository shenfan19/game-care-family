/* Every script of the page must parse: a name declared twice in a page script stops the whole page, and the rule tests do not load the page scripts.
   Usage: node tools/check_syntax.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', 'frontend');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), list = [...html.matchAll(/<script(?![^>]*type="module")[^>]*\ssrc="([^"?:]+)(?:\?[^"]*)?"/g)].map(m => m[1]); let bad = 0;
for (const f of list) try { new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }); } catch (e) { bad++; console.error(`${f}: ${e.message}`); }
if (!list.length) { bad++; console.error('index.html 里没有找到脚本'); }
if (bad) process.exit(1); console.log(`${list.length} 个脚本都能解析`);
