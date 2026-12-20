/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The face of the PL400 cart player (user, 2026-12-06: "a module called PL400 … 4 buttons with a red selector box for
 * playing files. playing the button starts it … then stops it. there is a loop button beside it. and it blinks when
 * 10% left"; "clicking the screw at the top changes the audio tracks it is playing back").
 *
 * Four carts, top to bottom. Each cart has:
 *   the red selector   A two-row red dot-matrix screen with the track of the cart. A click opens the library to pick
 *                      another track (written into the playlist at the place of this cart). Green while it plays.
 *   PLAY               The key of the cart, with its place in the playlist on the cap. Push: the track plays from the
 *                      start. Push again: it stops. On while it plays. It blinks in the last 10 %.
 *   LOOP               Latches. At the end, the cart starts again.
 * The top screw moves the module on by four tracks in the playlist. After the last track, it goes back to the start.
 * Under the top, the audio flux capacitor of the module's stereo flow (user, 2026-12-17: "these all should have audio eyes"),
 * drawn by src/views/carts-view.ts.
 *
 * The TAP adds the four carts into one stereo flow, wbs-carts-pl400-<n>, with its own AES67 transmitter.
 *
 * Why a separate file: each module face has its own file. Used by: src/views/carts-view.ts.
 */

import { carts, ending, CARTS, type Player } from './carts';
import { setDotName } from '../../src/views/xtm/lib/dot-name';

/** Escapes text for HTML. */
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** The number of characters in each row of the screen. Why: the carts view uses the same width. */
export const PL_COLS = 8;

/** Draws cart `c` of PL400 `m`: its screen, PLAY and LOOP. Why: the four carts have the same layout. */
function cartHtml(m: number, p: Player, c: number): string {
  const k = p.carts[c]!, place = p.offset + c + 1, on = carts.online;
  const what = k.track ? `${k.name}${k.error ? ` · ${k.error}` : ''}` : 'empty: click to pick a track';
  return `<div class="wbs-mod-grp pl-cart" data-pl-cart="${m}:${c}">
      <span class="dm-name pl-scr" role="button" tabindex="0" aria-haspopup="listbox" data-pl-pick="${m}:${c}" aria-label="${esc(`PL400 #${m + 1} cart ${c + 1}: ${what}`)}" title="${esc(what)}"></span>
      <div class="pl-keys">
        <button type="button" class="wbs-key pl-play" data-pl-play="${m}:${c}" aria-pressed="false"${on && k.track ? '' : ' disabled'} title="${esc(k.track ? `PLAY ${k.name}: from the top; again to stop` : 'an empty cart')}">${place}</button>
        <button type="button" class="wbs-key pl-loop${k.loop ? ' active' : ''}" data-pl-loop="${m}:${c}" aria-pressed="${k.loop}"${on ? '' : ' disabled'} title="LOOP: at its end the cart starts again">LOOP</button>
      </div>
    </div>`;
}

/** Draws PL400 `m`: the top screw, its audio flux capacitor, four carts and the name. Why: the carts view draws four PL400s. */
export function pl400Html(m: number): string {
  const p = carts.s.modules[m]!;
  const n = carts.s.tracks.length;
  return `<section class="wbs-mod pl400-mod" data-pl="${m}" aria-label="PL400 cart player #${m + 1}" title="${esc(`PL400 #${m + 1}: four carts on ${p.flow} (stereo)${carts.online ? '' : ' · start the Ward-Beck Audio Tap: it plays the carts'}`)}">
    <div class="wbs-mod-top"><span>WBS</span><button type="button" class="wbs-screw pl-screw" data-pl-screw="${m}" aria-label="${esc(`PL400 #${m + 1}: the next four tracks`)}" title="${esc(`The next four tracks (now ${p.offset + 1}-${p.offset + CARTS} of ${n})`)}"${carts.online ? '' : ' disabled'}></button><span>PL400</span></div>
    <div class="pl-eye"><canvas data-pl-eye="${m}" role="img" aria-label="${esc(`PL400 #${m + 1}: the audio flux capacitor of ${p.flow}`)}"></canvas></div>
    ${Array.from({ length: CARTS }, (_, c) => cartHtml(m, p, c)).join('')}
    <div class="wbs-mod-does">CART PLAYER</div>
  </section>`;
}

/** Updates the screens and keys of PL400 `m` after each answer of the TAP: green and on while it plays, the key blinks in the last 10 %. Why: a full redraw on each answer costs too much. */
export function paintPl400(root: ParentNode, m: number): void {
  const p = carts.s.modules[m]!;
  p.carts.forEach((k, c) => {
    const id = `${m}:${c}`;
    const scr = root.querySelector<HTMLElement>(`[data-pl-pick="${id}"]`);
    const text = k.track ? (k.ready || k.error ? k.name : 'LOADING') : '';
    const look = `${text}|${k.playing}`;
    if (scr && scr.dataset.dm !== look) { scr.dataset.dm = look; setDotName(scr, text, PL_COLS, k.playing ? 'green' : 'red', 2); }
    const play = root.querySelector<HTMLElement>(`[data-pl-play="${id}"]`);
    if (play) {
      play.classList.toggle('active', k.playing);
      play.setAttribute('aria-pressed', String(k.playing));
      play.classList.toggle('pl-ending', ending(k));
    }
  });
}
