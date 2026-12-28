const fs = require('node:fs');
const path = require('node:path');

// Keep NexT for article pages, navigation, archives, pagination and search.
hexo.extend.filter.register('before_generate', function () {
  this.theme.setView('sections.njk', fs.readFileSync(path.join(this.base_dir, 'tools/templates/sections.njk'), 'utf8'));
  this.theme.setView('library.njk', fs.readFileSync(path.join(this.base_dir, 'tools/templates/library.njk'), 'utf8'));
  const entry = path.join(this.base_dir, 'tools/templates/journal.njk');
  this.theme.setView('index.njk', fs.readFileSync(entry, 'utf8'));
});
hexo.extend.helper.register('issue', n => String(n).padStart(2, '0'));
hexo.extend.helper.register('summary_text', function(post) {
  const clean = this.strip_html(post.excerpt || post.description || post.content)
    .replace(/\s+/g, ' ').trim();
  return this.truncate(clean, { length: 130, omission: '…' });
});

const catalog = JSON.parse(fs.readFileSync(path.join(hexo.base_dir, 'tools/catalog.json'), 'utf8'));
const defaults = [
  ['life', /生活|随笔|旅行|读书/], ['skills', /技能库|^skills?$/i],
  ['workflows', /工作流|^workflows?$/i], ['trends', /技术前沿|趋势/],
  ['opensource', /开源/], ['productivity', /效率|生产力/]
];
function groups(posts) {
  const sections = catalog.map(s => ({...s, posts: []}));
  for (const post of posts.sort('date', -1).toArray()) {
    const names = post.categories.toArray().map(c => c.name);
    const match = defaults.find(([, pattern]) => names.some(name => pattern.test(name)));
    const id = post.section || (match ? match[0] : 'tech');
    (sections.find(s => s.id === id) || sections.find(s => s.id === 'tech')).posts.push(post);
  }
  return sections;
}
hexo.extend.helper.register('journal_sections', groups);
hexo.extend.helper.register('library_for', (posts, id) => groups(posts).find(s => s.id === id));

// Preserve the article index and link each curated result to its own panel.
const articleIndex = hexo.extend.generator.get('json');
hexo.extend.generator.register('json', async function (locals) {
  const result = await articleIndex.call(this, locals);
  const rows = JSON.parse(result.data);
  for (const section of catalog) {
    for (const item of section.items) {
      rows.push({
        title: section.name + ' / ' + item.title,
        url: section.intro ? '/' + section.id + '/#' + item.id : '/categories/#' + section.id,
        content: [item.label, item.tool, item.key, item.text, ...(item.steps || []), item.check].filter(Boolean).join(' ')
      });
    }
  }
  return {...result, data:JSON.stringify(rows)};
});
