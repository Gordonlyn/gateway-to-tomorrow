# Gateway to Tomorrow · Team 26133 · live presentation site

- `index.html` — presenter player (arrow keys / clicker, F = full screen, Shift+R = clear room)
- `index.html#phone` — the page judges open by scanning the QR code
- `slides.js` — running order; `slides/` — pages exported from the PPT
- `data.js` — every number (TBD until each owner's Word file lands)
- `config.js` — site address and Firebase
- Works offline from a local copy (no live sync); live sync needs internet + Firebase.

Prototype for the competition: team schematic, not a Café de Coral product interface.

## Changing one part only
| To change | Edit only |
| --- | --- |
| A number (price, kcal, cost, KPI) | `data.js` |
| Page order, add/remove a page | one line in `slides.js` |
| A PPT page | replace the image in `slides/` (same file name) |
| One live page's layout | its block in `live/live-slides.js` |
| Site address / Firebase | `config.js` |

Open one page directly: `…/#p9`. Work-in-progress goes to a branch first; Netlify gives it a preview link, and the live site changes only after merging into `main`.
