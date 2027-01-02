# Story levels

The story levels are what the title screen opens. The everyday household, Free Mode, is closed while `free` in `levels.yaml` is `false`: no button leads there, its clock stands still and the settings that belong to it are not listed. A chapter on the road takes one week, a level in `side` up to three, and a week runs by itself in about twenty minutes at the standard speed.

## One life

- `path` in `levels.yaml` is "A Whole Life": eleven chapters about one person, at 7, 17, 24, 30, 32, 33, 34, 38, 56, 66 and 76. `road` lists the stops from the nearest to the farthest, each with an `age`, the stop that follows (`to`) and what its sheet asks (`ask`). Every stop is open from the start.
- The first two chapters teach the page. At seven people come to the child, and besides a little homework there is only one limit: the calls nobody answered. At seventeen the same home, with the grandparents ailing, needs a hand. A week left alone ends in failure in every chapter. `tests/level_test.js` checks both.
- A chapter asks whether the lead is a man or a woman, and at most two things that belong to its story. `life.questions` lists the questions and their options, `life.default` what holds until the player has answered. An answer is kept: it is the one already chosen the next time, and later chapters use it.
- `V.visit(n)` stands on a stop, `V.asks(id)` gives its questions, `V.chosen(q, id)` the answer that holds, `V.answer(id, x)` sets one, `V.next()` is the stop to go on from. A save from an earlier version keeps its finished chapters where the stop still exists.
- Three things are carried on: the answers, how close each person of the family is, and a few small things done. `life.who` says who in the chapter is who in the life. Somebody close at the end of the last chapter together starts one step closer, somebody far one step further (`life.carry`). `life.recall` lines appear on the opening page when the thing they speak of has happened.
- After a failure the week can be tried again, or the player goes on with what happened (`V.carryOn`), or picks another chapter.
- A new life clears the answers and what was carried; the album, the keepsakes and the small things done stay.
- `hard` is `light`, `mid` or `heavy`.
- The levels under `side` are not on the page. Their files stay, so that pictures already in an album can still be drawn.
- `level_tree.js` draws the road as it runs from the feet of the player into the distance: near stops are large, far ones small, and it ends at a house with its lights on. A stop is a badge with the face of the lead at that age. A chapter that was passed has a green ring and a green tick; one that failed is grey; the next one is the largest and moves. The picture fills the screen. The name, the count of passed chapters and the buttons float in its sky; below 860 px the buttons show only their icons.
- A chapter opens as a sheet with its age and name, the first sentence of `intro`, the questions, who is at home and Start. The rest of the story, the limits, the fact with its source and the medical note are in one closed line, "Story and sources".
- The first visit opens with three short pages on what the game is, how time runs, and body and mind. The first week starts with four bubbles that point at the portraits, the list, the limits and the Auto switch while time stands still. `src/ui/level_guide.js` holds both; `said.intro` and `said.tour` in the save remember them. "How to play" in the sky opens the pages again.
- "Free Mode", the everyday household, is a button in the sky while `free` is `true`.

## How everybody spends the week

The dialog of a chapter lists everybody. A tap on a person offers the week they can have; `src/core/level_ways.js` lays the choice over the chapter, with the numbers under `ways` in `levels.yaml`.

| Way | What it means |
|---|---|
| `stay` | At home the whole week |
| `desk` | At a desk at home in `hours.desk` on weekdays, free at `lunch`; does no housework in those hours. The lead of `solo`, `ward`, `expecting` and `toddler` works like this |
| `work` | Out in `hours.work` on weekdays; for a child it is school, `hours.school` |
| `visit` | Lives elsewhere and drops in |
| `none` | Away the whole week; says nothing, and events with this person do not happen |

`ways.only` names the people of a chapter for whom only some of these make sense: the mother and the partner of the first home of one's own only drop in, and the flatmate lives there. With one way left there is nothing to pick. The flatmate is of the same sex as the lead.

- The sheet lists the people of a chapter by age, the youngest first.
- `sib` asks for a brother or sister two years younger than the lead, in `seven` and `nest`; `gsib` for a second grandchild two years younger than the first, in `retired` and `couple`. Both are `none` until chosen, and the chapters add the person in `variants`. `law` in the last two chapters is the partner of the lead's own child; the pronoun `inlaw` is the other sex of `baby`. The whole family comes on Saturday in `retired` and on Sunday in `couple`. Somebody in `look.far` who stays away for the week still rings.
- When a chapter's own way changes, `rev` goes up and `before` says what it was; a running week saved without that number goes on as it began.
- The lead can have `stay`, `desk` or `work`. While the lead is out, an hour takes `live.watch` seconds, nothing can be lined up, and whoever is at home answers the calls. Fixed choices move to after the lead is back. At the desk the lead can get up for a call; tasks of their own wait.
- With somebody away, their jobs fall to the next in `duty.yaml` and their calls are made by those at home: all calls together are at least `whole` times what they are with everybody there.
- `fixed`, `lying` and `story` name the people a chapter cannot do without.
- A week cannot start if somebody younger than `mind`, or somebody in `fixed`, would be at home on weekdays without a grown-up (`Y.unwatched`).
- With the lead at home for a part p of the hours, calls are scaled by p to the power `share`. If the lead goes out or sits at a desk, a counted limit gets at least `least` times its size in calls.
- Choices are kept per chapter in `life.ways`. A week that has begun keeps the ways it began with, and so does its ending.
- The lead is named by the place in the family and "you", such as "Dad (you)" (`Y.me`, keys `level.role.*`).

## Answers in a chapter file

- The file tells the default life. `variants` is a list of `{ if, set }`: `if` names answers, and every `set` whose `if` holds is laid over the file in order. Maps merge, `{ 0: … }` changes one entry of a list, a list replaces the list, `null` takes a key away.
- Besides the answers `if` may name `mate` (is there a partner), `kid` (is there a child) and `carry` (who is pregnant: `me` or `mate`). `love`, `child`, `more` and `kin` are asked nowhere; only the levels in `side` use them.
- A text may hold `{baby:a son|a daughter}`; the part for the answer is shown, in the order of the options in `life.questions`. `{baby+me:…}` goes through the second answer within the first. `{mate:he|she|nobody}` follows the partner.
- `pronoun` in `look.cast` and in `look.d3.help` may be the name of an answer or `mate`.
- `V.get(id)` returns the chapter as it is for this player, so the rules and the pages know nothing about answers. `V.get(id, answers)` returns it for other answers. A chapter in progress keeps the answers it was started with, and a picture in the album those it was made with.
- Translations follow the file by path, including `variants.<n>.set`.

## A running week

