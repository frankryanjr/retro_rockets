# Retro Rockets | GitHub, itch.io and a worldwide leaderboard

**Handover for a new development chat • Frank Ryan • 24 December 2026**

## Start here

Frank is already developing **Retro Rockets**. His goal is to keep its source and approved releases on GitHub, let people play in a browser on itch.io, and give everyone a shared Retro Rockets leaderboard. **Dob Defender is the working example.** Keep its game, players, scores and publishing settings untouched.

**First task for the new chat** — Inspect the latest Retro Rockets files Frank has provided and check for an existing repository and backend. Identify the entry file, assets, scoring rules and the point where a run finishes. Report what exists and the smallest next step. If the current build is missing, ask Frank for it. Preserve his existing game. This handover alone gives no permission to create, commit, deploy or publish anything.

## 1. Where Dob Defender lives

Dob Defender is a mobile browser game. The player aims a laser-equipped Dobsonian telescope, defends an observatory, rescues cows and fights a mothership every third night. A game can span several nights. The final score belongs to the whole run.

| What you need | Where to find it |
| --- | --- |
| Source of truth | [frankryanjr/dob-defender-mobile](https://github.com/frankryanjr/dob-defender-mobile) on GitHub |
| Approved game | [main/index.html](https://github.com/frankryanjr/dob-defender-mobile/blob/main/index.html) and [versioned release archives](https://github.com/frankryanjr/dob-defender-mobile/tree/main/releases) |
| Public browser game | [GitHub Pages](https://frankryanjr.github.io/dob-defender-mobile/) |
| Public itch.io game | [Stargazerman’s Dob Defender](https://stargazerman.itch.io/dob-defender) · itch.io project ID `5233326` |
| Human-readable leaderboard | Open either game. On itch.io choose **Run game** first. Tap **Nights Defended Worldwide** on the start screen or **View Leaderboard** after Game Over. |
| Public score feed | [Top 50 runs as JSON](https://kdmxkvgoxmyvzkyssvua.supabase.co/functions/v1/dob-leaderboard) · use GET for inspection only |
| Backend administration | [Supabase project Dob Defender](https://supabase.com/dashboard/project/kdmxkvgoxmyvzkyssvua) · [Edge Functions](https://supabase.com/dashboard/project/kdmxkvgoxmyvzkyssvua/functions) · [Table Editor](https://supabase.com/dashboard/project/kdmxkvgoxmyvzkyssvua/editor) · authorised sign-in required |

**Live check on 24 December 2026.** GitHub Pages and the embedded itch.io game both displayed **Alpha2.83**. I opened the board on both sites and compared the first ten rows. They matched. The GitHub handover’s last recorded itch.io upload was Alpha2.82, so it lagged behind the public game. No test score was submitted.

## 2. How one score reaches other players

GitHub stores the files and release history. GitHub Pages serves the browser game. itch.io hosts a separately uploaded copy. Both copies call the same Supabase service over HTTPS. Supabase stores the shared results, so a player on itch.io can see a qualifying run played on GitHub Pages and vice versa.

1. **Register a callsign.** On first play, the game suggests a name the player can edit. It must be unique, 3–18 characters, starting with a letter or digit. Letters, digits, spaces, underscores and hyphens are allowed. The browser generates a random secret and sends it with the nickname to the `dob-leaderboard` Edge Function. Players need no GitHub or Supabase account.
2. **Remember the player.** The function hashes the secret and calls `dd_register_player`. The browser stores the returned player ID, nickname, personal best, best night and the original secret in `localStorage` under `dobdefender.player.v1`. The service also supports renaming and profile lookup.
3. **Finish the run.** After the final tally, tapping **Game Over** calls `ddFinishGameOver()`, which triggers `ddSubmitScore(score, night)` for a registered player. Continuing to another night does not submit a score.
4. **Save and acknowledge.** The game posts the action `score` with `id`, `secret`, `score`, `night` and `version`. The function forwards the player ID, hashed secret and run details to `dd_update_player`. The game updates the personal best from the response, shows upload status and refreshes the board. A failed upload offers a retry.
5. **Show the rankings.** A GET request reads `dd_score_history`, joins nicknames from `dd_players`, sorts by score descending and returns up to 50 runs. The game shows ten rows per page with rank, player, score, night and version.

**A successful upload and a top-50 place are different outcomes.** A player can hold multiple places. The API uses the older field names `best_score` and `best_night` for each ranked run. One in-game message still says only the highest score appears. The deployed function and release history confirm that individual runs count.

**A shared board does not guarantee a shared login.** Browser storage depends on the site and browser profile. A new phone, cleared site data or switching between itch.io and Pages can leave the player without their saved identity. A callsign alone cannot restore it. Decide whether Retro Rockets needs account recovery before promising cross-device play.

## 3. Recommended Retro Rockets setup

These names are proposals. Check for existing resources and Frank’s preferences before using them.

| Component | Proposed choice |
| --- | --- |
| GitHub | A separate repository named `frankryanjr/retro-rockets`. Keep the existing source and assets, a short README, build instructions, release history and a current handover. |
| Playable build | Use `index.html` as the browser entry point. Keep immutable approved builds in `releases/` and keep test builds separate. |
| Supabase | Prefer a separate **Retro Rockets** project after checking available capacity and cost. Use `retro-rockets-leaderboard`, `rr_players` and `rr_score_history`. Keep database migrations and function source under version control. |
| Browser identity | Use a separate key such as `retrorockets.player.v1`. Never import Dob Defender player secrets. |
| itch.io | Create a separate HTML game under **Stargazerman**. Check availability of the slug `retro-rockets`. Leave the Dob Defender project untouched. |

### Build the scoring service

- Give the Pages and itch.io production builds **the same Retro Rockets endpoint**. Keep test scores in an isolated test environment. Never send Retro Rockets results to the Dob Defender URL.
- Support callsign registration, score submission and reading the top 50. Use the actual Retro Rockets scoring rules. Add a field such as level or distance only if the game uses it. Send the displayed build version with every result.
- Assign each run a unique ID and reuse it on retry. Enforce uniqueness in the database so a lost response cannot create two entries for one run. Keep personal bests separate from run history.
- Keep privileged keys in server-side secrets. Restrict direct table access, enable row-level security on exposed tables, validate identity and score limits on the server, rate-limit requests and return only public ranking fields. A browser-reported score alone cannot prove fair play.
- Handle browser preflight requests and test cross-origin access from both deployed games, including the actual itch.io game frame. Show a clear error and retry option if a connection fails.

### Publish a tested release

1. **Prepare the build.** Verify the latest source and provide Frank with a complete downloadable HTML test build. Test the controls, game over, restart, registration and scores. Record the version and remaining checks. Obtain explicit approval before publishing.
2. **Save on GitHub.** Archive the approved build under a unique version. Verify its file hash against the approved copy. Update the production entry point and documentation. If using Pages, configure the publishing source, check deployment and open the live page to verify the version.
3. **Upload separately to itch.io.** Choose **HTML** as the project type. Upload the exact approved standalone HTML, or a ZIP with `index.html` at its root and all required assets at matching relative paths. Select the upload for browser play, configure the embed and mobile settings, save and test the preview. Publish only with Frank’s approval. Future GitHub changes require a separate itch.io update under this workflow.
4. **Prove the two copies share results.** In an isolated test setup, play a qualifying run on Pages as one player. Open the itch.io preview in another browser as a second player. Check the first score, play another run and refresh Pages. Confirm both scores, correct versions, repeat runs, a failed upload followed by retry, and no duplicates. Repeat the mobile check on Android.
5. **Record the release.** Save the commit, archive hash, public URLs, version observed on each site, checks performed and first outstanding task. Keep the previous approved build for rollback.

## 4. Reference material for the next developer

For Dob Defender work, read the current [README](https://github.com/frankryanjr/dob-defender-mobile/blob/main/README.md), the full [workflow](https://github.com/frankryanjr/dob-defender-mobile/blob/main/docs/WORKFLOW.md) and [current state](https://github.com/frankryanjr/dob-defender-mobile/blob/main/docs/CURRENT_STATE.md), then follow the repository’s onboarding instructions. The [handover](https://github.com/frankryanjr/dob-defender-mobile/blob/main/docs/HANDOVER.md) records the itch.io upload procedure. The [changelog](https://github.com/frankryanjr/dob-defender-mobile/blob/main/docs/CHANGELOG.md) explains the shift to ranking individual runs in Alpha2.67.

The [inspected GitHub revision](https://github.com/frankryanjr/dob-defender-mobile/commit/096fbdc4096dd6286e407388589eca036b319391) contained an Alpha2.83 production file of 3,834,119 bytes. Its verified Git blob ID matched the release archive at `e66a8aa9102294e0f9e26a64a31fda141b90eb60`. The deployed `dob-leaderboard` function was active at version 3. This review covered the game code, function source and public displays. It did not independently verify the internal database routines or submit a live score.

**Platform guides** · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [itch.io HTML games](https://itch.io/docs/creators/html5) · [Supabase browser requests](https://supabase.com/docs/guides/functions/cors) · [Supabase data access](https://supabase.com/docs/guides/api/securing-your-api) · [Browser storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
