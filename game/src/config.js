// Twin Lanterns — spot the difference. Shared constants: panel geometry, scoring,
// timing and the palette every scene and screen draws from.
export const PANEL = { width: 800, height: 600 };
export const STEP = 1 / 60;

export const SCORE = {
  find: 100,
  comboStep: 15,
  hintCost: 30,
  wrongPenaltySeconds: 5,
  timeBonusPerSecond: 2,
};

export const HINTS_PER_LEVEL = 3;
export const HINT_PULSE_SECONDS = 1.4;
export const WRONG_MARK_SECONDS = 0.7;
export const FOUND_POP_SECONDS = 0.45;

export const PALETTE = {
  ink: '#1d2433',
  paper: '#fff7e8',
  accent: '#ffb703',
  accentDeep: '#fb8500',
  teal: '#2a9d8f',
  tealDeep: '#1d6f64',
  coral: '#ef476f',
  sky: '#8ecae6',
  panelEdge: '#2b3550',
  hudBg: 'rgba(20, 26, 43, 0.92)',
  hudText: '#fdf6e3',
  hudDim: '#b8c4dc',
  good: '#06d6a0',
  bad: '#ef476f',
};

export const FONT = {
  title: '700 64px "Trebuchet MS", "Segoe UI", sans-serif',
  heading: '700 34px "Trebuchet MS", "Segoe UI", sans-serif',
  body: '600 20px "Trebuchet MS", "Segoe UI", sans-serif',
  small: '600 16px "Trebuchet MS", "Segoe UI", sans-serif',
  tiny: '600 13px "Trebuchet MS", "Segoe UI", sans-serif',
};