- The clock runs from Monday 7:00 to Sunday 23:00. In the seconds of the rules an hour takes 5 while the home is awake and 1 at night, 23:00 to 7:00; at the standard speed these are 10 and 2 real seconds. A level may set `away`, the weekday hours the lead spends at school: they pass at the night pace and nothing can be lined up. Nobody calls at night, except in a level with real rates, or during `away`. The frame shows the day, the part of the day and the time, with ⏩ while time runs fast, and the sky behind the home follows the hour.
- The player picks a speed with the arrows beside the pause button, or in the settings: slow, standard or fast (`ui.story_speed`). The factors are `live.speeds`, 0.25, 0.5 and 1; the button shows them against the standard speed, 0.5×, 1× and 2× (`V.times`). The page multiplies the real seconds by the factor before it calls `V.tick`; the rules, their seconds and the saves do not know the speed. Calls and decisions therefore wait twice as long in real time at the slow speed and half as long at the fast one.
- `need`, `up`, `hold` and `limit` count in shares. One everyday call, visit or job is `live.part` of a share, a quarter. A meter with `whole: true` counts a full share each time, as dialysis three times a week does. Choices, nights, help and the family's own care count in full shares.
- At the start of a week the game draws up who will call, when, and with which line. The draw is new every time. Somebody always calls within the first seconds.
- A call shows over the person's head and waits for a limited time. Tapping it, the person or the card at the bottom left of the frame sends the lead over. Tasks sit inside the frame as in the everyday home: cards at the bottom left are coloured and counted when someone needs them and grey otherwise. The list under the clock holds what is lined up. A tap on × puts a task down, and the call it answered stays open. A task with 🔒 was promised in a decision and cannot be put down or moved. The lead does one thing at a time and can keep five more in mind (`live.queue`).
- Every chapter on the road writes how long things take, in minutes of its own clock: `minutes.<act>` for each act, `mins` beside every `ask` with one number for each line, `mins` on a choice that has an `act`, and `mins` for each entry of `surprises`. A line without a number takes the time of its act. Care, illness and the kitchen have their own `minutes`. The levels in `side` use `live.take`. Low energy makes everything but resting longer.
- While something short is in hand the clock runs slower, so that it lasts at least `live.least` real seconds.
- A call answered counts as time with that person. Visits without a call count for at most one share a week per person. A `count` call left alone adds its part to the limit; a wish left alone just passes, except in a chapter with a limit marked `of: calls`, where each one adds a quarter. Work of the `debt` kind does not go away: it piles up until it is done.
- An event with `slot` is a date in the calendar. `at` gives it an hour of its own, so that it is over before a meal; without it the hour is `weekday`, or the slot of the weekend. One with a `name` comes some time in the middle of the week, or within `when`, a part of the waking week such as `[0.1, 0.3]`.
- `see` beside `ask` names the person a line shows, by the number of the line. If that person is out or lying down when the call comes, the next line that fits is used; lines in `remote` are only exchanged for lines in `remote`.
- `V.stands` says whether a call stands still: `night` for one that wakes nobody, `meal` for one that can wait while people eat. Its time limit does not run, and the page fades it or puts it away.
- A thing begins when the lead has got there. On the way the clock runs at `live.arrive.slow` of its pace, the start and the end of the thing move on with it (`V.onWay`), and the list says so in place of a share done; `V.there` lets it begin. A trip begins when the lead is through the front door, a phone call at once. After `live.arrive.wait` real seconds it begins anyhow. Without a page, in tests and when weeks are worked out ahead, everybody is there at once.
- Somebody the lead is going to stays as they are. Lying down they stay in bed and the lead sits by them; caught walking they stop, and the lead goes to where they stand.
- Each week has its story decisions, on some weeks a night, and four to seven small surprises. A decision has a time limit, about half a minute by day or night, and time runs slowly while it is open. Left open, everyone who could have been let down is.
- Asking for help is in the panel of the lead, with what it brings and whether it can be asked once in the chapter or once a week.
- Space, P or the button stops time and starts it again. While it is stopped people can be tapped, tasks lined up, moved and put down, and decisions made; doing so does not start time. It also stops when the page is hidden.
- Every page of a level has the sound and the settings at the top right; the way back to the title is in the settings. During a week the row also holds Auto, speed with pause in the middle, and the view, each pair with an arrow on either side (`.lvstep`).
- While the week is paused the home turns grey and a large play button stands in the middle of it. People and tasks can still be picked; picking one makes the button flash, since time is not running. Time stops while a dialog is open and afterwards goes on as before; a week that was paused stays paused. Language, theme, figures and the 2D or 3D picture change at once and the running week goes on. Esc closes whatever is open, a dialog, the sound panel, a sheet or a card, and with nothing open it opens the settings; on the road of chapters it goes back to the title page, as the button at the left of the sky does.

## The clock

`level_clock.js` draws a dial of twelve hours. Its ring shows the next twelve hours, coloured like the sky (`U.skyAt`), the arcs are what is lined up, and red ticks are the deadlines of open calls. The middle shows the time, the part of the day and the running task. Every card and every call shows how long the task takes now, from `V.hours`: longer when energy is low. The dial is at the top left of the room, on a narrow screen above it.

## The list of tasks

- `level_queue.js` writes the day of the chapter under the clock, seven marks for the week, and the tasks from the first to the last with the time each one starts. They are done from the top, one after another. A tap on a row does it now, a drag changes the order. The top row shows whatever the lead is doing. A meal, sleep, washing and what the lead does with nothing on have a × like any other task (`V.doing`, `V.stop`). Below it stand the lead's own needs (`V.needs`): a meal not finished, sleep not had. A tap takes them up (`V.self`), × drops them (`V.forgo`).
- `V.order` puts an answer to a call before the lead's own tasks, after what was promised and after earlier answers. If the lead is at a task of their own, that task is put down, keeps its progress as a part of the job (`begun`) and goes on after the answer. Leaving for school or putting a task down keeps the progress too. With `wait`, the button "Go once this is done" in the panel, the task in hand is finished first. The list shows the two kinds apart: "Called in, goes first" and "Your plan, continues after", and a task put down shows how far it got. When the list is full, the last of the lead's own tasks goes back; only a list full of calls and promises refuses.
- The switch Auto (`ui.story_auto`, off at first) lets the lead act alone when nothing is in hand or lined up. It does the least. While nothing presses it answers `live.auto.takes` of the calls. It rests below `weary` of energy when nobody calls, and before anything else below `spent`. When a limit is at `edge`, a body at `body`, or the lead close to breaking down, `V.auto` does its best: it answers the open call with the least time left; with no call it rests when tired, then sees to work that is owed, to whoever is lonely or hungry and to itself. What the player lined up stays first; only when the list is full does a call that cannot wait send its last task back. It waits while a panel is open. A decision is left to the player for `live.auto.pick` of its time. At night it only answers calls.
- What the player orders carries `mine`. Auto starts things only with empty hands and nothing of the player's ready; it never drops a `mine` task from the list or cooks in its place. The one exception is a call that cannot wait (`D.presses`: a baby, an illness, somebody to be helped up at night): it is done at once, and the task put down is the next one. A meal to cook is accepted into the list in the meantime.
- Dragging a row, or ↑ and ↓ with the keyboard, changes the order through `V.move`. × or Delete puts a task down. A row with 🔒 was promised and stays first.
- `V.forecast` walks the list and gives each task its start and end, `late` (the call will be gone by then) and `over` (the week will). The next date in the calendar is written below the list. Surprises are never shown.

## When nothing is on

With empty hands and nobody calling for `live.idle.after` seconds in the daytime, the lead finds something to do, at `live.idle.pace` of the usual speed. Work done to the end counts like any other task, and rest brings energy back. Company lifts the mind of the other person a little; it is not a visit and answers no call, also when the player picked that person for it. The player picks one act for it, or nothing at all (`none`), kept per level in `defs`, or leaves it on "Mix it up": then it changes every `block` hours between the acts for the age of the lead in `live.idle.first` and the people at home, and work owed from `live.idle.due` of its limit on comes first. A call stops it, and what was done so far is kept. Somebody who is out cannot be chosen by it, nor can care with a due time.

