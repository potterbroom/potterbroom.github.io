// Enhance the article figures without changing navigation or search.
document.querySelectorAll('.study .zoom').forEach(button => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img').cloneNode();
    const dialog = document.createElement('dialog');
    dialog.className = 'study-zoom';
    dialog.setAttribute('aria-label', image.alt);
    const close = document.createElement('button');
    close.textContent = '关闭 ×';
    dialog.append(close, image);
    document.body.append(dialog);
    dialog.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    dialog.showModal();
  });
});

document.querySelectorAll('figure.study .choices').forEach(group => {
  const figure = group.closest('figure');
  const buttons = group.querySelectorAll('button');
  const columns = figure.querySelectorAll('.ex > span');
  function show(index) {
    const values = Array.from(columns, (_, i) => index ? (i < 5 ? 100 : 0) : 50);
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', i === index));
    columns.forEach((column,i) => {
      column.querySelector('i').style.height = values[i] + '%';
      column.lastChild.textContent = values[i] + '%';
    });
    figure.querySelector('#over').textContent = values.filter(v => v > 50).length + ' 次';
    figure.querySelector('#all').textContent = values.filter(v => v === 100).length + ' 次';
    figure.querySelector('#explain').textContent = index
      ? '平均仍是 50%。这次有 5 次超过一半，也有 5 次全部做完。'
      : '每次刚好做了一半。没有一次超过一半，也没有一次做完。';
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => show(i)));
});
