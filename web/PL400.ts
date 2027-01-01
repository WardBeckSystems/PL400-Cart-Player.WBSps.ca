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
 *   the match line     MATCH and its gain in decibels, NOT MEASURED, or NO MATCH (WBSps.ca-Site-building-tools#155). PEAK:
 *                      the true peak of the file holds it under the wanted loudness.
 * COMPARE, under the carts: the four carts are candidates of one sound. One plays at a time, all at one loudness.
 * The top screw moves the module on by four tracks in the playlist. After the last track, it goes back to the start.
 * Under the top, the audio flux capacitor of the module's stereo flow (user, 2026-12-17: "these all should have audio eyes"),
 * drawn by src/views/carts-view.ts.
 *
 * The TAP adds the four carts into one stereo flow, wbs-carts-pl400-<n>, with its own AES67 transmitter.
 *
 * Why a separate file: each module face has its own file. Used by: src/views/carts-view.ts.
 */

import { carts, ending, CARTS, type Cart, type Player } from './carts';
import { setDotName } from '../../src/views/xtm/lib/dot-name';
import { maskingTape } from '../../src/modules/masking-tape';
import { escapeMarkup } from '../../src/core/escape-markup';

/** The number of characters in each row of the screen. Why: the carts view uses the same width. */
export const PL400_COLUMNS = 8;

/** Gives a number with its sign and one decimal place. */
const signed = (value: number): string => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}`;

/** Gives the match line of a cart and its explanation. Why: a listener must always see if a file plays at its own level. */
export function matchLine(cart: Cart): { text: string; title: string } {
  const matching = cart.matching;
  if (!cart.track || !matching) return { text: '', title: '' };
  if (matching.state === 'off') return { text: 'NO MATCH', title: 'MATCH is off: the file plays at its own level' };
  if (matching.state === 'not measured') return { text: 'NOT MEASURED', title: `Not matched, the file plays at its own level: ${matching.reason}` };
  const loudness = `${signed(matching.plays_at_lufs ?? 0)} LUFS (Loudness Units relative to Full Scale)`;
  return {
    text: `MATCH ${signed(matching.gain_db)} dB${matching.held_by_peak ? ' PEAK' : ''}`,
    title: `Plays at ${loudness}${matching.held_by_peak ? ': its true peak is at the ceiling, so it goes no higher' : ''}. The file is not changed`,
  };
}

/** Gives the command of a key of the PL400s for the TAP; null: the key is not one of them. */
export function pl400Command(button: HTMLElement): Record<string, unknown> | null {
  const { plPlay: playKey, plLoop: loopKey, plScrew: screwKey, plCompare: compareKey } = button.dataset;
  if (playKey) return { play: playKey.split(':').map(Number) };
  if (loopKey) return { loop: loopKey.split(':').map(Number) };
  if (screwKey) return { screw: +screwKey };
  return compareKey ? { compare: +compareKey } : null;
}

/** Draws cart `cartIndex` of PL400 `module`: its screen, PLAY and LOOP. Why: the four carts have the same layout. */
function cartHtml(module: number, player: Player, cartIndex: number): string {
  const cart = player.carts[cartIndex]!, place = player.offset + cartIndex + 1, on = carts.online;
  const what = cart.track ? `${cart.name}${cart.error ? ` · ${cart.error}` : ''}` : 'empty: click to pick a track';
  return `<div class="wbs-mod-grp pl-cart" data-pl-cart="${module}:${cartIndex}">
      <span class="dm-name pl-scr" role="button" tabindex="0" aria-haspopup="listbox" data-pl-pick="${module}:${cartIndex}" aria-label="${escapeMarkup(`PL400 #${module + 1} cart ${cartIndex + 1}: ${what}`)}" title="${escapeMarkup(what)}"></span>
      <div class="pl-label">${cart.track ? maskingTape(null, '', cart.name, { seed: cart.track }) : ''}</div>
      <div class="pl-keys">
        <button type="button" class="wbs-key pl-play" data-pl-play="${module}:${cartIndex}" aria-pressed="false"${on && cart.track ? '' : ' disabled'} title="${escapeMarkup(cart.track ? `PLAY ${cart.name}: from the top; again to stop` : 'an empty cart')}">${place}</button>
        <button type="button" class="wbs-key pl-loop${cart.loop ? ' active' : ''}" data-pl-loop="${module}:${cartIndex}" aria-pressed="${cart.loop}"${on ? '' : ' disabled'} title="LOOP: at its end the cart starts again">LOOP</button>
      </div>
      <div class="pl-match" data-pl-match="${module}:${cartIndex}"></div>
    </div>`;
}

/** Draws PL400 `module`: the top screw, its audio flux capacitor, four carts and the name. Why: the carts view draws four PL400s. */
export function pl400Html(module: number): string {
  const player = carts.state.modules[module]!;
  const trackCount = carts.state.tracks.length;
  return `<section class="wbs-mod pl400-mod" data-pl="${module}" aria-label="PL400 cart player #${module + 1}" title="${escapeMarkup(`PL400 #${module + 1}: four carts on ${player.flow} (stereo)${carts.online ? '' : ' · start the Ward-Beck Audio Tap: it plays the carts'}`)}">
    <div class="wbs-mod-top"><span>WBS</span><button type="button" class="wbs-screw pl-screw" data-pl-screw="${module}" aria-label="${escapeMarkup(`PL400 #${module + 1}: the next four tracks`)}" title="${escapeMarkup(`The next four tracks (now ${player.offset + 1}-${player.offset + CARTS} of ${trackCount})`)}"${carts.online ? '' : ' disabled'}></button><span>PL400</span></div>
    <div class="pl-eye"><canvas data-pl-eye="${module}" role="img" aria-label="${escapeMarkup(`PL400 #${module + 1}: the audio flux capacitor of ${player.flow}`)}"></canvas></div>
    ${Array.from({ length: CARTS }, (_, cartIndex) => cartHtml(module, player, cartIndex)).join('')}
    <button type="button" class="wbs-key pl-compare${player.compare ? ' active' : ''}" data-pl-compare="${module}" aria-pressed="${!!player.compare}"${carts.online && player.compare !== undefined ? '' : ' disabled'} title="COMPARE: one cart plays at a time, and with MATCH on all four play at the loudness that each can reach">COMPARE</button>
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
    if (screen && screen.dataset.dm !== look) { screen.dataset.dm = look; setDotName(screen, text, PL400_COLUMNS, cart.playing ? 'green' : 'red', 2); }
    const play = root.querySelector<HTMLElement>(`[data-pl-play="${id}"]`);
    if (play) {
      play.classList.toggle('active', cart.playing);
      play.setAttribute('aria-pressed', String(cart.playing));
      play.classList.toggle('pl-ending', ending(cart));
    }
    const match = root.querySelector<HTMLElement>(`[data-pl-match="${id}"]`);
    const { text: words, title } = matchLine(cart);
    if (match && (match.textContent !== words || match.title !== title)) { match.textContent = words; match.title = title; match.dataset.state = cart.matching?.state ?? ''; }
  });
}
