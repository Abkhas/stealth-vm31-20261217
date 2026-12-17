// The four gardeners on the cover, plus the wider roster for the almanac.
// Each kind has one silhouette, one colour, one hat and one tool, so a
// player can name the threat from across the glasshouse at a glance.
// State + timer are the readable telemetry: patrolling, watching, dozing,
// losing interest — with the seconds until that state changes.

export const COVER_GUARDS = [
  {
    id: 'marta', name: 'Marta Vane', short: 'Marta', role: 'head gardener',
    coat: '#c0273d', hat: 'tall', tool: 'shears', skin: '#f2c49b',
    state: 'patrolling', note: '? 78% · losing interest', timer: 2.6,
    x: 640, y: 336, facing: 3.35, cone: 0.48, range: 178, speed: 34,
    path: [[640, 336], [520, 380], [420, 340], [520, 300]],
  },
  {
    id: 'bruno', name: 'Old Bruno', short: 'Bruno', role: 'watering round',
    coat: '#2b5ea7', hat: 'straw', tool: 'can', skin: '#d99e6a',
    state: 'dozing', note: 'wakes in 0.8 s', timer: 0.8,
    x: 196, y: 238, facing: 0.5, cone: 0.55, range: 205, speed: 22,
    path: [[196, 238], [300, 210], [300, 300], [196, 300]],
  },
  {
    id: 'pip', name: 'Pip', short: 'Pip', role: 'sweeping the paths',
    coat: '#7b3fa0', hat: 'cap', tool: 'broom', skin: '#f6d7b0',
    state: 'watching', note: 'looks away in 1.4 s', timer: 1.4,
    x: 472, y: 196, facing: 1.78, cone: 0.48, range: 152, speed: 40,
    path: [[472, 196], [580, 180], [580, 250], [472, 250]],
  },
  {
    id: 'alba', name: 'Sister Alba', short: 'Alba', role: 'lantern keeper',
    coat: '#0e7c6b', hat: 'scarf', tool: 'lantern', skin: '#b97a4e',
    state: 'patrolling', note: 'turns in 1.4 s', timer: 1.4,
    x: 392, y: 442, facing: 0.85, cone: 0.48, range: 164, speed: 30,
    path: [[392, 442], [560, 452], [560, 380], [392, 380]],
  },
];

export const GUARD_KINDS = [
  ...COVER_GUARDS.map((g) => ({ name: g.name, role: g.role, coat: g.coat })),
  { name: 'The Beekeeper', role: 'smoke calms, smoke blinds', coat: '#e8a812' },
  { name: 'Twin Ferns', role: 'two sisters, one patrol', coat: '#3f8f3a' },
  { name: 'Captain Rook', role: 'night watch, wide cone', coat: '#26324a' },
  { name: 'Aunt Sable', role: 'hears every footstep', coat: '#5a3a2a' },
  { name: 'The Pruner', role: 'fast hands, short temper', coat: '#8c2f56' },
  { name: 'Old Fenwick', role: 'slow, never looks away', coat: '#4a5d23' },
  { name: 'Little Marrow', role: 'small, quick, curious', coat: '#d96c27' },
  { name: 'The Glasswright', role: 'polishes panes, spots smudges', coat: '#2a7f9e' },
];

// Advance one guard along its learnable patrol loop; timers tick down and
// states rotate so the player can plan around a rhythm, not a dice roll.
export function stepGuard(guard, dt, time) {
  const target = guard.path[guard.leg ?? 0];
  const dx = target[0] - guard.x;
  const dy = target[1] - guard.y;
  const dist = Math.hypot(dx, dy);
  if (guard.state !== 'dozing' && dist > 4) {
    guard.x += (dx / dist) * guard.speed * dt;
    guard.y += (dy / dist) * guard.speed * dt;
    guard.facing = Math.atan2(dy, dx);
  } else if (dist <= 4) {
    guard.leg = ((guard.leg ?? 0) + 1) % guard.path.length;
  }
  guard.timer -= dt;
  if (guard.timer <= 0) {
    const cycle = { dozing: 'watching', watching: 'patrolling',
      patrolling: 'watching' };
    guard.state = cycle[guard.state] ?? 'patrolling';
    guard.timer = 2.2 + ((Math.sin(time * 1.7 + guard.x) + 1) / 2) * 2.4;
  }
  return guard;
}
