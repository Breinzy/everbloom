// What is this, and where does it come from? Tap any little item picture in
// the journal, the cauldron or the Everbloom's bundles and a note pops up with
// its name and where to find it. The bag says the same under each thing.

// ------------------------------------------------------------------ where things come from
const zoneName = id => (zones[id] && zones[id].Z.name) || id;
// the places where a daily spot gives it (bushes, hives, the carrot patch...)
function spotZones(item) {
  const out = [];
  for (const [id, zs] of Object.entries(zones)) if ((zs.Z.spots || []).some(s => s.give && s.give[0] === item)) out.push(id);
  return out;
}
const FRIEND_GIFT = {shiny: 'The fox kit leaves you one now and then, once it’s home', berries: 'The fox kit saves you some, once it’s home',
  carrot: 'The bunny brings some, once it’s home', mushroom: 'The hedgehog snuffles some up for you, once it’s home',
  pinecone: 'The red panda saves you its best ones, once it’s home', wood: 'The red panda drags some sticks over, once it’s home'};
const PUP_FIND = {shiny: 'Yuuki digs them up, and Pika finds them in the grass', truffle: 'Only Pika can sniff them out', mushroom: 'Pika sniffs some out',
  berries: 'Pika sniffs out a wild patch now and then'};
const SPOT_WORD = {berries: 'Pick them from the berry bushes', honey: 'Take a jar from the beehives', carrot: 'Pull some from the wild carrot patch',
  dewberry: 'Pick them from the dewberry brambles'};
function whereFound(item) {
  const I = ITEMS[item];
  if (!I) return '';
  if (I.kind === 'seeds') return 'Felix’s store in Bramblebrook sells seeds for any crop you know. Harvests give some back, and Yuuki digs up old packets.';
  if (I.kind === 'lure') { const l = LURES.find(l => l.id === item); return `A treat. Brew it at the cauldron at home${l && Object.keys(l.needs).length ? ` from ${listAnd(Object.keys(l.needs).map(i => ITEMS[i].plural.toLowerCase()))}` : ''}.`; }
  if (I.kind === 'dish') return 'Cook it in the kitchen at the cauldron, at home.';
  if (I.kind === 'fish' && FISH[item]) { const [w, t, sky] = whenLine(FISH[item]).split(' · '); return `Fish for it in ${w.toLowerCase()}: ${t}, ${sky}.`; }
  if (I.kind === 'keep') return I.note || 'A keepsake.';
  if (I.kind === 'mine') return mnWhere(item);                       // mine.js
  const out = [];
  if (item === 'wood') out.push('Look for fallen branches in the grass in Whisperwood, at Lakeside and up on the ridge, every day. The woods round the ranch leave some behind too, when they make room for somebody');
  if (I.kind === 'harvest') out.push(`Grow it at home from ${CROPS[item] ? CROPS[item].name.toLowerCase() : I.name.toLowerCase()} seeds`);
  const sz = spotZones(item);
  if (sz.length) out.push(`${SPOT_WORD[item] || 'Find some'} at ${listAnd(sz.map(zoneName))}, once a day`);
  if (typeof FRUIT_TREES !== 'undefined') {
    const tz = Object.keys(FRUIT_TREES).filter(z => FRUIT_TREES[z].some(t => t[2] === item));
    if (tz.length) out.push(`Tap the ${I.name.toLowerCase()} trees at ${listAnd(tz.map(zoneName))}`);
  }
  if (typeof GROUND !== 'undefined') {
    const gz = Object.keys(GROUND).filter(z => GROUND[z].pool.some(p => p[0] === item));
    if (gz.length) out.push(`Look on the ground at ${listAnd(gz.map(zoneName))}`);
  }
  if (PUP_FIND[item]) out.push(PUP_FIND[item]);
  if (FRIEND_GIFT[item]) out.push(FRIEND_GIFT[item]);
  return out.length ? out.join('. ') + '.' : I.note || '';
}

// ------------------------------------------------------------------ the bag: the same, under each thing
const _itemDetailInfo = itemDetail;
itemDetail = function (item) {
  const html = _itemDetailInfo(item), w = whereFound(item);
  if (!w || ITEMS[item].kind === 'keep') return html;                 // a keepsake's note already says it
  return html.replace(/<\/div><\/div>$/, `<p class="where"><b>Where:</b> ${w}</p></div></div>`);
};

// ------------------------------------------------------------------ the little note, wherever an item's picture is
const ICON_ITEM = {};
function iconItem(src) {
  if (!Object.keys(ICON_ITEM).length) for (const [k, I] of Object.entries(ITEMS)) if (I.icon && !(I.icon in ICON_ITEM)) ICON_ITEM[I.icon] = k;
  const m = /icons\/([^/]+)\.png/.exec(src || '');
  if (!m) return null;
  return ITEMS[m[1]] && ITEMS[m[1]].icon === m[1] ? m[1] : ICON_ITEM[m[1]] || null;
}
function showInfo(item, el) {
  const I = ITEMS[item], box = $('#iteminfo');
  if (G.infoItem === item && uiOn('#iteminfo')) { hideInfo(); return; }
  const n = save.bag[item] || 0;
  box.innerHTML = `<div class="ii-head">${fitImg(I.icon, 34, 30)}<b>${I.name}</b>${n ? `<span class="have">you have ${n}</span>` : ''}</div><p>${whereFound(item)}</p>`;
  show(box, true);
  G.infoItem = item;
  const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = s.width / stage.offsetWidth || 1;
  const cx = (r.left + r.width / 2 - s.left) / k, top = (r.top - s.top) / k, bottom = (r.bottom - s.top) / k;
  const w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = clamp(cx - w / 2, 10, stage.offsetWidth - 10 - w) + 'px';
  box.style.top = (top - h - 10 > 70 + VIEW.st ? top - h - 10 : bottom + 10) + 'px';
}
function hideInfo() { show('#iteminfo', false); G.infoItem = null; }
const INFO_AT = '.chip img, .bslot .bi img, .friend small img, .nxi img, .need img, .rw img, .ii-ok';
$('#sheet-body').addEventListener('click', e => {
  const im = e.target.closest('img');
  if (!im || !im.matches(INFO_AT) || im.closest('button')) { if (uiOn('#iteminfo')) hideInfo(); return; }
  const item = iconItem(im.getAttribute('src'));
  if (!item || item === 'anyfish') { if (uiOn('#iteminfo')) hideInfo(); return; }
  e.stopPropagation();
  showInfo(item, im.closest('.chip, .bi') || im);
});
// a chip is a bigger target than its picture
$('#sheet-body').addEventListener('click', e => {
  const c = e.target.closest('.chip, .bslot .bi');
  if (!c || e.target.closest('img')) return;
  const im = c.querySelector('img'), item = im && iconItem(im.getAttribute('src'));
  if (item && item !== 'anyfish') showInfo(item, c);
});
$('#iteminfo').addEventListener('click', hideInfo);
const _closeSheetInfo = closeSheet;
closeSheet = function () { hideInfo(); return _closeSheetInfo.apply(this, arguments); };
const _openSheetInfo = openSheet;
openSheet = function () { hideInfo(); return _openSheetInfo.apply(this, arguments); };
$('#sheet-x').addEventListener('click', hideInfo);
$('#sheet').addEventListener('scroll', () => { if (uiOn('#iteminfo')) hideInfo(); }, true);
