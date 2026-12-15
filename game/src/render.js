// Rendering: layout, the two scene panels (pre-rendered offscreen once per
// level), HUD, markers, the magnifier lens and every screen. Buttons are
// registered into `buttons` each frame so input.js hit-tests exactly what
// was drawn.
import { PANEL, PALETTE, FONT } from './config.js';
import { LEVELS } from './scenes.js';
import { SCREEN_TITLE, SCREEN_MAP, SCREEN_PLAY, SCREEN_WIN, SCREEN_TIMEUP } from './world.js';

export const buttons = [];
const panelCache = new Map();

export function scenePanel(level, variant) {
  const key = `${level.id}:${variant}`;
  if (!panelCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = PANEL.width; c.height = PANEL.height;
    const ctx = c.getContext('2d');
    const active = variant === 'twin' ? new Set(level.diffs.map((d) => d.id)) : new Set();
    level.draw(ctx, active);
    panelCache.set(key, c);
  }
  return panelCache.get(key);
}

export function computeLayout(w, h) {
  const narrow = w < 760;
  const hudH = narrow ? 118 : 72;
  const footH = 64;
  const availH = h - hudH - footH - 24;
  let pw, ph, panels;
  if (narrow) {
    pw = Math.min(w - 24, (availH / 2 - 10) * (PANEL.width / PANEL.height));
    ph = pw * (PANEL.height / PANEL.width);
    const x = (w - pw) / 2;
    panels = [
      { x, y: hudH + 8, w: pw, h: ph },
      { x, y: hudH + 8 + ph + 12, w: pw, h: ph },
    ];
  } else {
    pw = Math.min((w - 60) / 2, availH * (PANEL.width / PANEL.height));
    ph = pw * (PANEL.height / PANEL.width);
    const totalW = pw * 2 + 20;
    const x0 = (w - totalW) / 2;
    const y = hudH + 10 + Math.max(0, (availH - ph) / 2);
    panels = [
      { x: x0, y, w: pw, h: ph },
      { x: x0 + pw + 20, y, w: pw, h: ph },
    ];
  }
  for (const p of panels) p.scale = p.w / PANEL.width;
  return { narrow, hudH, footH, panels };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawButton(ctx, id, x, y, w, h, label, pointer, opts = {}) {
  const hover = pointer && pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h;
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.disabled ? '#55607a' : hover ? PALETTE.accent : (opts.primary ? PALETTE.accentDeep : '#33415e');
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = opts.primary || hover ? '#1d2433' : PALETTE.hudText;
  if (opts.disabled) ctx.fillStyle = '#aeb9cf';
  ctx.font = opts.font || FONT.body;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  if (!opts.disabled) buttons.push({ id, x, y, w, h });
}

function drawStarShape(ctx, x, y, r, filled) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.48;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.accent : 'rgba(255,255,255,0.18)';
  ctx.fill();
  ctx.strokeStyle = filled ? PALETTE.accentDeep : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackground(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#141a2b');
  g.addColorStop(0.55, '#1d2a47');
  g.addColorStop(1, '#27355a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawPanelFrame(ctx, rect, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  roundRect(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 14);
  ctx.fillStyle = '#0e1424'; ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.clip();
  ctx.restore();
  // tag
  ctx.save();
  roundRect(ctx, rect.x + 10, rect.y + 10, 104, 24, 12);
  ctx.fillStyle = 'rgba(20,26,43,0.78)'; ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = FONT.tiny; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + 62, rect.y + 23);
  ctx.restore();
}

function drawMarkers(ctx, world, rect, now) {
  const s = rect.scale;
  for (const d of world.level.diffs) {
    if (!world.found.has(d.id)) continue;
    const x = rect.x + d.x * s, y = rect.y + d.y * s, r = d.r * s;
    ctx.save();
    ctx.strokeStyle = PALETTE.good; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(6,214,160,0.35)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.stroke();
    // check badge
    ctx.fillStyle = PALETTE.good;
    ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0b2e26'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72);
    ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4);
    ctx.lineTo(x + r * 0.72 + 5.5, y - r * 0.72 - 4.5);
    ctx.stroke();
    ctx.restore();
  }
  // transient marks (found pop / wrong X)
  for (const m of world.marks) {
    const x = rect.x + m.x * s, y = rect.y + m.y * s;
    ctx.save();
    if (m.kind === 'wrong') {
      const a = Math.min(1, m.t / 0.35);
      ctx.strokeStyle = `rgba(239,71,111,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
      ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
      ctx.stroke();
    } else {
      const t = 1 - m.t / 0.45;
      ctx.strokeStyle = `rgba(255,183,3,${1 - t})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x, y, 14 + t * 46, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  // hint pulse
  if (world.hintPulse) {
    const x = rect.x + world.hintPulse.x * s, y = rect.y + world.hintPulse.y * s;
    const pulse = 1 + Math.sin(now * 10) * 0.18;
    ctx.save();
    ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 34 * s * pulse + 8, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,183,3,0.4)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y, 34 * s * pulse + 12, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawLens(ctx, world, layout, pointer) {
  if (!pointer || !pointer.inside) return;
  const rect = layout.panels[pointer.panel];
  if (!rect) return;
  const R = 72, zoom = 1.9;
  const lx = pointer.x, ly = pointer.y;
  const img = scenePanel(world.level, pointer.panel === 0 ? 'orig' : 'twin');
  const sx = (pointer.px - R / (rect.scale * zoom));
  const sy = (pointer.py - R / (rect.scale * zoom));
  const sw = (2 * R) / (rect.scale * zoom);
  ctx.save();
  ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sw, lx - R, ly - R, R * 2, R * 2);
  // markers inside the lens, mapped from panel space
  for (const d of world.level.diffs) {
    if (!world.found.has(d.id)) continue;
    const mx = lx + (d.x - pointer.px) * rect.scale * zoom;
    const my = ly + (d.y - pointer.py) * rect.scale * zoom;
    ctx.strokeStyle = PALETTE.good; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mx, my, d.r * rect.scale * zoom, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,26,43,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(lx, ly, R + 3, 0, Math.PI * 2); ctx.stroke();
  // crosshair
  ctx.strokeStyle = 'rgba(255,183,3,0.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(lx - 10, ly); ctx.lineTo(lx + 10, ly);
  ctx.moveTo(lx, ly - 10); ctx.lineTo(lx, ly + 10);
  ctx.stroke();
  ctx.restore();
}

function drawKeyboardCursor(ctx, layout, cursor) {
  if (!cursor || !cursor.visible) return;
  const rect = layout.panels[cursor.panel];
  const x = rect.x + cursor.x * rect.scale, y = rect.y + cursor.y * rect.scale;
  ctx.save();
  ctx.strokeStyle = PALETTE.sky; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 28, y); ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 12, y); ctx.lineTo(x + 28, y);
  ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 12);
  ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 28);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, world, layout, w, pointer, muted) {
  const narrow = layout.narrow;
  ctx.save();
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, 0, w, layout.hudH);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, layout.hudH - 1, w, 1);
  ctx.textBaseline = 'middle';
  if (narrow) {
    // Stacked HUD: name + timer on row one, counter + score on row two,
    // the time bar full width, buttons on the last row.
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '700 26px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(world.level.name, 14, 20);
    ctx.textAlign = 'right';
    ctx.fillStyle = world.timeLeft <= 15 ? PALETTE.coral : PALETTE.hudText;
    ctx.fillText(fmtTime(world.timeLeft), w - 14, 20);
    ctx.textAlign = 'left';
    ctx.font = FONT.small; ctx.fillStyle = PALETTE.accent;
    ctx.fillText(`${world.foundCount} / ${world.level.diffs.length} found · ${world.remaining} to go`, 14, 46);
    ctx.textAlign = 'right'; ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText(`Score ${world.score}${world.combo > 1 ? ` · ×${world.combo}` : ''}`, w - 14, 46);
    const ratio = Math.max(0, world.timeLeft / world.level.time);
    roundRect(ctx, 14, 58, w - 28, 8, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
    roundRect(ctx, 14, 58, (w - 28) * ratio, 8, 4);
    ctx.fillStyle = ratio > 0.35 ? PALETTE.teal : ratio > 0.15 ? PALETTE.accent : PALETTE.coral; ctx.fill();
    ctx.restore();
    const bw = (w - 36) / 4, bh = 38, y = layout.hudH - 46;
    drawButton(ctx, 'map', 12, y, bw, bh, 'Levels', pointer, { font: FONT.small });
    drawButton(ctx, 'hint', 12 + (bw + 4), y, bw, bh, `Hint ×${world.hintsLeft}`, pointer, { font: FONT.small, disabled: world.hintsLeft <= 0 });
    drawButton(ctx, 'pause', 12 + (bw + 4) * 2, y, bw, bh, world.paused ? 'Resume' : 'Pause', pointer, { font: FONT.small });
    drawButton(ctx, 'mute', 12 + (bw + 4) * 3, y, bw, bh, muted ? 'Muted' : 'Sound', pointer, { font: FONT.small });
    return;
  }
  // level name + counter
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = FONT.heading; ctx.textAlign = 'left';
  ctx.fillText(world.level.name, 16, narrow ? 24 : layout.hudH / 2 - 12);
  ctx.font = FONT.body;
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(`${world.foundCount} / ${world.level.diffs.length} found · ${world.remaining} to go`, 16, narrow ? 52 : layout.hudH / 2 + 16);
  // timer + score centre
  const cx = w / 2;
  const ratio = Math.max(0, world.timeLeft / world.level.time);
  ctx.textAlign = 'center';
  ctx.font = FONT.heading;
  ctx.fillStyle = world.timeLeft <= 15 ? PALETTE.coral : PALETTE.hudText;
  ctx.fillText(fmtTime(world.timeLeft), cx, narrow ? 24 : layout.hudH / 2 - 12);
  const barW = narrow ? 150 : 220;
  roundRect(ctx, cx - barW / 2, (narrow ? 44 : layout.hudH / 2 + 8), barW, 9, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
  roundRect(ctx, cx - barW / 2, (narrow ? 44 : layout.hudH / 2 + 8), barW * ratio, 9, 5);
  ctx.fillStyle = ratio > 0.35 ? PALETTE.teal : ratio > 0.15 ? PALETTE.accent : PALETTE.coral; ctx.fill();
  ctx.font = FONT.small; ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText(`Score ${world.score}${world.combo > 1 ? ` · combo ×${world.combo}` : ''}`, cx, narrow ? 68 : layout.hudH / 2 + 30);
  ctx.restore();
  // buttons right
  const bw = narrow ? 86 : 104, bh = 40;
  const y = narrow ? layout.hudH - 48 : (layout.hudH - bh) / 2;
  let x = w - 12 - bw;
  drawButton(ctx, 'mute', x, y, bw, bh, muted ? 'Muted' : 'Sound', pointer, { font: FONT.small }); x -= bw + 8;
  drawButton(ctx, 'pause', x, y, bw, bh, world.paused ? 'Resume' : 'Pause', pointer, { font: FONT.small }); x -= bw + 8;
  drawButton(ctx, 'hint', x, y, bw, bh, `Hint ×${world.hintsLeft}`, pointer, { font: FONT.small, disabled: world.hintsLeft <= 0 }); x -= bw + 8;
  drawButton(ctx, 'map', x, y, bw, bh, 'Levels', pointer, { font: FONT.small });
}

function drawFooter(ctx, world, layout, w, h) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // progress dots
  const total = world.level.diffs.length;
  const dotR = 9, gap = 26;
  const x0 = w / 2 - ((total - 1) * gap) / 2;
  const y = h - layout.footH + 22;
  world.level.diffs.forEach((d, i) => {
    const found = world.found.has(d.id);
    ctx.beginPath(); ctx.arc(x0 + i * gap, y, dotR, 0, Math.PI * 2);
    ctx.fillStyle = found ? PALETTE.good : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = found ? PALETTE.tealDeep : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5; ctx.stroke();
    if (found) {
      ctx.strokeStyle = '#0b2e26'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 + i * gap - 4, y); ctx.lineTo(x0 + i * gap - 1, y + 3.4); ctx.lineTo(x0 + i * gap + 4.4, y - 3.6);
      ctx.stroke();
    }
  });
  ctx.font = FONT.body;
  ctx.fillStyle = world.messageT > 0 ? PALETTE.hudText : PALETTE.hudDim;
  const text = world.messageT > 0 ? world.message : 'Click a difference in either picture — the lens follows your mouse';
  ctx.fillText(text, w / 2, h - 18);
  ctx.restore();
}