## Limits on the page

All bars stand together at the bottom left, above the portraits: body and mind of the lead, then the limits. Every bar is full when things are well and runs down to the left. A limit has as many cells as it has shares, and a share lost goes from the right (`V.risk`). Below `live.fair` of its length a bar is amber, below `live.hot` red with the number of misses or jobs left.

- A bar that runs out ends the chapter at once: a `count` or a `debt` at its limit, the body or the mind of the lead or of somebody at home, or the risk of an illness.
- The name on a bar is `good` in the chapter file, which says what a full bar means; `name` is used in sentences.
- A limit with `by: worn` or `by: mind` holds the ending a chapter wrote for the body or the mind of `of`. It has no bar of its own. Where a chapter wrote none, `level.worn_end_*`, `level.well_end_*` and `level.mind_end_*` are used.
- The page of a failed chapter names the bar that ran out (`V.emptied`), and its curves use the numbers of the bars (`V.barPoint`).
- In a wide window the list under the clock ends above the bars and scrolls.
- `V.barsOf` gives the two bars of a person, from 0, the end, to 1. They are the same over the head, under the portrait and in the panel.
- The meals left in the pot are four dots on the card for cooking. An empty pot ends nothing.

## Fatigue and energy

Fatigue is the need for rest, from 0, alert with rested muscles, to 1, fighting sleep. Sleep and rest bring it down; hours awake, broken nights, the time of day and heavy work raise it. What is lacking for want of food is counted apart from it. The page adds the two and shows what is left as Energy, `r.pep` = 1 − fatigue − shortage of food, so that this bar is full when things are well like every other bar.

The model keeps the food somebody owes, in days of food (`food_gap`), and every meal of `well.yaml` is written to it. Half a day, the night between supper and breakfast, costs nothing. In ten men who usually ate breakfast, leaving it out but eating lunch took 4.5 percent from hard evening exercise (Clayton 2015); that gives the first step of the curve (`food_short`). How much steeper it gets with each day is set for the game and has no source: somebody who eats nothing at all gives out on the third evening, somebody who only picks at cold scraps on the fifth, and a day of proper meals makes up for it. Real people who drink can go without food for longer. Missed meals also act on body and mood in `well.yaml`, and a hungry lead is slower by `hungry.slow`. While something is lacking for want of food, the lead's own card gives both parts.

On the road the fatigue of the lead comes from the model `care_carer` of the model library, the pack `lm/packs/care_carer@6` in the slot `carer`. Every grown-up who lives in the home, from `kin.from` years on, has a body of the same model. `src/core/level_fatigue.js` steps them every five minutes, and `config/templates/fatigue.yaml` holds what the game writes to it.

- It follows alertness after the published three-process model: down with the hours awake, up in sleep, and with the time of day, highest in the afternoon and lowest just before bed; after a night awake the early morning is lowest. Sleep lost or broken over the days takes from attention, which makes the lead slower and mistakes more likely. Work takes up to an eighth of energy, sooner with age. The sources are in the model file. A night of sleep brings back most of it; resting by day counts as dozing for `doze` of the time.
- Low attention, from days of little sleep or a late hour, makes everything but resting slower, by up to a half. From `drowsy` of `fatigue.yaml` on, the card, the portrait and the note under the bar say so, even while energy looks fine. A tired lead can also botch a task; it then takes `redo` of its time again, once at most. Company, rest, the baby and promises are left out.
- **Getting going**: just out of sleep the lead works at about two thirds of full pace, and somebody awake starts a task below full pace. Both come back along an exponential. The model gives the share missing and the time constant (`groggy`, `groggy_h`, `warm_drop`, `warm_h`); `focus` in `fatigue.yaml` says how much an act asks for concentration. The task takes as long as this pace needs, and its progress follows the pace. Rest, company and the care whose length the baby sets have no slow start.
- **Falling asleep**: after a night call sleep starts `again` hours of `day.yaml` later. From then on it restores little by little (`sleep_got`), fully after an hour or two. The page writes both ramps while they are below `ramp_show` of `levels.yaml`.
- **After an operation**: `mend` in `fatigue.yaml` names who begins a chapter with strength missing: the share on the day itself, the time constant in days and the days gone by. The model gives `strength`, which comes back along an exponential; the most that person's body can have is multiplied by it. The time constants follow published times of recovery after a caesarean section and after an operation of the bowel. Somebody home from an operation begins with about half of the usual strength: after large operations of the belly people took 19 percent of their usual steps on the seventh day (Sun 2017) and 64 percent at four weeks (Carmichael 2019). Steps are not strength, and the share at the start is set for the game; an arm in a sling takes about three tenths, all three numbers without a source. Below `fit` of `well.yaml` the page never calls that body good and says that strength is still coming back. The lead works slower by the share missing (`weak`), at everything but rest, company and the phone; no measured time for everyday tasks with one arm was found.
- **When somebody is sleepy**: the model gives three flags for everybody but the lead, named in `sleepy` of `fatigue.yaml`: sleepy enough for bed (`bed_ready`, alertness below 8), sleepy enough to fall asleep by day within eight minutes (`nap_ready`) and slept enough to wake (`wake_ready`, above 13). The levels 8 and 13 were fitted to the sleep of aircrew (Ingre 2014), the time to fall asleep follows Åkerstedt 2004. What people do with them is in "The day of everybody". The body of the others is stepped with what the calendar has just written down for them, so a feed at night counts as being awake.
- The snapshot is kept in the running week as `body`. Without the pack, and in the levels of `side`, the hourly rates in `live.pep` are used.

## Real rates

A level with `care` calls things out as often as they really come round. "The First Month" and "The Second One" are two of them.

