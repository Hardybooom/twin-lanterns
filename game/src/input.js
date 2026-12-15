// Pointer and keyboard input. Pointer positions are converted into panel
// space (800x600) once, here, so the lens, the markers and the hit-test all
// speak the same coordinates. Buttons come from render.js's registry.
import { PANEL } from './config.js';
import { buttons } from './render.js';

export function makePointer() {
  return { x: -100, y: -100, px: 0, py: 0, panel: 0, inside: false, down: false };
}

export function makeCursor() {
  return { x: PANEL.width / 2, y: PANEL.height / 2, panel: 0, visible: false };
}

export function updatePointer(pointer, layout, clientX, clientY) {
  pointer.x = clientX;
  pointer.y = clientY;
  pointer.inside = false;
  layout.panels.forEach((rect, i) => {
    if (clientX >= rect.x && clientX <= rect.x + rect.w && clientY >= rect.y && clientY <= rect.y + rect.h) {
      pointer.inside = true;
      pointer.panel = i;
      pointer.px = (clientX - rect.x) / rect.scale;
      pointer.py = (clientY - rect.y) / rect.scale;
    }
  });
}

export function buttonAt(x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

/** Move the keyboard cursor; crossing a panel edge hops to the other picture. */
export function moveCursor(cursor, dx, dy) {
  cursor.visible = true;
  cursor.x += dx;
  cursor.y += dy;
  if (cursor.x < 0) { cursor.panel = 0; cursor.x = 0; }
  if (cursor.x > PANEL.width) { cursor.panel = 1; cursor.x = PANEL.width; }
  cursor.y = Math.max(0, Math.min(PANEL.height, cursor.y));
}
