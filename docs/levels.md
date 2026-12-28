# Story levels

The story levels are short levels beside the everyday household. The title screen opens them, and the everyday household from the same page. A level takes one to three weeks, and a week runs by itself in about ten minutes at the standard speed.

## One life

- `path` in `levels.yaml` is "A Whole Life": seventeen chapters about one person, from seventeen to eighty-three. `tree` lays them out as a tree that never changes: 25 knots, each with a place `at: [column, row]`, an `age`, the chapters that follow (`to`) and the answers that are settled there (`set`). A chapter that is on two branches is there twice, as `ward` and `ward_1`; `level` names the file. After leaving home there is one branch for two people and one for somebody on their own; the first divides again into a baby, an adoption and no child, may pass through a second child, and joins in the middle years. Every knot is open from the start.
- What the tree does not settle is chosen in the dialog of a chapter: man or woman, who is at home in the first chapter (parents and a grandmother, a mother, or a grandmother), him or her, a child born or adopted or none, one or two. `V.asks(id)` lists the questions that change something in that chapter and `V.optionsOf` what may be answered there. The options and the answers used until then are in `life.questions` and `life.default`. A pregnancy is offered when the lead or the partner is a woman.
- `V.visit(n)` stands on a knot, `V.answers(n)` gives the answers it settles, `V.next()` is the knot to go on from and `V.after(n)` the ones that follow. At a fork the last page of a chapter has one button for each branch. An album or a run from before the tree is moved to the knot it belongs to.
- Three things are carried on: the answers, how close each person of the family is, and a few small things done. `life.who` says who in the chapter is who in the life. Somebody close at the end of the last chapter together starts one step closer, somebody far one step further (`life.carry`). `life.recall` lines appear on the opening page when the thing they speak of has happened.
- After a failure the week can be tried again, or the player goes on with what happened (`V.carryOn`), or picks another chapter.
- A new life clears the answers and what was carried; the album, the keepsakes and the small things done stay.
- `hard` is `light`, `mid` or `heavy`. `gentle: true` marks a level that can be finished without doing anything. The first chapter is the only one; in all the others a week left alone ends in failure. `tests/level_test.js` checks both, for every way a chapter can turn out.
- `side` is "A Few Weeks in Another Home", four levels about other people.
- The everyday home is in the same list, under "Your Own Home".

## Answers in a chapter file

- The file tells the default life. `variants` is a list of `{ if, set }`: `if` names answers or facts (`me`, `kin`, `love`, `child`, `more`, and `mate`, `kid`, `carry`), and every `set` whose `if` holds is laid over the file in order. Maps merge, `{ 0: … }` changes one entry of a list, a list replaces the list, `null` takes a key away.
- A text may hold `{me:he|she}` or `{mate:he|she|an old friend}`; the part for the answer is shown. `pronoun` in `look.cast` may be `me` or `mate`.
- `V.get(id)` returns the chapter as it is for this player, so the rules and the pages know nothing about answers. `V.get(id, answers)` returns it for other answers. A chapter in progress keeps the answers it was started with, and a picture in the album those it was made with.
- Translations follow the file by path, including `variants.<n>.set`.

## A running week

