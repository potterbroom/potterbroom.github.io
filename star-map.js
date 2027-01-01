// Only the selected skill changes the details. Hover previews its connections.
(() => {
  const root = document.querySelector('.stars');
  if (!root) return;
  const chart = root.querySelector('.sky-chart');
  const secret = root.querySelector('.sky-secret');
  const status = root.querySelector('.guest-status');
  secret.addEventListener('click', () => {
    if (root.classList.contains('visit')) return;
    root.classList.add('visit');
    status.textContent = '一只小猫探出头，拨了拨星星。';
    setTimeout(() => {
      root.classList.remove('visit');
      status.textContent = '';
    }, 3000);
  });
  const marker = chart.querySelector('.sky-marker');
  const meter = root.querySelector('meter');
  const lines = [...chart.querySelectorAll('line')];
  const buttons = [...chart.querySelectorAll('.star')];
  const panel = button => document.getElementById(button.getAttribute('aria-controls'));
  let selected = chart.querySelector('[aria-pressed=true]');

  function highlight(button) {
    const id = button.getAttribute('aria-controls');
    for (const line of lines) {
      const {from, to} = line.dataset;
      line.classList.toggle('related', id === from || id === to);
    }
  }

  function select(button) {
    highlight(button);
    if (button === selected) return;
    selected.setAttribute('aria-pressed','false');
    panel(selected).hidden = true;
    selected = button;
    selected.setAttribute('aria-pressed','true');
    const next = panel(selected);
    next.hidden = false;
    marker.style.left = selected.style.left;
    marker.style.top = selected.style.top;
    marker.className = 'sky-marker ' + [...button.classList].find(c => c.startsWith('tier-'));
    meter.value = Number(next.dataset.level);
    meter.setAttribute('aria-label', next.querySelector('h3').textContent + ' 熟练度');
    meter.style.setProperty('--level', meter.value + '%');
    root.classList.add('has-selection');
  }

  highlight(selected);
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(button));
    button.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') highlight(button);
    });
    button.addEventListener('pointerleave', () => highlight(selected));
    button.addEventListener('focus', () => highlight(button));
    button.addEventListener('blur', () => highlight(selected));
    button.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const direction = e.key === 'ArrowRight' ? 1 : -1;
      const next = buttons[(i+direction+buttons.length)%buttons.length];
      next.focus({preventScroll:true});
      select(next);
    });
  });
})();
