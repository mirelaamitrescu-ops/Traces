// Sounds
const scene = document.querySelector('.scene');
const background = new Audio(document.body.dataset.background);
const fail = new Audio('../media/audio/fail.mp3');
const success = new Audio('../media/audio/success.mp3');

const settings = new URLSearchParams(location.search);
const muted = (settings.get('muted') || localStorage.getItem('muted')) === 'true';
[background, fail, success].forEach((sound) => { sound.muted = muted; });

const insideIndex = window.parent !== window;

background.loop = true;
if (!insideIndex) {
  background.play().catch(() => {
    document.addEventListener('click', () => {
      if (!document.documentElement.classList.contains('found')) background.play();
    }, { once: true });
  });
}

// Swiping the photo
const view = document.querySelector('.view');
const hint = document.querySelector('.hint');

function centerView() {
  view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
}

centerView();
matchMedia('(orientation: portrait)').addEventListener('change', centerView);

if (matchMedia('(max-aspect-ratio: 1/1)').matches) {
  hint.hidden = false;
  view.addEventListener('pointerdown', () => { hint.hidden = true; }, { once: true });
}

function refreshSwipe() {
  view.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    view.style.overflow = '';
  }));
}

window.addEventListener('load', refreshSwipe);
window.addEventListener('message', (event) => {
  if (event.source === window.parent && event.data === 'opened') refreshSwipe();
});

// Clicks on photo
scene.addEventListener('click', (event) => {
  if (event.target.closest('.target')) {
    showTrace();
  } else {
    missed();
  }
});

function missed() {
  document.body.inert = true;
  fail.play().catch(unlock);
}

function unlock() {
  document.body.inert = false;
  refreshSwipe();
}

fail.addEventListener('ended', unlock);

// Trace found
function showTrace() {
  scene.inert = true;
  const target = document.querySelector('.target');
  view.scrollTo({
    left: target.offsetLeft + target.offsetWidth / 2 - view.clientWidth / 2,
    behavior: 'smooth',
  });
  document.documentElement.classList.add('found');
  background.pause();
  if (insideIndex) window.parent.postMessage('found', '*');
  success.play().catch(openNextPage);
}

function openNextPage() {
  if (insideIndex) {
    window.parent.postMessage('finished', '*');
  } else {
    location.href = document.body.dataset.next;
  }
}

success.addEventListener('ended', openNextPage);

// Back button reload
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
