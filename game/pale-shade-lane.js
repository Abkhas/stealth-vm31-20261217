// The pale lane: vine shade thrown across the glasshouse floor by the sun.
// Safe ground is BRIGHT — pale mint with a white rim — so it can never be
// confused with a guard's red vision cone. The lane drifts as the sun hour
// advances; priced WAIT is how the player moves it on purpose.

// Lane as a rotated band through the playfield. `phase` 0..1 is the sun's
// progress; the band slides sideways and narrows toward evening.
export function laneAt(phase, field) {
  const slide = (phase - 0.5) * 190;
  return {
    cx: field.x + field.w * 0.42 + slide,
    cy: field.y + field.h * 0.58,
    angle: -0.62 + phase * 0.35,
    halfWidth: 64 - phase * 14,
    length: field.w * 1.25,
  };
}

// Signed distance from a point to the lane centre line, in pixels.
export function laneDistance(lane, x, y) {
  const dx = x - lane.cx;
  const dy = y - lane.cy;
  return Math.abs(-Math.sin(lane.angle) * dx + Math.cos(lane.angle) * dy);
}

export function inPaleShade(lane, x, y) {
  return laneDistance(lane, x, y) <= lane.halfWidth;
}

// 0 = deep pale shade (safe), 1 = full sun (seen fast). The rim is a soft
// penumbra where suspicion only crawls.
export function sunlightAt(lane, x, y) {
  const d = laneDistance(lane, x, y);
  if (d <= lane.halfWidth) return 0;
  if (d >= lane.halfWidth + 46) return 1;
  return (d - lane.halfWidth) / 46;
}

// Polygon corners for drawing the band, clipped by the canvas field rect.
export function lanePolygon(lane) {
  const ux = Math.cos(lane.angle);
  const uy = Math.sin(lane.angle);
  const vx = -uy;
  const vy = ux;
  const hl = lane.length / 2;
  const hw = lane.halfWidth;
  return [
    [lane.cx - ux * hl - vx * hw, lane.cy - uy * hl - vy * hw],
    [lane.cx + ux * hl - vx * hw, lane.cy + uy * hl - vy * hw],
    [lane.cx + ux * hl + vx * hw, lane.cy + uy * hl + vy * hw],
    [lane.cx - ux * hl + vx * hw, lane.cy - uy * hl + vy * hw],
  ];
}
