# Changelog

## Alpha 0.8 (28 December 2026)
- Continuous Flight School: seven interactive exercises using real flight physics, simple typed instructions, pulsing controls and HUD guidance, automatic progression, inline retries and per-pilot resume.
- Unlimited practice fuel; no ranked scores, replays or ordinary flight statistics. Graduate patch in all three skins (61 achievements and six ranks, 201 PNGs total).
- Six Landing Missions are separated from Game Modes (Asteroids); Career and Flight Log remain paired.
- Existing production online score adapter and database unchanged; Flight School and Asteroids remain local. Nine test suites passed, public Flight School and Worldwide leaderboard verified.
- Production deployment version 14, immutable static snapshot archived under `releases/alpha0.8/`.

## Alpha 0.7 (27 December 2026)
- Flight Log beside Career, six rank milestones, 60 gameplay-earned patches, seven categories, and skin-specific artwork (198 PNGs total).
- Stats include flights, landings/docks, flight time and mission evidence; eligible old records are imported without inventing historical stats.
- Worldwide / Friends / Challenges leaderboard scopes. Friends filtering and personal score targets stay local, while original online service remains active.
- Production deployment version 13; full source, tests and static snapshot archived.

## Alpha 0.6
- Landing and cumulative Career flight timers; double thrust fuel consumption; proof format 2, with format 1 still accepted.

## Alpha 0.5
- Asteroids deep-space expedition: cargo, shields, left/right controls, independent staging, progressively harder hazards, UFOs, docking every 5,000 km, wormholes and teleporting rifts, force-field and laser power-ups.

## Alpha 0.4
- Approved 90s pixel skin added alongside 50s and 80s; 60s concept discarded.
- Connected worldwide landing and Career leaderboard via Supabase; per-pilot bests and recorded flight ghosts. Skins remain cosmetic.


## Alpha0.3 (25 December 2026)
Approved for promotion to `main/index.html`; immutable archive `releases/retro-rockets-alpha0.3.html`.
- Select either the finished 50's Skin or original 80's Skin on the main screen. Preference saved on the same browser, with 50's as the initial default.
- One shared gameplay engine and scoring/replay system; switching does not reset pilot data or change flight mechanics.
- Back button and saved Sound ON/OFF toggle on mission selection; audio is shared across skins.
- Station beacon flashes green when safe and red when speed, drift or tilt gives a flight warning, in both skins. The demonstration changes to green on the stabilised approach.
- Embedded fonts and their license notices; no network font dependency.
- Only those two skins are included. 60's skin remains a design concept.
- Both menus, mission setup and launch were browser-tested; preference persistence tested after reload. The production variant differs from the tested build only in the displayed version labels.

## Alpha0.2 (25 December 2026)
Approved and promoted to `main/index.html`; archived unchanged as `releases/retro-rockets-alpha0.2.html`.
- Redesigned mobile-friendly retro arcade menu with six single-mission tiles followed by a career tile and leaderboards.
- Pilot selection, streamlined mission setup, opaque rounded arcade demo screen, and clearer spacing and launch controls.
- Mission demonstrations play once per mission, then freeze on the final scene with the player's personal best rather than the landing status; no demo progress line or pause control.
- Career top ten and separate top tens for all six missions, with Overall/Cadet/Pilot filters and ghost-icon replay actions for recorded scores.
- Simplified RUD! crash heading and immediate retry; existing flight physics and controls retained.
- Browser-local scoring and recorded ghost races; worldwide leaderboard and replay backend not yet connected.
- Production copy differs from the approved test build only in the two version labels (removing the test designation).

## Alpha0.1 (24 December 2026)
First repository version. Built in chat as "Chopstick Catch", renamed Retro Rockets.
- Lunar Lander style flight with tower catch
- Drone ship with sea states and buoy
- Moon, Mars, ISS-style station and spinning asteroid
- Side and upward scrolling
- Career mode, stars, ghost replay, guides, pause
- Retro explosion, chime and docking sounds
- Hazards were added, then removed
