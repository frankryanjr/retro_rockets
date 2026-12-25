# Leaderboard plan (proposal, nothing built)

Same pattern as Dob Defender, fully separate from it.

- Supabase project for Retro Rockets, Edge Function `retro-rockets-leaderboard`
- Tables `rr_players` and `rr_score_history`
- Callsign: suggested, editable, unique, 3-18 characters
- Browser key `retrorockets.player.v1`
- One unique ID per run, so a retry can't create a duplicate
- Server-side score limits and rate limiting; row-level security on
- Top 10 career best scores, followed by top 10 mission best scores for each location: Tower, Drone Ship, Moon, Mars, Station, Asteroid.

## Proposed ranking
Career ranking: Score is the sum of mission scores, plus 500 per spare life on completion.
Submitted on Career Complete or Game Over. Show craft, level (Pilot scores double), missions completed and version.

## To decide
3. Is account recovery across devices needed?
4. Check Supabase free-plan capacity before creating a second project.

## itch.io
New HTML project under Stargazerman, slug `retro-rockets` if free. Upload the approved file as `index.html`.

## Ghost racing (requested 25 December 2026)
Each ranked entry should offer a playable ghost of that run. Proposed implementation: store versioned replay data and mission settings with scores; render a non-colliding translucent rocket, matching recorded conditions. Career replays should retain each mission's flight. Decide difficulty/craft grouping, sea-state comparability, replay validation and storage limits before implementation.

## Leaderboard filters (approved 25 December 2026)
Three buttons: Overall, Cadet, Pilot. Overall combines both difficulties and is the proposed default. Selecting a filter updates career top 10 and all six mission top 10 sections in place. Ghost playback remains available in every filter. Existing score weighting remains unchanged unless separately approved.

## Ghost control (approved 25 December 2026)
Use a ghost-shaped icon instead of the triangular/circular play icon, retaining the PLAY label. Apply consistently to career and all mission leaderboard entries across Overall, Cadet and Pilot filters. Provide an accessible label identifying the selected pilot's ghost.
