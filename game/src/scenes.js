// The six illustrated scenes. Every picture is drawn with canvas paths in an
// 800x600 panel space; nothing is loaded from disk or network. A scene draws
// itself twice: once plain (left panel) and once with its difference ids in
// `active` (right panel). Each difference also carries the panel-space circle
// used for hit-testing and for the found marker, so what the player sees and
// what the game accepts can never drift apart.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 800, 600);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 30 * s, y + 4 * s, 20 * s, 0, Math.PI * 2);
  ctx.arc(x - 30 * s, y + 6 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
}

function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function pine(ctx, x, y, h, color, trunk = '#6b4a2f') {
  rect(ctx, x - 6, y - 18, 12, 20, trunk);
  poly(ctx, [[x - h * 0.34, y - 14], [x + h * 0.34, y - 14], [x, y - h * 0.55]], color);
  poly(ctx, [[x - h * 0.27, y - h * 0.38], [x + h * 0.27, y - h * 0.38], [x, y - h * 0.78]], color);
  poly(ctx, [[x - h * 0.19, y - h * 0.62], [x + h * 0.19, y - h * 0.62], [x, y - h]], color);
}

function house(ctx, x, y, w, h, wall, roof) {
  rect(ctx, x, y, w, h, wall);
  poly(ctx, [[x - 10, y], [x + w + 10, y], [x + w / 2, y - h * 0.55]], roof);
}

// ---------------------------------------------------------------- Harbor Dawn
function drawHarbor(ctx, active) {
  sky(ctx, [[0, '#7ec8e3'], [0.45, '#f9c784'], [0.72, '#fcb69f'], [1, '#f7a072']]);
  const sunR = active.has('sun-size') ? 30 : 46;
  circle(ctx, 620, 120, sunR + 16, 'rgba(255,214,120,0.45)');
  circle(ctx, 620, 120, sunR, '#ffd166');
  cloud(ctx, 150, 90, 1.1, 'rgba(255,255,255,0.85)');
  cloud(ctx, 430, 60, 0.8, 'rgba(255,255,255,0.7)');
  cloud(ctx, 720, 200, 0.9, 'rgba(255,255,255,0.6)');
  bird(ctx, 180, 150, 1, '#33526b'); bird(ctx, 220, 130, 0.8, '#33526b'); bird(ctx, 150, 180, 0.7, '#33526b');
  if (active.has('birds')) { bird(ctx, 258, 92, 0.9, '#33526b'); bird(ctx, 300, 72, 0.75, '#33526b'); }
  // distant headland + sea
  poly(ctx, [[0, 380], [260, 330], [520, 380], [800, 350], [800, 420], [0, 420]], '#5b8a72');
  rect(ctx, 0, 400, 800, 200, '#2a9d8f');
  rect(ctx, 0, 400, 800, 26, '#48b8a8');
  const r = rng(7);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = r() * 760 + 10, y = 440 + r() * 140;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + r() * 30, y); ctx.stroke();
  }
  ellipse(ctx, 620, 470, 60, 10, 'rgba(255,209,102,0.55)');
  ellipse(ctx, 620, 510, 44, 8, 'rgba(255,209,102,0.4)');
  // lighthouse
  poly(ctx, [[88, 420], [152, 420], [142, 210], [98, 210]], '#fdf6e3');
  rect(ctx, 96, 250, 48, 26, '#ef476f');
  if (!active.has('stripe')) rect(ctx, 99, 300, 42, 26, '#ef476f');
  rect(ctx, 102, 350, 36, 26, '#ef476f');
  rect(ctx, 92, 188, 56, 24, '#2b3550');
  rect(ctx, 108, 192, 24, 16, '#ffe66d');
  poly(ctx, [[86, 188], [154, 188], [120, 158]], '#ef476f');
  rect(ctx, 112, 392, 16, 28, '#2b3550');
  // pier + crates
  rect(ctx, 0, 452, 240, 14, '#8a5a3b');
  for (let i = 0; i < 5; i++) rect(ctx, 16 + i * 52, 466, 10, 40, '#6f4527');
  rect(ctx, 30, 420, 34, 32, '#c98a4b'); rect(ctx, 70, 428, 28, 24, '#b5773a');
  // sailboat
  poly(ctx, [[320, 470], [452, 470], [428, 502], [344, 502]], '#8a5a3b');
  rect(ctx, 382, 372, 6, 100, '#5d3d24');
  poly(ctx, [[392, 376], [392, 462], [448, 462]], active.has('sail-color') ? '#ef476f' : '#fdf6e3');
  poly(ctx, [[378, 386], [378, 462], [334, 462]], '#ffd166');
  circle(ctx, 386, 486, 5, '#fdf6e3'); circle(ctx, 404, 486, 5, '#fdf6e3');
  // buoy
  if (!active.has('buoy')) {
    poly(ctx, [[544, 516], [576, 516], [568, 488], [552, 488]], '#ef476f');
    rect(ctx, 556, 474, 8, 16, '#2b3550');
    circle(ctx, 560, 470, 6, '#ffe66d');
  }
  // shore houses
  house(ctx, 640, 330, 70, 52, '#fdf6e3', '#ef476f');
  house(ctx, 722, 344, 56, 40, '#ffe8c9', '#2a9d8f');
  rect(ctx, 664, 348, 16, 18, '#ffd166'); rect(ctx, 738, 356, 14, 16, '#ffd166');
}

