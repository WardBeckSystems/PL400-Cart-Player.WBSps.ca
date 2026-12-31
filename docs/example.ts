/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Draws the first PL400 into an element and keeps it up to date from the Audio Tap (/api/carts). Its keys play the carts.
 * Why: the shortest use of the face outside the CARTS view.
 */
import { carts } from '../web/carts';
import { paintPl400, pl400Command, pl400Html } from '../web/PL400';

/** Shows PL400 #1 in `host`. */
export function showPl400(host: HTMLElement): void {
  const draw = () => { host.innerHTML = pl400Html(0); paintPl400(host, 0); };
  carts.onChange(draw);
  carts.watch(host); // polls only while `host` shows
  host.addEventListener('click', (clickEvent) => {
    const button = (clickEvent.target as HTMLElement).closest('button');
    const command = button && pl400Command(button);
    if (command) void carts.send(command);
  });
  draw();
}
