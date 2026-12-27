import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../../tools/check_commit.mjs', import.meta.url));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
function repo(files, add) {
  const dir = mkdtempSync(join(tmpdir(), 'commit-check-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir, env });
    for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); }
    execFileSync('git', ['add', ...add], { cwd: dir, env });
    const r = spawnSync(process.execPath, [tool], { cwd: dir, env, encoding: 'utf8' }); return { code: r.status, said: r.stderr };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('a commit that names a new file left out is stopped', () => {
  const files = { 'src/main.js': "import './dress.js';\n", 'src/dress.js': '' };
  const r = repo(files, ['src/main.js']); assert.equal(r.code, 1); assert.match(r.said, /src\/dress\.js\n.*src\/main\.js:1/);
  assert.equal(repo(files, ['.']).code, 0);
  assert.equal(repo({ 'data/edo/manifest.yaml': 'files: [house.yaml, dress.yaml]\n', 'data/edo/dress.yaml': '' }, ['data/edo/manifest.yaml']).code, 1);
});
test('a new file nobody names, an ignored one and a longer name do not stop it', () => {
  assert.equal(repo({ 'main.js': "import './footwear.js';\n", 'footwear.js': '', 'wear.js': '', 'notes.txt': '' }, ['main.js', 'footwear.js']).code, 0);
  assert.equal(repo({ 'main.js': "load('local.json');\n", 'local.json': '', '.gitignore': 'local.json\n' }, ['main.js', '.gitignore']).code, 0);
});
test('a name in use elsewhere counts only with its folder', () => {
  const files = { 'main.js': "load('a/list.yaml');\n", 'a/list.yaml': '', 'b/list.yaml': '' };
  assert.equal(repo(files, ['main.js', 'a/list.yaml']).code, 0);
  assert.equal(repo({ ...files, 'main.js': "load('a/list.yaml'); load('b/list.yaml');\n" }, ['main.js', 'a/list.yaml']).code, 1);
});
