/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The client of the CARTS rack. The TAP plays the carts (SUB MODULE - Cart-Library.WBSps.ca/rust, /api/carts).
 *
 * - The LIBRARY is a folder of audio files (~/Music/Carts).
 * - A PLAYLIST puts its tracks on the four PL400s, four carts each, in order.
 * - The top screw of each PL400 moves it on by four tracks.
 * - SAVE keeps the playlists in carts.json of the TAP.
 *
 * The client polls five times a second while the rack shows. It sends a change, and the answer of the TAP is the new
 * state.
 *
 * Why a separate file: the PL400 face and the LIBRARY face (Cart-Library.WBSps.ca) use the same state. Used by:
 * PL400.ts, src/views/carts-view.ts, src/modules/carts-client.ts (the shell's re-export for Cart-Library).
 */

import { ShownTimer } from '../../src/modules/visible-loop';
import { tapBase } from '../../src/core/tap-base';

/** The address of the TAP. */
const DAEMON = tapBase();

/** What MATCH does to a cart: to this play while it plays, else to the next one. The gain is decibels, the loudness LUFS (Loudness Units relative to Full Scale). */
export interface Matching { state: 'off' | 'not measured' | 'matched'; 'gain_db': number; 'plays_at_lufs': number | null; held_by_peak: boolean; reason: string }
/** One cart as /api/carts gives it: track, name, length and position in seconds, and its state. `matching` is undefined with a TAP that does not tell it. */
export interface Cart { track: string; name: string; 'secs': number; 'pos_s': number; playing: boolean; loop: boolean; ready: boolean; error: string; matching?: Matching }
/** One PL400: its output flow, its first place in the playlist, and its four carts. `compare` (one cart at a time, all at one loudness) is undefined with a TAP that has none. */
export interface Player { flow: string; offset: number; carts: Cart[]; compare?: boolean }
/** One file of the library: path, name and length in seconds. */
export interface LibraryTrack { path: string; name: string; 'secs': number }
/** The whole state of GET /api/carts. Why: the faces draw from this one object. */
export interface Carts {
  'dir': string; library: LibraryTrack[]; playlists: string[]; current: string; dirty: boolean; tracks: string[];
  modules: Player[]; error: string;
  /** MATCH (loudness-matched playout); undefined with a TAP that has none. */
  match?: boolean;
  /** The sample tracks in the memory of the TAP (none from a TAP that does not know them). */
  samples?: SampleStatus;
}
/** The loading of the sample tracks in the TAP. */
export interface SampleStatus { state: 'idle' | 'loading' | 'ready' | 'failed'; loaded: number; total: number; bytes: number; message: string }

/** The number of PL400 modules in the rack: four, then two PL800s fill the bucket (user, 2026-12-17). */
export const MODS = 4;
/** The number of carts on each PL400. */
export const CARTS = 4;

/** Gives an empty cart. */
const blankCart = (): Cart => ({ track: '', name: '', secs: 0, pos_s: 0, playing: false, loop: false, ready: false, error: '' });
/** Gives the state with no TAP: four PL400s with empty carts. Why: the rack draws before the first answer and when the TAP stops. */
const blank = (): Carts => ({
  'dir': '', library: [], playlists: [], current: '', dirty: false, tracks: [], error: '',
  modules: Array.from({ length: MODS }, (_, module) => ({ flow: `wbs-carts-pl400-${module + 1}`, offset: module * CARTS, carts: Array.from({ length: CARTS }, blankCart) })),
});

/** Tells if a playing cart is in its last 10 %. Why: the PLAY key blinks then (user, 2026-12-06: "it blinks when 10% left"). */
export const ending = (cart: Cart): boolean => cart.playing && cart.secs > 0 && cart.secs - cart.pos_s <= cart.secs * 0.1;

/** Gives the name of a library track, from its path. Why: the playlist holds paths, and the faces show names. */
export const nameOf = (state: Carts, path: string): string =>
  state.library.find((track) => track.path === path)?.name ?? path.replace(/^.*\//, '').replace(/\.[^.]+$/, '');

/** Gives a time in seconds as m:ss. Why: the library shows the length of each track. */
export const clock = (seconds: number): string => {
  const wholeSeconds = Math.max(0, Math.round(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, '0')}`;
};

/** The poller and sender of /api/carts. Why: one client keeps one state for all the faces of the rack. */
class CartsClient {
  state: Carts = blank();
  online = false;
  /** Increases with each answer (for the lamps). `shape` changes only when more than the playheads changed (for a redraw). */
  stamp = 0;
  private shape = '';
  private listeners = new Set<() => void>();
  private timer = new ShownTimer(200, () => void this.poll());
  private busy = false;

  /** Adds a listener for a change of shape. Why: the views redraw only then. */
  onChange(listener: () => void): void { this.listeners.add(listener); }
  /** Calls each listener. */
  private emit(): void { this.listeners.forEach((listener) => listener()); }
  /** Polls only while `element` shows. Why: hidden views must not load the TAP ("lazy off screen"). */
  watch(element: Element): void { this.timer.watch(element); }

  /** Keeps a new state from the TAP and tells the listeners when its shape changed. */
  private take(reply: Partial<Carts>): void {
    this.state = { ...blank(), ...reply } as Carts;
    this.online = true;
    this.stamp++;
    const shape = JSON.stringify([this.state.library, this.state.playlists, this.state.current, this.state.dirty, this.state.tracks, this.state.error, this.state.match,
      this.state.samples, this.state.modules.map((module) => [module.offset, module.compare, module.carts.map((cart) => [cart.track, cart.loop, cart.ready, cart.error])])]);
    if (shape !== this.shape) { this.shape = shape; this.emit(); }
    // the rack is on screen (the client polls only then): the TAP fetches its sample tracks
    if (this.state.samples?.state === 'idle') void this.send({ samples: true });
  }

  /** Gets /api/carts once. With no answer, the state goes blank and offline. */
  private async poll(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      this.take(await (await fetch(`${DAEMON}/api/carts`, { cache: 'no-store' })).json());
    } catch {
      if (this.online || !this.shape) { this.online = false; this.state = blank(); this.shape = 'off'; this.stamp++; this.emit(); }
    } finally {
      this.busy = false;
    }
  }

  /** Sends a change. The answer is the new state. On a refusal, nothing changes. Why: each key and pick of the faces goes through here. */
  async send(body: Record<string, unknown>): Promise<void> {
    if (!this.online) return;
    try {
      const response = await fetch(`${DAEMON}/api/carts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (response.ok) this.take(await response.json());
    } catch { /* The next poll gives the state. */ }
  }
}

/** The one client of the CARTS rack. Why: all faces share it. */
export const carts = new CartsClient();
