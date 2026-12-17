// Synthesized sound, no audio files: guard footsteps tell you where a
// gardener is before you see the cone, the near-miss bell raises the
// alarm, and pale shade has a soft hush. Labels on screen mirror these
// cues ("Bruno's boots squeak · heard, not seen") for silent play.

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  try {
    const ac = audio();
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch { /* silent play is a supported way to play */ }
}

export const sound = {
  footstep: (near) => tone(near ? 140 : 95, 0.07, 'triangle', near ? 0.05 : 0.02),
  squeak: () => tone(880, 0.12, 'sine', 0.03, 1240),
  nearMiss: () => { tone(1560, 0.35, 'sine', 0.09); tone(1170, 0.4, 'sine', 0.06); },
  caught: () => tone(220, 0.6, 'sawtooth', 0.1, 110),
  pear: () => { tone(990, 0.15); setTimeout(() => tone(1480, 0.25), 90); },
  shadeHush: () => tone(320, 0.3, 'sine', 0.025, 240),
  mirror: () => tone(2400, 0.18, 'sine', 0.05, 3200),
};
