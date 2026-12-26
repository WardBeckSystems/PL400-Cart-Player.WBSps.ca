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
import { maskingTape } from '../../src/modules/masking-tape';

/** Escapes text for HTML (HyperText Markup Language). */
const escapeHtml = (text: unknown) => String(text ?? '').replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[character]!));
/** The number of characters in each row of the screen. Why: the carts view uses the same width. */
export const PL_COLUMNS = 8;

/** Draws cart `cartIndex` of PL400 `module`: its screen, PLAY and LOOP. Why: the four carts have the same layout. */
function cartHtml(module: number, player: Player, cartIndex: number): string {
  const cart = player.carts[cartIndex]!, place = player.offset + cartIndex + 1, on = carts.online;
  const what = cart.track ? `${cart.name}${cart.error ? ` · ${cart.error}` : ''}` : 'empty: click to pick a track';
  return `<div class="wbs-mod-grp pl-cart" data-pl-cart="${module}:${cartIndex}">
      <span class="dm-name pl-scr" role="button" tabindex="0" aria-haspopup="listbox" data-pl-pick="${module}:${cartIndex}" aria-label="${escapeHtml(`PL400 #${module + 1} cart ${cartIndex + 1}: ${what}`)}" title="${escapeHtml(what)}"></span>
      <div class="pl-label">${cart.track ? maskingTape(null, '', cart.name, { seed: cart.track }) : ''}</div>
      <div class="pl-keys">
        <button type="button" class="wbs-key pl-play" data-pl-play="${module}:${cartIndex}" aria-pressed="false"${on && cart.track ? '' : ' disabled'} title="${escapeHtml(cart.track ? `PLAY ${cart.name}: from the top; again to stop` : 'an empty cart')}">${place}</button>
        <button type="button" class="wbs-key pl-loop${cart.loop ? ' active' : ''}" data-pl-loop="${module}:${cartIndex}" aria-pressed="${cart.loop}"${on ? '' : ' disabled'} title="LOOP: at its end the cart starts again">LOOP</button>
      </div>
    </div>`;
}

/** Draws PL400 `module`: the top screw, its audio flux capacitor, four carts and the name. Why: the carts view draws four PL400s. */
export function pl400Html(module: number): string {
  const player = carts.state.modules[module]!;
  const trackCount = carts.state.tracks.length;
  return `<section class="wbs-mod pl400-mod" data-pl="${module}" aria-label="PL400 cart player #${module + 1}" title="${escapeHtml(`PL400 #${module + 1}: four carts on ${player.flow} (stereo)${carts.online ? '' : ' · start the Ward-Beck Audio Tap: it plays the carts'}`)}">
    <div class="wbs-mod-top"><span>WBS</span><button type="button" class="wbs-screw pl-screw" data-pl-screw="${module}" aria-label="${escapeHtml(`PL400 #${module + 1}: the next four tracks`)}" title="${escapeHtml(`The next four tracks (now ${player.offset + 1}-${player.offset + CARTS} of ${trackCount})`)}"${carts.online ? '' : ' disabled'}></button><span>PL400</span></div>
    <div class="pl-eye"><canvas data-pl-eye="${module}" role="img" aria-label="${escapeHtml(`PL400 #${module + 1}: the audio flux capacitor of ${player.flow}`)}"></canvas></div>
    ${Array.from({ length: CARTS }, (_, cartIndex) => cartHtml(module, player, cartIndex)).join('')}
    <div class="wbs-mod-does">CART PLAYER</div>
  </section>`;
}

/** Updates the screens and keys of PL400 `module` after each answer of the TAP: green and on while it plays, the key blinks in the last 10 %. Why: a full redraw on each answer costs too much. */
export function paintPl400(root: ParentNode, module: number): void {
  const player = carts.state.modules[module]!;
  player.carts.forEach((cart, cartIndex) => {
    const id = `${module}:${cartIndex}`;
    const screen = root.querySelector<HTMLElement>(`[data-pl-pick="${id}"]`);
    const text = cart.track ? (cart.ready || cart.error ? cart.name : 'LOADING') : '';
    const look = `${text}|${cart.playing}`;
    if (screen && screen.dataset.dm !== look) { screen.dataset.dm = look; setDotName(screen, text, PL_COLUMNS, cart.playing ? 'green' : 'red', 2); }
    const play = root.querySelector<HTMLElement>(`[data-pl-play="${id}"]`);
    if (play) {
      play.classList.toggle('active', cart.playing);
      play.setAttribute('aria-pressed', String(cart.playing));
      play.classList.toggle('pl-ending', ending(cart));
    }
  });
}
