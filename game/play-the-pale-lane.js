// THE PALE LANE — glasshouse-noon stealth. You are a white fox stealing
// the $840 Moon Pear. Pale mint shade is safe; saturated red cones are
// gardeners' eyes. WAIT moves the shade and costs par pace; dashing or a
// mirror flash hands Marta Vane a real +85%. No free safe move.

import { TOTALS, LEVELS, COVER_KINDS } from './campaign-glasshouses.js';
import { COVER_GUARDS, GUARD_KINDS, stepGuard } from './guard-kinds-and-timers.js';
import { laneAt, lanePolygon, inPaleShade, sunlightAt } from './pale-shade-lane.js';
import { NEXT_MOVE, TRICKS, WAIT_COST_PER_SECOND } from './priced-wait-and-tricks.js';
import { suspicionRate, isNearMiss, gradeFor } from './suspicion-and-recovery.js';
import { sound } from './synthesized-audio.js';

const cv = document.getElementById('game');
const g = cv.getContext('2d');
const FIELD = { x: 8, y: 50, w: 726, h: 462 };
const RAIL = { x: 742, w: 274 };
const PEAR = { x: 632, y: 156, value: 840 };
const EXIT = { x: 638, y: 452, w: 80, h: 46 };
const LEVEL_NO = 109; // 41% through the campaign on the cover

const state = {
  phase: 0.42, time: 38, suspicion: 78, peak: 78, wary: true,
  fox: { x: 168, y: 448, face: 1 }, pearTaken: false, won: false,
  guards: COVER_GUARDS.map((d) => ({ ...d, path: d.path.map((p) => [...p]) })),
  ghost: null, mirrorAt: null, spent: 0, shot: null, headline: null,
  nearMiss: 'NEAR MISS — pale shade saved you · watch is WARY',
};
const keys = new Set();

