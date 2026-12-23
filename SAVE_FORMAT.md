# Everbloom's saved game

How her game is kept, and how it moves: to another phone, to the copy on her Home Screen, or
into a native app. `game/zone/store.js` reads and writes it, `game/zone/keep.js` makes the
copies and brings them in, and `tests/saves.js` and `tests/transfer.js` hold both to this.

## A copy of a game

**Your game → Keep a copy** makes a file, `Everbloom 2026-12-23.json`:

```json
{
 "kind": "everbloom-save",
 "format": 1,
 "made": "2026-12-23T18:20:11.000Z",
 "about": "9 friends home, 3 evenings by the fire, 240 coins",
 "crc32": "5f1c09ab",
 "data": "{\"save\":{…},\"look\":{…},\"sound\":\"all\",\"photos\":{\"0\":\"data:image/png;base64,…\"}}"
}
```

`data` is JSON kept as one string, so the sum is of exactly those bytes. **To open one:** parse
the file; check `kind`, and that `format` is one you know; take the CRC-32 (the usual one:
zlib's and PNG's) of `data` as UTF-8 and compare it with `crc32` (eight small hex digits);
then parse `data`.

**Copy it as text** makes one line of the same `data` (without the photos, where a file can
be had instead):

    EVERBLOOM1z.5f1c09ab.eNrtXWtz2zgS…

`EVERBLOOM`, the format number, `z` for zlib-compressed (RFC 1950) or `r` for as it is; the
CRC-32 of `data` before it was compressed; and the bytes in ordinary base64. It may come back
with spaces, line breaks or a few words in front: take those out first.

| In `data` | |
|---|---|
| `save` | the game, below. Always there |
| `look` | how she looks (hair, clothes, colours), if she's changed it |
| `sound` | `all`, `sounds` or `off` |
| `photos` | the campfire photos: evening number → PNG, as a `data:` address |

When `format` goes up, an older Everbloom must say so and leave its own game alone. Adding
something new to `data` or `save` doesn't need it to: keep what you don't know, and pass it on.

## The game itself (`save`)

`v` is 1. These are the ones to rely on; everything else belongs to the part of the game that
wrote it, and has to be carried across untouched.

| | |
|---|---|
| `gid` | which game this is. The same for its whole life, on any phone |
| `rev` | goes up by one with every save. Of two copies with the same `gid`, the higher is the newer |
| `at` | when it was last saved (ms since 1970, real time) |
| `clock` | the valley's own time (ms). An hour there is six real minutes |
| `zone` | where she is |
| `bag`, `coins` | item → how many; money |
| `beds` | the garden, bed by bed: what's growing (`crop`), how much of it's grown (`g`, in real seconds) and when that was worked out (`last`) |
| `rescued`, `dogs`, `brook` | who's home |
| `eve` | the evenings by the fire: `n` is how many she's had |
| `fam` | families, eggs and little ones |
| `tut`, `daily`, `story`, `folk`, `leaf`, `mine`, … | the rest |

## On the phone

| Where | What |
|---|---|
| localStorage `everbloom.save.v1` | the game, written with every tap that changes it |
| localStorage `everbloom.photo.0`… | the photos |
| localStorage `everbloom.look.v2`, `everbloom.sound` | how she looks; the sound button |
| localStorage `everbloom.open` | which tab has the game |
| localStorage `everbloom.save.damaged` | a save that couldn't be read, kept in case it can be mended |
| IndexedDB `everbloom`: `games`, `photos` | a second copy, and the last five games put aside |

The rules, which a native app should keep too:

1. **One Everbloom at a time.** The one opened last has the save. Any other writes nothing
   more, and reads the newest again when she comes back to it.
2. **Couldn't read it isn't the same as there's nothing there.** A new game is only started
   when the phone has answered, and the answer was that there isn't one.
3. **Never write over a different game (`gid`), or one that's further on (`rev`).** Bringing
   one in is the only thing that may, and the old one is put aside first.

## Into a native app

- **A native shell round this same game** (such as Capacitor) needs nothing new. It has its own
  storage, so her game comes in once, through “I already have a game” on the title screen.
- **A game rewritten for the phone** reads the file or the text as above. An iPhone app can
  register for `.json` files from Everbloom, or simply have a box to paste into.
- There's no account and no server: a copy only ever goes where she sends it.
