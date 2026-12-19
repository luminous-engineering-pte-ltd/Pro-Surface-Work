# Mobile navigation verification

Run `npx playwright install chromium webkit` once, then `npm run test:navigation`.
The suite builds the site and starts an isolated preview on port 4326.

Coverage includes Android Chrome emulation, the same profile with 4× CPU
throttling, iPhone WebKit emulation, and a desktop Chrome navigation check.
It exercises all service categories, More, rapid reversals, parent/child
overlap, link navigation, reduced motion, Escape, and the shared header on
multiple pages. Frame samples check that surrounding items move continuously
through expansion and collapse. Chromium samples real-time frames. Windows
headless WebKit throttled frame callbacks even on a blank page, so its
interpolation check samples the CSS animations at controlled times instead;
it does not establish real iPhone frame rates. These are emulated tests, not physical Android
or iOS device measurements.

The mobile dropdowns use reversible 180ms CSS grid and opacity transitions.
Grid handles the necessary document-flow layout; opacity, panel movement and
arrows use compositor-friendly properties. No JavaScript height measurements,
animation loops, delayed scrolling or animation-completion state updates are
needed. Padding remains inside clipped inner wrappers so it does not jump at
the start or end of a transition. The menu's opaque background does not need a
backdrop blur. Desktop menu styles and hover timers are unchanged.

For release validation on actual hardware, repeat on a lower-end Android phone
in Chrome and an iPhone in Safari: rapidly toggle Services and More, switch
between long and short categories while scrolling, reverse transitions, close
and reopen the menu, and repeat with reduced motion enabled. Confirm that links
remain tappable, only one category is expanded, and scrolling does not jump
after the interaction has finished.
