// About button
(document.querySelector('.top-bar') || document.body).insertAdjacentHTML('beforeend', `
<button class="about-button" type="button" aria-haspopup="dialog">About</button>
`);

// About pop-up
document.body.insertAdjacentHTML('beforeend', `
<dialog class="about" aria-labelledby="about-title">
  <header class="about-header">
    <h2 id="about-title">About Traces</h2>
    <button class="about-close" type="button" aria-label="Close">&times;</button>
  </header>

  <div class="about-body">
    <p>The website purpose is to present three small traces of history in Aarhus that you can find on a walk or ride and encorage people to try to find them</p>

    <h3>Photos</h3>
    <ul>
      <li>All content photographs by: Mirela Mitrescu</li>
      <li>Homepage Background: Ana-Maria Beldea</li>
    </ul>

    <h3>Content Sources</h3>
    <ul>
      <li>Source: Din Avis and the on-site information sign <a href="https://dinavis.dk/kultur/ECE16060399/dronning-margrete-1-satte-graensen-her-i-aarhus/" target="_blank" rel="noopener">https://dinavis.dk/kultur/ECE16060399/dronning-margrete-1-satte-graensen-her-i-aarhus/</a></li>
      <li>Source: Toke Nørby <a href="https://norbyhus.dk/meteorites/aarhus.html" target="_blank" rel="noopener">https://norbyhus.dk/meteorites/aarhus.html</a></li>
      <li>Source: Danish Wikipedia (sightings abroad) <a href="https://da.wikipedia.org/wiki/Meteornedslaget_ved_Aarhus_1951" target="_blank" rel="noopener">https://da.wikipedia.org/wiki/Meteornedslaget_ved_Aarhus_1951</a></li>
      <li>Source: Milàn and Rosborg, GeologiskNyt <a href="https://tidsskrift.dk/gn/article/download/3415/2931/12758" target="_blank" rel="noopener">https://tidsskrift.dk/gn/article/download/3415/2931/12758</a></li>
    </ul>

    <h3>AI Declaration</h3>
    <p>Claude was used to help with graphics and text suggestions.</p>

    <h3>Contact</h3>
    <p><a class="about-mail" href="mailto:eaa26miam@students.eaaa.dk">eaa26miam@students.eaaa.dk</a></p>
  </div>
</dialog>
`);

// Open and close
const about = document.querySelector('.about');

document.querySelector('.about-button').addEventListener('click', () => about.showModal());
document.querySelector('.about-close').addEventListener('click', () => about.close());

about.addEventListener('click', (event) => {
  if (event.target === about) about.close();
});
