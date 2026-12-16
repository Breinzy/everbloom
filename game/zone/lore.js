// ------------------------------------------------------------------ Hazel's cauldron
// The cauldron by the house was Hazel's. The valley called her its witch: she
// brewed treats for every stray for miles, and they all came when she called.
// The first time she lifts the lid she finds Hazel's recipe book, and from
// then on the cauldron opens straight to it. Loaded after farm.js and ranch.js.

const _openBrewPlain = openBrew;
openBrew = function () {
  if (save.tut.hazelPot) return _openBrewPlain();
  save.tut.hazelPot = 1; persist();
  $('#gift .kicker').textContent = 'HAZEL’S CAULDRON';
  $('#gift-icon').innerHTML = fitImg('pot', 60, 54);
  $('#gift-title').textContent = 'A recipe book under the lid';
  $('#gift-text').textContent = 'The old cauldron is still warm, somehow. Inside is a book in loopy handwriting: Treats to Win a Shy Heart.';
  $('#gift-list').innerHTML = '<p class="tale">Inside the cover: “The valley calls me its witch. Really it’s good food, patience, ' +
    'and a pinch of the Everbloom in every pot. Brew with love. H.”</p>';
  $('#gift-ok').textContent = 'Open the book';
  G.giftNC = 'pot'; G.potCard = true;
  show('#gift', true);
};
$('#gift-ok').addEventListener('click', () => {
  if (!G.potCard) return;
  G.potCard = false;
  setTimeoutGame(() => { if (!sheetOpen()) _openBrewPlain(); }, .25);
});