- The clock runs from Monday 7:00 to Sunday 23:00. An hour takes 5 seconds while the home is awake and 1 second at night, 23:00 to 7:00. A level may set `away`, the weekday hours the lead spends at school: they pass at the night pace and nothing can be lined up. Nobody calls at night, except in a level with real rates, or during `away`. The frame shows the day, the part of the day and the time, with ⏩ while time runs fast, and the sky behind the home follows the hour.
- The player picks a speed in the frame or in the settings: slow, standard or fast (`ui.story_speed`). The factors are `live.speeds`, 0.5, 1 and 2. The page multiplies the real seconds by the factor before it calls `V.tick`; the rules, their seconds and the saves do not know the speed. Calls and decisions therefore wait twice as long in real time at the slow speed and half as long at the fast one. `V.pace` gives the rate at the chosen speed.
- `need`, `up`, `hold` and `limit` count in shares. One everyday call, visit or job is `live.part` of a share, a quarter. A meter with `whole: true` counts a full share each time, as dialysis three times a week does. Choices, nights, help and the family's own care count in full shares.
- At the start of a week the game draws up who will call, when, and with which line. The draw is new every time. Somebody always calls within the first seconds.
- A call shows over the person's head and waits for a limited time. Tapping it, the person or the card at the bottom left of the frame sends the lead over. Tasks sit inside the frame as in the everyday home: cards at the bottom left are coloured and counted when someone needs them and grey otherwise. The timeline under them holds what is lined up. A task with × in its corner is put down with a tap, and the call it answered stays open. A task with 🔒 was promised in a decision and cannot be put down or moved. The lead does one thing at a time and can keep three more in mind.
- A call answered counts as time with that person. Visits without a call count for at most one share a week per person. A `count` call left alone adds its part to the limit; a wish left alone just passes. Work of the `debt` kind does not go away: it piles up until it is done.
- Each week has its story decisions, on some weeks a night, and four to seven small surprises. A decision has a time limit, about half a minute by day or night, and time runs slowly while it is open. Left open, everyone who could have been let down is.
- Asking for help is one button, open whenever the level allows it.
- The week can be paused, and pauses by itself when the page is hidden.
- Every page of a level has the settings and the sound at the top right, the same ones as in the everyday home. Time stops while a dialog is open and afterwards goes on as before; a week that was paused stays paused. Language, theme, figures and the 2D or 3D picture change at once and the running week goes on. Esc closes the dialog or the sound panel first and leaves the level only when neither is open.

## The clock

- `level_clock.js` draws a dial of twenty-four hours, noon at the top, coloured like the sky at each hour (`U.skyAt`). The hand is now, white dashes are hours away from home, red ticks are the deadlines of open calls. What is lined up is an arc with its picture; the middle shows the time, the part of the day, and the running task with how far it is.
- A picture can be dragged round the dial to another hour, and a card from the row below onto it. Both go through the same `V.move` and `V.order` as the timeline. Dragging it off the dial puts the task down.
- Every card and every call shows how long the task takes now, from `V.hours`: longer when strength is low. The running task and its share done are also written over the lead's head.
- On a narrow screen the dial stands beside the meters, elsewhere at the top left of the room.

## The timeline

- `level_line.js` draws it at the bottom of the frame. The running task is on the left; to the right are the next `live.line.hours` hours (`hours_small` on a narrow screen), scaled by seconds of the rules, so a night takes little room. Bands mark night, school and the time nobody can get up. Marks show only what the household would know: dates in the calendar, care with a clock time, and the deadline of each open call. Surprises are never shown.
- `V.order` puts an answer to a call before the lead's own tasks, after what was promised and after earlier answers. When the list is full, the last of the lead's own tasks goes back; only a list full of calls and promises refuses. The lead's own task takes the first gap it fits in, else the end.
- A drag calls `V.move` with a place in the order (`index`), a clock time (`at`), or both. `at` snaps to `live.line.snap` hours and is dropped when the gap before it is smaller than that. A task with `at` does not start earlier. An answer to a call cannot be put after its deadline, and nothing can be put past the end of the week.
- `V.forecast` walks the list forward and gives each task its start and end, `late` (the call will be gone by then) and `over` (the week will).
- By touch: tap puts down, a sideways drag moves, a vertical one scrolls the page, a long press opens Earlier, Later and Put down. Dragging out of the timeline puts the task down. A card can be dragged onto the timeline. By keyboard: ← and → change the order, with Shift by an hour, Delete or Enter puts down.

## When nothing is on

With empty hands and nobody calling for `live.idle.after` seconds in the daytime, the lead makes a start on the default task, chosen on the page before a week or on the dashed card at the end of the row, and kept per level in `defs`. Until the player picks one it goes by the age of the lead, from `live.idle.first`: play or homework for a child, work for an adult, rest for the old. A start fills at most `live.idle.keep` of the task, a quarter. It counts for nothing: no share, no debt paid, no energy. When the player lines the task up, the part already made is taken off its time. A call stops it at once and what was made is kept until the week ends. A person who is out during the day cannot be started on, nor can care with a due time.

