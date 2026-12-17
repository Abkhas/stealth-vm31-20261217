// THE PALE LANE campaign: 44 glasshouses x 6 sun hours = 264 levels.
// Every count on the cover is summed from this generated data, never typed
// into the HUD by hand. A level is one glasshouse at one sun hour: the pale
// shade lane sits at a different angle each hour, so the safe route moves.

export const GLASSHOUSES = 44;
export const SUN_HOURS = 6;
export const COVER_KINDS = [
  'vine pergola', 'palm shadow', 'fern bank', 'orchid shelf', 'rain barrel',
  'seedling bench', 'misting arch', 'bamboo screen', 'stone fountain',
  'terracotta stack', 'glass dome', 'herb spiral', 'trellis wall',
  'pond reeds', 'potting shed', 'sun sail',
];
export const DISTRICTS = [
  'Moonpear Wing', 'Fern Court', 'Orchid Gallery', 'Palm Arcade',
  'Herb Spiral', 'Rain House', 'Seed Vault', 'Glass Dome Row',
];

// Deterministic level generator: same seed, same level, every run.
export function levelAt(index) {
  const house = Math.floor(index / SUN_HOURS);
  const hour = index % SUN_HOURS;
  const seed = (house * 2654435761 + hour * 40503) >>> 0;
  const rand = (n) => ((seed >> (n * 5)) % 1000) / 1000;
  return {
    index,
    house,
    hour,
    name: `${DISTRICTS[house % DISTRICTS.length]} ${house + 1}`,
    sunLabel: ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30'][hour],
    laneAngle: -0.9 + hour * 0.32 + rand(1) * 0.1,
    laneWidth: 92 - hour * 4,
    guards: 3 + (house % 3),
    par: 34 + (house % 9) * 3 + hour * 2,
    pearValue: 420 + house * 10 + hour * 15,
    cover: COVER_KINDS.filter((_, i) => (seed >> (i % 24)) % 3 !== 0),
  };
}

export const LEVELS = Array.from(
  { length: GLASSHOUSES * SUN_HOURS }, (_, i) => levelAt(i));

export const TOTALS = {
  glasshouses: GLASSHOUSES,
  sunHours: SUN_HOURS,
  levels: LEVELS.length,
  medals: LEVELS.length * 3,
  coverKinds: COVER_KINDS.length,
  districts: DISTRICTS.length,
  pearDollars: LEVELS.reduce((sum, l) => sum + l.pearValue, 0),
  guardShifts: LEVELS.reduce((sum, l) => sum + l.guards, 0),
  hides: LEVELS.reduce((sum, l) => sum + l.cover.length, 0),
};
