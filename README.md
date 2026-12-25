# Retro Rockets — selectable visual skins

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
