const fs = require('node:fs');
const path = require('node:path');
hexo.extend.generator.register('local-resources', function () {
  const modules = path.join(this.base_dir, 'node_modules');
  const font = path.join(modules, '@fortawesome', 'fontawesome-free');
  const files = ['css/all.min.css', 'LICENSE.txt',
    ...fs.readdirSync(path.join(font, 'webfonts')).filter(f => f.endsWith('.woff2')).map(f => 'webfonts/' + f)];
  const resources = files.map(file => ({ path: 'lib/' + file, data: fs.readFileSync(path.join(font, file)) }));
  resources.push({ path: 'lib/search.js', data: fs.readFileSync(path.join(modules, 'hexo-generator-searchdb/dist/search.js')) });
  const motion = path.join(modules, 'motion');
  resources.push({ path: 'lib/motion.js', data: fs.readFileSync(path.join(motion, 'dist/motion.js')) });
  resources.push({ path: 'lib/motion-license.txt', data: fs.readFileSync(path.join(motion, 'LICENSE.md')) });
  return resources;
});