function rr(x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function pill(x, y, text, fill = '#fffdf4', ink = '#20301f', size = 13, align = 'center') {
  g.font = `700 ${size}px Georgia, serif`;
  const w = g.measureText(text).width + 18;
  const px = align === 'center' ? x - w / 2 : x;
  rr(px, y - size - 4, w, size + 11, 9);
  g.fillStyle = fill; g.fill();
  g.strokeStyle = '#20301f55'; g.lineWidth = 1; g.stroke();
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, px + w / 2, y - size / 2 + 2);
  return w;
}
function text(str, x, y, size, color, weight = 700, align = 'left') {
  g.font = `${weight} ${size}px Georgia, serif`;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

// ---------- scene pieces ----------
function drawFloor() {
  g.save();
  rr(FIELD.x, FIELD.y, FIELD.w, FIELD.h, 6); g.clip();
  g.fillStyle = '#f6e7c3'; g.fillRect(FIELD.x, FIELD.y, FIELD.w, FIELD.h);
  g.strokeStyle = '#e3cd9c'; g.lineWidth = 2;
  for (let x = FIELD.x; x < FIELD.x + FIELD.w; x += 54) {
    g.beginPath(); g.moveTo(x, FIELD.y); g.lineTo(x, FIELD.y + FIELD.h); g.stroke();
  }
  for (let y = FIELD.y; y < FIELD.y + FIELD.h; y += 54) {
    g.beginPath(); g.moveTo(FIELD.x, y); g.lineTo(FIELD.x + FIELD.w, y); g.stroke();
  }
  // sun patches: warm, sparse, never dark
  g.fillStyle = '#f9d97655';
  for (const [x, y, r] of [[150, 150, 90], [560, 400, 110], [680, 240, 80]]) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.restore();
}

function drawLane() {
  const lane = laneAt(state.phase, FIELD);
  const poly = lanePolygon(lane);
  g.save();
  rr(FIELD.x, FIELD.y, FIELD.w, FIELD.h, 6); g.clip();
  g.beginPath();
  poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = '#bff0d2'; g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.stroke();
  g.strokeStyle = '#1d9e6c'; g.lineWidth = 2.5;
  g.setLineDash([12, 8]); g.stroke(); g.setLineDash([]);
  g.restore();
  return lane;
}

function drawCone(guard) {
  if (guard.state === 'dozing') return;
  g.save(); rr(FIELD.x, FIELD.y, FIELD.w, FIELD.h, 6); g.clip();
  const a0 = guard.facing - guard.cone;
  const a1 = guard.facing + guard.cone;
  g.beginPath();
  g.moveTo(guard.x, guard.y - 18);
  g.arc(guard.x, guard.y - 18, guard.range, a0, a1);
  g.closePath();
  g.fillStyle = 'rgba(232,35,42,0.80)'; g.fill();
  g.strokeStyle = '#b30f18'; g.lineWidth = 3; g.stroke();
  g.restore();
}

function drawProps() {
  // vine pergola, top-left: posts + leaf blobs the lane falls from
  g.fillStyle = '#7a4a26';
  for (const x of [44, 150, 256]) g.fillRect(x, 62, 10, 120);
  g.fillRect(36, 62, 238, 10);
  for (const [x, y, r] of [[70, 84, 34], [140, 72, 40], [215, 86, 36], [262, 70, 28]]) {
    g.fillStyle = '#2e8b57';
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = '#46b978';
    g.beginPath(); g.arc(x - 10, y - 10, r * 0.55, 0, 7); g.fill();
  }
  // planters + fountain, big and sparse
  for (const [x, y] of [[96, 330], [452, 120], [300, 478]]) {
    g.fillStyle = '#b45a32'; rr(x - 42, y - 16, 84, 34, 6); g.fill();
    g.fillStyle = '#2e8b57';
    for (const dx of [-26, 0, 26]) {
      g.beginPath(); g.arc(x + dx, y - 22, 17, 0, 7); g.fill();
    }
  }
  g.fillStyle = '#9fd8e8';
  g.beginPath(); g.arc(120, 210, 34, 0, 7); g.fill();
  g.strokeStyle = '#5aa7bd'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(120, 210, 9, 0, 7); g.fill();
}

function drawPear() {
  if (state.pearTaken) return;
  g.fillStyle = '#8a6a3b'; rr(PEAR.x - 30, PEAR.y + 26, 60, 16, 4); g.fill();
  g.fillStyle = '#6e532c'; g.fillRect(PEAR.x - 8, PEAR.y + 40, 16, 26);
  const grad = g.createRadialGradient(PEAR.x - 12, PEAR.y - 14, 6, PEAR.x, PEAR.y, 40);
  grad.addColorStop(0, '#ffe98a'); grad.addColorStop(1, '#e8a812');
  g.fillStyle = grad;
  g.beginPath(); g.ellipse(PEAR.x, PEAR.y + 6, 27, 33, 0, 0, 7); g.fill();
  g.strokeStyle = '#9c6d05'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = '#6e532c'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(PEAR.x, PEAR.y - 24);
  g.quadraticCurveTo(PEAR.x + 8, PEAR.y - 40, PEAR.x + 18, PEAR.y - 42); g.stroke();
  g.fillStyle = '#2e8b57';
  g.beginPath(); g.ellipse(PEAR.x + 24, PEAR.y - 36, 15, 8, 0.6, 0, 7); g.fill();
  pill(PEAR.x, PEAR.y - 58, 'STEAL: $840 MOON PEAR', '#fff3c4', '#7a5200', 15);
}

function drawExit() {
  rr(EXIT.x, EXIT.y, EXIT.w, EXIT.h, 8);
  g.fillStyle = '#149a4a'; g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
  text('EXIT ↓', EXIT.x + EXIT.w / 2, EXIT.y + EXIT.h / 2 + 1, 24, '#ffffff', 900, 'center');
}

function drawFox() {
  const { x, y } = state.fox;
  g.strokeStyle = '#1d9e6c'; g.lineWidth = 4;
  g.setLineDash([9, 7]);
  g.beginPath(); g.ellipse(x, y + 16, 56, 20, 0, 0, 7); g.stroke();
  g.setLineDash([]);
  // tail, big and orange-tipped
  g.fillStyle = '#f4f6f8';
  g.beginPath(); g.ellipse(x - 52, y - 6, 34, 17, -0.55, 0, 7); g.fill();
  g.fillStyle = '#e87c2a';
  g.beginPath(); g.ellipse(x - 76, y - 20, 17, 11, -0.55, 0, 7); g.fill();
  // body
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(x, y, 46, 27, 0, 0, 7); g.fill();
  g.strokeStyle = '#c9d4d8'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#e8eef0';
  for (const dx of [-28, 24]) { rr(x + dx - 7, y + 18, 14, 20, 6); g.fill(); }
  // head + ears + eyes, readable at thumbnail
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(x + 42, y - 20, 25, 0, 7); g.fill(); g.stroke();
  for (const [dx, dy] of [[26, -44], [54, -46]]) {
    g.beginPath();
    g.moveTo(x + dx - 10, y + dy + 14); g.lineTo(x + dx, y + dy - 12);
    g.lineTo(x + dx + 11, y + dy + 14); g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.stroke();
    g.fillStyle = '#e87c2a';
    g.beginPath();
    g.moveTo(x + dx - 5, y + dy + 6); g.lineTo(x + dx, y + dy - 8);
    g.lineTo(x + dx + 6, y + dy + 6); g.closePath(); g.fill();
  }
  g.fillStyle = '#16211c';
  g.beginPath(); g.arc(x + 50, y - 24, 4.5, 0, 7); g.fill();
  g.beginPath(); g.arc(x + 34, y - 24, 4.5, 0, 7); g.fill();
  g.beginPath(); g.ellipse(x + 64, y - 12, 6, 4.5, 0, 0, 7); g.fill();
  pill(x + 6, y - 78, 'YOU · hidden in pale shade', '#eafff1', '#0c6b43', 14);
}

function drawGuard(guard, scale = 1) {
  const { x, y } = guard;
  const s = scale;
  g.save(); g.translate(x, y); g.scale(s, s);
  // legs + boots
  g.fillStyle = '#33404f';
  rr(-15, 22, 12, 26, 5); g.fill(); rr(4, 22, 12, 26, 5); g.fill();
  g.fillStyle = '#1c242e';
  rr(-18, 44, 17, 8, 3); g.fill(); rr(2, 44, 17, 8, 3); g.fill();
  // coat, one bold colour per gardener
  g.fillStyle = guard.coat;
  g.beginPath();
  g.moveTo(-24, 30); g.lineTo(-17, -26); g.lineTo(17, -26); g.lineTo(24, 30);
  g.closePath(); g.fill();
  g.strokeStyle = '#00000033'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#ffffffcc'; g.fillRect(-3, -26, 6, 56);
  // arms + tool
  g.strokeStyle = guard.coat; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-16, -16); g.lineTo(-30, 12); g.stroke();
  g.beginPath(); g.moveTo(16, -16); g.lineTo(31, 8); g.stroke();
  g.fillStyle = guard.skin;
  g.beginPath(); g.arc(-30, 14, 7, 0, 7); g.fill();
  g.beginPath(); g.arc(32, 10, 7, 0, 7); g.fill();
  drawTool(guard.tool);
  // head
  g.fillStyle = guard.skin;
  g.beginPath(); g.arc(0, -42, 17, 0, 7); g.fill();
  g.fillStyle = '#16211c';
  const look = Math.cos(guard.facing) * 5;
  g.beginPath(); g.arc(-6 + look, -44, 2.8, 0, 7); g.fill();
  g.beginPath(); g.arc(7 + look, -44, 2.8, 0, 7); g.fill();
  if (guard.state === 'dozing') text('z z', 30, -62, 17, '#33506e', 900);
  drawHat(guard);
  g.restore();
}

