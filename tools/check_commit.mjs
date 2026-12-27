/* Before a commit: stop if something in it names a new file that is not in it. Run by .githooks/pre-commit, or by hand after `git add`.
   It reads what is staged, not the working copy. A new file whose name is also used elsewhere in the repository counts only when its folder is named too. */
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const list = (...a) => git(...a).split('\0').filter(Boolean);
process.chdir(git('rev-parse', '--show-toplevel').trimEnd());

const code = ['*.js', '*.mjs', '*.cjs', '*.html', '*.css', '*.yaml', '*.yml', '*.json', '*.webmanifest', '*.py', ':!vendor', ':!frontend/vendor'];
const base = (f) => f.slice(f.lastIndexOf('/') + 1);
const known = new Set(list('ls-files', '-z', '--cached').map(base));
const missing = [];
for (const file of list('ls-files', '-z', '--others', '--exclude-standard')) {
  const name = known.has(base(file)) ? file.split('/').slice(-2).join('/') : base(file);
  let found = '';
  try { found = git('grep', '--cached', '-I', '-n', '-z', '-F', '-e', name, '--', ...code); } catch (e) { if (e.status !== 1) throw e; }
  const whole = new RegExp('(^|[^\\p{L}\\p{N}_-])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}_-])', 'u');
  const by = found.split('\n').map((l) => l.split('\0')).find(([, , text]) => text && whole.test(text));
  if (by) missing.push(`  ${file}\n      named in ${by[0]}:${by[1]}`);
}
if (missing.length) {
  console.error(`Commit stopped: these new files are used but not added. 提交已拦下：代码用到了还没加进来的新文件。\n\n${missing.join('\n')}\n\nAdd them with \`git add -A\`, or commit anyway with \`git commit --no-verify\`.\n用 git add -A 加进来再提交；确定不需要就用 git commit --no-verify。`);
  process.exit(1);
}
