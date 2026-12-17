// Sums the campaign data and runs the patience bot over every level.
// Run: node tools/verify.mjs
import { TOTALS } from '../game/campaign-glasshouses.js';
import { GUARD_KINDS } from '../game/guard-kinds-and-timers.js';
import { verifyAll } from '../game/bot-verifies-every-level.js';
const bot = verifyAll();
console.log(JSON.stringify({ ...TOTALS, guardKinds: GUARD_KINDS.length, bot }, null, 2));
if (bot.unseen !== bot.levels) { console.error('bot failed a level'); process.exit(1); }