- Each `care` entry has `per_day` (a range, spread over 24 hours with some jitter) or `at` (fixed hours), `minutes` for how long one takes at the level's clock, and `wait`, the hours before it is late. `night: true` calls at night too.
- `late` says what being late costs: `add` to a limit, `miss` closeness, `me` the lead's own condition, 1 to 5. `keep: true` keeps calling until somebody comes; otherwise the moment is lost.
- A family member may do it instead: `share` rises with closeness, `cover` on a help or a choice hands over the listed things for some hours, and `nights[].cover` is the part of night calls the other parent takes. The night question comes on Monday evening and holds for the week. `pull` does another thing on the way when it is nearly due at night.
- At night the clock runs fast only while nobody calls and the lead is not busy. The lead lies in bed from the last waking hour to the morning. Only `care` with `night: true` and illness wake somebody; other calls wait until morning. After a night call the lead goes back to bed and needs `again` hours of `day.yaml` to fall asleep. Hours spent up cost `live.care.awake` of energy each.
- Whenever somebody is up at night, called or not, in every chapter, the clock runs as by day (`V.stirring`). While a call that wakes the lead is unanswered it runs slower still, so that the whole wait takes `live.call_night` seconds of the rules.
- **Sleep owed**: with empty hands the lead lies down alone for up to `catch.most` hours before the hour `catch.last`, when nobody calls, no small child is without a grown-up, and the nap ends before the next meal and the desk. The cross drops it for the day. Resting by day is the same thing: with `catch.some` hours owed or more, rest becomes sleep, lasts as long as what is owed, between `catch.short` and `catch.most` hours, and every hour slept is taken off what is owed. Rest at night is going to bed. A meal put down is taken up again after the next thing done. With "do nothing" chosen there is no nap.
- **A tap acts at once**: a person, a task or a row of the list starts the moment it is tapped. What was in hand goes to the top of the list, keeps how far it got and is picked up again afterwards; a call put down this way also keeps the time it had left. "Go once this is done" lines a task up instead. A tap waits in the list in these cases: the lead is at the table or the food has just been served, unless the call is pressing; the person sleeps or is out; the office is closed; the lead is out on a trip; what is in hand was promised or is a way to fetch somebody. A line on the page then says until when it waits. Somebody who does not come again this week, or a place that does not open again, cannot be tapped (`V.tooLate`). A meal called for ahead of its hour goes on the stove with the tap, and the food is warmed when everybody sits down; lined up with "Go once this is done", or by Auto, it starts at its hour. With nothing in hand the first task in the list that can be done now starts by itself. Auto follows the order of the list and does not interrupt; it lets some calls pass, but takes a chore that has been put off once.
- **Getting up at night**: a tap on a task gets the lead up at once to do it, housework and work included; then the lead goes back to bed. A tap while the lead eats works the same way, and the meal waits (`r.day.due` with `part` and `held`). Stopping the sleep gets the lead up without a task. While up, the list goes on as by day and rest is on offer; after `risen` hours (`day.yaml`) with nothing in hand the lead goes back to bed. The time up is not slept, and it counts as waking once. A tap on somebody asleep at home wakes them (`D.abed`, `rouse`), by day from a nap too; their calls stay out of sight until they are awake. Calls to people outside and an office that is closed wait for the morning. Auto never gets up for a task of its own.
- A care card can only be tapped while that thing is due. `queue` sets how many tasks can be lined up.
- The dialog of a chapter lists the rate and the minutes; `guess: true` marks rates without a source. The end of a week shows how often each thing was done and how many times by the lead.
- With `infant: { person, by, meter }` feeding, changing and settling come from the model `care_infant` instead of `per_day`: the pack is `lm/packs/care_infant@1`, `person` a file of the model library, `by` the other grown-up and `meter` the limit that shows the risk of the model. `src/core/level_infant.js` steps it every `step_minutes`, and every number of the game side is in `config/templates/infant.yaml`.
- One time awake is a round. Whoever starts it feeds, changes and settles, and settling lasts until the sleep is deep enough, so its length differs each time. The other grown-up takes the share of rounds in `share.base`, counted by feeds, and also steps in when the lead does not come, in any case after `step_in.cried` hours of crying. Rounds beyond the share cost closeness and what the chapter names under `infant.over`. A baby settled well sleeps for two to three hours.
- The state of the model is part of the running week. Without the pack the counts under `care` are used.

## The home and its two pictures

The 3D and the 2D picture show the same home with the same people in the same places. A level with a `look.d3` section, which all of them have, is drawn in 3D unless the setting `ui.story_view` is `2d`, the page was opened as a local file, or the module fails to load; then the 2D picture is used. Both share the rules, the calls, the names and the task cards.

- `config/templates/house.yaml` is the floor plan, in metres: rooms, doors, windows, furniture, places to stand and sit (`spots`) and what an act looks like (`acts`). There are two bedrooms or three, each with or without a guest room. `sets` in the file holds furniture for rooms where more people sleep; a level picks it with `look.d3.room.sets`, for example `{ elder: [elder_two] }` for two beds in the room of the grandparents.
- From above, two fingers moved together, or a drag with the right button or with Shift, slide the picture (`slide` in `src/world3d/room.js`). The nearer the camera, the further it goes, never past the home; the whole home in sight or another view puts it back.
- `look.d3.room.size` is `two` or `three`; without it, up to three people in `look.cast` get two bedrooms and more get three. `look.d3.room.guest: true|false` decides about the guest room; without it, a level with a `look.d3.guest` has one. A baby in `look.cast` makes the bedroom of the parents wider and puts the cot, the changing table and the feeding chair there (`with_baby` in `house.yaml`).
- Rooms: `living`, `study` (with the desk), `kitchen`, `bedroom`, `kids`, `elder`, `guest`, `toilet`, `hall`, `balcony`. In a home with two bedrooms, `kids` is the second one. `room.study: false` leaves the study out, and the desk stands in the living room.
- `src/world/house.js` turns the file into walls, doors, furniture, spots and paths. `src/world/house_life.js` walks the people and opens the doors: a door opens when somebody is near and means to pass, and closes behind them. It knows no rule. A job shorter than the walk is still shown for a moment, so the picture may trail the rules by a second or two.
- `src/world3d/room.js` draws the 3D picture and its cameras, `home.js` the home, `figure.js` the people and how they move, `skin.js` their bodies and clothes, each one surface cut from a distance field and bent by the bones, `kit.js` the shapes and painted textures. The walk is driven by the metres walked, so feet do not slide. People at home walk and never run; in a hurry the steps are longer and quicker. Nothing is downloaded except `vendor/three.module.min.js` (MIT). `CY.iso.house` in `src/world/iso.js` draws the 2D picture.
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
| Beds, sitting or beside | `bed` `bed2` `kidbed` `elderbed` `elderbed2` `guestbed` |
| Beds, lying | `sleep` `night` `bed2lie` `kidbedlie` `elderbedlie` `elderbed2lie` `guestbedlie` `couch` `doze` |
| Care | `feed` `nappy` `soothe` `pill` `wound` |

`couch` takes a free bed first and the sofa when there is none. A bed the plan does not have falls back to another bed. `mat` needs the prop `mat`.

- `guest.wear` dresses the time traveller from the shared pieces in `src/world3d/wear.js`: `collar`, `hat`, `beard`, `carry`, and the cut of the robe (`top`, `len`, `flare`, `sleeve`, `belt`, `front`). The hem follows the legs when the person walks or sits. Sources are in [traveller_dress.md](traveller_dress.md).
- Two people never take the same seat: every act lists the places it can be done at, and the first free one is used.
- Views: `top`, `third`, `first`, kept in `ui.story_camera`. Seen from above, the walls inside and the ones nearest the camera are cut low but still cast their full shadow.

### Keys

W, A, S and D walk the lead through the home: by the screen in the view from above and in 2D, by the camera in the other two. Walking slides along walls and furniture, opens doors, takes no time of the rules and is saved nowhere. It does nothing while the lead is busy, and the lead stays where the walk ended until the next task. E does the nearest thing within reach, somebody calling first, and is the same as tapping it; a small label shows what it would be. Keys are read by `event.code` and are left alone while a dialog is open, a field has the focus, or Ctrl, Alt or Meta is held. Touch screens show no key labels.

## The size of the page

During a running week the home fills the whole window, at least 240 px high, and everything else floats over it: the buttons, the limits, the speed, the clock with the list, the views, the cards and the last lines of what happened. `room_for` in `level_room.js` measures how much is covered above and below, writes it to `data-head` and `data-foot` of the canvas, and the home is centred in what is left. The 2D picture shows the whole home where people stay large enough to read; on a narrow screen it is enlarged, follows the lead, and can be dragged to look elsewhere. The page scrolls only in a window lower than 560 px. The last few lines of what happened lie over the lower right of the room; a phone shows the last one, above the cards. The settings have one choice for the picture: 3D, 2D with dressed figures, or 2D with mini figures. It is stored as `ui.story_view` and `ui.figure`; choosing 3D leaves `ui.figure` as it was, and the places outside the everyday home, which are 2D only, use it.

