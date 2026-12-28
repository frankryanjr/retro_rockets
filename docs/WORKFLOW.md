# Workflow
1. Read README and CURRENT_STATE first. Use `dist/` as the canonical game source, with the shared core and skin renderers.
2. Develop privately. Run all nine Node test suites and review the game in all three skins; check the landing, Career, Asteroids, Flight School, Flight Log and leaderboards.
3. Frank approves production promotion. Keep the existing public score adapter active; do not deploy the private no-op adapter.
4. Save the approved source and deploy to the existing public game URL. Confirm production version and smoke-test without creating fake ranked scores.
5. Sync the exact static build to GitHub `dist/` and root mirror; archive a new immutable `releases/<version>/` snapshot. Never edit old release snapshots. Update CHANGELOG, CURRENT_STATE and related docs.
6. Publish to GitHub Pages or itch.io only as separately requested. For itch.io ZIP all contents of `dist/`, with index.html at ZIP root.

Never commit private credentials, user data or service-role keys. Keep Dob Defender's gameplay and backend tables untouched.
