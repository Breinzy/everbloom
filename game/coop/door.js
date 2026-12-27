'use strict';
// The way in from the solo page of a private preview (tools/app/coop.py puts this on its copy
// of index.html, before the game's own scripts; the game itself never has it).
//
// This address may not be the one her story's kept at. A page can only see what was saved at
// its own address, so it's checked before anything starts: with no story here, none of the
// game runs (solo writes a new story down as soon as it opens), and she's told where hers is.
(() => {
  const ask = (() => { try { return !localStorage.getItem('everbloom.save.v1') && !sessionStorage.getItem('ebranch.new'); } catch (e) { return false; } })();
  if (!ask) {
    addEventListener('DOMContentLoaded', () => {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'eb-ours'; b.className = 'btn'; b.textContent = 'Our Ranch';
      b.addEventListener('click', async () => { try { persist(); await Store.flush(); } catch (e) {} location.href = 'our-ranch.html'; });
      document.body.appendChild(b);
    });
    return;
  }
  const d = document.createElement('div');
  d.id = 'door';
  d.innerHTML = `<div class="gate"><img src="title.png" alt=""><div class="panel card"><h1>My Ranch</h1><p>There’s no story saved on this page. If you’ve one already, it’s in the Everbloom on your Home Screen, just as you left it. Open it from there.</p>
    <div class="row"><button type="button" class="btn ghost" data-do="new">Start a new one here</button><button type="button" class="btn" data-do="ours">Our Ranch</button></div></div></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => {
    const what = e.target.dataset.do;
    if (what === 'ours') location.href = 'our-ranch.html';
    if (what === 'new') { sessionStorage.setItem('ebranch.new', '1'); location.reload(); }
  });
  document.write('<plaintext style="display:none">');                       // the rest of the page, the game's scripts with it, is only text now
})();