## Limits on the page

Each limit is a bar with as many cells as the limit has shares. `count` cells are solid, `debt` cells hatched, `streak` limits are separate boxes, one per week. Numbers show only in the last cell: how many more misses, how many jobs to do before Sunday ends, or, from the middle of the week, that a week ending like this fails (`V.risk`, `live.streak_warn`).

## Real rates

A level with `care` calls things out as often as they really come round. "The First Month" is the first.

- Each `care` entry has `per_day` (a range, spread over 24 hours with some jitter) or `at` (fixed hours), `minutes` for how long one takes at the level's clock, and `wait`, the hours before it is late. `night: true` calls at night too.
- `late` says what being late costs: `add` to a limit, `miss` closeness, `me` the lead's own strength. `keep: true` keeps calling until somebody comes; otherwise the moment is lost.
- A family member may do it instead: `share` rises with closeness, `cover` on a help or a choice hands over the listed things for some hours, and `nights[].cover` is the part of night calls the other parent takes. The night question comes on Monday evening and holds for the week. `pull` does another thing on the way when it is nearly due at night.
- At night the clock runs fast only while nobody calls and the lead is not busy. Hours spent up cost `live.care.awake` of strength each. Resting is not offered at night.
- A care card can only be tapped while that thing is due. `queue` sets how many tasks can be lined up.
- The dialog of a chapter lists the rate and the minutes; `guess: true` marks rates without a source. The end of a week shows how often each thing was done and how many times by the lead.

## The home and its two pictures

The 3D and the 2D picture show the same home with the same people in the same places. A level with a `look.d3` section, which all of them have, is drawn in 3D unless the setting `ui.story_view` is `2d`, the page was opened as a local file, or the module fails to load; then the 2D picture is used. Both share the rules, the calls, the names and the task cards.

- `config/templates/house.yaml` is the floor plan, in metres: rooms, doors, windows, furniture, places to stand and sit (`spots`) and what an act looks like (`acts`). There are two bedrooms or three, each with or without a guest room.
- `look.d3.room.size` is `two` or `three`; without it, up to three people in `look.cast` get two bedrooms and more get three. `look.d3.room.guest: true|false` decides about the guest room; without it, a level with a `look.d3.guest` has one. A baby in `look.cast` turns the small room into a nursery.
- Rooms: `living`, `study` (with the desk), `kitchen`, `bedroom`, `kids`, `elder`, `guest`, `toilet`, `hall`, `balcony`. In a home with two bedrooms, `kids` is the second one. `room.study: false` leaves the study out, and the desk stands in the living room.
- `src/world/house.js` turns the file into walls, doors, furniture, spots and paths. `src/world/house_life.js` walks the people and opens the doors: a door opens when somebody is near and means to pass, and closes behind them. It knows no rule. A job shorter than the walk is still shown for a moment, so the picture may trail the rules by a second or two.
- `src/world3d/room.js` draws the 3D picture and its cameras, `home.js` the home, `figure.js` the people and how they move, `skin.js` their bodies and clothes, each one surface cut from a distance field and bent by the bones, `kit.js` the shapes and painted textures. The walk is driven by the metres walked, so feet do not slide. Nothing is downloaded except `vendor/three.module.min.js` (MIT). `CY.iso.house` in `src/world/iso.js` draws the 2D picture.
- `look.d3` furnishes the home and says where people are: `room` (`size`, `guest`, colours, props), `home` (where each person spends the day), `called` (where they are when they call), `with` (how the player keeps them company: `sit`, `walk`, `play`, `teach`, in turn), `do` (what an act looks like when it is not the default), `out` (weekday hours away from home; hours that run past midnight, such as `[19, 7]`, hold every day; `visit` for somebody who lives elsewhere), `night` (who sleeps where), `beds` (whose bed a tap means), `net`, `help`, `help_act` and `guest`. `tests/level_test.js` and `tests/house_test.js` check the names. Being out is only a picture: the rules do not know about it.
- The time traveller is left out of the chapters while `travellers` in `levels.yaml` is `false`; what the chapters say about them stays in the files, and `V.raw(id)` reads a file as it is. With `true` they come in by the front door, keep the host company, sleep in the guest room and stay until the week ends. Your Own Home has its visitors either way.

