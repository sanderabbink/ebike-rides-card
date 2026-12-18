# Picture at the top of the README

`docs/hero.jpg` (2560 × 1280) is made from the playground's pretend dashboard with `hero.html`,
so it shows the real card with the sample rides.

1. Put the playground together as the *Playground* workflow does: `docs/demo/*` and
   `ebike-rides-card.js` in one folder, with `docs/mockup/hero.html` next to them.
2. Serve that folder (`python3 -m http.server 8000`) and take a 1280 × 640 screenshot at device
   scale 2 of `hero.html`, for example:

   ```bash
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
     --window-size=1280,640 --force-device-scale-factor=2 --virtual-time-budget=25000 \
     --screenshot=hero.png http://127.0.0.1:8000/hero.html
   ```

3. Save it as JPEG (quality about 85) in `docs/hero.jpg`.

The big screen opens the *Heuvelrug* ride; the phone shows the heatmap of all rides. The sample rides
are dated back from the day you make it.
