# Story levels

The story levels are short levels beside the everyday household. The title screen opens them. A level takes one to four weeks, and a week runs by itself in about ten minutes at the standard speed.

## The path and the other homes

- `levels.yaml` lists the levels in two groups. `path` is "A Whole Life", three parts with twelve stages in order: Still at Home, Living Alone, Two of You; Grandpa Comes Home, Dad's Operation, Two Lines, Mother-in-Law Moves In, The First Month, A Full House; Lending a Hand, The Old Couple, A Hand on Your Arm. `side` is "A Few Weeks in Another Home", five levels that are always open.
- Every stage is another family with another lead. Nothing is carried from one stage to the next.
- The first stage is open. Any ending that is not a failure opens the next one (`V.isOpen`, `V.passed`). A stage with an ending already in the album, or with a week in progress, is open as well, so saves from before the path keep what they had. This is read from the album; the save has no field for it.
- The ending page leads to the next stage on the path, or to the next of the other homes (`V.after`).
- `gentle: true` marks a level that can be finished without doing anything, which its opening page says. The first stage is the only one; in all the others a week left alone ends in failure. `tests/level_test.js` checks both.

## A running week

- The clock runs from Monday 7:00 to Sunday 23:00. An hour takes 5 seconds while the home is awake and 1 second at night, 23:00 to 7:00. A level may set `away`, the weekday hours the lead spends at school: they pass at the night pace and nothing can be lined up. Nobody calls at night, except in a level with real rates, or during `away`. The frame shows the day and the hour, with ⏩ while time runs fast.
- The player picks a speed in the frame or in the settings: slow, standard or fast (`ui.story_speed`). The factors are `live.speeds`, 0.5, 1 and 2. The page multiplies the real seconds by the factor before it calls `V.tick`; the rules, their seconds and the saves do not know the speed. Calls and decisions therefore wait twice as long in real time at the slow speed and half as long at the fast one. `V.pace` gives the rate at the chosen speed.
- `need`, `up`, `hold` and `limit` count in shares. One everyday call, visit or job is `live.part` of a share, a quarter. A meter with `whole: true` counts a full share each time, as dialysis three times a week does. Choices, nights, help and the family's own care count in full shares.
- At the start of a week the game draws up who will call, when, and with which line. The draw is new every time. Somebody always calls within the first seconds.
- A call shows over the person's head and waits for a limited time. Tapping it, the person or the card at the bottom left of the frame sends the lead over. Tasks sit inside the frame as in the everyday home: cards at the bottom left are coloured and counted when someone needs them and grey otherwise. The timeline under them holds what is lined up. A task with × in its corner is put down with a tap, and the call it answered stays open. A task with 🔒 was promised in a decision and cannot be put down or moved. The lead does one thing at a time and can keep three more in mind.
- A call answered counts as time with that person. Visits without a call count for at most one share a week per person. A `count` call left alone adds its part to the limit; a wish left alone just passes. Work of the `debt` kind does not go away: it piles up until it is done.
- Each week has its story decisions, on some weeks a night, and four to seven small surprises. A decision has a time limit, about half a minute by day or night, and time runs slowly while it is open. Left open, everyone who could have been let down is.
- Asking for help is one button, open whenever the level allows it.
- The week can be paused, and pauses by itself when the page is hidden.
- Every page of a level has the settings and the sound at the top right, the same ones as in the everyday home. Time stops while a dialog is open and afterwards goes on as before; a week that was paused stays paused. Language, theme, figures and the 2D or 3D picture change at once and the running week goes on. Esc closes the dialog or the sound panel first and leaves the level only when neither is open.

## The timeline

- `level_line.js` draws it at the bottom of the frame. The running task is on the left; to the right are the next `live.line.hours` hours (`hours_small` on a narrow screen), scaled by seconds of the rules, so a night takes little room. Bands mark night, school and the time nobody can get up. Marks show only what the household would know: dates in the calendar, care with a clock time, and the deadline of each open call. Surprises are never shown.
- `V.order` puts an answer to a call before the lead's own tasks, after what was promised and after earlier answers. When the list is full, the last of the lead's own tasks goes back; only a list full of calls and promises refuses. The lead's own task takes the first gap it fits in, else the end.
- A drag calls `V.move` with a place in the order (`index`), a clock time (`at`), or both. `at` snaps to `live.line.snap` hours and is dropped when the gap before it is smaller than that. A task with `at` does not start earlier. An answer to a call cannot be put after its deadline, and nothing can be put past the end of the week.
- `V.forecast` walks the list forward and gives each task its start and end, `late` (the call will be gone by then) and `over` (the week will).
- By touch: tap puts down, a sideways drag moves, a vertical one scrolls the page, a long press opens Earlier, Later and Put down. Dragging out of the timeline puts the task down. A card can be dragged onto the timeline. By keyboard: ← and → change the order, with Shift by an hour, Delete or Enter puts down.

## When nothing is on

With empty hands and nobody calling for `live.idle.after` seconds in the daytime, the lead makes a start on the default task, chosen on the page before a week or at the left end of the timeline and kept per level in `defs`. `live.idle.first` lists what is offered first. A start fills at most `live.idle.keep` of the task, a quarter. It counts for nothing: no share, no debt paid, no energy. When the player lines the task up, the part already made is taken off its time. A call stops it at once and what was made is kept until the week ends. A person who is out during the day cannot be started on, nor can care with a due time.

## Limits on the page

Each limit is a bar with as many cells as the limit has shares. `count` cells are solid, `debt` cells hatched, `streak` limits are separate boxes, one per week. Numbers show only in the last cell: how many more misses, how many jobs to do before Sunday ends, or that a week ending like this fails (`V.risk`).