// --------------------------------------------------------------- Market Street
function drawMarket(ctx, active) {
  sky(ctx, [[0, '#aee3f5'], [0.6, '#e8f7ff'], [1, '#fff3d6']]);
  circle(ctx, 90, 80, 34, '#ffd166');
  cloud(ctx, 300, 70, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 640, 90, 1.1, 'rgba(255,255,255,0.85)');
  // back buildings
  rect(ctx, 0, 180, 150, 260, '#f4a261'); rect(ctx, 150, 140, 170, 300, '#e76f51');
  rect(ctx, 320, 200, 180, 240, '#f4d35e'); rect(ctx, 500, 150, 160, 290, '#ee964b');
  rect(ctx, 660, 190, 140, 250, '#f4a261');
  for (const [x, y] of [[30, 220], [90, 220], [190, 190], [260, 190], [190, 260], [360, 240], [430, 240], [540, 200], [600, 200], [700, 230]]) {
    rect(ctx, x, y, 34, 44, '#7fb3c8');
  }
  // the lit window that goes dark
  rect(ctx, 505, 225, 34, 44, active.has('window') ? '#7fb3c8' : '#ffe66d');
  // shop front + awning
  rect(ctx, 60, 330, 240, 130, '#fdf6e3');
  const awnA = active.has('awning') ? '#4361ee' : '#ef476f';
  for (let i = 0; i < 6; i++) poly(ctx, [[52 + i * 42, 330], [94 + i * 42, 330], [86 + i * 42, 366], [60 + i * 42, 366]], i % 2 ? '#fdf6e3' : awnA);
  rect(ctx, 84, 386, 70, 74, '#8a5a3b');
  rect(ctx, 176, 386, 96, 52, '#bfe8f5');
  // hanging sign: star becomes a moon
  rect(ctx, 196, 118, 6, 34, '#5d3d24');
  circle(ctx, 199, 172, 30, '#2b3550');
  if (active.has('sign')) {
    circle(ctx, 199, 172, 17, '#ffe66d');
    circle(ctx, 208, 166, 14, '#2b3550');
  } else star(ctx, 199, 172, 18, '#ffe66d');
  // lantern string
  ctx.strokeStyle = '#5d3d24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(330, 90); ctx.quadraticCurveTo(480, 150, 640, 96); ctx.stroke();
  const lanterns = [[368, 112, '#ef476f'], [430, 126, '#ffd166'], [492, 130, '#2a9d8f'], [554, 122, '#fb8500'], [608, 106, '#4361ee']];
  lanterns.forEach(([x, y, c], i) => {
    if (i === 2 && active.has('lantern')) return;
    ellipse(ctx, x, y, 13, 16, c); rect(ctx, x - 6, y - 20, 12, 5, '#2b3550');
  });
  // fruit stall
  rect(ctx, 360, 420, 150, 16, '#8a5a3b');
  rect(ctx, 372, 436, 12, 44, '#6f4527'); rect(ctx, 486, 436, 12, 44, '#6f4527');
  for (let i = 0; i < 5; i++) circle(ctx, 384 + i * 24, 410, 11, '#ef476f');
  for (let i = 0; i < 4; i++) circle(ctx, 396 + i * 24, 394, 10, '#fb8500');
  // barrels
  const barrel = (x, y) => { rect(ctx, x, y, 34, 46, '#a9713f'); rect(ctx, x, y + 8, 34, 5, '#7c4f27'); rect(ctx, x, y + 32, 34, 5, '#7c4f27'); };
  barrel(688, 500); barrel(730, 500);
  if (!active.has('barrels')) barrel(709, 458);
  // cat on a crate (it moves)
  rect(ctx, 596, 486, 56, 44, '#c98a4b'); rect(ctx, 666, 486, 56, 44, '#b5773a');
  const catX = active.has('cat') ? 694 : 624;
  ellipse(ctx, catX, 472, 20, 13, '#3d405b');
  circle(ctx, catX + 16, 458, 10, '#3d405b');
  poly(ctx, [[catX + 8, 452], [catX + 12, 442], [catX + 16, 452]], '#3d405b');
  poly(ctx, [[catX + 18, 452], [catX + 23, 442], [catX + 26, 452]], '#3d405b');
  ctx.strokeStyle = '#3d405b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(catX - 18, 470); ctx.quadraticCurveTo(catX - 32, 452, catX - 26, 438); ctx.stroke();
  // street
  rect(ctx, 0, 460, 800, 140, '#d9c7a7');
  rect(ctx, 0, 460, 800, 12, '#c4ad84');
  const r = rng(11);
  ctx.fillStyle = 'rgba(140,115,80,0.35)';
  for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(r() * 800, 490 + r() * 100, 16 + r() * 16, 6, 0, 0, Math.PI * 2); ctx.fill(); }
}

