# Visual skins

Alpha0.3 ships two selectable visual skins. One physical simulation, set of controls, pilot roster, score/replay storage, leaderboards and audio system serves both skins. The main screen generates its choices from the skin registry. `rr-visual-skin` is a device-local setting.

- **50's Skin**: approved dark illustrated science-annual aesthetic; cream/gold lettering, muted navy backgrounds, coloured craft and mission artwork. Preserved from the approved 50's playtest.
- **80's Skin**: original Alpha0.2 green vector cabinet, pixel lettering, Courier-style type and amber highlights. Both skins share Back/audio controls and the green/red docking beacon safety logic.
- **60's Skin**: concept only, not yet implemented.

## Add future skins

In `index.html`, register the visual renderer in `renderers` (draw, drawExample and hud), the theme CSS sheet and title/launch artwork in `skins`, and the corresponding mission icon renderer. The skin picker is generated from `skins`; retain existing title/launch artwork IDs. Keep physics, scoring, demo timing, controls, data storage and station safety shared. Test on a private build before promoting and archiving a new release. Keep approved archived skin builds immutable.
