# Gateway to Tomorrow

An interactive competition presentation about modernising a Hong Kong fast-food chain. The presenter's slides and the judges' phones stay in sync: judges scan a QR code, order, design a dish or set nutrition goals, and their choices appear on the big screen.

Built for Team 26133. This is a competition prototype. It is not a Café de Coral product and is not affiliated with the company.

**Online demo:** [deck](https://gateway-to-tomorrow26133.netlify.app/) · [phone app](https://gateway-to-tomorrow26133.netlify.app/app.html)

## Features

- **Presenter player** (`index.html`): a 64-page deck with live layers on selected pages, keyboard and clicker control.
- **Judge phone app** (`app.html`): intro, member code, menu ordering, DIY dish creator and nutrition goals.
- **Meal matching**: ranks menu items against calorie, protein and dietary goals, and explains each pick. It uses hand-written scoring rules, not a machine learning model.
- **Manager mode**: follows the phones in the room and shows an operations view.
- **Works offline**: if Firebase cannot be reached, each device keeps working on local state.

## How it works

```
Judge phones (app.html) <--> Firebase Realtime Database <--> Presenter (index.html)
        |                       rooms/<ROOM>                      |
   local fallback                                            local fallback
```

| Path | Role |
| --- | --- |
| `index.html`, `slides.js`, `slides/` | Presenter player, running order and page images |
| `live/` | Animated and live layers drawn over the slides |
| `core.js` | Sync bus, scoring and shared helpers |
| `phone-src/` | Source of the phone app, bundled into one file by `build.py` |
| `data.js` | Numbers shown on the live pages |
| `config.js` | Site address, Firebase database and room |

Stack: plain JavaScript, HTML and CSS, Firebase Realtime Database, Python build script.

## Run it

```
python3 -m http.server 8000
```

Open `http://localhost:8000/` for the presenter and `http://localhost:8000/app.html` for the phone app. The public copy runs offline. For live sync between devices, add your own Firebase project to `config.js` and set database rules that fit your use.

After changing anything in `phone-src/`, rebuild the phone app:

```
python3 phone-src/build.py app.html
```

Presenter keys: arrow keys to move, `F` for full screen, `Shift+R` to clear the room (this deletes everyone's submissions). `#p9` in the address opens page 9. `app.html#diy` opens the dish creator and `app.html#home` skips the intro.

## Limits

- The online demo runs without Firebase, so the deck and the phone app work separately and do not sync. To host it elsewhere, set `SITE_URL` in `config.js` to the new address.
- Orders are a demo. Nothing is paid for or sent to a restaurant.
- Menu, nutrition and operations figures include illustrative values.

## Editing guide
| To change | Edit only |
| --- | --- |
| A number (price, kcal, cost, KPI) | `data.js` |
| Page order, add/remove a page | one line in `slides.js` |
| A PPT page | replace the image in `slides/` (same file name) |
| One live page's layout | its block in `live/live-slides.js` |
| Site address / Firebase | `config.js` |

Open one page directly: `…/#p9`.

## Credits

Built by Yinan Gordon Liu for Team 26133, using Claude Code and OpenAI Codex.