// ----------------------------------------------------------------- Forest Camp
function drawForest(ctx, active) {
  sky(ctx, [[0, '#274156'], [0.5, '#3f6d7a'], [1, '#7fb069']]);
  circle(ctx, 700, 84, 30, '#fdf6e3');
  circle(ctx, 686, 76, 26, '#274156');
  const r = rng(23);
  for (let i = 0; i < 40; i++) circle(ctx, r() * 800, r() * 220, 1.6, 'rgba(255,255,255,0.8)');
  poly(ctx, [[0, 330], [200, 270], [420, 330], [640, 280], [800, 330], [800, 600], [0, 600]], '#2d5a3d');
  rect(ctx, 0, 430, 800, 170, '#386641');
  pine(ctx, 70, 450, 240, '#1b4332'); pine(ctx, 150, 470, 190, '#24513a');
  pine(ctx, 740, 460, 260, '#1b4332'); pine(ctx, 660, 440, 170, '#24513a');
  pine(ctx, 330, 420, 150, '#2d6a4f'); pine(ctx, 540, 415, 130, '#2d6a4f');
  // apple tree
  rect(ctx, 694, 330, 14, 90, '#6b4a2f');
  circle(ctx, 701, 300, 58, '#2d6a4f'); circle(ctx, 660, 326, 38, '#35805a'); circle(ctx, 742, 326, 38, '#35805a');
  const apples = [[676, 286], [706, 268], [728, 300], [690, 322]];
  apples.forEach(([x, y], i) => { if (i < 2 && active.has('apples')) return; circle(ctx, x, y, 8, '#ef476f'); });
  // owl on a branch
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(560, 210); ctx.lineTo(680, 196); ctx.stroke();
  ellipse(ctx, 640, 176, 20, 26, '#8a5a3b');
  circle(ctx, 640, 152, 16, '#a9713f');
  if (active.has('owl')) {
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(628, 152); ctx.lineTo(636, 152); ctx.moveTo(644, 152); ctx.lineTo(652, 152); ctx.stroke();
  } else { circle(ctx, 632, 152, 4, '#1d2433'); circle(ctx, 648, 152, 4, '#1d2433'); }
  poly(ctx, [[636, 160], [644, 160], [640, 166]], '#fb8500');
  // tent
  const tent = active.has('tent') ? '#7b5ea7' : '#fb8500';
  poly(ctx, [[150, 500], [260, 386], [370, 500]], tent);
  poly(ctx, [[226, 500], [260, 430], [294, 500]], '#5d3d24');
  poly(ctx, [[260, 386], [370, 500], [330, 500]], 'rgba(0,0,0,0.12)');
  ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(260, 386); ctx.lineTo(150, 500); ctx.moveTo(260, 386); ctx.lineTo(370, 500); ctx.stroke();
  // campfire
  ellipse(ctx, 470, 524, 52, 14, '#5d4a33');
  rect(ctx, 440, 512, 60, 9, '#6b4a2f'); rect(ctx, 446, 502, 48, 8, '#7c5533');
  poly(ctx, [[452, 506], [470, 462], [488, 506]], '#fb8500');
  poly(ctx, [[460, 506], [470, 478], [480, 506]], '#ffd166');
  circle(ctx, 470, 440, 5, 'rgba(255,214,120,0.8)'); circle(ctx, 458, 424, 4, 'rgba(255,214,120,0.6)');
  // backpack
  if (!active.has('backpack')) {
    rect(ctx, 548, 496, 34, 42, '#ef476f');
    rect(ctx, 556, 508, 18, 16, '#c9184a');
    ctx.strokeStyle = '#c9184a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(565, 496, 10, Math.PI, 0); ctx.stroke();
  }
  // mushrooms
  const mushroom = (x, y, s) => { rect(ctx, x - 3 * s, y, 6 * s, 10 * s, '#fdf6e3'); poly(ctx, [[x - 11 * s, y], [x + 11 * s, y], [x, y - 11 * s]], '#ef476f'); };
  mushroom(108, 528, 1.2); mushroom(136, 536, 0.9);
  if (!active.has('mushrooms')) mushroom(122, 518, 0.8);
  // fireflies
  const flies = [[330, 300], [380, 260], [420, 320], [300, 350], [500, 280], [560, 330]];
  flies.forEach(([x, y]) => circle(ctx, x, y, 4, '#ffe66d'));
  if (active.has('fireflies')) [[350, 238], [366, 262], [338, 266], [382, 240]].forEach(([x, y]) => circle(ctx, x, y, 4, '#ffe66d'));
  // grass tufts
  ctx.strokeStyle = '#57a773'; ctx.lineWidth = 3;
  const g = rng(31);
  for (let i = 0; i < 30; i++) { const x = g() * 800, y = 470 + g() * 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 12); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 14); ctx.stroke(); }
}

