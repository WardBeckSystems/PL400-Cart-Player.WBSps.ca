# Test: PL400

The cart player: four carts on one module, four PL400s in the CARTS bucket, each with a stereo audio flux capacitor.

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a
submodule):

```sh
node tools/module-test.mjs PL400.WBSps.ca
```

The command uses [test/module-test.json](test/module-test.json). It checks these items:

| Check | What it checks |
|---|---|
| Links | Each link in the Markdown and HTML of this repo goes to a file that git tracks, and each `#anchor` goes to a heading. |
| The XTM, headless, on PLAYOUT → CARTS | Min. 7 modules. The PL400 shows. No part is outside its module. No script error. |
| `GET /api/carts` (only when the Tap answers on :8467) | Status 200, JSON with the keys `modules`, `current` and `running` |

Exit 0: each check passed or was skipped. On a failure, the reason is below the summary table. The screenshot is in
the scratch folder.

## Test by hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Open PLAYOUT → CARTS. Make sure that each PL400 shows four carts on its red screens.
2. Click the screen of a cart. Make sure that the library opens. Pick a track. Make sure that it goes into the
   playlist at that place.
3. Push PLAY. Make sure that the cart plays from the start (green screen, key on), and that the key blinks in the
   last 10 %. Push PLAY again. Make sure that the cart stops.
4. Latch LOOP. Make sure that the cart starts again at its end.
5. Click the top screw. Make sure that the next four tracks of the playlist show.
6. Push MATCH on the M748L. Make sure that each cart shows its gain, or NOT MEASURED. Push COMPARE and play two carts one
   after the other. Make sure that the first stops, and that both sound equally loud.

Last test by hand: not recorded.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks each Markdown link on each push, each pull request
and each week (two at a time; a 429 counts as a pass). To check outside links too, add `--external` to the command
above.