### The everyday home

The everyday home uses the same plan, the same 3D picture and the same setting. `src/world/world.js` still decides where everybody is; `src/ui/home3d.js` only translates its rooms and actions into spots and acts, through the `home` section of `house.yaml`. Other places, such as the park or the hospital, are always 2D; somebody who goes there leaves by the front door.

- The number of bedrooms follows the household. Beds follow the bed plan of `world.js`, and the guest room holds as many beds as the household has. The study is the desk in the living room and the yard is the balcony.
- `goods` says what an item of the shop looks like and in which rooms it may stand. It finds a free place along a wall; what does not fit is left out of the picture and listed in `plan.left`.
- `src/world3d/pets.js` has a model for every animal and plant in `species`. Cats, dogs, rabbits, ducks and the like walk, sit and sleep; fish, reptiles, hamsters and birds have a tank or a cage; plants stand in pots and droop when their mood is low. A species without a model of its own gets a small general animal.
- WASD walks the lead and E opens the actions of whoever is nearest. The position goes to `W.setPlayer`, so its rules hold.
- Drawing stops while the picture is out of sight or the page is hidden, and slows down to 10 to 20 pictures a second when nobody moves. Without WebGL 2, on a local file, or after an error the home is drawn in 2D.

Names for `home`, `called`, `do`, `night`, `net` and `help_act`:

| Where | Names |
| --- | --- |
| Living room | `sofa` `chair` `window` `rest` `self` `play` `work` `study` `door` `enter` `leave` `lead` `mat` |
| Kitchen and balcony | `cook` `home` `wash` `table` `east` `balcony` `hang` |
| Hall and toilet | `hall` `stroll` `bath` |
| Beds, sitting or beside | `bed` `bed2` `kidbed` `elderbed` `guestbed` |
| Beds, lying | `sleep` `night` `bed2lie` `kidbedlie` `elderbedlie` `guestbedlie` `couch` `doze` |
| Care | `feed` `nappy` `soothe` `pill` `wound` |

`couch` takes a free bed first and the sofa when there is none. A bed the plan does not have falls back to another bed. `mat` needs the prop `mat`.

- `guest.wear` dresses the time traveller from the shared pieces in `src/world3d/wear.js`: `collar`, `hat`, `beard`, `carry`, and the cut of the robe (`top`, `len`, `flare`, `sleeve`, `belt`, `front`). The hem follows the legs when the person walks or sits. Sources are in [traveller_dress.md](traveller_dress.md).
- Two people never take the same seat: every act lists the places it can be done at, and the first free one is used.
- Views: `top`, `third`, `first`, kept in `ui.story_camera`. Seen from above, the walls inside and the ones nearest the camera are cut low but still cast their full shadow.

### Keys

W, A, S and D walk the lead through the home: by the screen in the view from above and in 2D, by the camera in the other two. Walking slides along walls and furniture, opens doors, takes no time of the rules and is saved nowhere. It does nothing while the lead is busy, and the lead stays where the walk ended until the next task. E does the nearest thing within reach, somebody calling first, and is the same as tapping it; a small label shows what it would be. Keys are read by `event.code` and are left alone while the week is paused, a dialog is open, a field has the focus, or Ctrl, Alt or Meta is held. Touch screens show no key labels.

## The size of the page

