const $ = (selector) => document.querySelector(selector);
const route = $('#route');
const links = [...route.querySelectorAll('a')];
const sections = [...document.querySelectorAll('.lecture')];
const useActive = (id) => {
  for (const link of links) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
};
const updateActive = () => {
  const stop = route.getBoundingClientRect().bottom + Math.min(160, window.innerHeight * 0.26);
  let active = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top > stop) break;
    active = section;
  }
  useActive(active.id);
};
let frame = 0;
const queueActive = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = 0; updateActive(); });
};
window.addEventListener('scroll', queueActive, { passive: true });
window.addEventListener('resize', queueActive);
window.addEventListener('hashchange', queueActive);
queueActive();
const present = $('#present');
present.addEventListener('click', () => {
  const on = document.body.classList.toggle('present');
  present.setAttribute('aria-pressed', String(on));
  present.textContent = on ? '退出投屏模式' : '投屏模式';
  queueActive();
});
const dialog = $('#lightbox');
const lightImage = $('#light-image');
const lightClose = $('#light-close');
let lastFigure = null;
document.querySelectorAll('[data-enlarge]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    const title = link.querySelector('img').alt;
    lastFigure = link;
    $('#light-title').textContent = title;
    lightImage.src = link.href;
    lightImage.alt = title;
    $('#light-original').href = link.href;
    dialog.showModal();
    lightClose.focus();
  });
});
lightClose.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  lightImage.removeAttribute('src');
  if (lastFigure) lastFigure.focus({preventScroll: true});
});

/* Local presenter controls, with readable content even if scripting is disabled. */
document.querySelectorAll('[data-st-flow]').forEach((root) => {
  const buttons = [...root.querySelectorAll('[data-st-mode]')];
  const lanes = [...root.querySelectorAll('[data-st-lane]')];
  const select = (mode, play = false) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.stMode === mode));
    for (const lane of lanes) {
      lane.hidden = lane.dataset.stLane !== mode;
      lane.classList.remove('st-play');
      if (!lane.hidden && play) {
        void lane.offsetWidth;
        lane.classList.add('st-play');
      }
    }
  };
  select('tool');
  root.classList.add('st-ready');
  buttons.forEach((button) => button.addEventListener('click', () => select(button.dataset.stMode, true)));
});
document.querySelectorAll('[data-st-map]').forEach((root) => {
  const buttons = [...root.querySelectorAll('[data-st-node]')];
  const panels = [...root.querySelectorAll('[data-st-copy]')];
  const select = (node, play = false) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.stNode === node));
    for (const panel of panels) panel.hidden = panel.dataset.stCopy !== node;
    if (play) {
      root.classList.remove('st-pulse');
      void root.offsetWidth;
      root.classList.add('st-pulse');
    }
  };
  select('role');
  buttons.forEach((button) => button.addEventListener('click', () => select(button.dataset.stNode, true)));
});
