const fs = require('node:fs');
const path = require('node:path');

// Keep NexT for article pages, navigation, archives, pagination and search.
hexo.extend.filter.register('before_generate', function () {
  this.theme.setView('sections.njk', fs.readFileSync(path.join(this.base_dir, 'tools/templates/sections.njk'), 'utf8'));
  const entry = path.join(this.base_dir, 'tools/templates/journal.njk');
  this.theme.setView('index.njk', fs.readFileSync(entry, 'utf8'));
});
hexo.extend.helper.register('issue', n => String(n).padStart(2, '0'));
hexo.extend.helper.register('summary_text', function(post) {
  const clean = this.strip_html(post.excerpt || post.description || post.content)
    .replace(/\s+/g, ' ').trim();
  return this.truncate(clean, { length: 130, omission: '…' });
});



hexo.extend.helper.register('journal_sections', posts => {
  const sections = [
    { id: 'tech', name: '技术笔记', posts: [] },
    { id: 'life', name: '生活随笔', posts: [] }
  ];
  for (const post of posts.sort('date', -1).toArray()) {
    const names = post.categories.toArray().map(c => c.name);
    const id = post.section || (names.some(c => /生活|随笔|旅行|读书/.test(c)) ? 'life' : 'tech');
    (sections.find(s => s.id === id) || sections[0]).posts.push(post);
  }
  return sections;
});