function drawPlay(ctx, world, layout, w, h, pointer, cursor, now, muted) {
  drawHud(ctx, world, layout, w, pointer, muted);
  const shakeX = world.shake > 0 ? Math.sin(now * 70) * 5 * world.shake : 0;
  layout.panels.forEach((rect, i) => {
    const r = { ...rect, x: rect.x + shakeX };
    drawPanelFrame(ctx, r, i === 0 ? 'ORIGINAL' : 'THE TWIN');
    ctx.save();
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.clip();
    ctx.drawImage(scenePanel(world.level, i === 0 ? 'orig' : 'twin'), r.x, r.y, r.w, r.h);
    ctx.restore();
    drawMarkers(ctx, world, r, now);
  });
  drawFooter(ctx, world, layout, w, h);
  if (world.screen === SCREEN_PLAY && !world.paused) {
    drawLens(ctx, world, layout, pointer);
    drawKeyboardCursor(ctx, layout, cursor);
  }
  if (world.paused) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,14,26,0.72)'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = PALETTE.hudText; ctx.font = FONT.title;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Paused', w / 2, h / 2 - 60);
    ctx.font = FONT.body; ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText('The clock is stopped. Take a breath.', w / 2, h / 2 - 8);
    ctx.restore();
    drawButton(ctx, 'pause', w / 2 - 90, h / 2 + 24, 180, 48, 'Resume', pointer, { primary: true });
    drawButton(ctx, 'restart', w / 2 - 90, h / 2 + 84, 180, 48, 'Restart level', pointer);
  }
}

