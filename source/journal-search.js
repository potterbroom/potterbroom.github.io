// Keep NexT's trigger and dialog markup. Rank and render the local JSON index here.
document.addEventListener('DOMContentLoaded', () => {
  const template = document.querySelector('#search-popup-template');
  if (!template) return;
  document.body.append(template.content.cloneNode(true));
  const overlay = document.querySelector('.search-pop-overlay');
  const panel = overlay.querySelector('.search-popup');
  const input = panel.querySelector('.search-input');
  const close = panel.querySelector('.popup-btn-close');
  const results = panel.querySelector('.search-result-container');
  const triggers = [...document.querySelectorAll('.popup-trigger')];
  const status = document.createElement('p');
  status.className = 'search-stats';
  status.setAttribute('role', 'status');
  const list = document.createElement('ul');
  list.className = 'search-result-list';
  const picks = document.createElement('div');
  picks.className = 'search-picks';
  const hint = document.createElement('div');
  hint.className = 'search-hint';
  hint.textContent = '↑ ↓ 选择　　回车打开　　Esc 关闭';
  results.replaceChildren(picks, status, list);
  panel.append(hint);
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', '站内搜索');
  input.setAttribute('aria-label', '搜索文章、技能和工作流');
  input.placeholder = '搜索文章、技能和工作流';
  close.setAttribute('aria-label', '关闭搜索');
  function option(label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    picks.append(button);
  }
  function suggestions() {
    for (const term of ['Agent', 'Git', 'Python', '工作流']) {
      if (!rows.some(row => [row.title,row.keywords,row.kind].join(' ').toLowerCase().includes(term.toLowerCase()))) continue;
      option(term, () => {
        input.value = term;
        input.focus();
        input.select();
        render();
      });
    }
  }
  let rows, fetching, returnTo;
  function render() {
    const q = input.value.trim().toLowerCase();
    list.replaceChildren();
    picks.replaceChildren();
    list.classList.toggle('recent', !q);
    results.scrollTop = 0;
    if (!rows) {
      status.textContent = fetching ? '正在加载搜索索引…' : '搜索暂时不可用，请检查网络后重试。';
      if (!fetching) option('重新加载', () => { input.focus(); load(); });
      return;
    }
    if (!q) {
      suggestions();
      status.textContent = '最近文章';
      const recent = rows.filter(row => row.kind === '原创文章')
        .sort((a,b) => b.date - a.date).slice(0, 3);
      for (const row of recent) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = row.url;
        link.className = 'search-result-title';
        link.textContent = row.title;
        li.append(link);
        list.append(li);
      }
      return;
    }
    const words = [...new Set(q.split(/\s+/))];
    const matches = [];
    for (const row of rows) {
      const title = row.title.toLowerCase();
      const meta = [row.kind, row.keywords, row.summary].join(' ').toLowerCase();
      const body = row.content.toLowerCase();
      if (!words.every(w => title.includes(w) || meta.includes(w) || body.includes(w))) continue;
      const rank = title === q ? 5 : title.startsWith(q) ? 4 : title.includes(q) ? 3 :
        words.every(w => title.includes(w)) ? 2 : words.some(w => title.includes(w)) ? 1 : 0;
      const relevance = words.reduce((n,w) => n + (meta.includes(w) ? 1 : 0), 0);
      matches.push({row, rank, relevance});
    }
    matches.sort((a,b) => b.rank - a.rank || b.relevance - a.relevance);
    if (!matches.length) suggestions();
    status.textContent = matches.length ? '找到 ' + matches.length + ' 条结果' : '没有找到相关内容。试试更短的词，或换一个关键词。';
    const mark = (node, value) => {
      const lower = value.toLowerCase();
      let start = 0;
      while (start < value.length) {
        const word = words.filter(w => lower.includes(w,start))
          .sort((a,b) => lower.indexOf(a,start) - lower.indexOf(b,start) || b.length - a.length)[0];
        if (!word) break;
        const pos = lower.indexOf(word,start);
        const hit = document.createElement('mark');
        hit.className = 'search-keyword';
        hit.textContent = value.slice(pos,pos+word.length);
        node.append(value.slice(start,pos),hit);
        start = pos + word.length;
      }
      node.append(value.slice(start));
    };
    for (const {row,rank} of matches) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = row.url;
      link.className = 'search-result-title';
      const type = document.createElement('small');
      type.textContent = row.kind;
      link.append(type);
      mark(link,row.title);
      const summary = document.createElement('span');
      const text = (rank && row.summary ? row.summary : row.content).replace(/\s+/g,' ').trim();
      const first = Math.min(...words.map(w => text.toLowerCase().indexOf(w)).filter(i => i >= 0));
      const start = !rank && Number.isFinite(first) ? Math.max(0,first-22) : 0;
      mark(summary,(start ? '…' : '') + text.slice(start,start+85) + (text.length > start+85 ? '…' : ''));
      link.append(summary);
      li.append(link);
      list.append(li);
    }
  }
  async function load() {
    if (rows || fetching) return;
    fetching = true;
    render();
    try {
      const response = await fetch('/search.json?v=5', {cache:'no-cache'});
      if (response.ok) rows = await response.json();
    } catch { /* Opening the dialog again retries the request. */ }
    finally { fetching = false; render(); }
  }
  const active = () => document.body.classList.contains('search-active');
  function toggle(open) {
    if (open === active()) return;
    if (open) returnTo = document.activeElement;
    NexT.utils.setGutter(open ? undefined : '0');
    document.body.classList.toggle('search-active',open);
    triggers.forEach(t => t.setAttribute('aria-expanded',String(open)));
    if (open) {
      input.value = '';
      render();
      load();
      input.focus();
      input.select();
    } else {
      const visible = triggers.find(t => t.getClientRects().length);
      (returnTo === document.body || !returnTo?.getClientRects().length ? visible : returnTo)?.focus({preventScroll:true});
    }
  }
  for (const el of [...triggers,close]) {
    el.tabIndex = 0;
    if (el !== close) {
      el.setAttribute('aria-expanded','false');
      el.setAttribute('aria-haspopup','dialog');
    }
    el.addEventListener('click', () => toggle(el !== close));
    el.addEventListener('keydown', e => {
      if (['Enter',' '].includes(e.key)) { e.preventDefault(); el.click(); }
    });
  }
  input.addEventListener('input',render);
  list.addEventListener('click',e => { if (e.target.closest('a')) toggle(false); });
  overlay.addEventListener('click',e => { if (e.target === overlay) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.defaultPrevented) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); toggle(true); input.focus(); return;
    }
    if (!active()) return;
    const links = [...list.querySelectorAll('a')];
    if (e.key === 'Escape') { e.preventDefault(); toggle(false); }
    if (['ArrowUp','ArrowDown'].includes(e.key) && links.length) {
      e.preventDefault();
      const i = links.indexOf(document.activeElement);
      links[e.key === 'ArrowDown' ? (i+1)%links.length : (i<=0 ? links.length : i)-1].focus();
    }
    if (e.key === 'Enter' && e.target === input && links.length) {
      e.preventDefault(); links[0].click();
    }
    if (e.key === 'Tab') {
      const focusables = [input,close,...picks.querySelectorAll('button'),...links];
      const i = focusables.indexOf(document.activeElement);
      e.preventDefault();
      focusables[(i + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
    }
  });
  if (CONFIG.localsearch.preload) load();
});
