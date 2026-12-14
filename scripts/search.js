const scene = document.querySelector('.scene');
const background = new Audio(document.body.dataset.background);
const fail = new Audio('../media/fail.mp3');
const success = new Audio('../media/success.mp3');

// Sound on/off and language are chosen on the first page, which passes them in the address
const settings = new URLSearchParams(location.search);
const muted = (settings.get('muted') || localStorage.getItem('muted')) === 'true';
[background, fail, success].forEach((sound) => { sound.muted = muted; });

// Normally index.html shows this page and plays the background sound.
// Opened on its own, the page has to play it itself.
const insideIndex = window.parent !== window;

background.loop = true;
if (!insideIndex) {
  background.play().catch(() => {
    // Browsers may only allow sound after a click on this page
    document.addEventListener('click', () => {
      if (!document.documentElement.classList.contains('found')) background.play();
    }, { once: true });
  });
}

// Upright screens: start in the middle of the photo and tell people they can swipe
const view = document.querySelector('.view');
const hint = document.querySelector('.hint');
const hints = {
  en: 'Swipe to look around. Tap when you spot the trace.',
  da: 'Swipe for at se dig omkring. Tryk, når du finder sporet.',
};

function centerView() {
  view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
}

centerView();
matchMedia('(orientation: portrait)').addEventListener('change', centerView); // phone turned

if (matchMedia('(max-aspect-ratio: 1/1)').matches) {
  const lang = (settings.get('lang') || localStorage.getItem('lang')) === 'da' ? 'da' : 'en';
  hint.lang = lang;
  hint.textContent = hints[lang];
  hint.hidden = false;
  view.addEventListener('pointerdown', () => hint.classList.add('gone'), { once: true });
}

// Chrome doesn't let you swipe something that was drawn while it was inert (locked).
// Turning scrolling off and on again after each lock fixes that.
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

// Touch: show the magnifying glass where the finger was
const lens = document.querySelector('.lens');

function showLens(event) {
  lens.style.left = `${event.clientX}px`;
  lens.style.top = `${event.clientY}px`;
  lens.classList.remove('tapped');
  lens.getBoundingClientRect(); // restarts the animation
  lens.classList.add('tapped');
}

scene.addEventListener('click', (event) => {
  if (event.pointerType === 'touch') showLens(event);
  if (event.target.closest('.target')) {
    showTrace();
  } else {
    missed();
  }
});

// Wrong place: nothing can be clicked while the fail sound plays
function missed() {
  document.body.inert = true;
  fail.play().catch(unlock);
}

function unlock() {
  document.body.inert = false;
  refreshSwipe();
}

fail.addEventListener('ended', unlock);

// Right place: fade to the visible image, then open the next page after the sound
function showTrace() {
  scene.inert = true; // the logo still works
  // Bring the trace to the middle, if part of it is off screen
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

// Coming back with the browser's back button starts the search again
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