## Real rates

A level with `care` calls things out as often as they really come round. "The First Month" is the first.

- Each `care` entry has `per_day` (a range, spread over 24 hours with some jitter) or `at` (fixed hours), `minutes` for how long one takes at the level's clock, and `wait`, the hours before it is late. `night: true` calls at night too.
- `late` says what being late costs: `add` to a limit, `miss` closeness, `me` the lead's own strength. `keep: true` keeps calling until somebody comes; otherwise the moment is lost.
- A family member may do it instead: `share` rises with closeness, `cover` on a help or a choice hands over the listed things for some hours, and `nights[].cover` is the part of night calls the other parent takes. The night question comes on Monday evening and holds for the week. `pull` does another thing on the way when it is nearly due at night.
- At night the clock runs fast only while nobody calls and the lead is not busy. Hours spent up cost `live.care.awake` of strength each. Resting is not offered at night.
- A care card can only be tapped while that thing is due. `queue` sets how many tasks can be lined up.
- The opening page lists the rate and the minutes; `guess: true` marks rates without a source. The end of a week shows how often each thing was done and how many times by the lead.

## The 3D picture

A level with a `look.d3` section, which all of them have, is drawn in 3D unless the setting `ui.story_view` is `2d`, the page was opened as a local file, or the module fails to load; then the 2D room is used. Both pictures share the rules, the calls, the names and the task cards.

- `src/world3d/room.js` is told who does what and what time it is (`sync`), and reports what was tapped. It decides no rule. A job shorter than the walk is still shown for a moment, so the picture may trail the rules by about a second.
- `home.js` is the room: furniture, places to stand and sit, what blocks the way, sun and lamps. `figure.js` is the people: poses as positions of hands and feet, and a walk driven by the metres walked, so feet do not slide. `kit.js` has the shapes and painted textures. Nothing is downloaded except `vendor/three.module.min.js` (MIT).
- `look.d3` furnishes the home and says where people are: `room` (nursery or second bed, colours, view, props), `home` (where each person spends the day), `called` (where they are when they call), `with` (how the player keeps them company: `sit`, `walk`, `play`, `teach`, in turn), `do` (what an act looks like when it is not the default), `out` (weekday hours away from home; hours that run past midnight, such as `[19, 7]`, hold every day; `visit` for somebody who lives elsewhere), `night` (who sleeps where), `beds` (whose bed a tap means), `net`, `help`, `help_act` and `guest`. `tests/level_test.js` checks the names. Being out is only a picture: the rules do not know about it.
- `guest.wear` dresses the time traveller from the shared pieces in `src/world3d/wear.js`: `collar`, `hat`, `beard`, `carry`, and the cut of the robe (`top`, `len`, `flare`, `sleeve`, `belt`, `front`). The hem follows the legs when the person walks or sits. Sources are in [traveller_dress.md](traveller_dress.md).
- Two people never take the same seat: every act lists the places it can be done at, and the first free one is used.
- Views: `top`, `third`, `first`, kept in `ui.story_camera`. Walls between the camera and the room are not drawn but still cast their shadow.

## The size of the page

A running week fills the window. The time and the limits take the height they need and the room gets the rest, at least 240 px in 3D. The 2D room keeps its shape: in a wide window its height sets its width, in a tall one its width sets its height. The page scrolls only in a window lower than 560 px. The last few lines of what happened lie over the lower right of the room, and under the frame on a phone. The settings have one choice for the picture: 3D, 2D with dressed figures, or 2D with mini figures. It is stored as `ui.story_view` and `ui.figure`; choosing 3D leaves `ui.figure` as it was, and the everyday home, which is 2D only, uses it.

## Drawing the page

`level_room.js` paints ten times a second. `put` changes a part only when its text differs, and keeps every button that is still there, matched by `data-a`, so a press that spans a repaint still counts. What goes into `put` must be the same text for the same state: `CY.avatar` numbers its clip paths anew on every call, so portraits are drawn once per person, mood and figure and reused. Each task lined up has a number, `k`, which is saved with the week; `V.cancel` and `V.move` take it.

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
| `frontend/config/templates/levels.yaml` | shared numbers, the path and the other homes |
| `frontend/config/templates/levels/<id>.yaml` | one level: numbers, Chinese text, sources |
| `frontend/locales/level_<lang>.js` | translations by the same structure; a language without one reads English |
| `frontend/locales/level_ui.js` | interface text in nine languages |
| `frontend/src/core/level.js` | rules and saving |
| `frontend/src/ui/level_room.js` | the room while the week runs |
| `frontend/src/ui/level_line.js` | the timeline and the row of default tasks |
| `frontend/src/world3d/` | the 3D room, people and cameras |
| `frontend/src/ui/level.js` | the pages, with the album |
| `frontend/src/ui/title.js`, `frontend/assets/home.svg` | the title screen and its picture |
| `frontend/tests/level_test.js` | references, solvability, translations, saves |

Conditions are data. `quirks[].when` takes `from_week`, `person_max` and `helped`. `badges[].if` takes `meter_zero`, `meter_max`, `me_min`, `person_min`, `helped`, `act_every_week` and `choice: [week, event, option]`, counted from 0, where `option` may be a list. All conditions given must hold.

After editing YAML run `node tools/build_config.js`.

## Save

`world/<world id>/levels.yaml` keeps, for each level in progress, the week, the state at its start, what was done in the finished weeks and the running week itself; also the endings seen, the small things done and the visitors' keepsakes. A running week that no longer fits the rules is dropped and the week starts again.

## Numbers

Counts and times are game rules, not medical standards. The facts shown with each level link to their source.
