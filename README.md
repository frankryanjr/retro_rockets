# Retro Rockets — Alpha 0.7

A retro rocket-landing arcade game with six landing missions, Career mode and the Asteroids deep-space expedition.

**[Play the current production game](https://retro-rockets-atomic-space-race.early-wood-3287.chatgpt.site)**

## Current release (27 December 2026)

- 50s illustrated science-book, 80s vector arcade and 90s pixel skins; identical controls, physics and scoring.
- Career and Flight Log: six ranks, 60 achievements, 198 skin-specific mission and rank insignia images.
- Worldwide verified landing/Career leaderboard, local Asteroids cargo scores, Friends filter and personal Challenges.
- Original six landing missions now have timers and double fuel burn. Asteroids adds 5,000 km Deep Space checkpoints, cargo, hazards and power-ups.

## Repository layout

- `dist/`: canonical complete static game and assets. Serve with `python3 -m http.server 8000 --directory dist`. The root `index.html` and its runtime assets mirror this build for convenient GitHub Pages/static hosting.
- `releases/alpha0.7/`: immutable complete game snapshot. Existing Alpha 0.1–0.3 HTML snapshots remain untouched.
- `scripts/draw-patches.py`: reproducible badge and rank artwork generator (Pillow).
- `supabase/`: existing Retro Rockets migration and Edge Function/verifier source. No database or backend changes in Alpha 0.7; do not redeploy migrations simply to update the game.
- `tests/`: eight automated Node test suites. Run `for t in tests/*.cjs tests/*.mjs; do node "$t" || exit; done`.
- `docs/`: current state, release history, skin guidelines, leaderboard architecture, and release workflow.

For itch.io, ZIP the contents of `dist/` (put `index.html` at the ZIP root), not just the HTML file. The public game is hosted on ChatGPT Sites; publishing to GitHub Pages or itch.io is a separate action.

Player data is not keyed by skin. Flight Log, friend names, personal challenges and Asteroids scores remain device-local for now. Named landing/Career scores use the existing Supabase service. Guest play does not register online. The patch gallery is an unlinked design reference and reveals secret patch art.
