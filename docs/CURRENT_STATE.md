# Current state (25 December 2026)

## Approved production repository build
- Build: Alpha0.3, the selectable-skins release, approved by Frank on 25 December 2026.
- Production entry: `main/index.html`. Immutable archive: `releases/retro-rockets-alpha0.3.html`.
- Both files have Git blob SHA `4624debf790247793f72d9e9af5471cbb95403f0` and SHA-256 `329a15c6c60fe75264c5bf492cd191e56cc3bbb2d5649225bf985a065bc02611`.
- Previous Alpha0.2 and Alpha0.1 archives remain unchanged. Alpha0.2 Git blob SHA `7cea2e27b5b868015deded4bce9df71013a99445`; Alpha0.1 Git blob SHA `f88bd0e001fd936e0a774fd05bf19e8ada29bcad`.
- Public GitHub Pages deployment has not yet been verified. itch.io publishing has not been performed.

## Approved visual skins
- 50's Skin: finished dark illustrated Atomic Age look, initial default.
- 80's Skin: original green-vector arcade look.
- Selector on the opening screen; preference remembered using `rr-visual-skin` in browser storage.
- Back and audio toggle on mission selection; both station renderers share the same flight safety check for green/red beacon.
- 60's Skin: design concepts only, not in this release. Future skins can be added independently.

## Test provenance
- Approved two-skin private playtest source commit `44b50610f79f26890e31f47146286666de8c779f`.
- Production source changes only the three visible Alpha 0.2 version labels to Alpha 0.3. The physics core is byte-identical to Alpha0.2.
- Both skins' title/mission menus, mission setup, live launch and saved preference after reload were verified in the browser. Shared station safety and audio logic passed controlled tests. Complete human-played mobile career/ghost races have not been independently retested in Alpha0.3.

## Features
- Six single missions, career mode, pilot selection, streamlined setup and rounded opaque demo screens. Demos play once per mission, then show a still with the player's best score.
- Career top ten, six mission top tens, Overall/Cadet/Pilot filters, ghost icons, browser-local personal best scores and recorded ghost races with matching seeds/settings for new scores. Legacy score-only entries do not offer a fake replay.
- Online leaderboard remains unconnected. Storage is browser-local, including legacy `cc-` keys and new `rr-record-v2-` records. Scores do not automatically transfer between different site origins or devices; switching skins on the same origin does not reset scores.

## Open items
1. Enable/verify public GitHub Pages deployment and publish the approved build to itch.io when ready.
2. Complete human-played career and ghost flights on mobile; check Pilot/asteroid difficulty and docking beacon during a full approach.
3. Set up separate Retro Rockets worldwide scoring and replay backend after confirming capacity and remaining decisions in LEADERBOARD_PLAN.md. Leave Dob Defender untouched.
4. Design and test additional skins separately before release.
