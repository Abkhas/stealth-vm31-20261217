// NEXT MOVE: three options, each with a price. There is no free safe move.
// WAIT is the patience route — seen +0%, but the pear clock and the par
// medal bleed. DASH and the mirror both hand Marta a real +85% loss.

export const NEXT_MOVE = [
  {
    key: '1', name: 'WAIT 2 s', detail: '3.9 s in pale shade',
    price: 'seen +0% · lose $18 + par pace', tone: 'safe',
  },
  {
    key: '2', name: 'DASH NOW', detail: '2.3 s in full sun',
    price: 'Marta +85% · she names you', tone: 'danger',
  },
  {
    key: '3', name: 'MIRROR FLASH', detail: 'sneak the rim',
    price: 'seen +85% · noise 4 tiles', tone: 'danger',
  },
];

// TRICKS bar: six tools, every one priced. Counts are per level.
export const TRICKS = [
  { key: 'E', name: 'hide', count: null, price: 'still = safe, slow' },
  { key: 'F', name: 'mirror', count: 2, price: '+85% seen, noise 4' },
  { key: 'Q', name: 'pebble', count: 3, price: 'noise 4, search +6 s' },
  { key: 'Shift', name: 'dash', count: null, price: 'loud, +85% in sun' },
  { key: 'Space', name: 'wait', count: null, price: '-$9/s, lane moves' },
  { key: 'R', name: 'retry', count: null, price: 'lose the medal pace' },
];

export const WAIT_COST_PER_SECOND = 9;
export const DASH_SEEN = 85;
export const MIRROR_SEEN = 85;
export const MIRROR_NOISE_TILES = 4;
