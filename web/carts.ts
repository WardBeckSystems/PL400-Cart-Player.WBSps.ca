/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The client of the CARTS rack. The TAP plays the carts (Cart-Library.WBSps.ca/rust, /api/carts).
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

/** One cart as /api/carts gives it: track, name, length and position in s, and its state. */
export interface Cart { track: string; name: string; secs: number; pos_s: number; playing: boolean; loop: boolean; ready: boolean; error: string }
/** One PL400: its output flow, its first place in the playlist, and its four carts. */
export interface Player { flow: string; offset: number; carts: Cart[] }
/** One file of the library: path, name and length in s. */
export interface LibTrack { path: string; name: string; secs: number }
/** The whole state of GET /api/carts. Why: the faces draw from this one object. */
export interface Carts {
  dir: string; library: LibTrack[]; playlists: string[]; current: string; dirty: boolean; tracks: string[];
  modules: Player[]; error: string;
}

/** The number of PL400 modules in the rack: four, then two PL800s fill the bucket (user, 2026-12-17). */
export const MODS = 4;
/** The number of carts on each PL400. */
export const CARTS = 4;

/** Gives an empty cart. */
const blankCart = (): Cart => ({ track: '', name: '', secs: 0, pos_s: 0, playing: false, loop: false, ready: false, error: '' });
/** Gives the state with no TAP: four PL400s with empty carts. Why: the rack draws before the first answer and when the TAP stops. */
const blank = (): Carts => ({
  dir: '', library: [], playlists: [], current: '', dirty: false, tracks: [], error: '',
  modules: Array.from({ length: MODS }, (_, m) => ({ flow: `wbs-carts-pl400-${m + 1}`, offset: m * CARTS, carts: Array.from({ length: CARTS }, blankCart) })),
});

/** Tells if a playing cart is in its last 10 %. Why: the PLAY key blinks then (user, 2026-12-06: "it blinks when 10% left"). */
export const ending = (c: Cart): boolean => c.playing && c.secs > 0 && c.secs - c.pos_s <= c.secs * 0.1;

/** Gives the name of a library track, from its path. Why: the playlist holds paths, and the faces show names. */
export const nameOf = (s: Carts, path: string): string =>
  s.library.find((t) => t.path === path)?.name ?? path.replace(/^.*\//, '').replace(/\.[^.]+$/, '');

/** Gives a time in seconds as m:ss. Why: the library shows the length of each track. */
export const clock = (secs: number): string => {
  const t = Math.max(0, Math.round(secs));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** The poller and sender of /api/carts. Why: one client keeps one state for all the faces of the rack. */
class CartsClient {
  s: Carts = blank();
  online = false;
  /** Increases with each answer (for the lamps). `shape` changes only when more than the playheads changed (for a redraw). */
  stamp = 0;
  private shape = '';
  private listeners = new Set<() => void>();
  private timer = new ShownTimer(200, () => void this.poll());
  private busy = false;

  /** Adds a listener for a change of shape. Why: the views redraw only then. */
  onChange(cb: () => void): void { this.listeners.add(cb); }
  /** Calls each listener. */
  private emit(): void { this.listeners.forEach((cb) => cb()); }
  /** Polls only while `el` shows. Why: hidden views must not load the TAP ("lazy off screen"). */
  watch(el: Element): void { this.timer.watch(el); }

  /** Keeps a new state from the TAP and tells the listeners when its shape changed. */
  private take(d: Partial<Carts>): void {
    this.s = { ...blank(), ...d } as Carts;
    this.online = true;
    this.stamp++;
    const shape = JSON.stringify([this.s.library, this.s.playlists, this.s.current, this.s.dirty, this.s.tracks, this.s.error,
      this.s.modules.map((m) => [m.offset, m.carts.map((c) => [c.track, c.loop, c.ready, c.error])])]);
    if (shape !== this.shape) { this.shape = shape; this.emit(); }
  }

  /** Gets /api/carts once. With no answer, the state goes blank and offline. */
  private async poll(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      this.take(await (await fetch(`${DAEMON}/api/carts`, { cache: 'no-store' })).json());
    } catch {
      if (this.online || !this.shape) { this.online = false; this.s = blank(); this.shape = 'off'; this.stamp++; this.emit(); }
    } finally {
      this.busy = false;
    }
  }

  /** Sends a change. The answer is the new state. On a refusal, nothing changes. Why: each key and pick of the faces goes through here. */
  async send(body: Record<string, unknown>): Promise<void> {
    if (!this.online) return;
    try {
      const r = await fetch(`${DAEMON}/api/carts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok) this.take(await r.json());
    } catch { /* The next poll gives the state. */ }
  }
}

/** The one client of the CARTS rack. Why: all faces share it. */
export const carts = new CartsClient();
