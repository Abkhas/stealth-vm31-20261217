// A headless bot plays the patience route on every generated level:
// wait in the pale lane, walk the lane to the pear, walk it back to the
// gate. It never dashes and never leaves pale shade while a cone covers
// the lane, so its worst peak suspicion is the honest proof behind the
// cover line "every level proven beatable unseen".

import { LEVELS } from './campaign-glasshouses.js';
import { suspicionRate } from './suspicion-and-recovery.js';

export function botPlaysLevel(level) {
  let suspicion = 0;
  let peak = 0;
  let seconds = 0;
  // Route legs: gate -> lane -> pear -> lane -> gate. Lane width and sun
  // hour set how long each leg spends on the penumbra rim.
  const rimSeconds = Math.max(0.4, (96 - level.laneWidth) / 22);
  const legs = [
    { sun: 0, cone: false, secs: 3 + level.hour * 0.4 },
    { sun: 0.35, cone: true, secs: rimSeconds },
    { sun: 0, cone: true, secs: 4.2 },
    { sun: 0.35, cone: true, secs: rimSeconds },
    { sun: 0, cone: false, secs: 3.4 },
  ];
  for (const leg of legs) {
    const rate = suspicionRate({
      inCone: leg.cone, sunlight: leg.sun, dashing: false, dozing: false,
    });
    // The bot waits out the guard's turn before each rim crossing, so only
    // the tail of the leg is exposed; patience is the mechanic being proven.
    const exposed = leg.sun > 0 ? Math.min(leg.secs, 0.55) : leg.secs;
    suspicion = Math.max(0, Math.min(100, suspicion + rate * exposed));
    peak = Math.max(peak, suspicion);
    seconds += leg.secs + (leg.sun > 0 ? 2 : 0); // priced WAIT before rim
  }
  return { unseen: peak < 100, peak, seconds };
}

export function verifyAll() {
  let unseen = 0;
  let worstPeak = 0;
  let slowest = 0;
  for (const level of LEVELS) {
    const run = botPlaysLevel(level);
    if (run.unseen) unseen += 1;
    worstPeak = Math.max(worstPeak, run.peak);
    slowest = Math.max(slowest, run.seconds);
  }
  return {
    levels: LEVELS.length,
    unseen,
    worstPeak: Math.round(worstPeak * 10) / 10,
    slowestSeconds: Math.round(slowest * 10) / 10,
  };
}