## Drawing the page

`level_room.js` paints ten times a second. `put` changes a part only when its text differs, and keeps every button that is still there, matched by `data-a`, so a press that spans a repaint still counts. What goes into `put` must be the same text for the same state: `CY.avatar` numbers its clip paths anew on every call, so portraits are drawn once per person, mood and figure and reused. Each task lined up has a number, `k`, which is saved with the week; `V.cancel` and `V.move` take it.

## State

- Every person has a closeness from 1 to 5, and the lead's own condition runs from 1 to 5 too; it is how the weeks add up, not the energy of the day. The arrow beside a name shows where it is heading if the week ended now.
- Limits are always visible. `count` only goes up and ends the level at once; `debt` can be worked off and `streak` counts weeks in a row; `debt` ends the level at its limit too, `streak` is checked when the week ends. After a failure the same week can be tried again.
- A level has no score and no stars.

## The album

- Every chapter on the road has one photo, for its ending. A chapter that is not finished is an empty sheet with its age and name. The small things done are written on the last page of the chapter.
- `config/templates/album.yaml` lists in `ready` the chapters whose photo exists as `assets/album/<chapter>.webp`. For the others `level_album.js` draws a simple picture. Photos are 3:2.
- The album opens from the title page and lies over it. The cross, a click outside and Esc close it.
- With `?devtools` in the address the album shows every photo. Nothing is saved.
- Pictures of a chapter that did not work out, and those from levels no longer on the page, are at the end under "Other pictures".

## Looking after each other

- A family member who is close enough looks after someone else without being asked (`net`). It happens at some moment of the week, in the room, and is listed again at the ending.
- In a level with a `guest`, while `travellers` is on, a visitor walks in during one week. The player picks who looks after the visitor. That person gains one step of closeness and has no hands free for the others that week. Visitors do no housework.

## Separate from the everyday household

Levels read nothing from the household and write nothing to it: no money, visitors or keepsakes go either way.

## Files

| File | Content |
| --- | --- |
| `frontend/config/templates/levels.yaml` | shared numbers, the road and the levels no longer shown |
| `frontend/config/templates/levels/<id>.yaml` | one level: numbers, Chinese text, sources |
| `frontend/locales/level_<lang>.js` | translations by the same structure; a language without one reads English |
| `frontend/locales/level_ui.js` | interface text in nine languages |
| `frontend/src/core/level.js` | rules and saving |
| `frontend/src/ui/level_room.js` | the room while the week runs |
| `frontend/src/core/level_day.js` | sleep, meals and places of everybody, the log of the week |
| `frontend/src/core/level_visit.js` | who visits, when, and who brings and takes home a child |
| `frontend/config/templates/duty.yaml` | who cooks and who minds a child, and who takes over |
| `frontend/src/core/level_trips.js` | who goes out and when, the way to school, getting up at night, what people do with nothing on |
| `frontend/src/core/level_fatigue.js`, `frontend/config/templates/fatigue.yaml` | the fatigue of the lead and of the other grown-ups at home on the model `care_carer` |
| `frontend/src/core/level_work.js` | the work of the grown-ups with a job and the homework of a lead at school |
| `frontend/src/core/level_mind.js`, `frontend/config/templates/mind.yaml` | mood on the model `care_mind`, and who goes to talk to whom |
| `frontend/src/core/level_chores.js`, `frontend/config/templates/chores.yaml` | the housework that comes up, whose it is and who does it |
| `frontend/src/ui/level_pedia.js`, `frontend/config/templates/pedia.yaml`, `frontend/locales/pedia_*.js` | the encyclopedia |
| `frontend/src/core/level_infant.js` | the baby of a chapter on the model `care_infant` |
| `frontend/src/ui/level_week.js` | the calendar of the week: a bar for each day, and one line for each kind of thing with its total; `sorts` in `day.yaml` says what counts as work and as rest |
| `frontend/src/ui/level_queue.js` | the day, the list of tasks and the choice for when nothing is on |
| `frontend/src/ui/level_album.js`, `frontend/config/templates/album.yaml` | the photos |
| `frontend/src/ui/face.js` | the portraits |
| `frontend/src/ui/level_clock.js` | the clock, and the colour of the sky at an hour |
| `frontend/src/ui/level_tree.js` | the road of a life |
| `frontend/src/ui/level_curve.js` | the curves on the last page: body and mind of everybody |
| `frontend/src/core/level_well.js` | body and mind of everybody, meals and the pot |
| `frontend/config/templates/house.yaml` | the floor plan, places and acts |
| `frontend/src/world/house.js`, `frontend/src/world/house_life.js` | walls, doors and paths from the plan; where people are |
| `frontend/src/world3d/` | the 3D home, people and cameras |
| `frontend/src/ui/home3d.js` | the everyday home in 3D |
| `frontend/src/ui/level.js` | the pages |
| `frontend/src/ui/level_moment.js` | the moment at the end of a chapter |
| `frontend/src/ui/level_life.js` | the page of a whole life, and the sentences about one week |
| `frontend/src/ui/title.js`, `frontend/assets/home.webp` | the title screen and its picture |
| `frontend/tests/level_test.js` | references, solvability, translations, saves |
| `frontend/tests/life_test.js` | the facts a week leaves behind, and old or damaged saves |
| `frontend/tests/house_test.js` | every plan can be walked, doors, keys, names in the levels |

Conditions are data. `quirks[].when` takes `from_week`, `person_max` and `helped`. `badges[].if` takes `meter_zero`, `meter_max`, `me_min`, `person_min`, `helped`, `act_every_week` and `choice: [week, event, option]`, counted from 0, where `option` may be a list. All conditions given must hold.

After editing YAML run `node tools/build_config.js`.

## Energy without the pack

