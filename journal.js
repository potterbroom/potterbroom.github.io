document.addEventListener('DOMContentLoaded', () => {
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = window.Motion;
  const ease = [.2,.75,.23,1];
  const animate = (el, frames, options={}) => {
    if (!el || !motion || reduce.matches) return;
    return motion.animate(el, frames, {duration:.42, ease, ...options});
  };
  const enter = (el,delay=0) => animate(el, {
    opacity:[0,1], transform:['translateY(14px)','translateY(0)']
  },{delay});

  function filter() {
    const groups = all('[data-section]');
    const key = groups.some(g => g.dataset.section === location.hash.slice(1)) ? location.hash : '#all';
    for (const tab of all('.filters a')) {
      if(tab.hash === key) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    }
    for(const group of groups) {
      group.hidden = key !== '#all' && '#' + group.dataset.section !== key;
      if(!group.hidden) enter(group);
    }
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
  const current = one('.main-menu .menu-item-active');
  if (current) current.setAttribute('aria-current','page');
  const trigger = one('.menu-item-search a');
  const close = one('.popup-btn-close');
  function keyboard(el,label) {
    if(!el) return;
    el.tabIndex=0;
    el.setAttribute('aria-label',label);
    el.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        el.click();
      }
    });
  }
  keyboard(trigger,'搜索');
  keyboard(close,'关闭搜索');
  const panel = one('.search-popup');
  if(panel) {
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','站内搜索');
    one('.search-input').setAttribute('aria-label','搜索文章、技能和工作流');
    let open = false;
    new MutationObserver(() => {
      const active = document.body.classList.contains('search-active');
      if(open === active) return;
      open = active;
      trigger.setAttribute('aria-expanded',String(open));
      if(open) {
        animate(panel, {opacity:[0,1],transform:['translateY(-24px)','translateY(0)']}, {duration:.26});
        one('.search-input').focus();
      } else trigger.focus({preventScroll:true});
    }).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  if (!motion || reduce.matches) return;
  animate(one('.cover'),{clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']},{duration:.62});
  animate(one('.cover span'),{transform:['translateY(-100%)','translateY(0%)']},{delay:.12,duration:.34});
  all('.lead .entry-copy > *').forEach((node,i)=>enter(node,.06+i*.06));
  enter(one('.posts-expand .post-header, .collection-title'));
  motion.inView('.entry, .posts-collapse .post-header', (node) => { enter(node); });
  if(one('.main-inner.post') && document.documentElement.scrollHeight>innerHeight) {
    const progress = document.createElement('div');
    progress.className = 'progress-line';
    progress.setAttribute('aria-hidden','true');
    document.body.append(progress);
    motion.scroll(motion.animate(progress, { transform:['scaleX(0)','scaleX(1)'] }, {ease:'linear'}));
  }
});
