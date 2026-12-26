# Story levels

"A Few Weeks in Another Home" is a set of short levels beside the everyday household. The title screen opens them. One turn is one week; a level takes three or four weeks.

## A week

- Nine slots: five on weekdays, four at the weekend. Each slot goes to one person, one duty, or rest. An appointment fixes its slot and leaves two choices.
- Some weeks also ask who gets up at night, whether to ask for help, and one decision that takes no slot.
- When everything is chosen, the page shows where each limit will end up. Nothing is random.

## State

- Every person has a closeness from 1 to 5, and so has the lead's own strength. The page shows them as sentences, not numbers.
- Limits are always visible. `count` only goes up, `debt` can be worked off, `streak` counts weeks in a row. A limit reached ends the level; the player can try the same week again.
- A level has no score and no stars. The ending picture shows who stands close, and a level with a failure also has a picture for it.

## Looking after each other

- A family member who is close enough looks after someone else without being asked (`net`). These acts are listed at the start of the week and again at the ending.
- In one week of every level a visitor walks in. The player picks who looks after the visitor. That person gains one step of closeness and has no hands free for the others that week. Visitors do no housework.

## Separate from the everyday household

Levels read nothing from the household and write nothing to it: no money, visitors or keepsakes go either way.

## Files

| File | Content |
| --- | --- |
| `frontend/config/templates/levels.yaml` | shared numbers and the order of the levels |
| `frontend/config/templates/levels/<id>.yaml` | one level: numbers, Chinese text, sources |
| `frontend/locales/level_<lang>.js` | translations by the same structure; a language without one reads English |
| `frontend/locales/level_ui.js` | interface text in nine languages |
| `frontend/src/core/level.js` | rules, replay and saving |
| `frontend/src/ui/level.js` | the pages, with the album |
| `frontend/src/ui/title.js`, `frontend/assets/home.svg` | the title screen and its picture |
| `frontend/tests/level_test.js` | references, solvability, translations, saves |

Conditions are data. `quirks[].when` takes `from_week`, `person_max` and `helped`. `badges[].if` takes `meter_zero`, `me_min`, `person_min`, `helped`, `act_every_week` and `choice: [week, event, option]`, counted from 0. All conditions given must hold.

After editing YAML run `node tools/build_config.js`.

## Save

`world/<world id>/levels.yaml` keeps the weekly choices of levels in progress, the endings seen, the small things done and the visitors' keepsakes. The state of a level in progress is computed again from the choices, so a rule change can send a run back to the week where the old choices no longer fit.

## Numbers

Counts and slots are game rules, not medical standards. The facts shown with each level link to their source.