// ------------------------------------------------------------ Night Observatory
function drawObservatory(ctx, active) {
  sky(ctx, [[0, '#0b1026'], [0.55, '#1b2a4a'], [1, '#2c4a73']]);
  const r = rng(41);
  for (let i = 0; i < 110; i++) circle(ctx, r() * 800, r() * 420, r() * 1.8 + 0.6, 'rgba(255,255,255,0.9)');
  // constellation (one star vanishes)
  const cons = [[90, 130], [150, 96], [205, 118], [258, 84], [310, 120]];
  ctx.strokeStyle = 'rgba(168,218,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  cons.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();
  cons.forEach(([x, y], i) => { if (i === 2 && active.has('constellation')) return; star(ctx, x, y, 7, '#a8daff'); });
  // comet
  if (!active.has('comet')) {
    circle(ctx, 432, 78, 7, '#fdf6e3');
    ctx.strokeStyle = 'rgba(168,218,255,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(438, 74); ctx.lineTo(492, 44); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(438, 82); ctx.lineTo(484, 60); ctx.stroke();
  }
  // ringed planet
  circle(ctx, 522, 152, 24, '#f4a261');
  circle(ctx, 514, 144, 6, '#e76f51'); circle(ctx, 532, 160, 4, '#e76f51');
  if (!active.has('ring')) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(522, 152, 44, 12, -0.25, 0, Math.PI * 2); ctx.stroke();
  }
  // moon: full becomes crescent
  circle(ctx, 652, 108, 34, '#fdf6e3');
  if (active.has('moon')) circle(ctx, 668, 98, 28, '#131c38');
  else { circle(ctx, 640, 98, 6, '#e3d9c2'); circle(ctx, 662, 120, 4, '#e3d9c2'); }
  // hills
  poly(ctx, [[0, 470], [220, 420], [460, 470], [660, 430], [800, 470], [800, 600], [0, 600]], '#16263f');
  rect(ctx, 0, 500, 800, 100, '#1d3352');
  // observatory
  rect(ctx, 120, 380, 170, 130, '#3d5a80');
  ctx.fillStyle = '#98c1d9';
  ctx.beginPath(); ctx.arc(205, 382, 88, Math.PI, 0); ctx.fill();
  rect(ctx, 196, 296, 18, 40, '#293241');
  // telescope swings the other way
  ctx.save();
  ctx.translate(205, 330);
  ctx.rotate(active.has('telescope') ? -0.9 : 0.55);
  rect(ctx, -8, -78, 16, 84, '#ee6c4d');
  rect(ctx, -12, -88, 24, 14, '#293241');
  ctx.restore();
  rect(ctx, 196, 452, 20, 58, '#293241');
  rect(ctx, 140, 406, 26, 30, '#ffe66d');
  rect(ctx, 244, 406, 26, 30, active.has('window') ? '#293241' : '#ffe66d');
  // rocket on its pad
  rect(ctx, 648, 512, 90, 10, '#293241');
  poly(ctx, [[680, 512], [692, 430], [704, 512]], '#fdf6e3');
  poly(ctx, [[692, 430], [680, 512], [692, 512]], '#e8e3d5');
  circle(ctx, 692, 466, 7, '#4361ee');
  const fin = active.has('fin') ? '#fb8500' : '#2a9d8f';
  poly(ctx, [[680, 512], [664, 530], [680, 530]], fin);
  poly(ctx, [[704, 512], [720, 530], [704, 530]], fin);
  // path + fence
  poly(ctx, [[330, 600], [420, 600], [392, 510], [360, 510]], '#2c4a73');
  ctx.strokeStyle = '#98c1d9'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) { const x = 470 + i * 26; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x, 492); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(464, 506); ctx.lineTo(606, 506); ctx.stroke();
  pine(ctx, 70, 540, 150, '#0f2c22'); pine(ctx, 760, 545, 170, '#0f2c22');
}

