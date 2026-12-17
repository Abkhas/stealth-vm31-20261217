# THE PALE LANE

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm31-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm31-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Pale shade is safe. Saturated red is seen.** A white fox steals
the $840 Moon Pear from a noon glasshouse where vine shade throws
one bright pale lane across the floor — and the sun keeps moving
it. WAIT 2 s in the pale lane (seen +0%, lose $18 and your par
pace), or dash 2.3 s in full sun and head gardener Marta Vane
names you +85%. A mirror flash costs the same +85% and noise
4 tiles. No free safe move.

Four gardeners, each one silhouette, colour, hat and tool: Marta
Vane (tall hat, shears, ? 78% losing interest), Old Bruno (straw
hat, watering can, dozing — wakes in 0.8 s, boots squeak: heard,
not seen), Pip (purple cap, broom, looks away in 1.4 s), Sister
Alba (teal scarf, lantern, turns in 1.4 s). The side rail prices
every next move, the Glass Watch shows every timer live, and
peaking at 70–99% is a near miss: the watch goes WARY, a ghost
marks where Marta thinks you are, and pale shade cools her
78% to 19% in 6 s.

**264 levels (44 glasshouses × 6 sun hours), 792 medals, 16 kinds
of cover, 12 gardener kinds, 1,050 shifts, 2,821 hides,
$177,540 of Moon Pears** — every count summed from the campaign
data by `tools/verify.mjs`, which also runs a patience bot (wait,
walk the lane, never dash) through **all 264 levels unseen,
worst peak 22.8%**.

Play: WASD/arrows move, Shift dash, Space WAIT (the lane moves,
−$9/s), F mirror flash, click pebble, R retry. Serve the folder
and open `game/index.html` in a desktop browser; no network, no
build. Verify with `node tools/verify.mjs`; re-render screenshots
with `python3 tools/render-screenshots.py`. Screens: live
near-miss cover at level 109/264, pale-shade recovery with ghost
and mirror, the glasshouse almanac, graded UNSEEN S results.
Sound (footsteps, boot squeak, near-miss bell, shade hush) is
synthesized, with on-screen labels for silent play.
