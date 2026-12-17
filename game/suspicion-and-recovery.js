// Detection is a ladder, not a switch. Sunlight inside a red cone fills
// suspicion fast; the pale rim crawls; deep pale shade cools it. Peaking
// at 70-99% is a NEAR MISS: the watch goes WARY, a ghost marks where the
// guard thinks you are, and hiding buys the number back down.

export const NEAR_MISS_FLOOR = 70;
export const CAUGHT_AT = 100;

export function suspicionRate({ inCone, sunlight, dashing, dozing }) {
  if (!inCone || dozing) return -9; // unseen: cooling
  if (sunlight <= 0) return -9; // pale shade hides you, even in a cone
  const base = 26 + sunlight * 44;
  return dashing ? base * 1.8 : base;
}

export function coolRate(inPaleShade) {
  return inPaleShade ? -14 : -5;
}

export function isNearMiss(peak, now) {
  return peak >= NEAR_MISS_FLOOR && peak < CAUGHT_AT && now < peak;
}

export function gradeFor({ peak, seconds, par, pearTaken }) {
  if (!pearTaken) return '—';
  if (peak < 25 && seconds <= par) return 'S';
  if (peak < 45 && seconds <= par * 1.3) return 'A';
  if (peak < NEAR_MISS_FLOOR) return 'B';
  return 'C';
}

export function medalFor(grade) {
  return { S: 3, A: 2, B: 1, C: 0, '—': 0 }[grade] ?? 0;
}
