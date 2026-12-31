# Care for You

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

Pause for a moment and look after the people at home.

![Title screen](media/screenshot_title.png)

![A chapter](media/screenshot_home.png)

In work-life balance, the life is the people at home. Care for You is a quiet game in a browser tab, with no score, no download and no account.

## What it is

One person's life in eleven chapters, from a boy or a girl of seven in a home of three generations to an old couple at seventy-six. Each chapter is one week at home and takes about ten minutes. Time runs, people call out, and you can only be with one of them at a time.

## Features

- Eleven chapters, all open from the start. Each asks whether you are a man or a woman and one or two things about its story.
- The home is a small 3D house with three views, or a 2D picture. Everybody in it has a day of their own, and family members look after each other.
- Everybody has a body and a mind that follow food, sleep, company and illness. A visible limit reached ends the chapter; Space stops time while you plan, and an Auto switch does the most urgent thing for you.
- Seventeen illnesses can be added to a chapter, up to three for each person, you included. Health models from Life Matters drive them.
- Every chapter ends with a short moment of its own and leaves a photo in the album.
- Nine interface languages: English, 简体中文, 繁體中文, Français, 日本語, 한국어, Español, Deutsch and Русский. Full chapters are built in for Simplified Chinese, Traditional Chinese and English. The other six languages include titles, short introductions and weekly story summaries. Other untranslated lines fall back to English.
- Chapters, rules and lines are plain files you can open and edit, and so are the saves.

How the chapters work: [docs/levels.md](docs/levels.md). Free Mode, the everyday household with visitors, a shop and a calendar, is closed in this version; `free` in `frontend/config/templates/levels.yaml` opens it.

## How to play

- Pick a stop on the road, answer what its sheet asks, and start.
- Tap somebody who calls and you go to them. Tap a portrait to see what that person is missing.
- The list under the clock is what you will do, from the top. Drag to change the order.
- On a keyboard, W A S D walks, E does what is at hand, Space stops time.

| Speed | One game hour | One week |
|---|---|---|
| Standard | 5 s, nights 1 s | about 10 min |

## Run it

On Windows, run `run_family.cmd` to open `http://127.0.0.1:8782/` automatically. This starts a local HTTP server so LM runtime modules and exported files in `frontend/lm/` load correctly. Keep the command window open while playing. `frontend/index.html` is the game entry page served by the command; do not delete it or double-click it when debugging LM packs. Desktop Chrome or Edge is recommended, because choosing a data folder needs the File System Access API.

On other systems, run `node tools/serve_local.js` from the project root and open the printed address. The server uses port 8782 by default; set `CARE_PORT` to use a different port.

URL options for trying it out:

- `?lang=en` forces a language.

Python 3 is only needed if you want to run one of the optional backends below.

## Data and privacy

Everything is stored on your own device as plain files. No account is needed, and there are no analytics and no cookies. By default the page sends your game data nowhere. An optional account and encrypted cloud save exist only when a server address is set in the advanced settings; see [account_server](account_server/README_account_server.md). Data leaves the device only if you turn on a remote backend or the AI connection yourself in the advanced settings. Downloading and importing saves is switched off in this version while the save format settles; saves stay on your device and can be deleted from the settings.

## Status