function drawHat(guard) {
  if (guard.hat === 'tall') {
    g.fillStyle = '#1c242e';
    g.fillRect(-13, -92, 26, 38);
    g.beginPath(); g.ellipse(0, -54, 25, 7, 0, 0, 7); g.fill();
    g.fillStyle = '#c0273d'; g.fillRect(-13, -64, 26, 8);
  } else if (guard.hat === 'straw') {
    g.fillStyle = '#f2cf6b';
    g.beginPath(); g.ellipse(0, -55, 31, 9, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(0, -55, 16, Math.PI, 0); g.fill();
    g.strokeStyle = '#c9a23d'; g.lineWidth = 2; g.stroke();
  } else if (guard.hat === 'cap') {
    g.fillStyle = '#7b3fa0';
    g.beginPath(); g.arc(0, -52, 18, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(15, -52, 15, 5, 0, 0, 7); g.fill();
  } else {
    g.fillStyle = '#0e7c6b';
    g.beginPath(); g.arc(0, -50, 19, Math.PI * 0.95, Math.PI * 2.05); g.fill();
    g.fillRect(-19, -52, 9, 34);
    g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, -68, 6, 0, 7); g.fill();
  }
}

function drawTool(tool) {
  g.lineCap = 'round';
  if (tool === 'shears') {
    g.strokeStyle = '#cfd8dc'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(32, 10); g.lineTo(56, -8); g.stroke();
    g.beginPath(); g.moveTo(32, 10); g.lineTo(58, 16); g.stroke();
    g.strokeStyle = '#c0273d'; g.lineWidth = 4;
    g.beginPath(); g.arc(28, 16, 7, 0, 7); g.stroke();
  } else if (tool === 'can') {
    g.fillStyle = '#5aa7bd'; rr(24, 8, 30, 24, 5); g.fill();
    g.strokeStyle = '#5aa7bd'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(52, 14); g.lineTo(70, 2); g.stroke();
    g.fillStyle = '#9fd8e8';
    for (const [dx, dy] of [[72, 8], [78, 16], [68, 18]]) {
      g.beginPath(); g.arc(dx, dy, 3, 0, 7); g.fill();
    }
  } else if (tool === 'broom') {
    g.strokeStyle = '#8a6a3b'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(30, 6); g.lineTo(52, 40); g.stroke();
    g.fillStyle = '#e8c85a';
    g.beginPath();
    g.moveTo(44, 34); g.lineTo(66, 34); g.lineTo(60, 54); g.lineTo(48, 54);
    g.closePath(); g.fill();
  } else {
    g.strokeStyle = '#33404f'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(32, 10); g.lineTo(44, 22); g.stroke();
    rr(34, 20, 22, 28, 5); g.fillStyle = '#33404f'; g.fill();
    g.fillStyle = '#ffd166'; rr(39, 25, 12, 18, 3); g.fill();
  }
}

function guardTag(guard) {
  const label = guard.id === 'marta' && state.shot === 2
    ? 'Marta · ? 19% · losing interest'
    : `${guard.short} · ${guard.note}`;
  pill(guard.x, guard.y - (guard.hat === 'tall' ? 100 : 80), label, '#fffdf4', '#20301f', 13.5);
}

// ---------- chrome: top bar, rail, strips, footer ----------
function drawTopBar() {
  g.fillStyle = '#173d2c'; g.fillRect(0, 0, 1024, 46);
  text('THE PALE LANE', 14, 17, 21, '#ffffff', 900);
  text(`LEVEL ${LEVEL_NO} OF ${TOTALS.levels} · Moonpear Wing · noon`, 14, 36, 12.5, '#bfe8cf');
  pill(330, 30, '1  Steal the Moon Pear', '#fff3c4', '#5c4300', 14);
  pill(512, 30, '2  Out the gate unseen', '#eafff1', '#0c6b43', 14);
  // suspicion meter, live
  text(state.wary ? 'WARY' : 'CALM', 648, 15, 15, state.wary ? '#ffd166' : '#bfe8cf', 900);
  rr(648, 26, 120, 12, 6); g.fillStyle = '#ffffff33'; g.fill();
  rr(648, 26, 120 * state.suspicion / 100, 12, 6);
  g.fillStyle = state.suspicion > 65 ? '#e8232a' : '#ffd166'; g.fill();
  text(`${Math.round(state.suspicion)}%`, 782, 32, 16, '#ffffff', 900);
  text('0:38', 952, 16, 19, '#ffffff', 900, 'center');
  text('par 0:41', 952, 35, 12.5, '#bfe8cf', 700, 'center');
}

function drawRail() {
  let y = FIELD.y;
  const box = (h, title) => {
    rr(RAIL.x, y, RAIL.w, h, 10);
    g.fillStyle = '#fffdf4'; g.fill();
    g.strokeStyle = '#173d2c'; g.lineWidth = 2.5; g.stroke();
    text(title, RAIL.x + 14, y + 19, 17, '#173d2c', 900);
    const top = y; y += h + 8; return top;
  };
  let top = box(196, 'NEXT MOVE');
  text('The way to the pear crosses sun', RAIL.x + 14, top + 40, 13, '#5a6b5a');
  NEXT_MOVE.forEach((opt, i) => {
    const oy = top + 54 + i * 47;
    rr(RAIL.x + 10, oy, RAIL.w - 20, 42, 8);
    g.fillStyle = opt.tone === 'safe' ? '#dff7e8' : '#ffe1e1'; g.fill();
    g.strokeStyle = opt.tone === 'safe' ? '#1d9e6c' : '#e8232a';
    g.lineWidth = 2; g.stroke();
    text(`${opt.key}  ${opt.name} · ${opt.detail}`, RAIL.x + 20, oy + 14, 14.5, '#20301f', 900);
    text(opt.price, RAIL.x + 20, oy + 31, 13.5,
      opt.tone === 'safe' ? '#0c6b43' : '#b30f18', 900);
  });
  top = box(168, 'THE GLASS WATCH');
  state.guards.forEach((guard, i) => {
    const oy = top + 48 + i * 30;
    g.fillStyle = guard.coat;
    g.beginPath(); g.arc(RAIL.x + 22, oy, 9, 0, 7); g.fill();
    text(guard.name, RAIL.x + 40, oy - 6, 14.5, '#20301f', 900);
    text(guard.state, RAIL.x + RAIL.w - 14, oy - 6, 13, '#5a6b5a', 700, 'right');
    const note = guard.id === 'marta' && state.shot === 2
      ? '? 19% · losing interest' : guard.note;
    text(note, RAIL.x + 40, oy + 10, 12.5, '#8a5a00');
    if (guard.id === 'marta') {
      rr(RAIL.x + 176, oy + 4, 66, 8, 4); g.fillStyle = '#00000018'; g.fill();
      rr(RAIL.x + 176, oy + 4, 66 * state.suspicion / 100, 8, 4);
      g.fillStyle = '#e8232a'; g.fill();
    }
  });
  top = box(82, 'TRICKS — every one priced');
  TRICKS.forEach((trick, i) => {
    const tx = RAIL.x + 14 + (i % 3) * 88;
    const ty = top + 48 + Math.floor(i / 3) * 24;
    text(`${trick.key} ${trick.name}${trick.count ? ' ×' + trick.count : ''}`,
      tx, ty, 12.5, '#20301f', 900);
  });
}

function drawStrips() {
  rr(FIELD.x, 518, FIELD.w, 30, 8);
  g.fillStyle = '#173d2c'; g.fill();
  text(state.nearMiss, FIELD.x + 16, 533, 16, '#ffd166', 900);
  text('WASD move · Shift dash · Space WAIT (lane moves, −$9/s) · F mirror · Click pebble · R retry',
    14, 564, 14.5, '#33503f');
  g.fillStyle = '#173d2c'; g.fillRect(0, 580, 1024, 60);
  text(`${TOTALS.glasshouses} GLASSHOUSES × ${TOTALS.sunHours} SUN HOURS = ${TOTALS.levels} LEVELS · ` +
    `${TOTALS.coverKinds} COVER KINDS · ${TOTALS.medals} MEDALS · PROVEN BEATABLE UNSEEN`,
    512, 610, 18, '#ffffff', 900, 'center');
}

function drawScene() {
  g.fillStyle = '#e9f3e4'; g.fillRect(0, 0, 1024, 640);
  drawFloor();
  const lane = drawLane();
  drawProps();
  pill(185, 496, 'PALE SHADE = SAFE', '#eafff1', '#0c6b43', 15);
  for (const guard of state.guards) drawCone(guard);
  if (state.ghost) {
    g.strokeStyle = '#7b3fa0'; g.lineWidth = 3; g.setLineDash([7, 6]);
    g.beginPath(); g.arc(state.ghost.x, state.ghost.y, 34, 0, 7); g.stroke();
    g.setLineDash([]);
    pill(state.ghost.x + 36, state.ghost.y - 44, 'Marta thinks you are HERE', '#f3e8ff', '#5b2a86', 13);
  }
  if (state.mirrorAt) {
    const { x, y } = state.mirrorAt;
    g.strokeStyle = '#e8a812'; g.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10);
      g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30);
      g.stroke();
    }
    pill(x - 18, y + 62, 'mirror flash · noise 4 tiles', '#fff3c4', '#7a5200', 13);
  }
  drawPear();
  drawExit();
  for (const guard of state.guards) drawGuard(guard);
  drawFox();
  for (const guard of state.guards) guardTag(guard);
  pill(196, 278, '♪ Bruno\u2019s boots squeak · heard, not seen', '#ffffff', '#33506e', 12.5);
  // headline: one decision + number + loss, sparse
  const headline = state.headline ??
    'WAIT 2 s in pale shade — or dash, Marta +85%';
  pill(FIELD.x + 282, FIELD.y + 32, headline, '#fffdf4', '#173d2c', 16.5);
  drawTopBar();
  drawRail();
  drawStrips();
  return lane;
}

