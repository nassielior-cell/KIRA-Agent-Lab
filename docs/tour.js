for (const deck of document.querySelectorAll('[data-deck]')) {
  const choices = [...deck.querySelectorAll('button[aria-controls]')];
  const advance = deck.querySelector('[data-next]');
  const back = deck.querySelector('[data-prev]');
  const count = deck.querySelector('[data-position]');
  let active = 0;
  function select(index) {
    active = (index + choices.length) % choices.length;
    choices.forEach((item, i) => {
      item.setAttribute('aria-pressed', String(i === active));
      document.getElementById(item.getAttribute('aria-controls')).hidden = i !== active;
    });
    if (count) count.textContent = (active+1) + ' of ' + choices.length;
    if (advance) advance.textContent = active === choices.length-1 ? 'Restart ↺' : 'Next →';
  }
  choices.forEach((item, i) => {
    item.addEventListener('click', () => select(i));
    item.addEventListener('keydown', e => {
      const jump = { ArrowLeft:i-1, ArrowUp:i-1, ArrowRight:i+1, ArrowDown:i+1, Home:0, End:choices.length-1 };
      if (!Object.hasOwn(jump, e.key)) return;
      e.preventDefault();
      select(jump[e.key]);
      choices[active].focus();
    });
  });
  if (advance) advance.onclick = () => select(active + 1);
  if (back) back.onclick = () => select(active - 1);
  select(0);
}
for (const video of document.querySelectorAll('video')) {
  video.onplay = () => document.querySelectorAll('video').forEach(other => {
    if (other !== video) other.pause();
  });
}

// Resolve bookmarks saved before the experiments moved to their own page.
function openSection() {
  const name = location.hash.slice(1)
  const panel = document.getElementById(name)
  if (panel) {
    const button = [...document.querySelectorAll('button[aria-controls]')].find(b => b.getAttribute('aria-controls') === name)
    if (button) { button.click(); panel.scrollIntoView() }
  } else if (document.querySelector('#watch') && /^(journey|trace|film|road[0-3]|step[0-4]|gallery[0-9]{1,2})$/.test(name)) {
    location.replace('archive.html#' + name)
  }
}
window.addEventListener('hashchange', openSection)
openSection()
