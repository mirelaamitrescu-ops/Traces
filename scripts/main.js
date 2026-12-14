const translations = {
  en: {
    title: 'Small things hide <br> big stories',
    sound_on: 'Audio is on',
    sound_off: 'Audio is off',
    discover: 'Discover',
    select: 'Select a card',
  },
  da: {
    title: 'Små ting gemmer på <br> store historier',
    sound_on: 'Lyden er slået til',
    sound_off: 'Lyden er slået fra',
    discover: 'Opdag',
    select: 'Vælg et kort',
  },
};

const toggle = document.querySelector('.lang_toggle');

function setLanguage(lang) {
  document.documentElement.lang = lang;
  localStorage.setItem('lang', lang);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.innerHTML = translations[lang][el.dataset.i18n];
  });

  toggle.querySelectorAll('[data-lang]').forEach((span) => {
    span.classList.toggle('active', span.dataset.lang === lang);
  });
}

toggle.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'en' ? 'da' : 'en');
});

setLanguage(localStorage.getItem('lang') || 'en');

const pages = [...document.querySelectorAll('.page')];
const introPage = document.querySelector('.page_intro');
const cardsPage = document.querySelector('.page_cards');
const searchPage = document.querySelector('.search_page');
const searchFrame = searchPage.querySelector('iframe');
const audio = new Audio();
let currentPage = introPage;

function showPage(nextPage) {
  if (nextPage === currentPage) return;

  const nextIndex = pages.indexOf(nextPage);
  pages.forEach((page, index) => {
    page.classList.toggle('sliding', page === currentPage || page === nextPage);
    page.classList.toggle('above', index < nextIndex);
    page.classList.toggle('current', page === nextPage);
    // inert: pages that are off screen can't be clicked or tabbed into
    page.inert = page !== nextPage;
  });
  currentPage = nextPage;
}

document.querySelector('.discover_button').addEventListener('click', () => showPage(cardsPage));
document.querySelector('.logo').addEventListener('click', () => showPage(introPage));

// "Next Trace" links to index.html#cards, which opens on the cards
if (location.hash === '#cards') {
  history.replaceState(null, '', location.pathname); // so a refresh starts from the first page
  showPage(cardsPage);
}

// Click the audio line to turn sound off or on. Saved, so every page follows it
const soundToggle = document.querySelector('.sound_toggle');

function setMuted(muted) {
  localStorage.setItem('muted', muted);
  audio.muted = muted;
  soundToggle.querySelector('.audio_icon').src = `media/akar-icons--sound-${muted ? 'off' : 'on'}.svg`;
  soundToggle.querySelector('[data-i18n]').dataset.i18n = muted ? 'sound_off' : 'sound_on';
  setLanguage(document.documentElement.lang);
}

soundToggle.addEventListener('click', () => setMuted(!audio.muted));

setMuted(localStorage.getItem('muted') === 'true');

// Click a card: play its mp3 for up to 5 seconds, then show its search page
const MAX_SECONDS = 5;
let currentTrace;

document.querySelectorAll('.trace_card').forEach((card) => {
  card.addEventListener('click', () => {
    document.body.inert = true; // nothing can be clicked until the search page opens
    currentTrace = card.dataset.trace; // dino, meteorite or rock
    // Starts loading during the sound. The settings go along in the address, because
    // some browsers don't share localStorage between files opened without a server
    const settings = `muted=${audio.muted}&lang=${document.documentElement.lang}`;
    searchFrame.src = `pages/${currentTrace}.html?${settings}`;

    searchPage.classList.add('ready');

    const openSearch = () => {
      audio.ontimeupdate = null;
      audio.onended = null;
      unlock();
      expandCard(card);
      searchPage.inert = false;
      searchFrame.contentWindow.postMessage('opened', '*');
      cardsPage.inert = true;
      // Same audio player the click started, so browsers let it play without a new click
      audio.src = card.dataset.background;
      audio.loop = true;
      audio.play();
    };

    audio.src = `media/${currentTrace}.mp3`;
    audio.ontimeupdate = () => {
      if (audio.currentTime >= MAX_SECONDS) openSearch();
    };
    audio.onended = openSearch; // in case a sound is shorter than 5 seconds
    audio.play().catch(unlock); // the sound couldn't play, so don't leave the page stuck
  });
});

// The card grows into the search page (animation in main.css)
function expandCard(card) {
  const box = card.getBoundingClientRect();
  const border = card.clientLeft; // start inside the white frame
  const values = {
    '--top': box.top + border,
    '--right': searchPage.clientWidth - box.right + border,
    '--bottom': searchPage.clientHeight - box.bottom + border,
    '--left': box.left + border,
    '--x': box.left + box.width / 2,
    '--y': box.top + box.height / 2,
  };
  Object.entries(values).forEach(([name, value]) => {
    document.body.style.setProperty(name, `${value}px`);
  });
  cardsPage.classList.add('leaving');
  searchPage.classList.add('open');
}

function unlock() {
  document.body.inert = false;
}

// Messages from the search page (see search.js)
window.addEventListener('message', (event) => {
  if (event.source !== searchFrame.contentWindow) return;
  if (event.data === 'found') audio.pause();
  if (event.data === 'finished') location.href = `pages/${currentTrace}_found.html`;
});

// Coming back with the browser's back button starts from the first page
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