// ----------------------------------------------------------------- Desert Oasis
function drawOasis(ctx, active) {
  sky(ctx, [[0, '#f7b267'], [0.5, '#f4845f'], [1, '#f27059']]);
  const sunY = active.has('sun') ? 176 : 138;
  circle(ctx, 400, sunY, 52, 'rgba(255,220,150,0.4)');
  circle(ctx, 400, sunY, 38, '#ffd166');
  cloud(ctx, 140, 90, 0.9, 'rgba(255,235,220,0.8)');
  cloud(ctx, 660, 70, 0.8, 'rgba(255,235,220,0.7)');
  bird(ctx, 580, 150, 0.9, '#7a3b2e'); bird(ctx, 620, 130, 0.7, '#7a3b2e');
  // dunes
  poly(ctx, [[0, 360], [240, 300], [480, 360], [800, 320], [800, 600], [0, 600]], '#e9c46a');
  poly(ctx, [[0, 450], [300, 400], [560, 450], [800, 420], [800, 600], [0, 600]], '#e0aa4e');
  // flag on the far dune
  if (!active.has('flag')) {
    rect(ctx, 518, 268, 5, 44, '#5d3d24');
    poly(ctx, [[523, 268], [552, 276], [523, 286]], '#2a9d8f');
  }
  // palm (fronds thin out)
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(150, 470); ctx.quadraticCurveTo(140, 360, 168, 280); ctx.stroke();
  const fronds = [[168, 280, 96, 226], [168, 280, 130, 206], [168, 280, 196, 200], [168, 280, 240, 228], [168, 280, 252, 264], [168, 280, 104, 262]];
  ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 8;
  fronds.forEach(([x1, y1, x2, y2], i) => {
    if (active.has('fronds') && (i === 1 || i === 4)) return;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 22, x2, y2); ctx.stroke();
  });
  circle(ctx, 160, 292, 9, '#6b4a2f'); circle(ctx, 178, 294, 8, '#6b4a2f');
  // pond + sun reflection
  ellipse(ctx, 400, 508, 150, 42, '#48b8a8');
  ellipse(ctx, 400, 502, 130, 32, '#6fd3c5');
  if (!active.has('reflection')) {
    ellipse(ctx, 400, 498, 46, 7, 'rgba(255,209,102,0.85)');
    ellipse(ctx, 400, 516, 32, 5, 'rgba(255,209,102,0.6)');
  }
  ellipse(ctx, 330, 512, 26, 5, 'rgba(255,255,255,0.5)');
  // clay pots (one is taken away)
  const pot = (x, y, s, c) => { poly(ctx, [[x - 13 * s, y], [x + 13 * s, y], [x + 8 * s, y - 24 * s], [x - 8 * s, y - 24 * s]], c); rect(ctx, x - 9 * s, y - 30 * s, 18 * s, 7 * s, c); };
  pot(232, 532, 1, '#c1443c'); pot(262, 536, 0.8, '#a9713f');
  if (!active.has('pots')) pot(246, 508, 0.65, '#e07a5f');
  // tent
  poly(ctx, [[60, 540], [120, 470], [180, 540]], '#fdf6e3');
  poly(ctx, [[102, 540], [120, 502], [138, 540]], '#7a3b2e');
  // camel with a saddle that changes colour
  ellipse(ctx, 624, 446, 52, 26, '#c98a4b');
  circle(ctx, 600, 424, 16, '#c98a4b'); circle(ctx, 644, 424, 16, '#c98a4b');
  rect(ctx, 606, 424, 40, 16, active.has('saddle') ? '#4361ee' : '#ef476f');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(664, 436); ctx.quadraticCurveTo(692, 404, 690, 380); ctx.stroke();
  ellipse(ctx, 694, 374, 14, 9, '#c98a4b');
  ctx.lineWidth = 9;
  for (const x of [592, 612, 640, 658]) { ctx.beginPath(); ctx.moveTo(x, 464); ctx.lineTo(x, 502); ctx.stroke(); }
  circle(ctx, 698, 372, 2.6, '#2b2118');
  // cactus with a flower that changes colour
  rect(ctx, 724, 440, 16, 74, '#2d6a4f');
  rect(ctx, 706, 462, 10, 26, '#2d6a4f'); rect(ctx, 748, 456, 10, 30, '#2d6a4f');
  circle(ctx, 732, 432, 9, active.has('flower') ? '#ffd166' : '#ef476f');
  circle(ctx, 732, 432, 4, '#fdf6e3');
  // rocks + grass
  ellipse(ctx, 300, 560, 26, 10, '#b08968'); ellipse(ctx, 540, 556, 32, 12, '#b08968');
  ctx.strokeStyle = '#57a773'; ctx.lineWidth = 3;
  for (const x of [268, 530, 560, 216]) { ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x - 5, 524); ctx.moveTo(x, 540); ctx.lineTo(x + 5, 522); ctx.stroke(); }
}