A running week fills the window. The time and the limits take the height they need and the home gets the rest, at least 240 px. The 2D picture shows the whole home where people stay large enough to read; on a narrow screen it is enlarged, follows the lead, and can be dragged to look elsewhere. The page scrolls only in a window lower than 560 px. The last few lines of what happened lie over the lower right of the room, and under the frame on a phone. The settings have one choice for the picture: 3D, 2D with dressed figures, or 2D with mini figures. It is stored as `ui.story_view` and `ui.figure`; choosing 3D leaves `ui.figure` as it was, and the places outside the everyday home, which are 2D only, use it.

## Drawing the page

`level_room.js` paints ten times a second. `put` changes a part only when its text differs, and keeps every button that is still there, matched by `data-a`, so a press that spans a repaint still counts. What goes into `put` must be the same text for the same state: `CY.avatar` numbers its clip paths anew on every call, so portraits are drawn once per person, mood and figure and reused. Each task lined up has a number, `k`, which is saved with the week; `V.cancel` and `V.move` take it.

## State

- Every person has a closeness from 1 to 5, and so has the lead's own strength. The arrow beside a name shows where it is heading if the week ended now.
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
| `frontend/src/ui/level_clock.js` | the clock, and the colour of the sky at an hour |
| `frontend/src/ui/level_tree.js` | the tree of a life, with the ages in a column on the left |
| `frontend/src/ui/level_curve.js` | the curves of body and mind on the last page |
| `frontend/src/core/level_well.js` | body and mind of everybody, meals and the pot |
| `frontend/config/templates/house.yaml` | the floor plan, places and acts |
| `frontend/src/world/house.js`, `frontend/src/world/house_life.js` | walls, doors and paths from the plan; where people are |
| `frontend/src/world3d/` | the 3D home, people and cameras |
| `frontend/src/ui/home3d.js` | the everyday home in 3D |
| `frontend/src/ui/level.js` | the pages, with the album |
| `frontend/src/ui/title.js`, `frontend/assets/home.svg` | the title screen and its picture |
| `frontend/tests/level_test.js` | references, solvability, translations, saves |
| `frontend/tests/house_test.js` | every plan can be walked, doors, keys, names in the levels |

Conditions are data. `quirks[].when` takes `from_week`, `person_max` and `helped`. `badges[].if` takes `meter_zero`, `meter_max`, `me_min`, `person_min`, `helped`, `act_every_week` and `choice: [week, event, option]`, counted from 0, where `option` may be a list. All conditions given must hold.

After editing YAML run `node tools/build_config.js`.

## Strength

