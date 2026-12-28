# Current state (28 December 2026)

## Approved production
- Alpha 0.8, public production deployment version 14.
- Play: https://retro-rockets-atomic-space-race.early-wood-3287.chatgpt.site
- Site source commit: `3557184c529ec8ff0e46cb3615630e02a4b91b45`.
- Canonical game: `dist/index.html` (Git blob `486e0529b3a9d2735d363e73219c6badd6c5039e`), with root mirror and immutable archive `releases/alpha0.8/`.
- All previous historical releases remain unchanged. GitHub Pages and itch.io deployment are separate; not published there by this release.

## Current functionality
- Six original Landing Missions, separate Game Modes group with Asteroids, Career and Flight Log, local ghosts and online landing score ghosts.
- Flight School: seven continuous, unranked practice exercises, typed prompts and visual control cues, automatic progression, inline retry, unlimited fuel and per-pilot resume. Completing all exercises earns the Graduate patch; no scores or standard flight stats are recorded.
- Three cosmetic skins: 50s, 80s, 90s. 60s concept rejected.
- Flight Log: six ranks, 61 patches across seven categories, four tiers of rarity, two secret patches, category/earned filters. Existing bests unlock only demonstrably earned patches; flight totals count newly logged flights.
- Asteroids: automatic staging, touch steering, shields, cargo, pickups, power-ups, increasingly varied hazards, 5,000 km station spacing, wormholes (level 2), twin-shot UFOs (level 3), laser (level 4), filaments (level 5). Delivery points and altitude bests are device-local.
- Landing timers and cumulative Career flight time (includes failed attempts); fuel consumption doubled from earlier releases.
- Worldwide landing and Career scores verified by the existing Supabase service; Friends filters the available online top ten for saved callsigns; Challenges are local score targets with copy/share text. No synced friends, invitations, user recovery, or synced Flight Log yet.

## Verification
- Nine Node test suites passed, including all 61 achievement criteria, 183 patch PNGs and 18 rank insignia, telemetry, all seven Flight School exercises, Asteroids physics, art and UI, landing fuel/timing and backward-compatible proof validation.
- Production browser displayed Alpha 0.8, all three skin choices, the reorganised menu and Flight School's first typed prompt; pause and exit worked, and Worldwide showed Verified scores. No test score or named pilot was created on the live service.
- Time thresholds remain provisional for balancing: Tower 35s, Ship 45s, Moon 50s, Mars 45s, Station 40s, Asteroid 45s, Career 240s.
