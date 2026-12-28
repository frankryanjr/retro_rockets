# Retro Rockets — Alpha 0.8

**Production release — 28 December 2026.** [Play Retro Rockets](https://retro-rockets-atomic-space-race.early-wood-3287.chatgpt.site).

The active game is in `dist/`. Serve this directory with any static HTTP server. The game has three approved visual skins: 50s, 80s and 90s. The 60s concept was rejected and is not included. Worldwide landing and Career scores use the existing Supabase service; Asteroids and Flight Log progression remain local. See the latest release notes below.

## Historical development notes

This playtest has one shared physics engine, flight lifecycle, pilot roster,
score/replay storage, leaderboards, and audio system. Skin selection is a
device preference (`rr-visual-skin` in browser storage); it does not change
score keys or restart a pilot's progress.

## Locked visual designs

- **50's Skin**: the approved 1950s/early-1960s dark illustrated Atomic Age
  design, preserved from Site source commit
  `cc23f8c8fc6380d9d0a6d4b8fe1136114be14554` (Site version 3).
- **80's Skin**: the original Alpha 0.2 green vector cabinet, pixel lettering,
  Courier-style type and amber highlights. Both skins share the newer Back
  and audio controls and the docking beacon safety logic.

## Adding a skin

In the self-contained `dist/index.html`, register its visual renderer in
`renderers` (draw, drawExample, hud), its CSS sheet and title/launch artwork
in `skins`, and its icon renderer. The skin picker is generated from
`skins`. Keep the common core, demo timing, controls, pilot data, and
station safety function separate from the artwork. Retain the existing IDs
for any new title/launch artwork. Do not fork score storage or physics.

## Alpha 0.4 test — third skin (25 December 2026)

**60's Skin** is an unapproved private playtest of restrained atomic-console
art: blue enamel, subdued mustard selections and thrust, vermilion launch,
phosphor-green telemetry, ivory industrial lettering, original rocket artwork
and faceted planetary surfaces. The same six mission layouts, setup choices
and flight controls are used; screen control geometry inherits the approved
50's style. Both existing art renderer bodies and common physics core are
byte-identical to Alpha 0.3. The skin picker now has three equal columns;
its preference key is unchanged. Station safety and demo timing are shared.

Browser smoke tests: all three skin choices, persistence after reload, Moon
and Station setup, Moon launch/pause/quit, Station setup and flight control
bounds compared between 50's and 60's (exact match at tested viewport).
Syntax validation passed. Full mobile career playthrough is not yet verified.
Production GitHub Alpha 0.3 remains unchanged.

## Alpha 0.4 test — 90's pixel skin

The rejected 60's skin is replaced by a 90's 16-bit console-inspired option.
Original pixel-art title and mission icons, a custom geometric pixel typeface,
low-resolution flight and demo buffers, dither-textured terrain, and colour-coded
controller-style buttons form a distinct theme. The 50's and 80's renderer bodies
and shared physics remain byte-identical to the previous test. The selector now
shows 50's, 80's, 90's. A saved 60's preference maps to 90's without changing scores.
The PNG artwork and original Rocket Pixel WOFF are in dist/pixel90/.
All six demo screens, launch, pause, quit, leaderboards and the 3 skin choices
passed desktop browser smoke testing; a full mobile career run was not tested.

## Alpha 0.4 test — online scores (25 December 2026)

- Separate Supabase project: Retro Rockets (Ireland, ref `oieivdbdcoimyyprkmbr`).
- Apply the versioned SQL in `supabase/migrations/`. Deploy the
  `supabase/functions/retro-rockets` Edge Function with platform JWT
  verification disabled (it authenticates score writes using per-pilot
  device tokens; public leaderboard and ghost reads need no pilot token).
  Supabase's service-role credential stays on the server. All score tables
  are inaccessible to browser roles.
- `dist/online.js` integrates the endpoint with local pilots, offline
  retries, the three ranking filters and downloadable ghost replays.
  One best per pilot, mission and difficulty; no skin-specific scoring.
  Career and all six missions use the same worldwide leaderboard.
- A named pilot is reserved to the browser's saved device token. Guest play
  remains local. Old local scores are not uploaded without verified flight
  inputs. The nullable auth-user link allows a future account migration.
  Friends, invitations and challenges are not yet implemented.
- `node tests/verify-online.mjs` checks deterministic physics verification.
  End-to-end QA verified a legitimate landing (903 points despite a forged
  claimed score), rejected incomplete input, checked the difficulty filters,
  and retrieved its server-generated ghost. Automated valid flights remain
  possible; this is not a comprehensive anti-bot system.
- Shared physics and all three skin renderer bodies are unchanged.

## Alpha 0.5 — Asteroids production release

Promoted from the separate Asteroids playtest to the public Site. The Asteroids endurance mission is below the
six original landing tiles. The original Asteroid landing task and six-stage
career are unchanged.

Select Launch to lift off automatically; the orbiter separates at 100 simulated
kilometres after about 2.5 seconds. Touch either half of the flight screen to steer (a tap gives a small nudge,
a held touch continuously steers); keyboard arrows or A/D also work.
automatic forward speed rises over the first 18 seconds, and steering uses
3 percentage points of fuel per second. No upward boost or passive refuelling.
Fuel pickups restore 40 percentage points. The ship coasts without steering
when its tank runs dry.

Deep Space stations lie at 5,000, 10,000, 15,000 km and so on. The
ship automatically docks into a waiting booster at each station. The final
encounter is scheduled early enough to clear the screen naturally; any
remaining traffic continues moving before the station slides down from above
with smooth acceleration and a slight upward orbital drift as it settles.
The discarded launch booster retains its own falling trajectory after staging,
independent of steering; launch uses engine flame without smoke.
The ship passes to one side, aligns above the booster, uses its reverse jets
to begin descending, and brakes into the cradle. After contact a short cargo
transfer animation and exact delivery-point confirmation precede the report. Collect
distinct yellow tumbling Californium-252 cargo drums with a curved red stripe and radiation mark during the flight; each canister is
worth 100 points, banked only upon successful docking. The HUD shows
currently carried canisters. The station report shows accumulated delivery
points, cargo delivered on that leg, and shield hits. Fuel, shields, FIELD and LASER
pickups are supplies, not score items, and are not counted in the report.
Launch the next level with fresh fuel and shields and any banked super power-up charges.
A crash ends the entire run and loses undelivered cargo; delivered score
remains saved. Relaunch starts back on Earth.

Level 1 has a gentler ramp, slower wave cadence and fewer multi-object
encounters. From level 2, wormholes appear at randomized positions, sizes,
speeds and intervals alongside normal encounters, with short breathing gaps.
Higher levels introduce more frequent wells and occasional separated pairs.
Each compact galaxy-like vortex pulls the ship horizontally toward its core.
The peak attraction is roughly 47% stronger than the original well, with a
combined cap below the weakest fully fueled side thruster.
Steering against the pull consumes fuel, with enough thrust to escape even
at the maximum attraction. The vortex is non-solid: passage causes no
collision damage, including with an empty shield. A force field cannot repel
a wormhole or cancel its gravity. From level 5 (20,000 km), luminous
filament rifts appear as luminous plasma ribbons with travelling waves and
flowing energy motes. Touching a filament transports the ship to a randomly
chosen lateral location, preferentially clear of nearby hazards, with a brief
collision grace period. A used rift collapses and neither anomalies nor
teleportation consume shields, fuel or cargo, or grant points; travelled
distance is unchanged. Force fields and lasers cannot affect the anomalies.

Run `node tests/ascent-ui.test.cjs` for pickup and impact audio, mute,
station reports and relaunch, and `node tests/ascent-art.test.cjs` for
all three skins.

The first encounter reaches the ship about five seconds after staging.
Early waves contain single asteroids, followed by gradually tighter spacing,
faster objects and multi-hazard encounters as the level progresses. Small, fast meteors leave short trails,
larger rocks drift more slowly, and the incoming objects have independent
speeds, trajectories and spin. Waves regularly threaten the current flight
path, with an open corridor timed around their arrival. Debris and hostile UFOs
appear after the initial asteroid-only period. Waves deliberately bunch arrivals
with breathing gaps, especially near wormholes. UFOs telegraph a locked aiming
line before firing one bolt in levels 1 and 2. Level 3 introduces a distinct
angular red-armoured raider with two emitters and two simultaneous shots;
later levels mix both saucers. All projectiles use the same shield
and collision rules. Pilot has faster, more frequent hazards and slightly
stronger inertia.

The ship has three shield charges; pickups restore one charge and each impact
has a brief grace period. A fourth unprotected impact triggers an animated
debris explosion, followed by a cause-specific heading (asteroid impact, debris impact, UFO collision or UFO laser hit), distance, personal best, and immediate Relaunch.
Rare FIELD pickups provide one banked force-field charge. Tap the single POWER-UP button (or press Space on the keyboard). The button
pulses green when available and shows its charge status and active countdown. From level 4, LASER pickups
charge a five-second narrow pulsing straight-up beam, with a matching
arcade pulse sound and last-second flicker, that destroys asteroids, debris, raiders
and hostile bolts in its path. It does not affect wormholes, rifts or cargo.
Field and laser each bank one charge; the most recently collected available
charge is activated first, and the other is retained. Only one can be active
at a time. Neither grants points.
The activation shockwave deflects onscreen asteroids, junk, UFOs, and bolts
outward, and a travelling field deflects nearby incoming hazards for five
seconds without consuming the ordinary shield. Fuel, shield, laser and cargo pickups are unaffected. The existing landing-mission rocket engine sound plays
while left/right thrust actually consumes fuel and stops when steering stops.
Local bests remain keyed by pilot and difficulty, never skin; the leaderboard
shows banked cargo-delivery points. Distance records are retained separately. A static translucent ghost marks the previous record distance with
the saved final lateral position and attitude; older records use a centred
ghost because that pose was not recorded. The marker appears as the player
approaches the record and scrolls downward as it is passed. Earlier private playtest records are preserved but not directly
comparable because automatic speed and difficulty have changed. The original
six missions, local landing ghosts, career and online adapter are unchanged.
Landing and career scores retain the existing online service; Asteroids delivery scores and distance records remain device-local for now.

Architecture: `dist/ascent-core.js` independent deterministic simulation,
`dist/ascent-art.js` three palette treatments, `dist/ascent-ui.js` shared
control/screen integration. The production `dist/online.js` adapter remains active for the original landing and career score service; the Supabase schema and configuration are unchanged.
Run `node tests/ascent.test.cjs` to test launch, staging, hazards, collisions,
control, fuel, shield and pickups, laser telegraph and collision,
50 stationary flights (all crash in 11.3–18.4 seconds in space), and 16
look-ahead steering simulations (all survived the 35-second check). Original landing engine
and all three original renderer bodies are byte-identical to Alpha 0.4.

## Alpha 0.6 — flight timer and fuel tuning

Six original landing missions have an elapsed-flight clock (MM:SS), with
Career displaying the sum of all flight attempts, including failed attempts.
The clock excludes setup, demos, pauses and end animations. Final career
reports include total time. Thrust now consumes fuel at twice the previous
rate at both full and half power; acceleration and tanks are unchanged.
Asteroids physics and its separate HUD remain unchanged.
Online flight proof format 2 uses the new fuel rate; verifier retains format 1
compatibility for existing clients and queued submissions. Existing
leaderboard records, user data and database schema are retained. Historical
scores reflect their original fuel balance.

## Alpha 0.7 — Flight Log and achievement collection


Career and Flight Log occupy matching menu tiles. The log is per local pilot,
with six rank milestones and sixty gameplay-earned patches. Landing and
ascent records, career results, and elapsed flight time are recorded once per
completed attempt (including failed attempts); Asteroids counts each leg.
Existing saved bests unlock only documented achievements, not fabricated
historical flight counts or time. Skins are cosmetic and share progression.
Leaderboard scopes are Worldwide, Friends, and Challenges. Friends filters available
worldwide top-ten scores by locally saved callsign; it is not an independent
server-side friends ranking. Challenges are personal score targets with
mission and difficulty, optional friend callsign, play and copy actions, and
local completion tracking. No accounts, invitations or server schema changes
are introduced. Run `node tests/flight-log.test.cjs` to verify progression,
pilot separation, historical import, friend handling, and score targets.

### Collectible mission patches
18 original mission patches and six rank insignia have distinct 50s printed,
80s phosphor/vector, and 90s native 48-pixel treatments. Visuals are cosmetic;
the earned state and rank thresholds are identical across skins. Locked patches
are muted; selecting one displays its full artwork and unlock criterion.
`dist/patch-gallery.html` compares all 72 originals without unlocking anything.
The generated PNGs are checked in; `python scripts/draw-patches.py` reproduces
them with Pillow. No external mission patch or game artwork is used.

### Expanded achievement collection
60 achievement patches across seven categories, plus the same six ranks.
Bronze/silver/gold/platinum rims are rendered independently for each skin.
Second Chance and Rift Rider are concealed in the game until earned (the
separate design gallery intentionally reveals all artwork). Use category and
earned-only filters in the Flight Log. No changes to scores, ranks, mission
physics or Supabase; the new stats are stored in the existing local log.
New telemetry records contact fractions, safe-flight duration, craft/option,
Career stars and time, and per-leg ascent events. Wormhole escapes require
actual outward thrust; twin-shot dodges require both shots to pass naturally;
laser and force-field tallies measure individual activations. Deep Space clean
streak resets on a new expedition or on an impacted leg. Flight time targets
are provisional: Tower 35s, Ship 45s, Moon 50s, Mars 45s, Station 40s, Asteroid
45s; Career 240s, inclusive of failed attempts. Old records award only proven
achievements. The collection includes 198 assets (60 patches and six rank
insignia in each of three skins); `scripts/draw-patches.py` reproduces them.
Run `node tests/achievement-expansion.test.cjs` and
`node tests/achievement-telemetry.test.cjs` alongside the existing test suite.

## Alpha 0.8 — Interactive Flight School and game categories

The main menu offers Flight School, six **Landing Missions**, expandable
**Game Modes** (Asteroids is the first), and Pilot Career (Career and Flight
Log). All three cosmetic skins use the same structure. New pilots can start
Flight School immediately or skip it entirely.

Seven exercises reuse the actual Cadet flight and Asteroids simulation and
controls with deterministic practice starting positions and unlimited fuel.
Flight School opens directly into one continuous play screen. Brief typed prompts, glowing controls, highlighted instruments and directional cues replace the briefing pages. Each completed exercise automatically advances after short feedback; practice waits for the first input at each new exercise. Coaching covers
thrust, drift correction, instruments and guides, precision lunar landing,
tower catch, orbital docking and a scripted Deep Space dodge/cargo/field drill.
Retries are unlimited. Practice never creates scores, ghosts, Career attempts,
or ordinary flight statistics; only per-pilot lesson completion is saved.
Completing all seven unlocks the new silver Flight School Graduate patch,
bringing the collection to 61 achievements and six ranks, 201 total PNGs across
three skins. Existing achievement criteria, gameplay and score verification
remain unchanged. The production online adapter remains active for ranked landing and Career flights; Flight School and Asteroids remain device-local.

Run `node tests/flight-school.test.cjs` to verify every flight exercise,
graduation, pilot separation, score isolation and saved option restoration.
