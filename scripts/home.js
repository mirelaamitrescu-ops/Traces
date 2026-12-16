// Page elements
const pages = [...document.querySelectorAll('.page')];
const introPage = document.querySelector('.page-intro');
const cardsPage = document.querySelector('.page-cards');
const searchPage = document.querySelector('.search-page');
const searchFrame = searchPage.querySelector('iframe');
const audio = new Audio();
let currentPage = introPage;

// Page sliding
function showPage(nextPage) {
  if (nextPage === currentPage) return;

  const nextIndex = pages.indexOf(nextPage);
  pages.forEach((page, index) => {
    page.classList.toggle('sliding', page === currentPage || page === nextPage);
    page.classList.toggle('above', index < nextIndex);
    page.classList.toggle('current', page === nextPage);
    page.inert = page !== nextPage;
  });
  currentPage = nextPage;
}

document.querySelector('.discover-button').addEventListener('click', () => showPage(cardsPage));
document.querySelector('.logo').addEventListener('click', () => showPage(introPage));

if (location.hash === '#cards') {
  history.replaceState(null, '', location.pathname);
  showPage(cardsPage);
}

// Audio on / off
const soundToggle = document.querySelector('.sound-toggle');

function setMuted(muted) {
  localStorage.setItem('muted', muted);
  audio.muted = muted;
  soundToggle.querySelector('.audio-icon').src = `media/icons/sound-${muted ? 'off' : 'on'}.svg`;
  soundToggle.querySelector('.sound-label').textContent = muted ? 'Audio is off' : 'Audio is on';
}

soundToggle.addEventListener('click', () => setMuted(!audio.muted));

setMuted(localStorage.getItem('muted') === 'true');

// Trace cards
const MAX_SECONDS = 5;
let currentTrace;

document.querySelectorAll('.trace-card').forEach((card) => {
  card.addEventListener('click', () => {
    document.body.inert = true;
    currentTrace = card.dataset.trace;
    searchFrame.src = `pages/${currentTrace}.html?muted=${audio.muted}`;

    searchPage.classList.add('ready');

    const openSearch = () => {
      audio.ontimeupdate = null;
      audio.onended = null;
      unlock();
      showSearch();
      searchPage.inert = false;
      searchFrame.contentWindow.postMessage('opened', '*');
      cardsPage.inert = true;
      audio.src = card.dataset.background;
      audio.loop = true;
      audio.play();
    };

    audio.src = `media/audio/${currentTrace}.mp3`;
    audio.ontimeupdate = () => {
      if (audio.currentTime >= MAX_SECONDS) openSearch();
    };
    audio.onended = openSearch;
    audio.play().catch(unlock);
  });
});

function showSearch() {
  searchPage.classList.add('open');
}

function unlock() {
  document.body.inert = false;
}

// Messages from game
window.addEventListener('message', (event) => {
  if (event.source !== searchFrame.contentWindow) return;
  if (event.data === 'found') audio.pause();
  if (event.data === 'finished') location.href = `pages/${currentTrace}-story.html`;
});

// Back button reload
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