- `r.pep`, 0 to 1, is the lead's energy within a week; the 1 to 5 state is how the weeks add up. Rates are per hour of the level's clock in `live.pep`: a job, a care or a night up uses `work`, a baby in the arms `baby`, being with somebody `visit`; the acts in `me.gain` bring back `rest`, sleep `sleep`, and an hour with nothing on `sit`.
- The most it can reach is `top.base` plus `top.step` for each point of the state at the start of the week, times `top` of the age. A week starts there.
- Below `slow.from` everything except resting takes longer, up to `slow.most` more at 0. Below `warn` the page says so and the cards for resting light up.
- At `floor` or below the energy is gone and the chapter ends, with the pack or without.
- `ages` gives, for the age in `look.cast.me`, the most energy, the return of sleep, the cost of work and the chance of a night that ends before dawn, which loses `bad_night` of the sleep. Lines between the ages are straight. In levels without real rates a night watch loses `watch` of the sleep for each point it costs.
- The direction with age follows the National Institute on Aging, [Sleep and Older Adults](https://www.nia.nih.gov/health/sleep/sleep-and-older-adults), on sleep that is shorter, lighter and more often broken, and Fleg et al. 2005, [Circulation](https://pubmed.ncbi.nlm.nih.gov/16043637/), on aerobic capacity that falls faster with every decade. Every size is set for the game.
- In the everyday home the tiredness of the LM body does this: above `game.vigor.from` care by the lead takes longer and work earns less, at most by `vigor.loss`. The preset `stage_elder` of the body tires sooner and gets less back from sleep.

## Starting a chapter

A stop opens one dialog: the text of the chapter and of its week, who is there (`V.castOf(id)`), the illnesses, and what is particular to the chapter: its limits, the facts it rests on with their sources, and in a chapter with real rates how often things happen. Its button starts the week at once. A page between two weeks sums up the week that is over.

## Encyclopedia

`U.storyPedia(id)` opens it in a dialog, and time stands still while it is open. Entries are on the left, the open one on the right; on a narrow screen the list comes first. It opens from the road, from the list of tasks, from an illness picked for a chapter and from the card of somebody who is ill.

- `config/templates/pedia.yaml` holds the entries on the body and on what there is to do. `real` is what is known outside the game and needs `from`, the keys of its sources; `game` says how the game treats it; `say` adds lines of `level_ui.js`; `met` shows the energy cost of an act from `fatigue.yaml`. `basis` lists where the rules on energy and mood come from, one by one: a line with `from` links to its study, a line without it is marked as set for the game. `tests/pedia_test.js` wants both kinds in `tired`, `mind` and `work`, in all nine languages.
- Each illness in `illness.yaml` has `facts`: a sentence with a figure, the name of the source and its address. They are shown with the source behind every figure; translations are in `locales/illness_*.js` and `tests/pedia_test.js` requires all nine languages.
- The pages of the illnesses are made from `illness.yaml`: what it is, how the days change, what there is to do, when to get medical help, sources. An illness added there gets its page by itself.
- Chinese, traditional Chinese and English are written out in full; the other six languages have nearly all entries and show English for the rest. `tests/pedia_test.js` checks sources and translations.

## Names in a home

`ways.names` in `levels.yaml` says what everybody in a chapter is called, in one way for the whole home and not from the lead's side: with a child in the family by what the child calls them, without one husband and wife and their dad and mum. `V.text` returns this name wherever the name of a person is asked for; the words are `level.role.*`. The lead's own name adds "you". People outside the family keep the name of the chapter.

## Body and mind

`src/core/level_well.js` works out two values from 0 to 1 for everybody in `look.cast`, hour by hour; every number is in `config/templates/well.yaml`. The sizes are set for the game and are not measurements.

A meal is cooked by one person. When it falls to somebody else, `kitchen.notice` hours before the pan goes on the page says who. The dishes of a meal come up when nobody is at the table any more (`chores.yaml`, `plates` and `clear`).

Cooking, eating and washing up by the lead are one chain, and the list shows the steps to come (`table` and `dishes` in `V.needs`).

- The kitchen calls `kitchen.call` hours before the meal at most. What the lead has just cooked is eaten as soon as everybody at home has empty hands, up to `kitchen.early` hours before the hour of the meal.
- Dishes that are the lead's follow the meal without a tap. Dishes of several meals in the sink are one job, longer by what was added.
- A step put down for something else keeps how far it got and comes next again once the hands are empty. A pan put down keeps its progress for the next time the lead cooks.
- The plate of a lead who is late stays and is warmed up. When the next meal is `meal.join` hours away or less, both are eaten as one, with up to `meal.extra` of a meal more; the one left out counts as missed.
- A pan of the lead's that nobody has eaten yet does for the next meal within `kitchen.again` hours, and no second cooking is called for.

- **Meals**: at the hours in `meals.at`, breakfast `weekend` hours later on Saturday and Sunday, everybody at home eats from one pot. One cooking adds `serves` meals, at most `most`. With an empty pot a meal counts as `cold`; people who are out eat out. `homes` says which act fills the pot, the meal times of a home that keeps its own (`at`) and who has to stand at the stove with the lead (`hand`). Chapters without a cooking act get `pot`; `act: null` means the player never cooks there.
- **Who does it**: `config/templates/duty.yaml` lists for every chapter who cooks and who minds a small child, first the one it falls to, then who takes over; a line may hold for weekdays, weekends or the hours before `before`. Somebody who is away, asleep, ill or busy with something urgent is passed over, then come the other grown-ups at home. In a home with a `hand`, when nobody can stand at the stove, `send` says who brings a pot from outside. `CY.levelWays.order` works it out. Among those who can stand at the stove the decision pack below picks the cook.
- **Housework**: `config/templates/chores.yaml`, `src/core/level_chores.js`. Dishes come up after a meal, sweeping and washing on a morning every so many days, or at the hours in `at` of the home, and hanging out once the machine is done. Each opens a call of the kind `chore` with its `owner`: the one named in `own`, else `main`, the person the home rests on; when that person is away for the week, the next grown-up.
- **Who does a job**: the pack `care_carer_opt` in the slot `chores`, a rollout decision of the LM runtime. Each grown-up at home with free hands is one candidate, tried on that person's own body. It minimises the threshold `chore_bar` under the constraint that the chance of acting, `chore_will`, is at least one half. The threshold is low for the owner, lower for somebody who usually does the job, higher after housework done in the last day, and divided by the energy that would be left. What the job asks for grows with the hours it has waited. When nobody passes, the job waits and is looked at again every `look` hours. The lead is never sent: a job of the lead waits for the player, or for Auto, and somebody else takes it once it has waited long enough.
- **What it does**: each job done gives a quarter of the home meter back, where the chapter has one. A job that has waited `mess.after` hours counts as mess. A job left for `lapse` hours is put off once more.
- **Homes with a newborn** keep their washing in the care of the chapter; the same decision says whether the other parent takes it.
- **The kitchen**: cooking starts so that it is done `kitchen.slack` hours before the meal. When it falls to the player the kitchen calls `kitchen.call` hours ahead; a tap on that call starts the cooking at once, and a call only lined up waits in the list until it is time. When the player has not begun in time, the next one cooks. With a pan on the stove everybody waits for it, at most `kitchen.hold` hours for the player's, and with food ready lunch and dinner wait `kitchen.gather` hours for somebody whose hands are full. A lead who is ill cooks last. Leftovers for breakfast are warmed by the one breakfast falls to. Somebody back from work rests `back` hours of `day.yaml` first, if the meal can still be ready; a child within `kitchen.bed` hours of bedtime does not wait for a late meal. While the lead eats, calls that can wait stand still; near a meal, a thing that would run past it starts after the meal. Only illness and the care of a person take the lead from the table.
- **The bar of the body** is the lower of two parts, each from its own empty end: energy, from the pack `care_carer`, and health (`V.bodyOf`, `V.barsOf`). Everybody from `kin.young` years on has energy, visitors too; for those who live elsewhere, sleep by age and ordinary meals are assumed. Smaller children show health alone.
- **Health**, `r.well.p[k].body`, follows food, the lead's energy, the state of the home, illness and the limits that hang on the person. **Mind** comes from the model `care_mind`, see below. Without the pack, and in the levels of `side`, it follows company, food, body and the same limits, and for the lead the 1 to 5 state.
- **Effects**: a visit lifts the mind at once and fills company. `bring_<person>` takes one meal to somebody. A hungry lead is slower by `hungry.slow`. A body that falls for want of food falls faster, by `body.starve`. A body below `weak` at the end of a week costs one step of closeness or of the lead's state. A body at `out` ends the week with `fail: 'well'`; `over.who` is the person.
- **Curves**: `r.well.tr` keeps a point every `sample` hours and is saved with the week. A point holds health, mind and energy, and `V.barPoint` turns it into the two bars. A person whose first points have no energy, from an older save, is drawn by health. `V.close` joins the weeks in `out.curve`; the last page draws one small chart for each person, with a table.

## The day of everybody

`src/core/level_day.js` decides where everybody is and what they do at every hour, with the numbers in `config/templates/day.yaml`. The 3D and the 2D picture, the fatigue of the lead, the calendar and the numbers at the end all read `D.now`.

- **Sleep**: `bed` gives the hours by age, `nap` the nap of the young and the old. The lead goes to bed at the last waking hour of the chapter.
- **After a short night**: `body` says how far sleepiness moves the day of the other grown-ups. They go to bed up to `early` hours before their time, and once a day they lie down for a nap between the hours of `nap`, or of `nap_baby` where a baby lives and is asleep. Nobody does so with a task of their own open, a small child to mind, a meal coming up or a way to work ahead; a crying baby ends the nap. On Saturday and Sunday those who go to work or school get up `lie_in.hours` later. What somebody is lying down for is kept in `r.day.lie`. For the lead the model counts the sleep still lacking by day (`sleep_owed_h`); from `catch.least` hours on it is listed, and a nap takes up to `catch.most`. Auto takes it in place of a rest when worn out.
- **Meals**: everybody at home sits down at the table for `meal.minutes`. The lead eats as soon as nothing is in hand, warmed up when it is late; for the others the food is cold after `meal.wait` hours. A hot meal, a cold one and one away from home feed differently.
- **Rest of the day**: washing after getting up and before bed one after another, leaving by the front door for work or school, a place at home for `block` hours, minding a child younger than `mind.under`, a visiting one too, in the order of `duty.yaml`, and what they do for others in the family. People who live elsewhere come in visits, `src/core/level_visit.js`: a chapter writes them in `look.d3.visit` as a list of `{ who: { person: hour }, days, times, to, bring }`, on `times` of the `days`, until `to`; the others follow `visit.default`. A child younger than `mind.under` comes with a grown-up of the visit or is fetched by one of `bring`, and goes home with a grown-up. A guest who is there at a meal eats along. `people.<p>.remote` numbers the lines of `ask` said by phone, which need no visit. In a choice, `later: { person: 1 }` puts off today's visit. When they leave, or somebody goes to work, what they wanted to say goes with them. A task with somebody who is out or asleep waits until they are there, and errands wait for the hours of `errand`.
- **Going out**: `src/core/level_trips.js` plans the week of everybody at home, in `r.day.outs`, with `outing` of `day.yaml`. Grown-ups without a job go out on `days` weekdays and `weekend` days, for shopping or a walk. A pupil younger than `school.until` is taken to school and fetched. Nobody leaves if that would leave alone a small child, a baby or somebody in `watched`, nor while a child they fetched is visiting. A trip that could not be made moves to the next day at the same hour, except the way to school. People in `indoors` go only with somebody else. A choice with `out: true` takes the lead out of the house; where somebody is in `watched`, the lead leaves only with another grown-up at home.
- **A baby crying at night**: as long as nobody is with the baby, one grown-up is awake (`D.stirs`): the other parent when the round is theirs and they can come, else the lead. While the baby cries the lead may feed, change or settle without a call (`B.free`).
- **Up at night**: `night_up` names who has to get up in a chapter and who helps. It counts as waking for both, in the numbers of the night and in how well they slept.
- **The others at night**: `night_rise` in `day.yaml` draws for the week (`T.nights`, kept in `r.day.nights`) when somebody older gets up for the toilet and when a child under `cry.until` wakes and cries. Older people go alone unless they lean on somebody, by age or by a body or energy under `weak`. Then, as with a crying child, one grown-up gets up: the lead by a call every other night, else another one. A call the lead lets pass within `wait` hours goes to another grown-up, or they manage slowly alone; it costs nothing. Sources are in the file.
- **To the hospital**: a trip of somebody else with a patient is `trip: { who, why, hours }` on `help` or on a choice. They leave together within the hours of `errand`, from work if need be, and come back together (`T.arrange`). `with` on a meter names, line by line, who has to come along when the lead goes; they are out with the lead (`r.cur.with`).
- **Work and homework**: `src/core/level_work.js`, numbers in `work` of `well.yaml`. There is one ledger, in hours. Each weekday brings a part: work when the hours out or at the desk begin, `share` of those hours; homework of a lead at school when school is out, by age. A request in office hours adds `extra.hours`, `extra.times` a week for each 1 of `need`, wanted the same day when it comes `extra.notice` hours before the end, else the next working day, or on Sunday evening. Hours at work, at the desk or on the act of the limit pay it off, slower when tired, and at the idle pace when nobody asked for it. What is still undone when it was wanted is late; the work of a day is wanted little by little over its hours, homework at `homework_by`, that of Friday on Sunday. The work limit of the lead (`K.meter`) is worked out from it: a cell goes for every `cell` hours that are late, about half a working day, or for an evening of homework, and comes back when made up. `add` of a choice puts a cell's worth on the ledger at once, `sup` takes it off. Beside the limit stand the hours owed. Other grown-ups have no bar; one who is late sits down to it in the hours of `catch_up`. Each of `steps` parts of the week lifts the mood. `r.work` keeps the hours done and the requests (`lots`).
- **Calls**: `talk` of `phone` gives how many minutes a call with each person takes, drawn for every call; `brief` a line that is short. They come in the hours of `ring` in `day.yaml` and end within them, never while the lead is at work or at table; `at` gives a line weekday hours of its own.
- **Mood**: `src/core/level_mind.js` steps the pack `care_mind` every `step_minutes` with one subject for everybody but the baby, and writes `mind` and `company` (1 − loneliness) of `r.well.p`. What it writes: asleep or not, how much the thing in hand takes them up, how much company there is, visits and lifts of the moment, late work, whether they are at paid work (`K.paid`), hunger, health, trouble at home and tiredness. At paid work mood settles 7.5 percent lower, the middle of the 7 to 8 percent of Bryson and MacKerron (2017); homework and housework do not count, and the other weights are set for the game. Children are the quickest to be bored. Snapshots are saved in `r.heart` with the week; a half week without it goes on from the mood it has.
- **The family among themselves**: somebody free whom the model finds lonely or bored goes and sits with somebody else who is free, for `talk.hours`, and not again within `talk.again`. Their cards say so. A flatmate does not take part, nor does anybody the lead is with.
- **About to leave**: whoever is due to take a child to school within `outing.ready` hours calls for no company, and Auto does not go to them. The player still can.
- **With nothing on**: `pastime` gives what somebody does, by the place they sit at and their age. The panel of a person says it, or what they went out for and when they are back (`D.doing`). Somebody in `bound` stays at the places of their own.
- **Company**: housemates awake at the same time keep each other company up to `company.home` of `well.yaml`; a visit goes beyond that. A flatmate (`apart` in `duty.yaml`) does not count and eats meals of their own.
- **Auto, where it is offered**: off by default. The switch in the room, the choice "On my own / Help me along" on the sheet of a chapter and "Try again with Auto on" after a lost week all write `ui.story_auto`.
- **Auto**: `live.auto.most` of `levels.yaml` is how many hours it does one thing without a break. Work that would not be done by bedtime waits for the morning, unless a limit is about to be reached. It does not choose an answer that would end the week at once while there is another.
- **Rest**: without the pack, `live.pep.rest` brings energy back only to `rest_top` of the most there can be. Meals and sleep go further.
- **Calendar**: `r.day.log` keeps every change for everybody, the visitors and the baby too. `src/ui/level_week.js` draws it: one column for each day from midnight at the top to midnight at the bottom, or one for each person at home on one day, and the hours of each kind below. The button under the list of tasks opens it during the week, and it is on the page at the end.
- **Numbers at the end**: `r.day.slept` has the hours and the times up of each night, a night without sleep included; `r.day.ate` counts the meals of each person: at the table, away, and cold or standing. A night of bad sleep ends before dawn in the calendar too.

## Calls and people

- A tap on a person, in the room or on a card, opens a panel. The panel of the lead holds what the lead does alone , work and school included, asking for help and the choice for when nothing is on. Housework, cooking included (`live.chores`, and the care done at the stove or about the house), is one card, `V.HOUSE`, whose panel lists what waits, who is doing what and the meals left in the pot. Everything else is in the panel of the person it belongs to (`V.cardOf`), and `of: { <act>: <person> }` puts an errand with somebody. It shows body and mind, what is missing now (`W.lack`), the calls of that person and what can be done for them. Time runs at `live.slow` while it is open. A tap on a call answers it straight away. Housework has its own cards and starts with one tap.
- `phone: { act, by, far }` says which act is the telephone, who is calling in each line of its meter, and who lives elsewhere (`look.far` is how they look). A call by phone is counted on the portrait of the caller, and its panel offers to answer; a call to a person who is out can be made from the same place. It lifts that person's mind like a visit. The task keeps the person in `who`.
- A call that will be gone carries a bar. Its length is hours, full at `live.countdown.full`, amber from `warn` and red and pulsing from `late`. Work that is owed carries a number and no bar.

## When a decision comes up

An event with `slot` has its date. One without comes up within `when`, a part of the waking week, and with `hour: [from, to]` only between these hours; `weekday: true` keeps it to Monday to Friday. `near` names the people its words speak of: they have to be at home and awake. `hush: true` waits for a sleeping baby. Until that holds the decision waits in steps of `card_wait.step` hours, at most to the end of its hours and then to the next day; one with a date waits `card_wait.most` hours and then comes up anyway.

## Illness

In the dialog of a chapter the player opens a person and picks illnesses, up to `each` (3) for one person, each with its severity. The lead is one of the people. By default everybody is well. `config/templates/illness.yaml` lists the illnesses; `src/core/level_ill.js` holds the rules.

- **Who**: people who live in the home, the lead included, and fit the `age` of the illness. Chapters in `closed` offer none, and `spared` names people who are not asked about in a chapter. An illness is offered only when the installed body pack has its switch, inputs and outputs.
- **Bubble**: hovering over an illness, moving the focus to it or picking it shows what it is (`about`) and how it changes daily life (`life`). The signs that call for a doctor fold out under an illness that is picked.
- **Several at once**: `L.ills` and `r.ills` hold the illnesses in the order picked, with the keys `ill`, `ill2`, `ill3` and so on for acts and limits. The illnesses of one person share one body in `r.bodies`, a need they have in common is one task, and the top of the page shows one bar a person, the one nearest to its end. With more than `share.busy` illnesses in the home the family sees to more calls by itself.
- **Body**: the ill person is one subject of the body pack in `lm/packs`, advanced in steps of `step_minutes` with the clock of the chapter, over all its weeks. The snapshot is saved with the week. Meals, drinks and the toilet are written by the rules in `self`, except those the illness lists under `needs`.
- **What the ill can do**: the model gives `able`, the share of the usual somebody can do now. A lead who is ill takes `1 / able` as long over everything except rest and the care of the illness itself. Somebody below `share.able` neither cooks nor helps out, and does not go for walks.
- **Isolation**: somebody with an illness marked `isolate` lives and sleeps in the guest room, which is added to the home with a bed for each, up to three. The lead moves there for the night. Company goes through a mask and lifts the mind by the share `mask`.
- **Calls**: each entry of `needs` names an output of the model and the input that relieves it. Below `at` (`night` while the home sleeps) somebody calls, at most once per `gap` hours. Answering writes the input; a call nobody answers changes nothing by itself, the model carries the consequence.
- **Readings**: `read` lists outputs with a unit and bands. They appear in the card of the person after a need marked `shows` has been seen to, and at the top of the page when there is only one illness in the home.
- **Hospital**: the output named by `risk` empties a bar of `limit` boxes; at a risk of 1 it is empty. From `warn` on, the signs are written out; at 1 the chapter ends in hospital.
- **Text**: Chinese in the YAML file, other languages by path in `locales/illness_<lang>.js`. `{name}` is the person, `{he:他|她}` follows the sex of the person. What stands under `me` is said to the lead and replaces the text of the same path when the lead is the one who is ill.

## Save

`world/<world id>/levels.yaml` keeps, for each level in progress, the week, the state at its start, what was done in the finished weeks and the running week itself; also the endings seen, the small things done and the visitors' keepsakes. A running week that no longer fits the rules is dropped and the week starts again. A running week kept before `r.day.outs` existed gets a plan for the hours still ahead.

`life` in the same file holds the answers, which chapters were seen (`done` or `fail`), the closeness carried on, the small things done and, in `told`, a few facts of the week each chapter ended with. A save without it counts the chapters finished in its album as seen.

## This life

"This life", opened from the sky, lies over the road like the album; the cross, a click outside and Esc close it. It goes through the whole life from the age of seven, one stop on each screen. It opens by itself once, when the last chapter has been finished and its last page is left.

- A chapter that was lived shows its photo and up to four short sentences about that week: how often the lead got up at night and mostly for whom, or how short the nights were, whether a meal went cold and on which day, and who was given the most time. The same sentences are on the last page of the chapter; everything else there is folded.
- Chapters in a row that were not lived share one screen. Each shows its age and one question, and opens the chapter.
- The last screen adds up what is known. With all eleven chapters behind the player it has an ending of its own, and can be saved as a picture. A chapter that did not work out and was carried on counts as lived, and the page says so.
- The page moves on by itself: `story.stay` seconds for a chapter, `story.gap` for years not lived yet. A tap on a stop or an arrow stops that. With reduced motion it does not move by itself.
- `V.tell(L, r, answers)` in `core/level.js` works the facts out from the log of the week; `life.told` keeps them per chapter. Chapters finished before 1.29.0 have none, and the page says that nothing was written down. `level_life.js` only draws.

## The moment of a chapter

After the last week of a chapter that did not fail, and before its photo, comes one short scene. Nobody calls, nothing is counted and nothing is saved.

- `moment` in the level file is a list of beats, one line of text each. `dark`, 0 to 1, is how much of the photo behind the text is still hidden, `stay` how many seconds the line stays, `pulse` lets the photo and a low tone beat like a heart.
- A beat with a `label` waits for one tap and then says `yes`. Without a tap it says `late` after a while and goes on all the same. A tap before `ready` seconds only says `early`.
- The defaults are in `moment` in `levels.yaml`, in real seconds; the speed setting does not change them. A moment takes 15 to 55 seconds and can be skipped.
- `V.moment(L)` gives the state, `V.momentTick` and `V.momentTap` move it on. `level_moment.js` only draws it.

## Numbers

Counts and times are game rules, not medical standards. The facts shown with each level link to their source.

## Illustration credits

The eleven chapter illustrations in `frontend/assets/album/` and the title screen illustration `frontend/assets/home.webp` were generated with OpenAI ImageGen on 2026-12-28.
