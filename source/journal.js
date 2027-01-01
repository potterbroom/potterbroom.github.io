document.addEventListener('DOMContentLoaded', () => {
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = window.Motion;
  const enter = el => {
    if (!reduce.matches && el?.animate) el.animate(
      [{opacity:.48,transform:'translateY(3px)'},{opacity:1,transform:'none'}],
      {duration:150,easing:'cubic-bezier(0,0,.38,.9)'});
  };

  const header = one('header.header');
  const menu = one('.site-nav');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'menu-toggle';
  toggle.textContent = '菜单';
  menu.id = 'main-navigation';
  menu.setAttribute('aria-label','主导航');
  toggle.setAttribute('aria-controls',menu.id);
  function showMenu(open) {
    header.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent = open ? '收起' : '菜单';
  }
  showMenu(false);
  one('.site-brand-container').append(toggle);
  header.classList.add('ready');
  toggle.addEventListener('click',()=>showMenu(!header.classList.contains('expanded')));
  document.addEventListener('keydown',e=>{
    if (e.key === 'Escape' && header.classList.contains('expanded')) {
      showMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click',e=>{
    if (!header.contains(e.target) || e.target.closest('.popup-trigger')) showMenu(false);
  });
  const tagQuery = one('.tag-tools input');
  if (tagQuery) {
    const tags = all('.tag-directory a');
    tagQuery.hidden = false;
    tagQuery.addEventListener('input',()=>{
      const term = tagQuery.value.trim().toLowerCase();
      const visible = tags.filter(tag=>{
        tag.hidden = !tag.querySelector('strong').textContent.toLowerCase().includes(term);
        return !tag.hidden;
      });
      one('.tag-tools [role=status]').textContent = visible.length ? '共 '+visible.length+' 个标签' : '没有匹配的标签';
    });
    tagQuery.addEventListener('keydown',e=>{
      if (!e.isComposing && e.key==='Enter') one('.tag-directory a:not([hidden])')?.click();
    });
  }

  function filter() {
    const groups = all('[data-section]');
    const key = all('.filters a').some(a => a.hash === location.hash) ? location.hash : '#all';
    for (const tab of all('.filters a')) {
      if(tab.hash === key) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    }
    for(const group of groups) {
      group.hidden = key === '#notes' ? group.dataset.section === 'life' : key !== '#all' && '#' + group.dataset.section !== key;
      if (group.matches('details')) group.open = key !== '#all' && key !== '#notes';
    }
    const count = all('.originals .story:not([hidden])').length;
    one('.originals .empty').hidden = count > 0;
    one('.originals .total').textContent = count + ' 篇';
    enter(one('.catalog'));
  }
  if(one('.filters')) {
    filter();
    window.addEventListener('hashchange', filter);
  }
  if (one('.rail')) {
    const sheets = all('.sheet');
    const selectSheet = () => {
      const selected = sheets.find(s => s.id === location.hash.slice(1)) || sheets[0];
      for (const link of all('.rail a')) {
        if(link.hash.slice(1) === selected.id) link.setAttribute('aria-current','true');
        else link.removeAttribute('aria-current');
      }
      for (const sheet of sheets) sheet.hidden = sheet !== selected;
      enter(selected);
    };
    selectSheet();
    window.addEventListener('hashchange',selectSheet);
    for (const button of all('.copy')) {
      button.hidden = false;
      button.addEventListener('click',async () => {
        const box = button.closest('.copy-box');
        const prompt = box.querySelector('.prompt');
        const status = box.querySelector('[role="status"]');
        try {
          await navigator.clipboard.writeText(prompt.textContent.trim());
          status.textContent = '指令已复制';
        } catch {
          const selection = window.getSelection();
          selection.selectAllChildren(prompt);
          status.textContent = '已选中指令，请用系统菜单复制';
        }
        clearTimeout(button.resetTimer);
        button.resetTimer = setTimeout(()=> status.textContent='', 3300);
      });
    }
  }
  const path = location.pathname;
  for (const link of all('.main-menu a[href]')) {
    const current = link.pathname === '/' ? path==='/' || path.startsWith('/page/') : path.startsWith(link.pathname);
    if (current) link.setAttribute('aria-current',link.pathname===path?'page':'location');
  }
  const post = one('.main-inner.post');
  const toc = one('.post-body .toc-inline');
  if (post && toc) {
    const home = document.createComment('文章目录');
    toc.before(home);
    const wide = matchMedia('(min-width:1120px)');
    const links = [...toc.querySelectorAll('a')];
    const headings = links.map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1))));
    let current = -1;
    function follow() {
      if (!wide.matches) return;
      let i = 0;
      headings.forEach((h,n)=>{if(h && h.getBoundingClientRect().top<110)i=n;});
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-2) i=links.length-1;
      if(i===current) return;
      links[current]?.removeAttribute('aria-current');
      links[i]?.setAttribute('aria-current','location');
      current=i;
    }
    function place() {
      post.classList.toggle('with-outline',wide.matches);
      if (wide.matches) post.append(toc);
      else {
        home.after(toc);
        links[current]?.removeAttribute('aria-current');
        current=-1;
      }
      follow();
    }
    wide.addEventListener('change',place);
    window.addEventListener('scroll',follow,{passive:true});
    place();
  }
  if(post && motion && !reduce.matches && document.documentElement.scrollHeight>innerHeight) {
    const progress = document.createElement('div');
    progress.className = 'progress-line';
    progress.setAttribute('aria-hidden','true');
    document.body.append(progress);
    motion.scroll(motion.animate(progress, { transform:['scaleX(0)','scaleX(1)'] }, {ease:'linear'}));
  }
});
