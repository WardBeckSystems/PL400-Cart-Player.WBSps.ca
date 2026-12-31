# PL400 Cart Player

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **PL400 Cart Player** | FOUR CARTS INTO ONE STEREO FLOW | [#carts](https://xtm.wbsps.ca/#carts) | new module | [wbs-carts](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca/tree/main/rust/src) |
<!-- /made:top -->

The **PL400** cart player of the Ward-Beck XTM: four carts on one module.

- The XTM shows four PL400s in the CARTS bucket, after the cart LIBRARY and before PL800 1-2 (**PLAYOUT → CARTS**, `src/views/carts-view.ts`).
- The Audio Tap plays the files (`/api/carts`, [Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca) `rust/`).
- The user asked for it (user, 2026-12-06: "a module called PL400 … 4 buttons with a red selector box for playing
  files").

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

### PL400 Cart Player

#### What it is for

The PL400 plays short pieces of sound, such as jingles and effects, each from its own key. Use it when a sound must start at the moment that you push. One module has four carts, and the bucket has four modules.

#### How it works

Each cart holds one track of the playlist. The Audio Tap plays the tracks and adds the four carts of the module to one stereo flow, wbs-carts-pl400- with the module number. MATCH on the M748L gives each track a gain, so that they all sound equally loud. The file itself does not change.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Top screw** | Puts the next four tracks of the playlist on the four carts. After the last track it goes back to the start. |
| 2 | **Audio flux capacitor** | Shows the stereo picture of the sound of this PL400. |
| 3 | **Cart screens** | Show the name of the track: red when it is ready, green while it plays, and LOADING while the Tap reads it. Click a screen to pick another track. |
| 4 | **PLAY keys** | Play the track from the start. A second push stops it. The cap has the place of the track in the playlist, and the key blinks in the last 10 % of the track. |
| 5 | **LOOP** | Makes the cart start again at the end of the track. It stays in until you push it again. |
| 6 | **Match line** | Shows the gain that the track gets, such as MATCH +3.2 dB. PEAK means that the peaks of the file limit the gain. NOT MEASURED and NO MATCH mean that the file plays at its own level. |
| 7 | **COMPARE** | Lets only one cart of the module play at a time, all at one loudness when MATCH is on. It is off after each start of the Tap. |

#### How to play a jingle

1. Click a red cart screen and pick the jingle.
2. Wait until the screen shows its name.
3. Pick the flow of this PL400 as the source of a console channel.
4. Push the numbered PLAY key when the jingle must start.

**Result:** The screen is green, and the key blinks before the end.

#### How to play a bed under a talk

1. Pick the bed on a cart.
2. Push LOOP until it is lit.
3. Push PLAY.
4. Set the level on the console channel.
5. Push PLAY again to stop the bed.

**Result:** The music goes on until you stop it.

#### How to choose between four versions of a sound

1. Pick one version on each cart.
2. Push COMPARE.
3. Push the PLAY keys one after the other.

**Result:** Each new push stops the version before it, so you hear them in turn.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The PLAY key is grey. | The cart is empty, or the Audio Tap does not run. | Click the screen and pick a track, or start the Tap. |
| A second cart stops the first one. | COMPARE is on. | Push COMPARE to turn it off. |
| One track is quieter than the others, and its line shows PEAK. | Its peaks are at the limit, so the Tap cannot make it louder. | Lower the other tracks on the console, or use a file with lower peaks. |
| All the tracks changed. | Somebody pushed the top screw. | Push the screw until your tracks are back. |

#### Good to know

- The library folder of the Tap is Music/Carts in your home folder. It plays WAV, AIFF, FLAC, MP3, AAC, ALAC and Ogg Vorbis files.
<!-- /made:manual -->

## Front

<!-- made:front -->
<img src="docs/front.png" alt="The front of the PL400 Cart Player" height="560">
<!-- /made:front -->

## In its bucket

<!-- made:bucket -->
<img src="docs/bucket.png" alt="The whole bucket: CARTS in the XTM" width="100%">
<!-- /made:bucket -->

## Its board

<!-- made:board -->
Hold the model number PL400 for 0.6 s: the board opens.

<img src="docs/pcb.png" alt="The board: IN, GUIDE, CIRCUIT, SETTINGS, OUT" width="100%">
<!-- /made:board -->

## How to use

<!-- made:use -->
Open the XTM at [#carts](https://xtm.wbsps.ca/#carts). The [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) must run on the same computer.

1. PICK a track on a red screen.
2. PUSH LOOP to repeat the track.
3. PUSH the number key to play or stop.
4. WATCH the number key light as it plays.
<!-- /made:use -->

Put files in the library with the [M748L Cart Library](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca), at the
left end of the bucket. Then each PL400 plays four tracks of the playlist.

- The number on a key is the place of the track in the playlist.
- All four carts can play at the same time. They add together on one stereo flow.
- A file loads into memory first. The screen shows `LOADING` until it can play.

A new Tap also lists the sample tracks (`SHLOCK/`) and puts them in the empty places of the playlist, one time. A track
that you put there stays.

## Controls

| Control | What it does |
|---|---|
| Red selector | The track of the cart, on a two-row red dot-matrix screen. A click opens the library to pick another track (written into the playlist at the place of the cart). Green while the cart plays. |
| PLAY key | Its cap shows the place of the cart in the playlist. Push: the track plays from the start. Push again: it stops. On while it plays. It **blinks in the last 10 %**. |
| LOOP key | Next to PLAY. Latches. At the end, the cart starts again. |
| Match line | Under the keys of each cart. **MATCH +3.2 dB**: the gain of this play (or of the next one, when the cart is stopped). **PEAK** after it: the true peak of the file is at −1 dBTP, so it plays under the wanted loudness. **NOT MEASURED**: the file plays at its own level; the tooltip says why. **NO MATCH**: MATCH on the M748L is off. The gain is applied while the cart plays; the file is not changed. |
| COMPARE key | For candidates of one sound. A push of a cart stops the other one. With MATCH on, all four carts play at the loudness that each of them can reach. It is off at each start of the Tap. |
| Audio flux capacitor | The stereo picture of the flow of this PL400, below the top screw. |
| Top screw | The next four tracks of the playlist. After the last track, it goes back to the start. |

The Tap adds the four carts into one stereo 48 kHz flow, `wbs-carts-pl400-<n>`, with its own AES67 transmitter.

The library folder is `~/Music/Carts` (or `WBS_CARTS_DIR`). The Tap plays WAV, AIFF, FLAC, MP3, AAC / M4A, ALAC and
Ogg Vorbis.

## Ins and outs

<!-- made:io -->
| Module |  | Flow | Channels | Rate |
|---|---|---|---|---|
| PL400 | out | `wbs-carts-pl400-<n>` | – | – |

Control by a protocol: each line of [Parameters](#parameters) has the same path in NMOS IS-12, NMOS IS-07 (a tally), Ember+ and SMPTE ST 2138. By RPC, `carts/1/screw` is `FireCarts1Screw`; by OSC, the address `/carts/1/screw`.
<!-- /made:io -->

## API

<!-- made:api -->
The Tap answers on `http://localhost:8467`. The answers below are from a Tap with no settings, cut where "…" stands. Send a body with `curl -s localhost:8467/<route> -d '<body>'`. The plugin `carts` of the Tap answers here; its code is not in this repo.

**`GET /api/carts`**

```json
{
  "running": true,
  "dir": "~/Music/Carts",
  "library": [],
  "playlists": ["CARTS 1"],
  "current": "CARTS 1",
  "dirty": false,
  "tracks": [],
  "modules": [{ "flow": "wbs-carts-pl400-1", "offset": 0, "carts": ["… 4 items"] }, "… 3 more"],
  "error": ""
}
```

**`POST /api/carts`**. The answer is the new state, as `GET` gives it.

```jsonc
{"screw":0}
```
<!-- /made:api -->

```
GET  /api/carts    {dir, library, playlists, current, dirty, tracks, modules: [{flow, offset, carts}], error, running}
POST /api/carts    a change; the answer is the new state
                   {"play": [m, c]}   {"loop": [m, c]}   {"screw": m}   {"assign": [m, c], "track": path}
                   {"compare": m}
                   {"select": name}   {"save": true}     {"save_as": name}   {"delete": name}
                   {"rescan": true}   {"add": path}      {"remove": place}   {"move": [place, -1 | 1]}
```

`m` is the PL400, 0 to 3. `c` is the cart, 0 to 3.

The fields of `Cart`, `Player`, `LibraryTrack` and `Carts` are in `web/carts.ts`.

## Parameters

<!-- made:params -->
| Path | Label | Kind | Range | Unit | Step |  |
|---|---|---|---|---|---|---|
| `carts/<n>/screw`, n = 1 … 4 | PL400 1 · NEXT 4 | action | – | – | – | fire |
| `carts/<n>/<m>/playing`, n = 1 … 4; m = 1 … 4 | PL400 1 CART 1 · PLAYING | bool | true, false | – | – | get |
| `carts/<n>/<m>/play`, n = 1 … 4; m = 1 … 4 | PL400 1 CART 1 · PLAY / STOP | action | – | – | – | fire |
| `carts/<n>/<m>/loop`, n = 1 … 4; m = 1 … 4 | PL400 1 CART 1 · LOOP | bool | true, false | – | – | get |
| `carts/<n>/<m>/loop/toggle`, n = 1 … 4; m = 1 … 4 | PL400 1 CART 1 · LOOP KEY | action | – | – | – | fire |
| `carts/<n>/<m>/track`, n = 1 … 4; m = 1 … 4 | PL400 1 CART 1 · TRACK | text | – | – | – | get |

All of them, with their values now: `GET /api/params`.
<!-- /made:params -->

## Hooks and handles

<!-- made:hooks -->
### DSP and engine

Crate [`wbs-carts`](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca/tree/main/rust/src)

| Public item | What it does |
|---|---|
| `fn status() -> Value` | Gives the state for GET /api/carts. |
| `fn devices() -> Vec<wbs_plugin::Device>` | Gives the devices of the bucket (GET /api/plugins): the library, then PL400 1 … 4. |
| `fn post(body: &Map<String, Value>) -> Result<Value, String>` | Does one POST /api/carts: each key of the body that it knows, in a fixed order. |
| `fn start()` | Loads the carts and starts the write loop of the four PL400 flows. |
| `fn plug()` | Plugs the cart players into the host, and starts them 3 s later. |
| `fn library_directory() -> PathBuf` | Gives the library folder: WBS_CARTS_DIR, else ~/Music/Carts. |
| `const SAMPLE_RATE: u32 = 48_000` | The sample rate of the PL400 flows, Hz. |
| `const PLAYERS: usize = 4` | The number of PL400s in the bucket. |
| `const CARTS: usize = 4` | The number of carts on each PL400. |
| `fn flow_id(player: usize) -> String` | Gives the MXL flow id of PL400 `player` (0-based): `wbs-carts-pl400-<player + 1>`. |

### Face

| Export | File | What it is |
|---|---|---|
| `const PL_COLUMNS` | [web/PL400.ts](web/PL400.ts) | The number of characters in each row of the screen. |
| `pl400Html(module)` | [web/PL400.ts](web/PL400.ts) | Draws PL400 `module`: the top screw, its audio flux capacitor, four carts and the name. |
| `paintPl400(root, module)` | [web/PL400.ts](web/PL400.ts) | Updates the screens and keys of PL400 `module` after each answer of the TAP: green and on while it plays, the key blinks in the last 10 %. |
| `const MODS` | [web/carts.ts](web/carts.ts) | The number of PL400 modules in the bucket: four, then two PL800s fill the bucket. |
| `const CARTS` | [web/carts.ts](web/carts.ts) | The number of carts on each PL400. |
| `const ending` | [web/carts.ts](web/carts.ts) | Tells if a playing cart is in its last 10 %. |
| `const nameOf` | [web/carts.ts](web/carts.ts) | Gives the name of a library track, from its path. |
| `const clock` | [web/carts.ts](web/carts.ts) | Gives a time in seconds as m:ss. |
| `const carts` | [web/carts.ts](web/carts.ts) | The one client of the CARTS bucket. |

`data-*` handles (the code looks for them): `data-dm`, `data-pl-pick`, `data-pl-play`.

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-pl`, `data-pl-cart`, `data-pl-eye`, `data-pl-loop`, `data-pl-screw`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
The example [docs/example.ts](docs/example.ts):

```ts
/**
 * Draws the first PL400 into an element and keeps it up to date from the Audio Tap (/api/carts). Its keys play the carts.
 * Why: the shortest use of the face outside the CARTS view.
 */
import { carts } from '../web/carts';
import { paintPl400, pl400Html } from '../web/PL400';

/** Shows PL400 #1 in `host`. */
export function showPl400(host: HTMLElement): void {
  const draw = () => { host.innerHTML = pl400Html(0); paintPl400(host, 0); };
  carts.onChange(draw);
  carts.watch(host); // polls only while `host` shows
  host.addEventListener('click', (clickEvent) => {
    const play = (clickEvent.target as HTMLElement).closest<HTMLElement>('[data-pl-play]')?.dataset.plPlay;
    if (play) void carts.send({ play: play.split(':').map(Number) });
  });
  draw();
}
```

Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

[docs/example.ts](docs/example.ts) draws one PL400 in a page element and plays its carts. The audio engine is the crate
`wbs-carts` in [Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca); its example is there.

## Reuse it

<!-- made:reuse -->
- **As a crate**: the DSP is [`wbs-carts`](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca/tree/main/rust/src), in its own repo.
- **Its engine** is the plugin `carts` of the [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap): use it through the routes above.
- **As a face**: the XTM mounts this repo as `PL400.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder. The XTM uses it so (`src/modules/carts-client.ts`):

  ```ts
  export { carts, clock, nameOf, MODS, CARTS, type Cart, type Player, type LibraryTrack, type Carts } from '../../PL400.WBSps.ca/web/carts';
  ```
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

- **From another program:** `POST /api/carts` with `{"play": [0, 0]}` starts or stops the first cart of PL400 #1.
- **The face:** `pl400Html(m)` gives the HTML and `paintPl400(root, m)` paints the state. They need the dot matrix and the
  styles of the XTM.
- **The client:** `carts` in [web/carts.ts](web/carts.ts) holds the state, polls while its element shows, and sends changes.
- **The audio:** route the flow `wbs-carts-pl400-<n>` to any input of the Tap.

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md). From the XTM's folder:

```sh
node tools/module-test.mjs PL400.WBSps.ca
```
<!-- /made:test -->

## Files

| File | Job |
|---|---|
| `web/PL400.ts` | The face (`pl400Html`, `paintPl400`) |
| `web/carts.ts` | The client of `/api/carts`: the state, the poll (5 times a second while the bucket shows) and the sender |
| `web/pl400.css` | The look. The theme rules are in `css/themes/` of the XTM. |
| `docs/example.ts` | A small use of the face |
| `module.json` | The card of the module: its number, its engine and its guide |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` checks |

The LIBRARY face of [Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/M748L-Cart-Library.WBSps.ca) uses the same
client through the shell (`src/modules/carts-client.ts`).

## Install and deploy

The cart engine (`wbs-carts`) is part of the Ward-Beck Audio Tap. You do not install it separately.

1. Install the Audio Tap. Do the steps in the [Quick Start of the Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap#readme).
2. Open the XTM at [#carts](https://xtm.wbsps.ca/#carts).

To deploy a change (maintainer):

1. Commit the change in its repository. Then move the submodule pointer in the XTM and in the Tap.
2. Engine: in the Tap, run `cargo build --release`. Then run `bash linux/install.sh`.
3. Face: in the XTM, run `python3 deploy.py --dry-run --no-bump`. This builds and tests, but does not upload.
4. Run `python3 deploy.py` to upload the XTM.

## MIDI 2.0

MIDI (Musical Instrument Digital Interface) 2.0 profile: [midi/README.md](midi/README.md) and
[midi/profile.json](midi/profile.json). A tool writes these files. Do not edit them.

- The profile is a draft. It uses the development manufacturer identifier 7D.
- The profile is not registered with the MIDI Association.
- Bucket PLAYOUT (15), profile `7D 00 00 0F 01`.
- The [MIDI module](https://github.com/WardBeckSystems/MIDI.WBSps.ca) of the Tap serves the MIDI devices.

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
