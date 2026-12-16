const track = document.querySelector('.carousel-track');
[...track.children].forEach((image) => {
  const copy = image.cloneNode();
  copy.alt = '';
  track.append(copy);
});

let progress = 0;
let lastTime;

function moveCarousel(time) {
  if (lastTime !== undefined) {
    progress = (progress + (time - lastTime) / 40000) % 1;
  }
  lastTime = time;
  const setWidth = track.scrollWidth / 2;
  track.style.transform = `translateX(${-progress * setWidth}px)`;
  requestAnimationFrame(moveCarousel);
}

requestAnimationFrame(moveCarousel);

window.addEventListener('pageshow', (event) => {
  if (event.persisted) progress = 0;
});

document.addEventListener('visibilitychange', () => {
  lastTime = undefined;
});

const tabs = document.querySelectorAll('.tab');

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((other) => {
      const active = other === tab;
      other.classList.toggle('active', active);
      document.getElementById(other.dataset.panel).classList.toggle('active', active);
    });
  });
});

const clue = document.querySelector('.clue');

document.querySelector('.clue-button').addEventListener('click', () => clue.showModal());
document.querySelector('.clue-close').addEventListener('click', () => clue.close());

clue.addEventListener('click', (event) => {
  const box = clue.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right
    && event.clientY >= box.top && event.clientY <= box.bottom;
  if (!inside) clue.close();
});

const prints = document.querySelectorAll('.footprints img');
const STEP = 600;
const START = 800;
const STAY = 1000;
const LEAVE = 400;
const FADE = 400;

const leaveStart = START + prints.length * STEP + STAY;
const total = leaveStart + prints.length * LEAVE + FADE;

prints.forEach((print, index) => {
  const step = START + index * STEP;
  const leave = leaveStart + index * LEAVE;
  print.animate([
    { opacity: 0, scale: 1.15, offset: 0 },
    { opacity: 0, scale: 1.15, offset: step / total, easing: 'ease-out' },
    { opacity: 1, scale: 1, offset: (step + 250) / total },
    { opacity: 1, scale: 1, offset: leave / total },
    { opacity: 0, scale: 1, offset: (leave + FADE) / total },
    { opacity: 0, scale: 1, offset: 1 },
  ], { duration: total, iterations: Infinity });
});