See the [changelog](CHANGELOG.md). Expect rough edges, especially on phone-sized screens. Feedback and bug reports are welcome as [issues](https://github.com/shenfan19/game-care-family/issues).

## Not a health product

This is a game. It is not a medical, psychological or care product and gives no diagnosis, treatment or medication advice. Conditions in the game are simple scenarios, not medical judgments. If you are having a hard time, please reach out to someone you trust or to a local professional service.

## For developers

The game does not hard-code who speaks or what happens. The front end sends a snapshot of each character to a backend and carries out what comes back, so the front end can be driven by another backend, including one that uses AI. The backend interface is in [README_backend_protocol.md](README_backend_protocol.md).

### Documentation

Mechanics that matter to players and people writing backends are described in `docs`. How the parts fit together and how data flows: [docs/architecture.md](docs/architecture.md). Outings: [docs/outings.md](docs/outings.md). Actions for yourself and for others: [docs/actions.md](docs/actions.md). State bars, work efficiency and money: [docs/state_and_income.md](docs/state_and_income.md). The front door and visitor cards: [docs/visitors.md](docs/visitors.md). The optional account server: [account_server/README_account_server.md](account_server/README_account_server.md). The backend interface: [README_backend_protocol.md](README_backend_protocol.md).

For the repeatable Life Matters model export and install procedure, see [docs/LM_PACK_GUIDE.zh-CN.md](docs/LM_PACK_GUIDE.zh-CN.md).

### Data-driven by design

The game does not hard-code who speaks or what happens. It sends a snapshot of each character's state to a backend and carries out the instructions that come back. Four ways of driving it:

1. Health simulation. The default since 1.0.0. Hunger, thirst and sleepiness for the whole family, and the needs that conditions bring, are moved in the browser by the Care body model from the Life Matters model library. Its parts act on each other: carbohydrate eaten raises glucose, high glucose makes a person thirstier, joint pain spoils sleep, low spirits tire, and nocturia or frequent stools raise bathroom urgency. Anything in the game that makes a need better reaches the model as care. The model, its People overrides and runtime live in `frontend/lm`; the LM Pack plugin exports them, and `adapter.yaml` maps game needs and actions to model variables. Over HTTP the game reads those files directly at startup. A page opened with `file://` cannot load the runtime and uses the built-in backend instead.
2. Probability tables. The built-in backend runs in the browser and reads plain YAML rules. It always runs the events, lines and requests for help, and every need the body model does not cover; set the backend to `builtin` in the advanced settings to use it for everything.
3. Numerical integration. Experimental. Set the backend to `lm` and needs, mood and frailty are integrated by differential-equation models kept in the data folder (`templates/lm`, sources in `frontend/src/data/lm`). Events and lines still come from the tables.
4. AI connection. Unfinished and off by default. It lets an external AI service rewrite lines. Turning it on sends a small amount of context to the service you choose.

All backends use the same JSON interface, described in [README_backend_protocol.md](README_backend_protocol.md). `backend_basic` is a minimal example you can replace with your own model. A remote backend that fails falls back to the built-in one.

### Characters and visitors

Every character type and every visitor is one plain YAML file. Identifiers such as `id`, `species`, `voice` and `pronoun` (`he`, `she`, `it`) are English codes, and every name or line of text is an object with one entry per interface language: `frontend/src/data/cards` for the household types and `frontend/src/data/visitors` for the visitors. Edit or add a file, then run `node tools/build_cards.js` to pack them into the scripts the page loads. The page has no build step of its own and still opens straight from `index.html`.

### Deploy to Cloudflare

CARE uses Cloudflare Workers Builds with static assets, like Past. Cloudflare runs `node tools/predeploy.js` on every push to `main`: it packs the card and config YAML into the scripts the page loads and stops the deployment if a check fails. The packed scripts stay in the repository, so the game still opens straight from `frontend/index.html`.

| Setting | Value |
| --- | --- |
| Worker name | `care-family` |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `node tools/predeploy.js` |
| Deploy command | `npx wrangler deploy` |

`wrangler.jsonc` sets `frontend/` as the static assets directory, and `frontend/.assetsignore` leaves out the card sources, tests and other files the page does not load.

### Tests

```
cd frontend
node tests/logic_test.js
node tests/level_test.js
node tests/sim_eval.js 3 120 family
cd ..
python frontend/tests/backend_compare.py 1 3
```

`logic_test.js` covers loading, characters, rules, time, dialogue, saves and language completeness. `level_test.js` checks the story levels. `sim_eval.js` runs a household for a few virtual days with a simple attention strategy and checks invariants. The interface itself has no automated tests yet.

### Check before a commit

Run `git config core.hooksPath .githooks` once in each clone. From then on a commit is stopped when it names a new file that has not been added (`tools/check_commit.mjs`; tests: `node --test frontend/tests/commit_check.mjs`). `git commit --no-verify` skips the check.

### Project layout

- `frontend`: the game. `src/core` is the game itself, `src/world` the rooms and drawing, `src/backend` the protocol and built-in backend, `src/data` the starting data and the card sources, `src/ui` the interface, `locales` the language packs, `tests` the tests.
- `backend_basic`: a minimal remote backend.
- `media`: screenshots and action previews.
- `android`: reserved, on hold.

## License and credits

Code is released under the [MIT License](LICENSE). Copyright (c) 2026 Fan Shen.

| What | Source | License | Use |
| --- | --- | --- | --- |
| Furniture art | [Kenney, Furniture Kit](https://kenney.nl/assets/furniture-kit) | CC0 1.0 | The 3D models are rendered into isometric images by `tools/render_iso`. The license text is kept in `frontend/assets/iso`. |
| Characters | [Kenney, Mini Characters 1](https://kenney.nl) | CC0 1.0 | Rendered the same way in four directions and four poses. Skin tones are recolored in the game with an SVG filter and a mask. |
| Title picture and album photos | Generated with OpenAI ImageGen | See [docs/levels.md](docs/levels.md) | `frontend/assets/home.webp` and `frontend/assets/album`. |
| YAML parsing | [js-yaml](https://github.com/nodeca/js-yaml) | MIT | Shipped in `frontend/vendor`. |
| Street backdrop | [Kenney, City Kit Commercial](https://kenney.nl) | CC0 1.0 | Small buildings behind the street. |
| 3D drawing | [three.js](https://threejs.org) | MIT | `frontend/vendor/three.module.min.js`, with its license next to it. The rooms and people in 3D are made in code. The image rendering tool uses three.js too. |
| Food items | [Kenney, Food Kit](https://kenney.nl/assets/food-kit) | CC0 1.0 | Food on the kitchen table and in the shop, rendered the same way. |
| Shopping props | [Kenney, Mini Market](https://kenney.nl/assets/mini-market) | CC0 1.0 | Shopping cart and market props, rendered the same way. |
| Vehicles | [Kenney, Car Kit](https://kenney.nl/assets/car-kit) | CC0 1.0 | Street scene cars, rendered the same way. |
| Animals | [Kenney, Cube Pets](https://kenney.nl/assets/cube-pets) | CC0 1.0 | Rendered the same way. Species without an exact match use the closest-looking model. |
| Plants | Kenney, Furniture Kit | CC0 1.0 | Plant models enlarged. |
| Animations, text | This project | MIT | Original. |
| Visitor cards | This project | MIT | The official visitor cards and their texts, with sources listed on each card. |

CC0 does not require attribution, and the sources are listed anyway. AI-assisted tools were used during development.