// ---------- almanac + results shots ----------
function drawAlmanac() {
  g.fillStyle = '#f6e7c3'; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#173d2c'; g.fillRect(0, 0, 1024, 64);
  text('THE GLASSHOUSE ALMANAC', 512, 34, 30, '#ffffff', 900, 'center');
  const tiles = [
    [TOTALS.levels, 'LEVELS'], [TOTALS.glasshouses, 'GLASSHOUSES'],
    [TOTALS.sunHours, 'SUN HOURS'], [TOTALS.coverKinds, 'COVER KINDS'],
    [TOTALS.medals, 'MEDALS'],
  ];
  tiles.forEach(([n, label], i) => {
    const x = 36 + i * 196;
    rr(x, 82, 176, 92, 12); g.fillStyle = '#fffdf4'; g.fill();
    g.strokeStyle = '#173d2c'; g.lineWidth = 2.5; g.stroke();
    text(String(n), x + 88, 118, 44, '#173d2c', 900, 'center');
    text(label, x + 88, 154, 15, '#5a6b5a', 900, 'center');
  });
  // the four cover gardeners, big
  state.guards.forEach((guard, i) => {
    const x = 140 + i * 250;
    drawGuard({ ...guard, x, y: 300, state: 'patrolling' }, 1.25);
    text(guard.name, x, 386, 19, '#20301f', 900, 'center');
    text(guard.role, x, 410, 14, '#5a6b5a', 700, 'center');
  });
  text('Also on watch: ' + GUARD_KINDS.slice(4).map((k) => k.name).join(' · '),
    512, 446, 14.5, '#33503f', 700, 'center');
  // 44 x 6 level grid
  for (let house = 0; house < TOTALS.glasshouses; house++) {
    for (let hour = 0; hour < TOTALS.sunHours; hour++) {
      const idx = house * TOTALS.sunHours + hour;
      g.fillStyle = idx < LEVEL_NO ? '#1d9e6c' : '#d8c491';
      g.beginPath();
      g.arc(70 + house * 20.4, 486 + hour * 20, 6.5, 0, 7); g.fill();
    }
  }
  text('44 glasshouses × 6 sun hours — pale lane moves every hour · bot proven unseen on all 264',
    512, 622, 16, '#173d2c', 900, 'center');
}

