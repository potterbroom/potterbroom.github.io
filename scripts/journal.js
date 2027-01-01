const fs = require('node:fs');
const path = require('node:path');

// Keep NexT for article pages, navigation, archives, pagination and search.
hexo.extend.filter.register('before_generate', function () {
  const views = {index:'journal', sections:'sections', library:'library', 'tag-index':'tags',
    archive:'collection', category:'collection', tag:'collection', profile:'profile'};
  for (const [view, name] of Object.entries(views)) {
    this.theme.setView(view + '.njk', fs.readFileSync(path.join(this.base_dir, 'tools/templates', name + '.njk'), 'utf8'));
  }
  // NexT resolves nested Nunjucks includes from disk, so substitute at the partial boundary.
  const partial = '_third-party/index.njk';
  const original = fs.readFileSync(path.join(this.theme_dir, 'layout', partial), 'utf8');
  const search = original.replace(/{%-?\s*include ['"]search\/localsearch\.njk['"]\s*-?%}/,
    '<script defer src="/journal-search.js?v=5"></script>');
  if (original === search) throw new Error('请检查 NexT 搜索模板路径');
  this.theme.setView(partial, search);
});
hexo.extend.helper.register('issue', n => String(n).padStart(2, '0'));
hexo.extend.helper.register('journal_years', posts => {
  const years = new Map();
  for (const post of posts.toArray()) {
    const year = post.date.format('YYYY');
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(post);
  }
  return Array.from(years, ([year, entries]) => ({year, entries}));
});
hexo.extend.helper.register('star_map', function () {
  const data = this.site.data['star-map'];
  const skills = [...data.skills].sort((a,b) =>
    Number(b.activeThisWeek) - Number(a.activeThisWeek) || b.tier - a.tier);
  const nodes = new Map(skills.map(s => [s.id, s]));
  if (!skills.length || nodes.size !== skills.length) throw Error('星图的节点为空或有重复 id');
  for (const s of skills) {
    if (!/^[a-z][a-z0-9-]*$/.test(s.id) || ![1,2,3].includes(s.tier) ||
        ![s.x,s.y,s.level].every(v => Number.isFinite(v) && v >= 0 && v <= 100) ||
        typeof s.activeThisWeek !== 'boolean' || !s.links?.length || s.links.length > 3 ||
        s.links.some(l => !l.label || !/^\/(?!\/)/.test(l.href))) {
      throw Error('请检查星图节点及站内链接：' + s.id);
    }
  }
  const lines = data.edges.map(([from,to]) => {
    if (!nodes.has(from) || !nodes.has(to)) throw Error('星图连线找不到节点：' + from + ' / ' + to);
    return {a:nodes.get(from), b:nodes.get(to)};
  });
  return {...data, skills, lines};
});
hexo.extend.helper.register('summary_text', function(post) {
  const clean = this.strip_html(post.summary || post.description || post.excerpt || post.content)
    .replace(/\s+/g, ' ').trim();
  return this.truncate(clean, { length: 130, omission: '…' });
});

const catalog = JSON.parse(fs.readFileSync(path.join(hexo.base_dir, 'tools/catalog.json'), 'utf8'));
hexo.extend.helper.register('source_domain', url => new URL(url).hostname);
hexo.extend.helper.register('tag_index', tags => tags.toArray().map(tag => ({
  name: tag.name, path: tag.path, count: tag.posts.length
})).sort((a,b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN')));
const defaults = [
  ['life', /生活|随笔|旅行|读书/], ['skills', /技能库|^skills?$/i],
  ['workflows', /工作流|^workflows?$/i], ['trends', /技术前沿|趋势/],
  ['opensource', /开源/], ['productivity', /效率|生产力/]
];
function sectionFor(post) {
  const names = post.categories.toArray().map(c => c.name);
  const match = defaults.find(([, pattern]) => names.some(name => pattern.test(name)));
  const id = post.section || (match ? match[0] : 'tech');
  return catalog.find(s => s.id === id) || catalog.find(s => s.id === 'tech');
}
hexo.extend.helper.register('section_for', sectionFor);
function groups(posts) {
  const sections = catalog.map(s => ({...s, posts: []}));
  for (const post of posts.sort('date', -1).toArray()) {
    sections.find(s => s.id === sectionFor(post).id).posts.push(post);
  }
  return sections;
}
hexo.extend.helper.register('journal_sections', groups);
hexo.extend.helper.register('library_for', (posts, id) => groups(posts).find(s => s.id === id));

// Derive links and labels from the same rendered headings, including duplicate IDs.
hexo.extend.filter.register('after_post_render', function (data) {
  if (data.layout !== 'post' || data.inline_toc === false) return data;
  const makeToc = this.extend.helper.get('toc');
  const toc = makeToc.call(this, data.content, {min_depth:2, max_depth:2, list_number:false, class:'chapter-list'});
  if (toc && (toc.match(/<li /g) || []).length >= 2) {
    data.content = data.content.replace(/<h2\b/i, tag => '<nav class="toc-inline" aria-label="文章目录">' + toc + '</nav>' + tag);
  }
  return data;
}, 30);

// Preserve the article index and link each curated result to its own panel.
const articleIndex = hexo.extend.generator.get('json');
hexo.extend.generator.register('json', async function (locals) {
  const result = await articleIndex.call(this, locals);
  const rows = JSON.parse(result.data);
  const posts = new Map(locals.posts.toArray().map(p => ['/' + p.path, p]));
  for (const row of rows) {
    const post = posts.get(decodeURI(row.url));
    row.kind = '原创文章';
    if (post) {
      row.date = post.date.valueOf();
      row.summary = post.summary || post.description || '';
      row.keywords = [sectionFor(post).name, ...post.tags.toArray().map(t => t.name)].join(' ');
    }
  }
  for (const section of catalog) {
    for (const item of section.items) {
      rows.push({
        title: item.title, summary: item.text,
        kind: section.id === 'skills' ? '技能' : section.id === 'workflows' ? '工作流' : '编辑推荐',
        keywords: [section.name, item.source, item.label, item.key].filter(Boolean).join(' '),
        url: section.intro ? '/' + section.id + '/#' + item.id : '/categories/#' + section.id,
        content: [item.label, item.tool, item.key, item.text, ...(item.steps || []), item.check].filter(Boolean).join(' ')
      });
    }
  }
  return {...result, data:JSON.stringify(rows)};
});