function drawTitle(ctx, world, w, h, pointer, now) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // lanterns
  for (const [x, c] of [[w * 0.16, PALETTE.coral], [w * 0.84, PALETTE.teal], [w * 0.5, PALETTE.accent]]) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 44); ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(x, 66 + Math.sin(now * 1.6 + x) * 3, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.85)';
    ctx.beginPath(); ctx.ellipse(x, 66 + Math.sin(now * 1.6 + x) * 3, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.accent;
  ctx.font = FONT.title;
  ctx.fillText('TWIN LANTERNS', w / 2, 128);
  ctx.font = FONT.heading; ctx.fillStyle = PALETTE.hudText;
  ctx.fillText('Spot the Difference', w / 2, 172);
  ctx.font = FONT.body; ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('Two pictures look the same. They are not. Find every difference before the clock runs out.', w / 2, 206);
  ctx.restore();
  // preview panels with two demo markers
  const level = LEVELS[0];
  const pw = Math.min(430, (w - 90) / 2), ph = pw * 0.75;
  const x0 = w / 2 - pw - 10, y = 232;
  [0, 1].forEach((i) => {
    const rect = { x: x0 + i * (pw + 20), y, w: pw, h: ph, scale: pw / PANEL.width };
    drawPanelFrame(ctx, rect, i === 0 ? 'ORIGINAL' : 'THE TWIN');
    ctx.save();
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.clip();
    ctx.drawImage(scenePanel(level, i === 0 ? 'orig' : 'twin'), rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
    for (const d of level.diffs.slice(0, 2)) {
      ctx.save();
      ctx.strokeStyle = PALETTE.good; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(rect.x + d.x * rect.scale, rect.y + d.y * rect.scale, d.r * rect.scale, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  });
  const by = y + ph + 26;
  drawButton(ctx, 'play', w / 2 - 220, by, 200, 54, '▶  Play', pointer, { primary: true });
  drawButton(ctx, 'map', w / 2 + 20, by, 200, 54, 'Level map', pointer);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT.small; ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('Click a difference in either picture · a wrong click costs 5 seconds · H = hint · arrows + Enter work too', w / 2, by + 86);
  ctx.fillText(`6 scenes · 39 differences · ${world.totalStars} / ${world.maxStars} stars earned`, w / 2, by + 112);
  ctx.restore();
}

function drawMap(ctx, world, w, h, pointer) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.hudText; ctx.font = FONT.heading;
  ctx.fillText('Choose a scene', w / 2, 52);
  ctx.font = FONT.small; ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('Finish a scene to unlock the next. Three stars need a clean, quick run.', w / 2, 82);
  ctx.restore();
  const cols = w < 760 ? 2 : 3;
  const rows = Math.ceil(LEVELS.length / cols);
  const cardW = Math.min(320, (w - 80) / cols);
  const availH = h - 110 - 76;
  const cardH = Math.min(cardW * 0.98, (availH - (rows - 1) * 16) / rows);
  const x0 = w / 2 - (cols * cardW + (cols - 1) * 18) / 2;
  const y0 = 110;
  LEVELS.forEach((level, i) => {
    const x = x0 + (i % cols) * (cardW + 18);
    const y = y0 + Math.floor(i / cols) * (cardH + 16);
    const locked = i >= world.unlocked;
    ctx.save();
    roundRect(ctx, x, y, cardW, cardH, 14);
    ctx.fillStyle = '#232f4d'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; ctx.stroke();
    const thumbH = cardH - 84;
    ctx.save();
    roundRect(ctx, x + 10, y + 10, cardW - 20, thumbH, 9); ctx.clip();
    ctx.drawImage(scenePanel(level, 'orig'), x + 10, y + 10, cardW - 20, thumbH);
    if (locked) { ctx.fillStyle = 'rgba(10,14,26,0.62)'; ctx.fillRect(x + 10, y + 10, cardW - 20, thumbH); }
    ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.hudText; ctx.font = FONT.body;
    ctx.fillText(`${i + 1}. ${level.name}`, x + 14, y + cardH - 58);
    ctx.font = FONT.tiny; ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText(locked ? 'Locked — finish the scene before' : `${level.diffs.length} differences · ${Math.floor(level.time / 60)}:${String(level.time % 60).padStart(2, '0')} on the clock`, x + 14, y + cardH - 34);
    for (let s = 0; s < 3; s++) drawStarShape(ctx, x + cardW - 62 + s * 24, y + cardH - 52, 10, world.stars[i] > s);
    ctx.restore();
    if (!locked) buttons.push({ id: `level:${i}`, x, y, w: cardW, h: cardH });
  });
  const by = y0 + rows * (cardH + 16) + 8;
  drawButton(ctx, 'title', w / 2 - 100, by, 200, 46, 'Back', pointer);
}

function drawEndCard(ctx, world, w, h, pointer, won) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,26,0.66)'; ctx.fillRect(0, 0, w, h);
  const cw = Math.min(520, w - 40), ch = 380;
  const x = w / 2 - cw / 2, y = h / 2 - ch / 2;
  roundRect(ctx, x, y, cw, ch, 18);
  ctx.fillStyle = '#232f4d'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? PALETTE.accent : PALETTE.coral;
  ctx.font = FONT.heading;
  ctx.fillText(won ? `${world.level.name} — complete!` : 'Time up!', w / 2, y + 46);
  if (won) {
    for (let s = 0; s < 3; s++) drawStarShape(ctx, w / 2 - 56 + s * 56, y + 104, 26, world.earnedStars > s);
  }
  ctx.font = FONT.body; ctx.fillStyle = PALETTE.hudText;
  const lines = won
    ? [
        `All ${world.level.diffs.length} differences found`,
        `Time bonus +${world.timeBonus} · best combo ×${world.bestCombo}`,
        `Score ${world.score} · wrong clicks ${world.misclicks} · hints used ${world.hintsUsed}`,
      ]
    : [
        `You found ${world.foundCount} of ${world.level.diffs.length} differences`,
        `${world.remaining} still hiding — the lens and hints help`,
        `Score so far ${world.score}`,
      ];
  lines.forEach((line, i) => ctx.fillText(line, w / 2, y + (won ? 156 : 110) + i * 30));
  ctx.restore();
  const by = y + ch - 76;
  if (won && world.levelIndex < LEVELS.length - 1) {
    drawButton(ctx, 'next', w / 2 - 240, by, 150, 48, 'Next scene', pointer, { primary: true });
    drawButton(ctx, 'restart', w / 2 - 75, by, 150, 48, 'Replay', pointer);
    drawButton(ctx, 'map', w / 2 + 90, by, 150, 48, 'Level map', pointer);
  } else if (won) {
    drawButton(ctx, 'restart', w / 2 - 165, by, 150, 48, 'Replay', pointer, { primary: true });
    drawButton(ctx, 'map', w / 2 + 15, by, 150, 48, 'Level map', pointer);
  } else {
    drawButton(ctx, 'restart', w / 2 - 165, by, 150, 48, 'Try again', pointer, { primary: true });
    drawButton(ctx, 'map', w / 2 + 15, by, 150, 48, 'Level map', pointer);
  }
}

export function render(ctx, world, w, h, pointer, cursor, now, muted) {
  buttons.length = 0;
  drawBackground(ctx, w, h);
  const layout = computeLayout(w, h);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world, w, h, pointer, now);
  else if (world.screen === SCREEN_MAP) drawMap(ctx, world, w, h, pointer);
  else {
    drawPlay(ctx, world, layout, w, h, pointer, cursor, now, muted);
    if (world.screen === SCREEN_WIN) drawEndCard(ctx, world, w, h, pointer, true);
    if (world.screen === SCREEN_TIMEUP) drawEndCard(ctx, world, w, h, pointer, false);
  }
  return layout;
}
