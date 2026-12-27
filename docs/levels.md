# Story levels

"A Few Weeks in Another Home" is a set of short levels beside the everyday household. The title screen opens them. A level takes three or four weeks, and a week runs by itself in about ten minutes.

## A running week

- The clock runs from Monday 7:00 to Sunday 23:00. An hour takes 5 seconds while the home is awake and 1 second at night, 23:00 to 7:00. A level may set `away`, the weekday hours the lead spends at school: they pass at the night pace and nothing can be lined up. Nobody calls at night, except in a level with real rates, or during `away`. The frame shows the day and the hour, with ⏩ while time runs fast.
- `need`, `up`, `hold` and `limit` count in shares. One everyday call, visit or job is `live.part` of a share, a quarter. A meter with `whole: true` counts a full share each time, as dialysis three times a week does. Choices, nights, help and the family's own care count in full shares.
- At the start of a week the game draws up who will call, when, and with which line. The draw is new every time. Somebody always calls within the first seconds.
- A call shows over the person's head and waits for a limited time. Tapping it, the person or the card at the bottom left of the frame sends the lead over. Tasks sit inside the frame as in the everyday home: cards at the bottom left are coloured and counted when someone needs them and grey otherwise; icons at the bottom right are the tasks lined up, the running one at the far right with its progress, and a tap removes one. The lead does one thing at a time and can keep three more in mind.
- A call answered counts as time with that person. Visits without a call count for at most one share a week per person. A `count` call left alone adds its part to the limit; a wish left alone just passes. Work of the `debt` kind does not go away: it piles up until it is done.
- Each week has its story decisions, on some weeks a night, and four to seven small surprises. A decision has a time limit, about half a minute by day or night, and time runs slowly while it is open. Left open, everyone who could have been let down is.
- Asking for help is one button, open whenever the level allows it.
- The week can be paused, and pauses by itself when the page is hidden.

## Real rates

A level with `care` calls things out as often as they really come round. "The First Month" is the first.

- Each `care` entry has `per_day` (a range, spread over 24 hours with some jitter) or `at` (fixed hours), `minutes` for how long one takes at the level's clock, and `wait`, the hours before it is late. `night: true` calls at night too.
- `late` says what being late costs: `add` to a limit, `miss` closeness, `me` the lead's own strength. `keep: true` keeps calling until somebody comes; otherwise the moment is lost.
- A family member may do it instead: `share` rises with closeness, `cover` on a help or a choice hands over the listed things for some hours, and `nights[].cover` is the part of night calls the other parent takes. The night question comes on Monday evening and holds for the week. `pull` does another thing on the way when it is nearly due at night.
- At night the clock runs fast only while nobody calls and the lead is not busy. Hours spent up cost `live.care.awake` of strength each. Resting is not offered at night.
- A care card can only be tapped while that thing is due. `queue` sets how many tasks can be lined up.
- The opening page lists the rate and the minutes; `guess: true` marks rates without a source. The end of a week shows how often each thing was done and how many times by the lead.

## The 3D picture

A level with a `look.d3` section, which all nine have, is drawn in 3D unless the setting `ui.story_view` is `2d`, the page was opened as a local file, or the module fails to load; then the 2D room is used. Both pictures share the rules, the calls, the names and the task cards.

- `src/world3d/room.js` is told who does what and what time it is (`sync`), and reports what was tapped. It decides no rule. A job shorter than the walk is still shown for a moment, so the picture may trail the rules by about a second.
- `home.js` is the room: furniture, places to stand and sit, what blocks the way, sun and lamps. `figure.js` is the people: poses as positions of hands and feet, and a walk driven by the metres walked, so feet do not slide. `kit.js` has the shapes and painted textures. Nothing is downloaded except `vendor/three.module.min.js` (MIT).
- `look.d3` furnishes the home and says where people are: `room` (nursery or second bed, colours, view, props), `home` (where each person spends the day), `called` (where they are when they call), `with` (how the player keeps them company: `sit`, `walk`, `play`, `teach`, in turn), `do` (what an act looks like when it is not the default), `out` (weekday hours away from home, or `visit` for somebody who lives elsewhere), `night` (who sleeps where), `beds` (whose bed a tap means), `net`, `help`, `help_act` and `guest`. `tests/level_test.js` checks the names. Being out is only a picture: the rules do not know about it.
- `guest.wear` dresses the time traveller from the shared pieces in `src/world3d/wear.js`: `collar`, `hat`, `beard`, `carry`, and the cut of the robe (`top`, `len`, `flare`, `sleeve`, `belt`, `front`). The hem follows the legs when the person walks or sits. Sources are in [traveller_dress.md](traveller_dress.md).
- Two people never take the same seat: every act lists the places it can be done at, and the first free one is used.
- Views: `top`, `third`, `first`, kept in `ui.story_camera`. Walls between the camera and the room are not drawn but still cast their shadow.

## State

- Every person has a closeness from 1 to 5, and so has the lead's own strength. The bar under a name shows it, and the arrow shows where it is heading if the week ended now.
- Limits are always visible. `count` only goes up and ends the level at once; `debt` can be worked off and `streak` counts weeks in a row, both are checked when the week ends. After a failure the same week can be tried again.
- A level has no score and no stars. The ending picture shows who stands close, and a level with a failure also has a picture for it.

## Looking after each other

- A family member who is close enough looks after someone else without being asked (`net`). It happens at some moment of the week, in the room, and is listed again at the ending.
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
| `frontend/src/core/level.js` | rules and saving |
| `frontend/src/ui/level_room.js` | the room while the week runs |
| `frontend/src/world3d/` | the 3D room, people and cameras |
| `frontend/src/ui/level.js` | the pages, with the album |
| `frontend/src/ui/title.js`, `frontend/assets/home.svg` | the title screen and its picture |
| `frontend/tests/level_test.js` | references, solvability, translations, saves |

Conditions are data. `quirks[].when` takes `from_week`, `person_max` and `helped`. `badges[].if` takes `meter_zero`, `meter_max`, `me_min`, `person_min`, `helped`, `act_every_week` and `choice: [week, event, option]`, counted from 0. All conditions given must hold.

After editing YAML run `node tools/build_config.js`.

## Save

`world/<world id>/levels.yaml` keeps, for each level in progress, the week, the state at its start, what was done in the finished weeks and the running week itself; also the endings seen, the small things done and the visitors' keepsakes. A running week that no longer fits the rules is dropped and the week starts again.

## Numbers

Counts and times are game rules, not medical standards. The facts shown with each level link to their source.
