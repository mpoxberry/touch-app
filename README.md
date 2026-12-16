# Touch & See

Version 1.0.0

A cause and effect game for iPads, phones and computers. A press makes a balloon pop, an animal appear, or Pip jump.

Plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Run it

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. To try it on an iPad on the same Wi-Fi, open `http://<your computer's IP>:8000` in Safari.

Offline play needs HTTPS, so host the folder on any static host (GitHub Pages, Netlify, S3 with CloudFront) for that. Then use Share, Add to Home Screen on the iPad.

## Stages

1. **Touch anywhere.** Every press works.
2. **Find the button.** The sun moves after each hit. Touch or mouse only.
3. **Find all buttons.** Choose 2 to 8 suns on the menu. Each falls asleep when pressed, in any order. When all are asleep the reward plays and they wake up somewhere new. Touch or mouse only.
4. **Drag the button.** Drag the sun to the dashed ring. Letting go early is fine: the sun waits where it was dropped. The direction changes every round. Touch or mouse only.

Any key counts as a press in stage 1, so a switch interface that sends Space or Enter works. Escape leaves the game.

## Files

| File | What it holds |
| --- | --- |
| `js/app.js` | Game rules, input, settings. Timings are constants at the top. |
| `js/art.js` | All artwork as SVG. Add an animal by adding one entry to `animals`. |
| `js/audio.js` | Synthesised sounds and speech |
| `sw.js` | Offline cache. Add any new file to `FILES`. |

Settings are saved in the browser's local storage. Nothing else is stored or sent.

To release a new version, change the number in the footer of `index.html` and at the top of this file.