- `r.pep`, 0 to 1, is the lead's strength within a week; the 1 to 5 state is how the weeks add up. Rates are per hour of the level's clock in `live.pep`: a job, a care or a night up uses `work`, being with somebody `visit`; the acts in `me.gain` bring back `rest`, sleep `sleep`, and an hour with nothing on `sit`.
- The most it can reach is `top.base` plus `top.step` for each point of the state at the start of the week, times `top` of the age. A week starts there.
- Below `slow.from` everything except resting takes longer, up to `slow.most` more at 0. Below `warn` the page says so and the cards for resting light up.
- At 0 the lead drops off for `worn.out` seconds, gets back `worn.back` an hour, and puts down what is in hand and lined up. Something promised is finished first.
- `ages` gives, for the age in `look.cast.me`, the most strength, the return of sleep, the cost of work and the chance of a night that ends before dawn, which loses `bad_night` of the sleep. Lines between the ages are straight. In levels without real rates a night watch loses `watch` of the sleep for each point it costs.
- The direction with age follows the National Institute on Aging, [Sleep and Older Adults](https://www.nia.nih.gov/health/sleep/sleep-and-older-adults), on sleep that is shorter, lighter and more often broken, and Fleg et al. 2005, [Circulation](https://pubmed.ncbi.nlm.nih.gov/16043637/), on aerobic capacity that falls faster with every decade. Every size is set for the game.
- In the everyday home the tiredness of the LM body does this: above `game.vigor.from` care by the lead takes longer and work earns less, at most by `vigor.loss`. The preset `stage_elder` of the body tires sooner and gets less back from sleep.

## Starting a chapter

A knot or a home opens one dialog: the text of the chapter and of its week, who is always there and who depends on the answers (`V.castOf(id)`), the answers, the illnesses, and a fold with the rules, limits and sources. Its button starts the week at once. A page between two weeks sums up the week that is over.

## Body and mind

`src/core/level_well.js` works out two values from 0 to 1 for everybody in `look.cast`, hour by hour; every number is in `config/templates/well.yaml`. The sizes are set for the game and are not measurements.

- **Meals**: at the hours in `meals.at` everybody at home eats from one pot. One cooking adds `serves` meals, at most `most`. With an empty pot a meal counts as `cold`; people who are out eat out. `homes` says which act fills the pot, who else may cook and how likely. Chapters without a cooking act get `pot`; `act: null` means the player never cooks there.
- **Calls**: when the pot is empty `kitchen.before` hours ahead of a meal, somebody else may cook; otherwise the kitchen calls until the meal.
- **Body** follows food, the lead's strength, the state of the home, illness and the limits that hang on the person. **Mind** follows company, food, body and the same limits; for the lead it follows the 1 to 5 state.
- **Effects**: a visit lifts the mind at once and fills company. `bring_<person>` takes one meal to somebody. A hungry lead is slower by `hungry.slow`. A body below `weak` at the end of a week costs one step of closeness or of the lead's state. A body at `out` ends the week with `fail: 'well'`; `over.who` is the person.
- **Curves**: `r.well.tr` keeps a point every `sample` hours and is saved with the week. `V.close` joins the weeks in `out.curve`; the last page draws one small chart for each person, with a table.

## Calls and people

- A tap on a person, in the room or on a card, opens a panel: body and mind, what is missing now (`W.lack`), the calls of that person and what can be done for them. Time runs at `live.slow` while it is open. A tap on a call answers it straight away. Housework has its own cards and starts with one tap.
- A call that will be gone carries a bar. Its length is hours, full at `live.countdown.full`, amber from `warn` and red and pulsing from `late`. Work that is owed carries a number and no bar.

## Illness

In the dialog of a chapter the player can pick up to `most` illnesses (2), on one person or on two, each with its severity. By default everybody is well. `config/templates/illness.yaml` lists the illnesses; `src/core/level_ill.js` holds the rules.

- **Who**: people who live in the home and fit the `age` of the illness. Chapters in `closed` offer none. An illness is offered only when the installed body pack has its switch, inputs and outputs.
- **Two at once**: `L.ills` and `r.ills` hold the illnesses in the order picked, with the keys `ill` and `ill2` for acts and limits. Two illnesses of one person share one body in `r.bodies`, and a need they have in common is one task.
- **Body**: the ill person is one subject of the body pack in `lm/packs`, advanced in steps of `step_minutes` with the clock of the chapter, over all its weeks. The snapshot is saved with the week. Meals, drinks and the toilet are written by the rules in `self`, except those the illness lists under `needs`.
- **Calls**: each entry of `needs` names an output of the model and the input that relieves it. Below `at` (`night` while the home sleeps) somebody calls, at most once per `gap` hours. Answering writes the input; a call nobody answers changes nothing by itself, the model carries the consequence.
- **Readings**: `read` lists outputs with a unit and bands. They appear after a need marked `shows` has been seen to.
- **Hospital**: the output named by `risk` fills a bar of `limit` boxes. From `warn` on, the signs are written out; at 1 the chapter ends in hospital.
- **Text**: Chinese in the YAML file, other languages by path in `locales/illness_<lang>.js`. `{name}` is the person, `{he:他|她}` follows the sex of the person.

## Save

`world/<world id>/levels.yaml` keeps, for each level in progress, the week, the state at its start, what was done in the finished weeks and the running week itself; also the endings seen, the small things done and the visitors' keepsakes. A running week that no longer fits the rules is dropped and the week starts again.

`life` in the same file holds the answers, which chapters were seen (`done` or `fail`), the closeness carried on and the small things done. A save without it counts the chapters finished in its album as seen.

## Numbers

Counts and times are game rules, not medical standards. The facts shown with each level link to their source.
