# Visual skins

Three approved skins ship in Alpha 0.7: 50s (illustrated science annual), 80s (green vector/Courier arcade), 90s (blue/teal/orange native pixel arcade). The 60s concept was not approved.

The same physics, controls, score keys, pilot data, and Flight Log apply to every skin. Preference is saved locally in `rr-visual-skin`.

In `dist/index.html`, register renderer (draw, drawExample, hud), CSS, title/launch artwork and mission icons in the shared skin registry. `dist/ascent-art.js` covers Asteroids. `dist/patches/` contains the 60 achievement and six rank treatments per skin; regenerate artwork with `python scripts/draw-patches.py`. `dist/patch-gallery.html` is an unlinked design review (contains secret patch spoilers). All visuals are original, and no skin affects scoring. Test all three skins before any production change.