function drawResults() {
  g.fillStyle = '#f6e7c3'; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#173d2c'; g.fillRect(0, 0, 1024, 64);
  text('Moonpear Wing · noon · LEVEL 109 OF 264', 512, 34, 24, '#ffffff', 900, 'center');
  text('UNSEEN', 300, 150, 64, '#173d2c', 900, 'center');
  text('GRADE S', 300, 222, 64, '#149a4a', 900, 'center');
  const rows = [
    ['Time', '0:34', 'par 0:41'],
    ['Peak suspicion', '19%', 'near miss 78% → recovered'],
    ['Seen in sun', '0 s', 'pale lane all the way'],
    ['WAIT paid', '$18', 'patience, priced'],
    ['Medals', '★★★', '51 of 792 so far'],
  ];
  rows.forEach(([k, v, note], i) => {
    const y = 300 + i * 52;
    text(k, 90, y, 19, '#33503f', 700);
    text(v, 330, y, 24, '#173d2c', 900);
    text(note, 452, y, 15, '#5a6b5a', 700);
  });
  // route minimap: pale lane, red cones, fox route
  rr(640, 110, 348, 330, 12); g.fillStyle = '#fffdf4'; g.fill();
  g.strokeStyle = '#173d2c'; g.lineWidth = 2.5; g.stroke();
  text('YOUR ROUTE — pale lane, gate to pear to gate', 814, 136, 14.5, '#173d2c', 900, 'center');
  g.save(); rr(652, 152, 324, 240, 8); g.clip();
  g.fillStyle = '#f6e7c3'; g.fillRect(652, 152, 324, 240);
  g.strokeStyle = '#bff0d2'; g.lineWidth = 52; g.lineCap = 'round';
  g.beginPath(); g.moveTo(676, 368); g.lineTo(950, 180); g.stroke();
  g.strokeStyle = '#1d9e6c'; g.lineWidth = 3; g.setLineDash([8, 6]);
  g.beginPath(); g.moveTo(676, 368); g.lineTo(950, 180); g.stroke();
  g.setLineDash([]);
  g.fillStyle = 'rgba(232,35,42,0.75)';
  for (const [x, y] of [[800, 220], [900, 300], [730, 260]]) {
    g.beginPath(); g.moveTo(x, y);
    g.arc(x, y, 62, 0.6, 1.7); g.closePath(); g.fill();
  }
  g.fillStyle = '#e8a812';
  g.beginPath(); g.ellipse(950, 180, 13, 16, 0, 0, 7); g.fill();
  rr(916, 352, 60, 34, 7); g.fillStyle = '#149a4a'; g.fill();
  text('EXIT', 946, 370, 16, '#ffffff', 900, 'center');
  g.restore();
  text('Near miss: Marta 78% → 19% in pale shade, 6 s', 814, 420, 15, '#8a5a00', 900, 'center');
  g.fillStyle = '#173d2c'; g.fillRect(0, 580, 1024, 60);
  text('264 LEVELS · 792 MEDALS · EVERY LEVEL PROVEN BEATABLE UNSEEN — worst bot peak 22.8%',
    512, 610, 19, '#ffffff', 900, 'center');
}

