# Leaderboard plan (proposal, nothing built)

Same pattern as Dob Defender, fully separate from it.

- Supabase project for Retro Rockets, Edge Function `retro-rockets-leaderboard`
- Tables `rr_players` and `rr_score_history`
- Callsign: suggested, editable, unique, 3-18 characters
- Browser key `retrorockets.player.v1`
- One unique ID per run, so a retry can't create a duplicate
- Server-side score limits and rate limiting; row-level security on
- Top 50, ten per page

## Proposed ranking
Career runs only. Score is the sum of mission scores, plus 500 per spare life on completion.
Submitted on Career Complete or Game Over. Show craft, level (Pilot scores double), missions completed and version.

## To decide
1. Career only, or also a board per location?
2. One board, or separate Cadet and Pilot boards?
3. Is account recovery across devices needed?
4. Check Supabase free-plan capacity before creating a second project.

## itch.io
New HTML project under Stargazerman, slug `retro-rockets` if free. Upload the approved file as `index.html`.
