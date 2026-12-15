// Screenshot scenes behind ?shot=start|play|map|end. Each one drives the real
// rules (World.mark / useHint / step) into the state it shows, so a screenshot
// is a frame of the actual game, and the same seed always gives the same frame.
import { SCREEN_TITLE, SCREEN_MAP } from './world.js';

export function stageShot(name, world) {
  if (name === 'play') {
    // Mid-game on Forest Camp: three differences found and ringed, three still
    // hiding, the counter reading "3 / 6 found · 3 to go", clock part-spent.
    world.startLevel(2);
    world.unlocked = 6;
    world.stars = [3, 2, 0, 0, 0, 0];
    const order = ['tent', 'mushrooms', 'owl'];
    for (const id of order) {
      const d = world.level.diffs.find((x) => x.id === id);
      world.mark(d.x, d.y);
    }
    world.step(1.2);
    world.timeLeft = 96;
    world.score = 345;
    world.message = 'Found: the owl fell asleep  +130';
    world.messageT = 2;
    return { pointerPanel: 1, pointerAt: { x: 560, y: 330 } };
  }
  if (name === 'map') {
    world.screen = SCREEN_MAP;
    world.unlocked = 4;
    world.stars = [3, 2, 3, 0, 0, 0];
    return {};
  }
  if (name === 'end') {
    // A finished Snow Village: all eight found through the real mark() path.
    world.startLevel(5);
    world.unlocked = 6;
    world.stars = [3, 3, 2, 3, 2, 0];
    world.timeLeft = 88;
    for (const d of [...world.level.diffs]) world.mark(d.x, d.y);
    world.step(0.8);
    return {};
  }
  world.screen = SCREEN_TITLE;
  world.stars = [3, 2, 0, 0, 0, 0];
  world.unlocked = 3;
  return {};
}
