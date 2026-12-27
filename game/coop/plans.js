'use strict';
// What the two of them can make at the workbench, and leave each other in the mailbox, what goes in the album, and what it takes. The database has the same
// numbers and the last word (supabase/migrations/…_the_workshop.sql): tests/coop/workshop.js
// checks the two agree.
(() => {
  const plans = {
    // each in three parts, one after another. A part's brought (once, by either of them), then it's put up: so many knocks, from either or both
    works: {
      greenhouse: [{k: 'floor', cost: {carrot: 4}}, {k: 'frame', cost: {radish: 4}}, {k: 'glass', cost: {strawberry: 3}}],
      aquarium: [{k: 'stand', cost: {carrot: 3}}, {k: 'tank', cost: {radish: 3}}, {k: 'water', cost: {strawberry: 2}}],
    },
    knocks: 4,
    // the greenhouse's four beds come after the garden's sixteen. What only grows in there, and the seeds it comes with
    first: 16, beds: [[387, 301], [438, 301], [387, 325], [438, 325]],
    warm: ['lavender', 'sunflower', 'pumpkin'], seeds: {seed_lavender: 2, seed_sunflower: 2, seed_pumpkin: 1},
    // what goes in the aquarium: up to five of the fish they've met, and some things to swim round
    fish: 5, bits: ['kelp', 'castle', 'chest', 'shell'],
    // what one of them can leave the other in the mailbox, and what it takes (…_the_mailbox.sql has the same). Up to three waiting at a time, and so many letters in the words
    gifts: {wild: {}, posy: {lavender: 1, sunflower: 1}, berries: {strawberry: 2}, carrots: {carrot: 2}, pumpkin: {pumpkin: 1}, note: {}}, waiting: 3, words: 100, kept: 12,
    // the album: what a picture can be framed in, and how many they've room for. What makes a picture of a game of fetch: so many in a row (nobody away from it longer than `rest`), or a throw as long as this (…_the_album.sql has the same)
    frames: ['oak', 'cream', 'rose', 'moss'], pictures: 12, row: 5, rest: 180, long: 100, bare: 3,
    // the places the pups and Queso can take to, and how often a pat counts, in minutes: towards the place, and towards their hello (…_habits.sql has the same)
    haunts: {grey: ['ball', 'seat'], blonde: ['bed', 'door', 'pond'], cat: ['chair', 'cattree', 'beanbag', 'blanket', 'rug_heart', 'rug_cloud', 'sill', 'bed', 'tank', 'by']}, settle: 30, greet: 180,
    // the quiet corner: what can go in it, who likes each, and what it takes (once: then it's theirs). Who might come, and how long each thing takes, in seconds (…_the_quiet_corner.sql has the same)
    nook: {plants: {clover: ['rabbit', {radish: 2}], ferns: ['hedgehog', {radish: 2}]}, shelter: {thicket: ['rabbit', {carrot: 3}], log: ['hedgehog', {carrot: 3}]}, food: {carrot: ['rabbit', {carrot: 1}], strawberry: ['hedgehog', {strawberry: 1}]}},
    looks: {rabbit: {coat: ['snowdrop', 'chestnut'], rare: ['dutch', 'speckled'], trait: ['bold', 'jumps', 'naps']}, hedgehog: {coat: ['saltpepper', 'cinnamon'], rare: ['champagne', 'pinto'], trait: ['bold', 'sneezes', 'naps']}},
    soon: 25, wait: [60, 180], stays: 240,
    // where a ball never lands: where the greenhouse goes, the workbench, and the quiet corner
    shut: [[376, 292, 470, 362], [424, 172, 472, 204], [284, 488, 350, 542]],
  };
  if (typeof module !== 'undefined') module.exports = plans;
  if (typeof window !== 'undefined') window.EBPlans = plans;
})();
