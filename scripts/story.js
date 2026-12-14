// Carousel: add a second copy of the images so it loops without a gap
const track = document.querySelector('.carousel_track');
[...track.children].forEach((image) => {
  const copy = image.cloneNode();
  copy.alt = ''; // screen readers only need the first one
  track.append(copy);
});

// Tabs: show the text that belongs to the clicked button
const tabs = document.querySelectorAll('.tab');

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((other) => {
      const active = other === tab;
      other.classList.toggle('active', active);
      other.setAttribute('aria-pressed', active);
      document.getElementById(other.dataset.panel).classList.toggle('active', active);
    });
  });
});

// Location clue: open the overlay, close it with the X, Escape or a click outside the box
const clue = document.querySelector('.clue');

document.querySelector('.clue_button').addEventListener('click', () => clue.showModal());
document.querySelector('.clue_close').addEventListener('click', () => clue.close());

clue.addEventListener('click', (event) => {
  const box = clue.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right
    && event.clientY >= box.top && event.clientY <= box.bottom;
  if (!inside) clue.close();
});

// Dinosaur walk: the prints appear one step at a time, then disappear
// one by one in the same order, and it starts again
const prints = document.querySelectorAll('.footprints img');
const STEP = 600; // milliseconds between two steps
const START = 800; // empty before the first step
const STAY = 1000; // whole trail visible
const LEAVE = 400; // milliseconds between two prints disappearing
const FADE = 400; // how long one print takes to fade

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const leaveStart = START + prints.length * STEP + STAY;
  const total = leaveStart + prints.length * LEAVE + FADE;

  prints.forEach((print, index) => {
    const step = START + index * STEP;
    const leave = leaveStart + index * LEAVE;
    print.animate([
      { opacity: 0, scale: 1.15, offset: 0 },
      { opacity: 0, scale: 1.15, offset: step / total, easing: 'ease-out' },
      { opacity: 1, scale: 1, offset: (step + 250) / total }, // the foot comes down
      { opacity: 1, scale: 1, offset: leave / total },
      { opacity: 0, scale: 1, offset: (leave + FADE) / total },
      { opacity: 0, scale: 1, offset: 1 },
    ], { duration: total, iterations: Infinity });
  });
}
