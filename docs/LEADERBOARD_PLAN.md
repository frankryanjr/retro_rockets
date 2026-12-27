# Leaderboard and social architecture

## Live foundation
Retro Rockets uses its dedicated namespaced tables in the existing Supabase project, isolated from Dob Defender. `rr_players` stores callsigns and hashed per-device tokens, `rr_best_scores` stores one verified best score per player/mission/difficulty with replay, and `rr_rate_limits` protects the Edge Function. RLS is enabled, browsers cannot write directly, and the Edge Function validates deterministic flight proofs before saving. Only the public publishable key is shipped; service credentials remain server-side.

- Endpoint: `supabase/functions/retro-rockets/`.
- Migration: `supabase/migrations/20261225_retro_rockets_foundation.sql`.
- Worldwide top ten for Career and each original mission, with Overall / Cadet / Pilot filters. Ghost playback uses recorded mission conditions.
- Skin is cosmetic; no skin-specific scores.
- Asteroids cargo delivery points and distance remain local.
- Alpha 0.6+ uses proof format 2; legacy format 1 remains accepted.

## Flight Log release
- Friends: locally saved callsigns filter the returned worldwide top ten (not a complete separate server ranking).
- Challenges: locally saved mission/difficulty score targets, play and copy/share actions, progress tracking.
- Flight Log saves rank, achievements and attempt stats on the current browser per pilot; existing scores unlock only proven patches.
- No new Supabase schema or service deployment required for Alpha 0.7.

## Next steps (not implemented)
Account recovery and cross-device sync; server-side friend groups/requests, independent rankings, challenge IDs and invitations, validated Asteroids scores, and synced achievements. Keep changes incremental and separate from Dob Defender.