// ----------------------------------------------------------------- Snow Village
function drawSnow(ctx, active) {
  sky(ctx, [[0, '#35507a'], [0.55, '#6d8ea0'], [1, '#b8d4e3']]);
  circle(ctx, 110, 84, 26, '#fdf6e3');
  const r = rng(53);
  for (let i = 0; i < 90; i++) circle(ctx, r() * 800, r() * 560, 2.4, 'rgba(255,255,255,0.9)');
  poly(ctx, [[0, 420], [260, 380], [520, 420], [800, 390], [800, 600], [0, 600]], '#eef6fb');
  rect(ctx, 0, 480, 800, 120, '#ffffff');
  // house 1 with chimney smoke (puffs thin out)
  house(ctx, 120, 320, 130, 110, '#8a5a3b', '#5d3d24');
  rect(ctx, 170, 262, 22, 40, '#7c5533');
  const puffs = [[181, 244, 13], [192, 222, 17], [206, 198, 21]];
  puffs.forEach(([x, y, rad], i) => { if (active.has('smoke') && i > 0) return; circle(ctx, x, y, rad, 'rgba(255,255,255,0.85)'); });
  rect(ctx, 140, 348, 30, 34, '#ffe66d'); rect(ctx, 206, 348, 30, 34, '#ffe66d');
  rect(ctx, 172, 376, 28, 54, '#5d3d24');
  poly(ctx, [[110, 322], [260, 322], [185, 262]], 'rgba(255,255,255,0.85)');
  // house 2 with a wreath on the door
  house(ctx, 470, 340, 120, 100, '#a9713f', '#7c2d3e');
  rect(ctx, 492, 368, 28, 32, '#ffe66d'); rect(ctx, 542, 368, 28, 32, '#ffe66d');
  rect(ctx, 518, 392, 26, 48, '#5d3d24');
  if (!active.has('wreath')) {
    ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(531, 408, 11, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, 531, 398, 4, '#ef476f');
  }
  // house 3 with icicles (some melt away)
  house(ctx, 620, 300, 120, 110, '#7c5533', '#35507a');
  rect(ctx, 642, 330, 28, 32, '#ffe66d'); rect(ctx, 692, 330, 28, 32, '#ffe66d');
  const icicles = [632, 656, 680, 704];
  icicles.forEach((x, i) => { if (active.has('icicles') && i % 2 === 1) return; poly(ctx, [[x, 304], [x + 9, 304], [x + 4, 326]], '#dff3ff'); });
  // lamp post (the light goes out)
  rect(ctx, 84, 420, 8, 90, '#2b3550');
  if (!active.has('lamp')) circle(ctx, 88, 408, 26, 'rgba(255,214,120,0.4)');
  circle(ctx, 88, 408, 11, active.has('lamp') ? '#9fb3c8' : '#ffe66d');
  poly(ctx, [[74, 400], [102, 400], [88, 386]], '#2b3550');
  // snowman with a scarf that changes colour
  circle(ctx, 400, 520, 34, '#ffffff'); circle(ctx, 400, 478, 24, '#ffffff'); circle(ctx, 400, 446, 17, '#ffffff');
  circle(ctx, 394, 442, 2.6, '#1d2433'); circle(ctx, 406, 442, 2.6, '#1d2433');
  poly(ctx, [[400, 446], [414, 449], [400, 452]], '#fb8500');
  rect(ctx, 382, 458, 36, 10, active.has('scarf') ? '#2a9d8f' : '#ef476f');
  rect(ctx, 408, 466, 10, 22, active.has('scarf') ? '#2a9d8f' : '#ef476f');
  circle(ctx, 400, 482, 3, '#1d2433'); circle(ctx, 400, 494, 3, '#1d2433');
  // big pine with a star on top
  pine(ctx, 660, 540, 250, '#1b4332');
  if (!active.has('star')) star(ctx, 660, 282, 15, '#ffd166');
  circle(ctx, 640, 380, 6, '#ef476f'); circle(ctx, 682, 420, 6, '#ffd166'); circle(ctx, 652, 460, 6, '#4361ee');
  pine(ctx, 330, 520, 150, '#24513a');
  // sled (it slides over)
  const sledX = active.has('sled') ? 330 : 278;
  rect(ctx, sledX, 528, 52, 8, '#ef476f');
  rect(ctx, sledX + 4, 540, 46, 5, '#8a5a3b');
  rect(ctx, sledX + 8, 536, 5, 6, '#5d3d24'); rect(ctx, sledX + 40, 536, 5, 6, '#5d3d24');
  // footprints in the snow
  if (!active.has('footprints')) {
    ctx.fillStyle = 'rgba(160,190,215,0.8)';
    [[452, 552], [472, 562], [492, 552], [512, 562]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill(); });
  }
  // fence
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) { const x = 150 + i * 28; ctx.beginPath(); ctx.moveTo(x, 512); ctx.lineTo(x, 484); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(144, 498); ctx.lineTo(270, 498); ctx.stroke();
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', tagline: 'Fishing boats and first light', time: 150, draw: drawHarbor,
    diffs: [
      { id: 'sun-size', x: 620, y: 120, r: 58, label: 'the sun shrank' },
      { id: 'birds', x: 278, y: 82, r: 48, label: 'two extra birds' },
      { id: 'stripe', x: 120, y: 313, r: 40, label: 'a lighthouse stripe is gone' },
      { id: 'sail-color', x: 418, y: 418, r: 52, label: 'the sail changed colour' },
      { id: 'buoy', x: 560, y: 496, r: 40, label: 'the buoy vanished' },
    ],
  },
  {
    id: 'market', name: 'Market Street', tagline: 'Lanterns, fruit and one sneaky cat', time: 170, draw: drawMarket,
    diffs: [
      { id: 'sign', x: 199, y: 172, r: 40, label: 'the sign shows a moon now' },
      { id: 'awning', x: 178, y: 348, r: 110, label: 'the awning changed colour' },
      { id: 'lantern', x: 492, y: 130, r: 36, label: 'a lantern is missing' },
      { id: 'window', x: 522, y: 247, r: 36, label: 'a window went dark' },
      { id: 'barrels', x: 726, y: 482, r: 44, label: 'a barrel is gone' },
      { id: 'cat', x: 659, y: 462, r: 56, label: 'the cat moved crates' },
    ],
  },
  {
    id: 'forest', name: 'Forest Camp', tagline: 'Dusk, fireflies and a sleepy owl', time: 180, draw: drawForest,
    diffs: [
      { id: 'owl', x: 640, y: 156, r: 34, label: 'the owl fell asleep' },
      { id: 'fireflies', x: 360, y: 252, r: 44, label: 'more fireflies gathered' },
      { id: 'tent', x: 260, y: 448, r: 92, label: 'the tent changed colour' },
      { id: 'apples', x: 701, y: 296, r: 44, label: 'two apples are gone' },
      { id: 'mushrooms', x: 122, y: 524, r: 36, label: 'a mushroom is missing' },
      { id: 'backpack', x: 565, y: 516, r: 36, label: 'the backpack vanished' },
    ],
  },
  {
    id: 'observatory', name: 'Night Observatory', tagline: 'Stars, a comet and a rocket', time: 200, draw: drawObservatory,
    diffs: [
      { id: 'constellation', x: 205, y: 118, r: 32, label: 'a constellation star is gone' },
      { id: 'comet', x: 456, y: 66, r: 44, label: 'the comet vanished' },
      { id: 'ring', x: 522, y: 152, r: 46, label: 'the planet lost its ring' },
      { id: 'moon', x: 652, y: 108, r: 44, label: 'the moon turned crescent' },
      { id: 'telescope', x: 205, y: 306, r: 80, label: 'the telescope swung round' },
      { id: 'window', x: 257, y: 421, r: 32, label: 'a window went dark' },
      { id: 'fin', x: 692, y: 516, r: 40, label: 'the rocket fins changed colour' },
    ],
  },
  {
    id: 'oasis', name: 'Desert Oasis', tagline: 'A camel rests by the pond', time: 210, draw: drawOasis,
    diffs: [
      { id: 'sun', x: 400, y: 157, r: 58, label: 'the sun sank lower' },
      { id: 'flag', x: 534, y: 282, r: 36, label: 'the dune flag is gone' },
      { id: 'fronds', x: 168, y: 238, r: 90, label: 'the palm lost two fronds' },
      { id: 'saddle', x: 626, y: 428, r: 44, label: 'the saddle changed colour' },
      { id: 'reflection', x: 400, y: 505, r: 52, label: 'the sun reflection is gone' },
      { id: 'pots', x: 246, y: 502, r: 36, label: 'a clay pot is missing' },
      { id: 'flower', x: 732, y: 432, r: 32, label: 'the cactus flower changed colour' },
    ],
  },
  {
    id: 'snow', name: 'Snow Village', tagline: 'Eight quiet changes in the snow', time: 240, draw: drawSnow,
    diffs: [
      { id: 'smoke', x: 196, y: 214, r: 44, label: 'the chimney smoke thinned' },
      { id: 'star', x: 660, y: 282, r: 34, label: 'the tree star is gone' },
      { id: 'icicles', x: 668, y: 314, r: 42, label: 'two icicles melted' },
      { id: 'lamp', x: 88, y: 408, r: 36, label: 'the lamp went out' },
      { id: 'wreath', x: 531, y: 408, r: 32, label: 'the door wreath is gone' },
      { id: 'scarf', x: 400, y: 466, r: 38, label: 'the scarf changed colour' },
      { id: 'sled', x: 322, y: 534, r: 52, label: 'the sled slid over' },
      { id: 'footprints', x: 482, y: 557, r: 42, label: 'the footprints vanished' },
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
