// The landing scene and reading pages share the same controls and stored preferences.
const root = document.documentElement;
const mast = document.querySelector('.mast');
const menu = mast.querySelector('#menuButton');
const theme = mast.querySelector('#theme');
const motion = mast.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const save = (key, value) => {
  try { localStorage.setItem('rain-' + key, value); } catch {}
};

function control(button, label, icon) {
  button.title = label;
  button.setAttribute('aria-label', label);
  button.querySelector('use').setAttribute('href', '#' + icon);
}

function setMenu(open) {
  mast.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  control(menu, open ? '收起导航' : '展开导航', open ? 'close' : 'menu');
}
menu.addEventListener('click', () => setMenu(!mast.classList.contains('expanded')));
document.addEventListener('click', event => {
  if (mast.classList.contains('expanded') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('expanded')) {
    setMenu(false);
    menu.focus({ preventScroll: true });
  }
});
mast.addEventListener('focusout', event => {
  if (mast.classList.contains('expanded') && !mast.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));
// Each page keeps its own search UI. Use its input when available.
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.defaultPrevented || event.isComposing || event.ctrlKey ||
      event.altKey || event.metaKey || (event.target instanceof HTMLElement && (event.target.isContentEditable ||
      event.target.matches('input, textarea, select'))) || document.querySelector('dialog[open]')) return;
  event.preventDefault();
  const input = document.querySelector('#archiveSearch, #pagefindInput');
  if (input) input.focus();
  else mast.querySelector('#searchButton').click();
});

const syncScroll = () => mast.classList.toggle('raised', window.scrollY > 42);
window.addEventListener('scroll', syncScroll, { passive: true });
window.addEventListener('pageshow', syncScroll);
syncScroll();

let motionPreference = true;
function syncAppearance() {
  const day = root.dataset.light === 'day';
  control(theme, day ? '切换到星夜' : '切换到清晨', day ? 'moon' : 'sun');
  document.querySelector('meta[name="theme-color"]').content = day ? '#9ec4ef' : '#15245b';
  const moving = motionPreference && !reduced.matches;
  root.dataset.motion = moving ? 'on' : 'off';
  control(motion, reduced.matches ? '已跟随系统减少动态效果' : moving ? '暂停动效' : '开启动效', moving ? 'pause' : 'play');
  motion.disabled = reduced.matches;
  motion.setAttribute('aria-pressed', String(moving));
  document.dispatchEvent(new CustomEvent('rain:appearance', { detail: { day, moving } }));
}
function readPreferences() {
  try {
    root.dataset.light = localStorage.getItem('rain-theme') === 'light' ? 'day' : 'night';
    motionPreference = localStorage.getItem('rain-motion') !== 'off';
  } catch {}
  syncAppearance();
}
theme.addEventListener('click', () => {
  const day = root.dataset.light !== 'day';
  root.dataset.light = day ? 'day' : 'night';
  save('theme', day ? 'light' : 'dark');
  syncAppearance();
});
motion.addEventListener('click', () => {
  motionPreference = !motionPreference;
  save('motion', motionPreference ? 'on' : 'off');
  syncAppearance();
});
reduced.addEventListener('change', syncAppearance);
window.addEventListener('pageshow', event => { if (event.persisted) readPreferences(); });
window.addEventListener('storage', event => {
  if (!event.key || ['rain-theme', 'rain-motion'].includes(event.key)) readPreferences();
});
readPreferences();

for (const button of document.querySelectorAll('.signature-loopy')) {
  const looks = [...button.querySelectorAll('img')];
  let index = 0;
  button.disabled = false;
  button.addEventListener('click', () => {
    index = (index + 1) % looks.length;
    looks.forEach((image, i) => { image.hidden = i !== index; });
  });
}
