# Current state (27 December 2026)

## Approved production
- Alpha 0.7, public production deployment version 13.
- Play: https://retro-rockets-atomic-space-race.early-wood-3287.chatgpt.site
- Site source commit: `c27f5e4cd5f73db7603ea2fee7b67de2277b60ae`.
- Canonical game: `dist/index.html` (Git blob `bf4f198cea483b4777e2f718bb83133a964c24b4`), with root mirror and immutable archive `releases/alpha0.7/`.
- Alpha 0.1–0.3 historical releases remain unchanged. GitHub Pages and itch.io deployment are separate; not published there by this release.

## Current functionality
- Six original landing missions, Career, Asteroids, local ghosts and online landing score ghosts.
- Three cosmetic skins: 50s, 80s, 90s. 60s concept rejected.
- Flight Log: six ranks, sixty patches across seven categories, four tiers of rarity, two secret patches, category/earned filters. Existing bests unlock only demonstrably earned patches; flight totals count newly logged flights.
- Asteroids: automatic staging, touch steering, shields, cargo, pickups, power-ups, increasingly varied hazards, 5,000 km station spacing, wormholes (level 2), twin-shot UFOs (level 3), laser (level 4), filaments (level 5). Delivery points and altitude bests are device-local.
- Landing timers and cumulative Career flight time (includes failed attempts); fuel consumption doubled from earlier releases.
- Worldwide landing and Career scores verified by the existing Supabase service; Friends filters the available online top ten for saved callsigns; Challenges are local score targets with copy/share text. No synced friends, invitations, user recovery, or synced Flight Log yet.

## Verification
- Eight Node test suites passed, including all sixty achievement criteria, 180 patch PNGs, telemetry tests, Asteroids physics, art and UI, landing fuel/timing and backward-compatible proof validation.
- Production browser displayed Alpha 0.7, three skins, Flight Log (0/60 on Guest) and confirmed Worldwide verified scores; no test score/pilot was created on the live service.
- Time thresholds remain provisional for balancing: Tower 35s, Ship 45s, Moon 50s, Mars 45s, Station 40s, Asteroid 45s, Career 240s.
