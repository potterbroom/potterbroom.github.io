const {createInterface} = require('node:readline/promises');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
(async () => {
  const ui = createInterface({input:process.stdin,output:process.stdout});
  const title = (await ui.question('请输入文章标题：')).trim();
  ui.close();
  if (!title || title.startsWith('-') || /[\\/:*?"<>|]/.test(title)) throw Error('请使用有效的文章标题。');
  const dir = 'source/_posts';
  const before = new Set(fs.readdirSync(dir));
  execFileSync(process.execPath,[require.resolve('hexo/bin/hexo'),'new',title],{stdio:'inherit'});
  const post = fs.readdirSync(dir).find(f=>!before.has(f) && f.endsWith('.md'));
  if(post) execFileSync('notepad.exe',[dir+'/'+post]);
})();

