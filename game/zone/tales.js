'use strict';
// Fish tales. The fish log hints at the six legendary fish in the neighbours'
// words ("Bram says…", "June swears…"); here they actually say it. Once she has
// Bram's rod, each teller tells their tale once (one tale a day across the
// whole town). On a day the forecast gives one of their fish its weather, they
// tip her off, once that day. And once she's landed it, they want to hear all
// about it. A tale only ever takes the place of an everyday line: favours,
// lost dogs, thank-yous and the rest come first.
// save.fish.said: {fishId: {tale, tip: day, caught}}, save.fish.taleDay (days counted as the weather counts them)
// Loaded last of the files that change what the neighbours say (after board.js).

const TALES = {
  stormeel: {k: 'bram',
    tale: "My granddad swore there's an eel in that river with scales that crackle like the sky. Only stirs on a stormy night. Forty years I've looked.",
    tip: "Storm coming tonight. Eel weather. Granddad swore the old Stormscale stirs in the river on nights like this. Wrap up if you go.",
    caught: 'You landed the Stormscale eel? Forty years I looked. Forty years. … Good. Good for you. Granddad was right.'},
  mistwhisker: {k: 'bram',
    tale: "There's a catfish in the lake like a ghost. Whiskers like morning mist. Only rises on a foggy morning. Seen it twice. Never hooked it.",
    tip: "Fog on the water this morning. That's when the Mistwhisker rises at the lake. Ghost of a catfish. Go on, before it lifts.",
    caught: 'The Mistwhisker! Hooked it in the fog, did you? Never managed that. Not once.'},
  sunmola: {k: 'bram',
    tale: 'Out at the cove there\'s a sunfish big as a cartwheel. Basks on sunny mornings. Gentle old thing.',
    tip: "Sun's out this morning. The big dawn sunfish'll be basking at the cove. Take the Dumpling.",
    caught: "You caught the dawn sunfish? Size of a cartwheel, I bet. Hope you were gentle with it."},
  rainbowkoi: {k: 'june',
    tale: 'I saw a fish once, in a pond, on a rainy afternoon. Every colour of the sky after rain. Nobody believes me.',
    tip: "Rain this afternoon! That's when I saw a rainbow fish rise in a pond. Every colour! Try a pond. Any pond. Please?",
    caught: 'You caught it? The rainbow koi? I KNEW I didn\'t dream it. Every colour. Just like I said.'},
  frostfin: {k: 'mari',
    tale: 'I read about a fish called the frostfin. Fins like feathers of frost. It comes up to the lake on snowy nights, and only in winter.',
    tip: "Snow tonight! I read that the frostfin comes up to the lake on snowy nights. Fins like frost. Wrap up warm, it'll be bitter.",
    caught: "A real frostfin! I've only ever seen drawings. Fins like feathers of frost, just like the book said."},
  starray: {k: 'felix',
    tale: 'A sailor once told me there\'s a ray at the cove, freckled with stars. Glides up on clear nights. Sailors, eh? He did tip well, though.',
    tip: "Clear skies tonight. A sailor once swore there's a ray at the cove that glides up on nights like this, freckled with stars. Worth a look?",
    caught: "You caught the starlight ray? So the sailor wasn't spinning yarns! Freckled with stars, he said. Was it?"},
};
const TALE_IDS = Object.keys(TALES);

// does today's weather still give this fish its moment, now or later today?
function taleWeather(id) {
  const f = FISH[id], now = partOf();
  return forecast().some((p, i) => i >= now && f.times.includes('man'[i]) && f.weather.includes(p.w));
}
function taleFor(k) {
  const said = fishSave().said = fishSave().said || {}, today = Math.floor(spellOf() / 3);   // the valley's day: the small hours belong to the night before
  const mine = TALE_IDS.filter(id => TALES[id].k === k), s = id => said[id] = said[id] || {};
  let id = mine.find(id => caught(id) && !s(id).caught);
  if (id) { s(id).caught = 1; return TALES[id].caught; }
  id = mine.find(id => !caught(id) && s(id).tip !== today && taleWeather(id));
  if (id) { s(id).tip = today; s(id).tale = 1; return TALES[id].tip; }
  if (fishSave().taleDay === today) return null;
  id = mine.find(id => !caught(id) && !s(id).tale);
  if (id) { s(id).tale = 1; fishSave().taleDay = today; return TALES[id].tale; }
  return null;
}
// an everyday line: the one town.js just picked, or ranch gossip
const plainLine = (k, line) => line === G.plainLine || (typeof GOSSIP === 'object' && Object.values(GOSSIP).includes(line));

const _lineForFT = lineFor;
lineFor = function (k, f) {
  const line = _lineForFT(k, f);
  if (G.intro || !f.met || !has('rod') || !TALE_IDS.some(id => TALES[id].k === k) || fresh(k) || !plainLine(k, line)) return line;
  const tale = taleFor(k);
  if (tale) persist();
  return tale || line;
};
