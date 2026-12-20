# Review notes · 20 December 2026

## Automated

- Node syntax checks passed for all six game scripts.
- `node tests/logic.cjs` used the actual story controllers with a simulated clock, storage and renderer. It ran the ten stops with all discoveries and again without any, then tested both chair choices, bouquet and studio limits, resuming, blocked storage and malformed saves.
- The same test tried 20,000 placements in 500 seeded layouts using the seat and prop bounds. This checks geometry in the horizontal plane. Objects can still occlude one another when seen from the side.
- `node tests/bundle.cjs` rebuilt the standalone, compared every embedded image and model byte with its source, and checked the offline network restriction and Three.js license.
- The Blender generator ran in Blender 5.3.1. The resulting model archive was loaded and rendered in the game.

## Browser review

- Local modular and single-file builds, desktop viewport 1280 × 720. The latter ran on an isolated loopback origin with its own inline-only policy.
- Viewed a train passage, collected and framed paintings, used automatic walking, opened the journal, paused, changed language, toggled sound and motion, resumed and reached the gallery.
- Opened the shutters, made the bed, hung the picture, moved the chair, arranged flowers and compared the same bouquet on the easel. Walked both guest choices, the two paintings, mirror and third chair. Tried the camera, wooden train and coffee together.
- Reviewed controls, composition and keyboard navigation at 390 × 844 and 800 × 414 in test frames. A frame viewer reported an observer warning outside the game scripts. No such error appeared in the standalone run.
- The browser decoded all three print previews at their expected native resolutions. The chair and ticket download targets matched their preview PNGs. The file-save event was not confirmed by the in-app browser. The preview image can be saved directly.

## Still to check on hardware

A physical touchscreen, native Safari file handling, downloaded files on disk and audio balance through speakers have not been independently verified. The second story requires WebGL. There is no public deployment in this review.
