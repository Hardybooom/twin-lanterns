// Game rules, kept free of DOM so the same code can be unit-tested in Node:
// level state, hit-testing, scoring, hints, the clock and star awards.
import { SCORE, HINTS_PER_LEVEL, HINT_PULSE_SECONDS, WRONG_MARK_SECONDS, FOUND_POP_SECONDS } from './config.js';
import { LEVELS, levelByIndex } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_MAP = 'map';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_TIMEUP = 'timeup';

export const EVENT_NONE = 0;
export const EVENT_FOUND = 1;
export const EVENT_WRONG = 2;
export const EVENT_WIN = 4;
export const EVENT_TIMEUP = 8;

export function starsFor(misclicks, hintsUsed, timeLeftRatio) {
  if (misclicks === 0 && hintsUsed === 0 && timeLeftRatio > 0.25) return 3;
  if (misclicks <= 3 && hintsUsed <= 1) return 2;
  return 1;
}

export class World {
  constructor() {
    this.screen = SCREEN_TITLE;
    this.levelIndex = 0;
    this.score = 0;
    this.totalScore = 0;
    this.stars = LEVELS.map(() => 0);
    this.unlocked = 1;
    this.bestTotal = 0;
    this.resetLevel(0);
  }

  get level() { return levelByIndex(this.levelIndex); }
  get remaining() { return this.level.diffs.length - this.found.size; }
  get foundCount() { return this.found.size; }

  resetLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.found = new Set();
    this.combo = 0;
    this.bestCombo = 0;
    this.misclicks = 0;
    this.hintsLeft = HINTS_PER_LEVEL;
    this.hintsUsed = 0;
    this.timeLeft = this.level.time;
    this.elapsed = 0;
    this.score = 0;
    this.paused = false;
    this.message = '';
    this.messageT = 0;
    this.hintPulse = null; // {x, y, t}
    this.marks = []; // {x, y, t, kind: 'wrong'|'found'}
    this.shake = 0;
    this.lastFoundLabel = '';
    this.earnedStars = 0;
    this.timeBonus = 0;
  }

  startLevel(index) {
    this.resetLevel(index);
    this.screen = SCREEN_PLAY;
  }

  /** The unfound difference whose circle contains panel point (x, y), else null. */
  diffAt(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const d of this.level.diffs) {
      if (this.found.has(d.id)) continue;
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    return best;
  }

  /** Mark panel point (x, y). Returns an EVENT_* bitmask. */
  mark(x, y) {
    if (this.screen !== SCREEN_PLAY || this.paused) return EVENT_NONE;
    const hit = this.diffAt(x, y);
    if (hit) {
      this.found.add(hit.id);
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const gained = SCORE.find + (this.combo - 1) * SCORE.comboStep;
      this.score += gained;
      this.lastFoundLabel = hit.label;
      this.message = `Found: ${hit.label}  +${gained}`;
      this.messageT = 2.2;
      this.marks.push({ x: hit.x, y: hit.y, t: FOUND_POP_SECONDS, kind: 'found' });
      if (this.hintPulse && Math.hypot(x - this.hintPulse.x, y - this.hintPulse.y) < 80) this.hintPulse = null;
      if (this.remaining === 0) {
        this.timeBonus = Math.round(this.timeLeft) * SCORE.timeBonusPerSecond;
        this.score += this.timeBonus;
        this.earnedStars = starsFor(this.misclicks, this.hintsUsed, this.timeLeft / this.level.time);
        this.stars[this.levelIndex] = Math.max(this.stars[this.levelIndex], this.earnedStars);
        this.unlocked = Math.max(this.unlocked, Math.min(LEVELS.length, this.levelIndex + 2));
        this.totalScore = this.stars.reduce((sum, s, i) => sum + (s > 0 ? 1 : 0), 0);
        this.screen = SCREEN_WIN;
        return EVENT_FOUND | EVENT_WIN;
      }
      return EVENT_FOUND;
    }
    // A miss: time penalty, combo reset, red X where the player clicked.
    this.misclicks += 1;
    this.combo = 0;
    this.timeLeft = Math.max(0, this.timeLeft - SCORE.wrongPenaltySeconds);
    this.message = `Not there — ${SCORE.wrongPenaltySeconds}s off the clock`;
    this.messageT = 1.6;
    this.shake = 0.35;
    this.marks.push({ x, y, t: WRONG_MARK_SECONDS, kind: 'wrong' });
    if (this.timeLeft <= 0) {
      this.screen = SCREEN_TIMEUP;
      return EVENT_WRONG | EVENT_TIMEUP;
    }
    return EVENT_WRONG;
  }

  /** Spend a hint: pulse a random unfound difference. Returns true when spent. */
  useHint(pick = Math.random) {
    if (this.screen !== SCREEN_PLAY || this.paused || this.hintsLeft <= 0) return false;
    const open = this.level.diffs.filter((d) => !this.found.has(d.id));
    if (open.length === 0) return false;
    const d = open[Math.min(open.length - 1, Math.floor(pick() * open.length))];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - SCORE.hintCost);
    this.hintPulse = { x: d.x, y: d.y, t: HINT_PULSE_SECONDS };
    this.message = 'Hint: watch the pulsing ring';
    this.messageT = 1.6;
    return true;
  }

  togglePause() {
    if (this.screen === SCREEN_PLAY) this.paused = !this.paused;
    return this.paused;
  }

  /** Advance timers and transient marks. Returns EVENT_TIMEUP when the clock runs out. */
  step(dt) {
    if (this.messageT > 0) this.messageT -= dt;
    if (this.shake > 0) this.shake -= dt;
    if (this.hintPulse) {
      this.hintPulse.t -= dt;
      if (this.hintPulse.t <= 0) this.hintPulse = null;
    }
    this.marks = this.marks.filter((m) => (m.t -= dt) > 0);
    if (this.screen !== SCREEN_PLAY || this.paused) return EVENT_NONE;
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = SCREEN_TIMEUP;
      return EVENT_TIMEUP;
    }
    return EVENT_NONE;
  }

  get totalStars() { return this.stars.reduce((a, b) => a + b, 0); }
  get maxStars() { return LEVELS.length * 3; }
}
