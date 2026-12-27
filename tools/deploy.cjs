// Publish the generated tree and its source together, without force pushing.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '..'));
const remote = 'https://github.com/potterbroom/potterbroom.github.io.git';
const run = (cmd, args, env = {}) => execFileSync(cmd, args, {
  encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, ...env }
}).trim();
const git = (...args) => run('git', args);
if (git('branch', '--show-current') !== 'main' || git('remote','get-url','--push','origin') !== remote)
  throw Error('请检查分支 main 和 origin 仓库地址。');
if (git('diff','--cached','--name-only')) throw Error('请先检查并提交已暂存的更改。');
const ref = 'refs/heads/gh-pages';
const prev = git('ls-remote', 'origin', ref).split(/\s/)[0];
if (prev) git('fetch', 'origin', ref);
for (const step of ['clean', 'generate']) {
  execFileSync(process.execPath, [require.resolve('hexo/bin/hexo'), step], { stdio: 'inherit' });
}
if (!fs.existsSync('public/index.html')) throw Error('找不到生成的首页。');
fs.writeFileSync('public/.nojekyll', '');
const sources = ['source', 'scaffolds', 'tools', '_config.yml', '_config.next.yml',
  'scripts', 'package.json', 'package-lock.json', '.gitignore', 'README.md', '*.cmd'];
git('add', '-A', '--', ...sources);
const pending = git('diff', '--cached', '--name-only');
if (pending) {
  console.log(pending);
  git('commit', '-m', '更新博客内容和配置');
}
const indexFile = path.resolve('.git', 'pages-index-' + process.pid);
const site = (...args) => run('git', ['--work-tree=' + path.resolve('public'), ...args],
  { GIT_INDEX_FILE: indexFile });
try {
  site('read-tree','--empty');
  site('add', '-f', '--all', '--', '.');
  const tree = site('write-tree');
  if (site('ls-files').split('\n').some(p => /(^|\/)(\.env|\.git|_drafts|node_modules)(\/|$)/.test(p)))
    throw Error('检测到非网站文件，请检查 public。');
  const hash = prev && git('rev-parse', prev + '^{tree}') === tree ? prev :
    git('commit-tree', tree, ...(prev ? ['-p', prev] : []), '-m', '发布 ' + git('rev-parse', '--short', 'HEAD'));
  git('push', '--atomic', 'origin', 'main:refs/heads/main', hash + ':' + ref);
  console.log('源码和静态网站已同步。GitHub Pages 构建完成后即可访问 https://potterbroom.github.io/');
} finally {
  fs.rmSync(indexFile, { force: true });
}