// ---------- play ----------
function inCone(guard, x, y) {
  if (guard.state === 'dozing') return false;
  const dx = x - guard.x;
  const dy = y - (guard.y - 18);
  if (Math.hypot(dx, dy) > guard.range) return false;
  let diff = Math.atan2(dy, dx) - guard.facing;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= guard.cone;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.won) {
    state.time += dt;
    const dashing = keys.has('shift');
    const speed = dashing ? 235 : 128;
    let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0)
      - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0)
      - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    if (mx || my) {
      const len = Math.hypot(mx, my);
      state.fox.x += (mx / len) * speed * dt;
      state.fox.y += (my / len) * speed * dt;
      state.fox.x = Math.max(FIELD.x + 30, Math.min(FIELD.x + FIELD.w - 30, state.fox.x));
      state.fox.y = Math.max(FIELD.y + 44, Math.min(FIELD.y + FIELD.h - 24, state.fox.y));
    }
    if (keys.has(' ')) { // priced WAIT: the lane moves, par pace bleeds
      state.phase = Math.min(1, state.phase + dt * 0.045);
      state.spent += WAIT_COST_PER_SECOND * dt;
    }
    for (const guard of state.guards) stepGuard(guard, dt, state.time);
    const lane = laneAt(state.phase, FIELD);
    const sun = sunlightAt(lane, state.fox.x, state.fox.y);
    const seen = state.guards.some((gd) => inCone(gd, state.fox.x, state.fox.y));
    const rate = suspicionRate({ inCone: seen, sunlight: sun, dashing, dozing: false });
    const before = state.suspicion;
    state.suspicion = Math.max(0, Math.min(100, state.suspicion + rate * dt));
    state.peak = Math.max(state.peak, state.suspicion);
    if (isNearMiss(state.peak, state.suspicion) && before >= state.suspicion) {
      state.wary = true;
      if (!state.ghost) { state.ghost = { x: state.fox.x + 90, y: state.fox.y - 60 }; sound.nearMiss(); }
    }
    if (state.suspicion >= 100) {
      sound.caught();
      state.suspicion = 40; state.peak = 40; state.ghost = null;
      state.fox = { x: 168, y: 448, face: 1 }; state.pearTaken = false;
      state.nearMiss = 'CAUGHT — back to the gate. The pale lane remembers.';
    }
    if (!state.pearTaken && Math.hypot(state.fox.x - PEAR.x, state.fox.y - PEAR.y) < 52) {
      state.pearTaken = true; sound.pear();
      state.nearMiss = 'PEAR TAKEN — now out the gate unseen.';
    }
    if (state.pearTaken && state.fox.x > EXIT.x && state.fox.y > EXIT.y) {
      state.won = true;
      const grade = gradeFor({ peak: state.peak, seconds: state.time, par: 41, pearTaken: true });
      state.nearMiss = `OUT UNSEEN — GRADE ${grade} · peak ${Math.round(state.peak)}% · WAIT paid $${Math.round(state.spent)}`;
    }
    if (inPaleShade(lane, state.fox.x, state.fox.y) && Math.random() < dt * 0.4) sound.shadeHush();
  }
  drawScene();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === 'f') {
    state.mirrorAt = { x: state.fox.x + 150, y: state.fox.y - 110 };
    state.suspicion = Math.min(100, state.suspicion + 20);
    sound.mirror();
  }
  if (e.key.toLowerCase() === 'r') window.location.reload();
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
cv.addEventListener('click', (e) => {
  const rect = cv.getBoundingClientRect();
  const x = (e.clientX - rect.left) * 1024 / rect.width;
  const y = (e.clientY - rect.top) * 640 / rect.height;
  state.mirrorAt = { x, y }; // pebble: noise 4 tiles, guards look
  for (const guard of state.guards) guard.facing = Math.atan2(y - guard.y, x - guard.x);
  sound.squeak();
});

// Screenshot states: ?shot=1..4 freezes a live moment at 41% progress.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === '2') {
  state.shot = 2;
  state.suspicion = 19; state.peak = 78;
  state.fox = { x: 300, y: 392, face: 1 };
  state.ghost = { x: 455, y: 348 };
  state.mirrorAt = { x: 578, y: 208 };
  state.headline = 'Pale shade cools her: Marta 78% → 19% in 6 s';
  state.nearMiss = 'RECOVERED — ghost marks where she thinks you are · WARY fades';
  drawScene();
} else if (shot === '3') {
  drawAlmanac();
} else if (shot === '4') {
  drawResults();
} else if (shot === '1') {
  state.shot = 1;
  drawScene();
} else {
  drawScene();
  requestAnimationFrame(frame);
}
