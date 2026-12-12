# "UX in pratica" videos (LinkedIn, 1080×1350)

Episode 1 (12 Dec 2026): the level test (`phone.js`, `stage.html`). Episode 2: the landing (`phone-ep2-landing.js`, `stage-ep2-landing.html`, paths in /tmp/vid2; the "scene" mark was moved by hand to the first card, see phone.json). Phone on the left filmed from the real site, handwritten notes on the right.

1. `npx next build && npx next start -p 3457` in the repo (production build: no dev badge).
2. In a work folder: `npm i @fontsource/caveat@5`, copy these three files there.
3. `node phone.js` films the phone (JPEGs only when the screen changes) and records where each element is (`phone.json`).
4. Edit `NOTES`, `END` and `LIFE` in `stage.html` (times in seconds, `at` = an event name from phone.js).
5. `node render.js 4 13 29` renders single test frames; `node render.js` renders all frames into `frames/`.
6. `ffmpeg -framerate 30 -i frames/f%05d.jpg -vf tpad=stop_mode=clone:stop_duration=2 -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -movflags +faststart out.mp4`

Paths in the scripts point to /tmp/vid; change them for another folder. Run with `NODE_PATH=$(npm root -g)` if Playwright is installed globally.

Episode 2 v2 (12 Dec): smooth circles, intro hook card and outro (comments + follow), several marks per note (`at: [...]`), `render-ep2.js` (intro/outro timing from the stage), soft music made from scratch with `music.py` (no samples, no licences), muxed with `-map 0:v -map 1:a -c:a aac -b:a 160k -shortest`. Use stage-ep2 as the template for the next episodes.

## Ep3 v2: one trick per screen
`phone-ep3-points.js` films the test (holds ~10.5 s per trick), `stage-ep3-points.html` shows one point at a time (what it does, why it works + study, where you see it, goal, and "la regola" at the bottom), `render-ep3-points.js` composes the frames. Paths point to /tmp/vid4; music from `music.py` with DUR 91.
