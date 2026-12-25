# Current state (25 December 2026)

## Approved production repository build
- Build: Alpha0.2, approved by Frank on 25 December 2026.
- Current production entry: `main/index.html`. Immutable archive: `releases/retro-rockets-alpha0.2.html`.
- Both files have Git blob SHA `7cea2e27b5b868015deded4bce9df71013a99445` and SHA-256 `82d0d5a146a762160e3a8dce6266d62e04ac1b0f32b35a84afb820c89e8e30c9`.
- Promotion commit: `3560ed5e3aa7f9aec42b643fd5a575f134bb2221`.
- Alpha0.1 remains archived and unchanged: `releases/retro-rockets-alpha0.1.html`, SHA-256 `d80b1aa87c16a0ac62e1cbe9412e64dc0840e47fd717c1100048b8ea55d1894f`.
- GitHub Pages public deployment has not been verified; the repository settings require an authenticated owner session. itch.io publishing has not been performed.

## Private test build
- Private playtest: https://retro-rockets-alpha-fr.early-wood-3287.chatgpt.site
- Approved source: Sites version 17, commit `21a447be15933f1cd9d6be83104821335c3ff4fb`, SHA-256 `f9ce255c91cecf1b290d4010038ca10dd7365e7bea0423141c0f6398244ae7e9`.
- The production HTML is the same approved build except for removal of the test designation in the page title and displayed version label. The private site remains unchanged.
- Earlier review copy: `Retro_Rockets_Alpha0.2_Test.html` in the Library (not the final approved revision).

## Features and validation
- Six single missions, career mode, pilot selection, streamlined setup and rounded opaque demo screens. Demos play once per mission, then show a still with the player's best score.
- Career top ten, six mission top tens, Overall/Cadet/Pilot filters, ghost icons, browser-local personal best scores and recorded ghost races with matching seeds/settings for new scores. Legacy score-only entries do not offer a fake replay. No sample scores shown as real.
- JavaScript syntax checks passed. Controlled automated tests passed for thrust, tilt, crash, fresh restart, successful landings at all six locations, six-stage career scoring, spare-life bonus, crash retry, local best, ghost record and menu return. Prior desktop checks and Frank's Android review informed the UI revisions.
- Complete human-played career/ghost races have not been independently retested in the production copy.
- Online leaderboard remains unconnected. Storage is browser-local, including legacy `cc-` keys and new `rr-record-v2-` records. Scores do not automatically transfer between different site origins or devices.

## Open items
1. Enable/verify public GitHub Pages deployment and publish the approved build to itch.io when ready.
2. Complete human-played career and ghost flights on mobile; check Pilot/asteroid difficulty, sounds and buoy flash.
3. Set up separate Retro Rockets worldwide scoring and replay backend after confirming capacity and remaining decisions in LEADERBOARD_PLAN.md. Leave Dob Defender untouched.
