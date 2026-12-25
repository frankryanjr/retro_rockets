# Current state (25 December 2026)

## Approved repository baseline
- Build: Alpha0.1, `releases/retro-rockets-alpha0.1.html`
- SHA-256: `d80b1aa87c16a0ac62e1cbe9412e64dc0840e47fd717c1100048b8ea55d1894f`
- `main/index.html` and the approved release are unchanged. Not on itch.io or GitHub Pages yet.

## Alpha0.2 private test build
- Private playtest: https://retro-rockets-alpha-fr.early-wood-3287.chatgpt.site
- Deployed 25 December; Sites source commit `6329748e21db98c82bb14e22106f2a1fe53b2b94`.
- Standalone review copy saved in ChatGPT Library under Retro Rockets: `Retro_Rockets_Alpha0.2_Test.html` (SHA-256 `5775c85884711d5836bd9ad972878cae59c7e4d545e0ba08b1d6dd3aa36b5872`).
- Career top ten, six mission top tens, Overall/Cadet/Pilot filters, ghost-shaped PLAY controls, local best scores and recorded ghost races with matching seeds/settings for new scores. Legacy score-only entries do not offer a fake replay. No sample scores shown as real.
- Demo loops automatically without a progress line or pause button. Version displayed on title screen. Existing controls and flight physics retained.
- Validation: JavaScript syntax, automated ranking/replay/score-storage tests (controlled fixtures), desktop browser check of filters/mission setup/launch. Android and complete human-played career/ghost races not yet tested.
- Online leaderboard remains unconnected. Storage is browser-local, including legacy `cc-` keys and new `rr-record-v2-` records.

## Open items
1. Frank to playtest Alpha0.2 on Android and approve before promoting it to GitHub's main build and archiving a release.
2. Test complete career, mission and ghost flights on mobile; check Pilot/asteroid difficulty, sounds and buoy flash.
3. Set up separate Retro Rockets worldwide scoring and replay backend after confirming capacity and remaining decisions in LEADERBOARD_PLAN.md. Leave Dob Defender untouched.
4. Publish approved build on GitHub Pages and itch.io only after Frank approves.
