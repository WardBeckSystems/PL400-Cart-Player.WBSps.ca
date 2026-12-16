# PL400.WBSps.ca: the PL400 cart player

The **PL400** cart player of the Ward-Beck XTM: four carts on one module.

- The XTM shows eight PL400s in the CARTS bucket, after the cart LIBRARY (**TONES → CARTS**, `src/views/carts-view.ts`).
- The Audio Tap plays the files (`/api/carts`, [Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/Cart-Library.WBSps.ca) `rust/`).
- The user asked for it (user, 2026-12-06: "a module called PL400 … 4 buttons with a red selector box for playing
  files").

## Controls

| Control | What it does |
|---|---|
| Red selector | The track of the cart, on a two-row red dot-matrix screen. A click opens the library to pick another track (written into the playlist at the place of the cart). Green while the cart plays. |
| PLAY key | Its cap shows the place of the cart in the playlist. Push: the track plays from the start. Push again: it stops. On while it plays. It **blinks in the last 10 %**. |
| LOOP key | Next to PLAY. Latches. At the end, the cart starts again. |
| Top screw | The next four tracks of the playlist. After the last track, it goes back to the start. |

The Tap adds the four carts into one stereo 48 kHz flow, `wbs-carts-pl400-<n>`, with its own AES67 transmitter.

The library folder is `~/Music/Carts` (or `WBS_CARTS_DIR`). The Tap plays WAV, AIFF, FLAC, MP3, AAC / M4A, ALAC and
Ogg Vorbis.

## API

```
GET  /api/carts    {dir, library, playlists, current, dirty, tracks, modules: [{flow, offset, carts}], error, running}
POST /api/carts    a change (play, loop, pick, screw …); the answer is the new state
```

The fields of `Cart`, `Player`, `LibTrack` and `Carts` are in `web/carts.ts`.

## Files

| File | Job |
|---|---|
| `web/PL400.ts` | The face (`pl400Html`, `paintPl400`) |
| `web/carts.ts` | The client of `/api/carts`: the state, the poll (5 times a second while the rack shows) and the sender |
| `web/pl400.css` | The look. The theme rules are in `css/themes/` of the XTM. |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` checks |

The LIBRARY face of [Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/Cart-Library.WBSps.ca) uses the same
client through the shell (`src/modules/carts-client.ts`).

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
