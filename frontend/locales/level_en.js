/* Story levels in English. Same structure as config/templates/levels/<id>.yaml, text only. */
(function (CY) {
  CY.i18n.levels('en', {
    nest: {
      title: "Still at Home",
      who: "You are seventeen",
      intro: "You are in your second year of high school and live with your parents. Your little brother is away at training camp, so this week there are only the three of you. Someone cooks, someone does the washing, someone wakes you in the morning. All you have to do is go to school.",
      fact: {
        text: "Across eighteen countries and economies, 82% of parents said they sit down to the main meal with their fifteen-year-old every day or almost every day.",
        sources: [{ name: "OECD, PISA 2015, Students’ Well-Being" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { mom: "Mum", dad: "Dad", study: "Homework", play: "Play" },
      people: {
        mom: {
          name: "Mum",
          far: "Mum is in the kitchen and hears you shut your door.",
          ask: ["“The soup is ready. Have it hot.”", "“Give me your uniform, I’ll wash it with the rest.”", "“It’s getting cold tomorrow. Your coat is on your chair.”", "Mum is holding a plate of sliced apple.", "“What did you have for lunch today?”"],
          say: ["She warmed the food up a second time.", "She asked what you want to eat this weekend.", "She hums as she takes in your clothes on the balcony."],
        },
        dad: {
          name: "Dad",
          far: "Dad is watching television with the sound turned low.",
          ask: ["“Come on, one game of chess.”", "Dad is fixing the chain on your bike.", "“Have you got enough money?”", "Dad stops at your door, then walks on."],
          say: ["“Don’t stay up late,” he said.", "He polished your bike.", "He told you about when he was seventeen."],
        },
      },
      me: {
        lost: "You overslept, and Mum rang the school for you",
        say: ["You fell asleep on the desk, with a crease across your cheek.", "You draw little people in the margin.", "You take the stairs three at a time."],
      },
      meters: {
        work: {
          name: "Homework owed",
          unit: "pieces",
          ask: ["Two long maths problems still to go.", "The vocabulary list is half copied.", "The essay has a title and nothing else."],
          end: { title: "The Teacher Rang", text: "Mum answered. She said she understood, and then she warmed you a glass of milk." },
        },
      },
      net: [{ say: "Mum filled Dad’s tea. He did not look up, but he said thank you." }, { say: "Dad did the dishes, and Mum sat through a whole episode." }],
      guest: { come: "Someone pushes the front door open and walks in, sees your maths paper, and his eyes light up.", bye: "“This one is beautiful. Take your time with it.”" },
      weeks: [{ title: "An Ordinary Week", text: "Mid-terms are over. Leave everything alone and this week will still go by just fine.", events: [{ note: "Wednesday evening: the boy who sits behind you wants you for basketball. Dad has bought the fish you like." }, { name: "Mum’s birthday", note: "On the calendar, there is a very small circle round Sunday.", opts: [{ label: "Ask what she would like" }, { label: "Get a cake in secret" }] }] }],
      done: { title: "The Light Is On", text: "The kitchen light is on, and there is soup left in the pot for you." },
      badges: [{ name: "A Very Small Circle", text: "You noticed the day on the calendar" }, { name: "One Game of Chess", text: "You sat with Dad for a while" }, { name: "All Done", text: "Not one piece of homework owed" }],
      variants: [
        { set: {
          intro: "You are in your second year of high school and live with your parents and your gran. Your little brother is away at training camp, so this week there are four of you. Someone cooks, someone does the washing, and more than one person wakes you in the morning. All you have to do is go to school.",
          acts: { gran: "Gran" },
          people: { gran: { name: "Gran", far: "Gran has switched the radio off and sits on her bed, waiting for somebody to talk to.",
            ask: ["“Come and thread this needle for me.”", "Gran slips two sweets into your pocket.", "“Your father was up this late over his homework too.”", "Gran is holding dinner until you are back."],
            say: ["She said you have grown, and said it again.", "She kept the biggest orange for you.", "She taught you to fold dumplings. Yours will not stand up."] } },
          net: [{ say: "Mum cut Gran’s nails, and the two of them talked about when you were small." }, { say: "Gran gave Dad a third bowl of soup. He said he was full, and finished it." }],
        } },
        { set: {
          intro: "You are in your second year of high school and live with your mum. Dad works on a building site in another city and comes home once a month. Your little brother is away at training camp, so this week there are only the two of you. Someone cooks, and someone wakes you in the morning. All you have to do is go to school.",
          weeks: [{ events: [{ note: "Wednesday evening: the boy who sits behind you wants you for basketball. Mum worked late and has bought the fish you like." }, { opts: [{ label: "Ask what she would like" }, { label: "Ring Dad and plan it with him" }] }] }],
          done: { title: "The Light Is On", text: "The kitchen light is on. There are two bowls of soup in the pot, and one is yours." },
          badges: { 1: { name: "Two Pairs of Chopsticks", text: "You sat through a whole meal with Mum" } },
        } },
        { set: {
          intro: "You are in your second year of high school and live with your grandparents. Your parents work in another city and come home for New Year. Your little brother is away at training camp, so this week there are three of you. Someone cooks, someone does the washing, someone wakes you in the morning. All you have to do is go to school.",
          acts: { gran: "Gran", gpa: "Grandpa" },
          people: {
            gran: { name: "Gran", far: "Gran covered the dishes and went to bed first.",
              ask: ["“The soup is ready. Have it hot.”", "“Come and thread this needle for me.”", "“Your mum rang. She asked if you are warm enough.”", "Gran slips two sweets into your pocket."],
              say: ["She warmed the food up a second time.", "She kept the biggest orange for you.", "She showed you photos of your mum as a girl."] },
            gpa: { name: "Grandpa", far: "Grandpa is listening to an opera with the sound turned low.",
              ask: ["“Come on, one game of chess.”", "Grandpa is fixing the chain on your bike.", "“Have you got enough money?”", "Grandpa stops at your door, then walks on."],
              say: ["“Don’t stay up late,” he said.", "He polished your bike.", "He told you about when he was seventeen."] },
          },
          me: { lost: "You overslept, and Gran rang the school for you" },
          meters: { work: { end: { title: "The Teacher Rang", text: "Gran answered. She said she understood, and then she warmed you a glass of milk." } } },
          net: [{ say: "Gran filled Grandpa’s tea. He did not look up, but he said thank you." }, { say: "Grandpa did the dishes, and Gran sat through a whole opera." }],
          weeks: [{ events: [{ note: "Wednesday evening: the boy who sits behind you wants you for basketball. Grandpa has bought the fish you like." }, { name: "Gran’s birthday", opts: [{ label: "Ask what she would like" }, { label: "Ring Mum and Dad and sing together" }] }] }],
          badges: { 1: { name: "One Game of Chess", text: "You sat with Grandpa for a while" } },
        } },
      ],
    },
    solo: {
      life: { recall: [{ text: "On moving day, Dad slipped the old chess set into your box." }, { text: "Mum circles days on the calendar. You have brought the habit with you." }] },
      title: "Moving Out",
      who: "You are twenty-four",
      intro: "You share a two-bedroom flat with your old classmate, the one who sat behind you in high school. He goes to an office; you work from home. Nobody wakes you, and nobody tells you to eat. Work, meals, exercise and sleep are all yours to arrange.",
      fact: { text: "In 2024, young people in the EU left their parents’ home at 26.2 on average. Finland was earliest, at 21.4, and Croatia latest, at 31.3.", sources: [{ name: "Eurostat, 2025" }] },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { work: "Work", cook: "Cook", self: "Exercise", rest: "Sleep", pal: "Classmate", mom: "Mum" },
      people: {
        mom: {
          name: "Mum",
          far: "Mum picks up her phone, looks at the clock, and puts it down.",
          ask: ["Mum is here with a bag of dumplings.", "“When did you last air this quilt?”", "Mum opens your fridge and says nothing.", "“You’ve lost weight.”"],
          say: ["“Nothing, just asking,” she said.", "She sent you a box of apples.", "She says all is well at home, get on with your things."],
        },
        pal: {
          name: "Your old classmate",
          far: "He comes in with his headphones on and goes straight to his room.",
          ask: ["“There’s a new noodle place downstairs.”", "“Who opened a tin with my screwdriver?”", "“Come down for a walk. You sit too much.”", "He is holding a pot of mint that will not grow.", "“Dishes. Rock, paper, scissors.”"],
          say: ["He left a note on the fridge, signed “Your flatmate”.", "He made too many noodles and brought you half a bowl.", "He knocks and never waits for an answer."],
        },
      },
      me: { lost: "You slept all day and woke in the dark", say: ["The takeaway boxes are three high.", "You ate the whole meal looking at a screen.", "You woke before the alarm."] },
      meters: {
        job: {
          name: "Work not handed in",
          unit: "jobs",
          ask: ["“Can we have the plan today?”", "One more message marked in red.", "The meeting is over, and there are two more things to do.", "“It’s only a small change.”"],
          end: { title: "Your Team Lead Rang", text: "He said the others would take the work for now. You said all right, hung up, closed the laptop, and slept for twelve hours." },
        },
        meal: {
          name: "Makeshift meals",
          unit: "meals",
          ask: ["Your stomach rumbles.", "One pack of instant noodles left.", "The greens have gone yellow in the bag.", "You have opened the takeaway app again."],
          end: {
            title: "A Night of Stomach Pain",
            text: "You crouched on the floor and could not straighten up. Your classmate carried you downstairs on his back. Mum came on the first bus, with a pot of rice porridge.",
          },
        },
      },
      help: { label: "Ask your classmate to cook, and wash up yourself" },
      net: [{ say: "After Mum left, you found the fridge full." }, { say: "After work, your classmate took you downstairs for two laps of the block." }],
      guest: { come: "Someone pushes the front door open and walks in, shakes the rain from his sleeves, and asks where your family is.", bye: "“When you have time, write home.”" },
      weeks: [{ title: "The Key", text: "The landlord gives each of you a key. Your classmate grabbed the sunny room and promised to take out the rubbish for a year.", events: [{ note: "Thursday afternoon: your team lead asks if you can stay on for a while tonight." }, { name: "Mum asks", note: "“Are you getting used to it there?”", opts: [{ label: "Say it’s fine" }, { label: "Say you miss home a little" }] }, { note: "Saturday morning: your classmate wants to climb a hill. You want to sleep until noon." }] }],
      done: { title: "One Dish, One Soup", text: "You cooked a dish and a soup and sent a photo home. Mum sent back three thumbs up." },
      badges: [{ name: "Made It Yourself", text: "A week without a makeshift meal" }, { name: "A Little Homesick", text: "You told Mum the truth" }, { name: "Before the Alarm", text: "You looked after yourself well" }],
    },
    pair: {
      life: {
        recall: [{ text: "You learned one dish and one soup long ago. On {mate:his|her} first visit {mate:he|she} finished the soup to the last drop." }, { text: "You once told Mum you were homesick. Ever since, she rings to ask what you would like to eat." }, { text: "The year you moved out, there was a week you could not get through. Now there are two keys to this home again." }],
      },
      title: "Two of You",
      who: "You are twenty-seven",
      intro: "Your old classmate moved out two years ago, and the room has stood empty since. Your {mate:boyfriend|girlfriend} has moved in with two boxes of books and a pot. You both have jobs. Who washes up, when to sleep, whose parents to see at the weekend: all of it has to be worked out again.",
      fact: {
        text: "In the United States, about six in ten adults aged 18 to 44 have at some time lived with a partner they were not married to. That is more than have ever been married.",
        sources: [{ name: "Pew Research Center, 2019" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { ta: "{mate:Boyfriend|Girlfriend}", mom: "Mum", work: "Work", home: "Chores", self: "My own thing", rest: "Rest" },
      people: {
        ta: {
          name: "Your {mate:boyfriend|girlfriend}",
          far: "{mate:He|She} sits at the far end of the sofa with {mate:his|her} headphones on.",
          ask: ["“Have you seen my other sock?”", "“What’s for dinner?”", "{mate:He|She} made noodles, with too much salt.", "“Listen to this song.”", "“Are you upset?”", "{mate:He|She} is studying the buttons on the washing machine."],
          say: ["“Whatever you like,” {mate:he|she} said.", "{mate:He|She} gave you the last piece of ribs.", "{mate:He|She} has learned your mum’s dish."],
        },
        mom: {
          name: "Mum",
          far: "Mum asked, “Is {mate:he|she} good to you?” and nothing more.",
          ask: ["Mum was passing by, with a fish.", "“Can {mate:he|she} cook?”", "“Which of you looks after the money?”", "Mum is lining up your slippers."],
          say: ["She said it’s up to you.", "“No coriander for that one. I remember.”", "She knitted two scarves, the same length."],
        },
      },
      me: {
        lost: "You shut the door and wanted to see no one",
        say: ["You stayed ten extra minutes in the bathroom.", "You watched half a film together.", "You woke, and someone had already put the kettle on."],
      },
      meters: {
        job: {
          name: "Work not handed in",
          unit: "jobs",
          ask: ["“This version needs another round.”", "The meeting is tomorrow, and the slides are not done.", "A colleague is off, and the work came to you."],
          end: { title: "No Weekend", text: "You spent the whole weekend with your laptop. {mate:He|She} went alone to the film you had planned to see." },
        },
        home: {
          name: "Chores nobody did",
          unit: "loads",
          ask: ["The dishes are in the sink. Neither of you mentions them.", "The rubbish bag is standing by the door.", "The sheets need changing.", "Hair on the floor, long and short."],
          end: { title: "Over a Bowl", text: "You argued over a bowl until midnight. {mate:He|She} took a bag and stayed with a friend for a few days." },
        },
        cold: { name: "Not talking", unit: "weeks", end: { title: "Two Boxes of Books", text: "{mate:He|She} carried the two boxes downstairs. {mate:He|She} left you the pot." } },
      },
      help: { label: "Tell {mate:him|her} you will wash up today" },
      net: [{ say: "You came home from work, and the floor was already mopped." }, { say: "Mum taught {mate:him|her} to chop the filling. They talked in the kitchen for a long time." }, { say: "{mate:He|She} went with Mum to get her phone repaired." }],
      guest: { come: "Someone pushes the front door open and walks in, looks at {mate:him|her}, looks at you, and asks how you met.", bye: "“Two people under one roof: there is no better subject.”" },
      weeks: [{ title: "Two Toothbrushes", text: "There is another toothbrush in the cup. You gave {mate:him|her} half the wardrobe, and {mate:he|she} used three hangers.", events: [{ note: "Saturday afternoon: {mate:he|she} wants to see a film. You have not been alone for a long time." }] }, { title: "Meeting the Family", text: "Your mum is coming to lunch. {mate:He|She} has changed {mate:his|her} shirt three times.", events: [{ note: "Sunday morning: Mum is here, and lunch is on the table. You still have a paper to hand in." }, { name: "Who cooks", note: "{mate:He|She} has cooked four days in a row. Today {mate:he|she} is quiet.", opts: [{ label: "Ask if {mate:he|she} is tired" }, { label: "Order in" }] }] }],
      done: { title: "Three Hangers", text: "{mate:His|Her} clothes fill half the wardrobe. You moved yours over a little." },
      badges: [{ name: "The Dishes Nobody Mentioned", text: "No chores left over" }, { name: "Three Shirts", text: "You all sat down to lunch with Mum" }, { name: "No Coriander", text: "Mum and {mate:he|she} have grown closer" }],
    },
    alone: {
      life: {
        recall: [{ text: "You learned one dish and one soup long ago. Lately you just cannot be bothered to light the stove." }, { text: "You once told Mum you were homesick. Ever since, she rings to ask what you would like to eat." }, { text: "The year you moved out, there was a week you could not get through. This time you keep medicine in a drawer. You forget which one." }],
      },
      title: "On Your Own",
      who: "You are twenty-five",
      intro: "Your old classmate has a new job and has moved two stops away. He left you the mint. The place is suddenly large, and you can watch any channel you like. New Year is two weeks off, and of all times, you have a fever.",
      fact: { text: "A century ago, homes with one person were rare in Norway and Sweden. Today they are nearly half of all homes there.", sources: [{ name: "Our World in Data" }] },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { pal: "Classmate", mom: "Mum", self: "Mind myself", work: "Work", rest: "Sleep" },
      people: {
        pal: {
          name: "Your old classmate",
          far: "He asked if you were there. You answered a day later.",
          ask: ["“Is the mint alive? Send a photo.”", "“I was passing, any water?” He lives two stops away.", "“Why do you sound like a duck?”", "He has come to return a screwdriver. It was yours.", "“The noodle place put its prices up. Outrageous.”"],
          say: ["He sent three question marks.", "He shook the thermometer down and handed it to you.", "He put your spare key on his own key ring."],
        },
        mom: {
          name: "Mum",
          far: "Mum took out the thick quilt, then put it back.",
          ask: ["“Which day will you be home?”", "Mum is here with half a chicken.", "“You sound odd. Are you ill?”", "“At your age, and still no long johns.”", "Mum feels your forehead, and then her own."],
          say: ["“Don’t come if you’re busy. The tickets are dear, too.”", "She has written a list of the dishes you like.", "She made up your room and put the pillow out in the sun, twice."],
        },
      },
      me: {
        lost: "Under the quilt, you cannot tell morning from evening",
        say: ["You talked to the mint for a while.", "You watched an old film to the end over a bowl of porridge.", "You woke with no sore throat and wanted to sing."],
      },
      meters: {
        care: {
          name: "Toughing it out",
          unit: "times",
          ask: ["Your glass has been empty all morning.", "The pills are on the table. Did you take them?", "Breakfast and lunch have turned into one late dinner.", "You coughed all night. The pillow is ringed with tissues.", "The thermometer is at the back of the drawer."],
          end: { title: "The Bottle That Would Not Open", text: "Weak with fever, you fought with a pill bottle in the middle of the night. A neighbour heard, knocked, and went with you to the emergency room." },
        },
        job: {
          name: "Work not handed in",
          unit: "jobs",
          ask: ["“Can you wrap it up before New Year?”", "Your team lead writes: “Are you there?”", "Everyone else is hunting for tickets, so the work found you."],
          end: { title: "New Year by Rail", text: "You sat on the train editing a spreadsheet, across four provinces. When you got off, Mum said: “Give me the laptop. I’ll carry it.”" },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: { title: "Home Early", text: "Mum came to fetch you and took you home, mint and all. It was not New Year yet, but the dumplings were already in the pot." },
        },
      },
      help: { label: "Ring your classmate and say you cannot get up" },
      net: [{ say: "After Mum left, you found your pills sorted into three little bowls: morning, noon and night." }, { say: "Your classmate sat on the floor with a game. “You sleep. I’m only here for a bit.”" }, { say: "Your classmate rang Mum to say you were all right. “You go home early too,” she told him." }],
      guest: { come: "Someone pushes the front door open and walks in, dressed all in white, and goes first to look at the mint on the sill.", bye: "“One person can fill a house very well.”" },
      weeks: [{ title: "Thirty-Eight and a Half", text: "That is what the thermometer says. The home is so quiet that the kettle made you jump.", events: [{ name: "Mum rings", note: "“What’s wrong with your voice?”", opts: [{ label: "Say you have a bit of a fever" }, { label: "Say you just woke up" }] }, { note: "Saturday morning: your classmate turns up with two bowls of noodles, and means to watch you finish yours. You still have work to hand in." }] }, { title: "Home for New Year", text: "The fever is gone, and you got a ticket, standing room only. On Sunday at noon the whole family sits down to the New Year meal.", events: [{ note: "Thursday afternoon: your classmate is back from a blind date with a great deal to say. You can hardly keep your eyes open." }, { name: "Your aunt asks", note: "Halfway through the meal: “Seeing anyone yet?” All the chopsticks stop.", opts: [{ label: "Say you are doing well on your own" }, { label: "Say this fish is delicious" }] }] }],
      done: { title: "Half a Freezer Drawer", text: "Mum packed you a whole box of dumplings. You cleared half a drawer for them and wrote to your classmate: come and get some." },
      badges: [{ name: "You Said So", text: "You were ill, and you rang somebody" }, { name: "Doing Well", text: "You said it in front of the whole table" }, { name: "The Spare Key", text: "Someone can walk in at any time" }],
    },
    ward: {
      life: {
        recall: [{ text: "That game of chess from when you were seventeen is not over, says Dad. The box is beside his pillow." }, { text: "You once told Mum you were homesick. This time she is the one who has come to stay with you." }, { text: "You were ill on your own once, and you rang somebody. You know now that it is not so hard to ask." }],
      },
      title: "Dad’s Operation",
      who: "You are thirty",
      intro: "Dad suddenly needed an operation. After some days in hospital he has been sent home to rest, and home is your place for now. Mum came too. Your brother’s baby is a month old, and he cannot get away. You have a job and errands at the hospital. Luckily your {mate:boyfriend|girlfriend|old classmate} lends a hand.",
      fact: { text: "In the United States 63 million people look after a family member, and six in ten of them have a job as well.", sources: [{ name: "AARP, 2025" }] },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { dad: "Dad", mom: "Mum", ta: "{mate:Boyfriend|Girlfriend|Classmate}", run: "Errands", work: "Work", rest: "Rest" },
      people: {
        dad: {
          name: "Dad",
          far: "Dad faces the wall and says he is asleep.",
          ask: ["“I can get up by myself.” He does not get up.", "“Go to work. Don’t mind me.”", "Dad would like a shave.", "“What did the doctor really say?”", "Dad is looking at you as if he had something to say."],
          say: ["“How much did it cost? Don’t hide it from me.”", "He finished a whole bowl of porridge.", "He walked to the window by himself and looked back at you."],
        },
        mom: {
          name: "Mum",
          far: "Mum is in the kitchen with the tap running.",
          ask: ["Mum has checked the pill box three times.", "“He didn’t sleep again last night.”", "Mum ate her bowl of rice standing up.", "“I can’t make out this form. You look.”"],
          say: ["“I’m fine. See to your dad.”", "She dozed off on the sofa.", "At last she sat down to a hot meal."],
        },
        ta: {
          name: "Your {mate:boyfriend|girlfriend|old classmate}",
          far: "{mate:He|She|He} went to stay with a friend for two days, to leave the family to itself.",
          ask: ["“I took half a day off. You go and sleep.”", "“Have you eaten today?”", "{mate:He|She|He} puts a hot coffee down beside you.", "“What does your dad like to eat?”"],
          say: ["{mate:He|She|He} wrote: “Tell me when you’re done.”", "{mate:He|She|He} plugged in your phone for you.", "{mate:He|She|He} and Mum sorted the papers into three piles."],
        },
      },
      me: {
        lost: "You fell asleep on a chair in the hospital corridor, and nobody woke you",
        say: ["You pressed the wrong floor in the lift.", "You know the colour of every pill.", "You slept six hours without waking."],
      },
      meters: {
        walk: {
          name: "Walks he missed",
          unit: "walks",
          ask: ["The doctor said two walks today.", "Dad holds the edge of the bed and waits for your hand.", "“All right, all right. Give me your arm.”"],
          end: { title: "Back on the Ward", text: "He lay still for too long and ran a fever. The doctor wants him in for a few more days. “I’m sorry,” he said." },
        },
        form: {
          name: "Errands not run",
          unit: "trips",
          ask: ["The hospital rang. One more form to fill in.", "Only one day of pills left.", "The claim form needs one more stamp."],
          end: { title: "A Day without Pills", text: "The pills ran out for a day, and he lay awake in pain all night. Your uncle drove over and took charge of the rest." },
        },
        job: {
          name: "Work not handed in",
          unit: "jobs",
          ask: ["“No hurry. Today, though.”", "A colleague sat in for you and took three pages of notes.", "They asked about your leave again."],
          end: { title: "Unpaid Leave", text: "You asked for a long leave. Family comes first, said your manager. The pay stopped that day." },
        },
        down: { name: "Exhausted in a row", unit: "weeks", end: { title: "Two Beds", text: "You collapsed at the hospital counter. This time, Dad sat by your bed." } },
      },
      night_name: "Who stays up tonight",
      nights: { me: { label: "I will" }, turns: { label: "Take turns with {mate:him|her|him}" }, mom: { label: "Mum will" } },
      help: { label: "Ask your {mate:boyfriend|girlfriend|old classmate} to take Dad for a walk and run an errand" },
      net: [{ say: "{mate:He|She|He} took Mum downstairs for a bowl of wonton soup." }, { say: "Mum cut Dad’s fingernails, one by one." }, { say: "Dad pulled the blanket up over you. He thought you were asleep." }],
      guest: { come: "Someone pushes the front door open and walks in very quietly, and asks if the patient is asleep.", bye: "“Leave the lamp on. Morning comes by itself.”" },
      weeks: [{ title: "Home from the Ward", text: "The nurse gave you a long list. It is all in your phone.", events: [{ note: "Thursday afternoon: Dad has his stitches out. The company meeting is at the same hour." }] }, { title: "Waiting for the Results", text: "The lab report is not out yet. Nobody brings it up.", events: [{ name: "He asks you", note: "“It’s bad, isn’t it? Tell me the truth.”", opts: [{ label: "Say he will be the first to know when it comes" }, { label: "Say it’s nothing, don’t worry" }] }, { note: "Saturday afternoon: it is your {mate:boyfriend|girlfriend|old classmate}’s birthday, and you are needed at home." }] }],
      done: { title: "Nothing Marked", text: "Not one value on the report was marked. Dad folded it and put it in his shirt pocket." },
      badges: [{ name: "Every Walk", text: "You walked every one of them with him" }, { name: "The Truth", text: "You did not hide it from him" }, { name: "Family", text: "{mate:He|She|He} stood with all of you" }, { name: "You Go and Sleep", text: "You asked for a hand" }],
      variants: [{ set: { intro: "Dad suddenly needed an operation. After some days in hospital he has been sent home to rest, and home is your place for now. Mum came too. Your brother’s baby is a month old, and he cannot get away. You have a job and errands at the hospital. Luckily your old classmate heard, and turned up with a quilt under his arm.", people: { ta: { far: "Your classmate texts from downstairs: he has left the things at the door.", ask: { 3: "“Does your dad still take back his moves at chess?”" }, say: { 1: "He mended the dripping tap and never mentioned it." } } }, help: { label: "Ask your old classmate to take Dad for a walk and run an errand" }, badges: { 2: { text: "Mum fills a bowl for him too" } } } }],
    },
    expecting: {
      life: {
        recall: [{ text: "The year of Dad’s operation you told him the truth. This truth goes to Mum first, and only Mum." }, { text: "The year of Dad’s operation you asked for a hand. It will come in useful again." }, { text: "The year of Dad’s operation wore you out. Now he says on the phone: this time you lie down." }],
      },
      title: "Two Lines",
      who: "You are thirty-two and pregnant",
      intro: "It is the second year of your marriage, and you are two months pregnant. You cannot stand the smell of cooking. You are sick in the morning, sleepy in the afternoon, and still going to work. {mate:He|She|Your classmate} insists on doing the chores, and does them after a fashion.",
      fact: {
        text: "About seven in ten pregnant women feel sick or vomit. The figure sums up studies of more than ninety thousand women in thirteen countries.",
        sources: [{ name: "Meta-analysis of nausea and vomiting in pregnancy, 2013" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { ta: "{mate:Husband|Wife|Classmate}", mom: "Mum", cook: "Something to eat", home: "Chores", work: "Work", rest: "Rest" },
      people: {
        ta: {
          name: "Your {mate:husband|wife|old classmate}",
          far: "{mate:He|She|Your classmate} stood on the balcony for a long time and came back in without a word.",
          ask: ["“I changed the soap too. This one has no smell.”", "“Who do you think it will look like?”", "{mate:He|She|Your classmate} brought three kinds of sour plums for you to choose from.", "“Sit down, I’ll do it.” A lid hits the floor.", "{mate:He|She|Your classmate} is reading a book on pregnancy, with many corners folded down.", "“It says here it’s as big as a blueberry now.”"],
          say: ["“Drink some hot water,” {mate:he|she|your classmate} said.", "{mate:He|She|Your classmate} has learned to make plain porridge without burning it.", "{mate:He|She|Your classmate} put an ear to your belly and heard something. It was your stomach."],
        },
        mom: {
          name: "Mum",
          far: "Mum rang, said two things, and hung up.",
          ask: ["Mum has brought a jar of pickled radish.", "“Be careful these first three months.”", "“With you I was sick till the day you came.”", "Mum has found the jumper you wore as a baby."],
          say: ["“You young people have your own ideas,” she said.", "She asked first, and only then sent the parcel.", "She has learned to knock."],
        },
      },
      me: {
        lost: "You fell asleep against the washing machine",
        say: ["You are sitting on the bathroom floor, hugging the bin.", "You are in the corner shop, looking for a biscuit you have never heard of.", "You took a nap and woke up hungry, of all things."],
      },
      meters: {
        meal: {
          name: "Meals you missed",
          unit: "meals",
          ask: ["You have been sick, and your stomach is empty.", "Everything has a smell. Even water has one.", "The porridge went cold, and now you are hungry.", "All at once you want something icy."],
          end: { title: "On a Drip", text: "You could not even keep water down. {mate:He|She|Your classmate} sat with you all night beside the drip. “You should have come sooner,” said the nurse." },
        },
        home: {
          name: "Chores piled up",
          unit: "loads",
          ask: ["The kitchen smells, and you cannot go in.", "The rubbish bag is by the door. You hold your breath and go round it.", "You have changed your clothes again and again."],
          end: {
            title: "The Stove at Midnight",
            text: "The smell of grease kept you awake, so you got up and scrubbed the stove, a while of scrubbing, a while of being sick. The next day Mum came to stay for a few days.",
          },
        },
        job: {
          name: "Work not handed in",
          unit: "jobs",
          ask: ["“Can you travel next week?”", "You had to run out of the meeting twice.", "The subject line says “Second reminder”."],
          end: { title: "No Bonus", text: "The project went to someone else. You sat downstairs for a while before you went up." },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: { title: "Salty Noodles", text: "Your fever reached thirty-nine, and you took two weeks off. {mate:He|She|Your classmate} cooked you noodles, with too much salt. You ate them all." },
        },
      },
      night_name: "You wake in the night, feeling sick",
      nights: { me: { label: "Get up quietly on your own" }, half: { label: "Wake {mate:him|her|your classmate} for a glass of water" } },
      help: { label: "Ask Mum to come and cook two mild meals" },
      net: [{ say: "Mum sent a bag of dried tangerine peel and taught {mate:him|her|your classmate} over the phone how to brew it." }, { say: "{mate:He|She|Your classmate} set your alarm half an hour later." }, { say: "{mate:He|She|Your classmate} sent Mum a photo of the scan, and Mum put it on her phone screen." }],
      guest: { come: "Someone pushes the front door open and walks in with a lamp, and says that children like stories even before they are born.", bye: "“That is all for tonight. Tomorrow I shall go on.”" },
      weeks: [{ title: "Not Yet", text: "Nobody knows but your mum. You agreed to say nothing until the third month is over. You smile to yourself in the lift.", events: [{ note: "Thursday afternoon: the first check-up, and {mate:he|she|your classmate} has taken the afternoon off. You have a presentation at the same time." }] }, { title: "If the Fridge So Much As Opens", text: "It is the worst week yet: the fridge door opens, and you have to run. At the weekend there is another scan. They say you may hear the heartbeat.", events: [{ name: "Not going to work", note: "You are sitting on the edge of the bed with one shoe on. {mate:He|She|Your classmate} is crouching there with the other, waiting.", opts: [{ label: "Talk it over with {mate:him|her|your classmate}" }, { label: "Take the day off and go back to sleep" }] }, { note: "Saturday afternoon: {mate:he|she|your classmate} wants to look at baby clothes. Mum says she is coming too." }] }],
      done: {
        title: "A Black and White Picture",
        text: "It was dark in the scan room. You both heard the heartbeat, as fast as a little horse running. There is only a very small blur in the picture. You both looked at it all evening.",
      },
      badges: [{ name: "Half a Bowl", text: "You never missed a meal" }, { name: "The First Check-up", text: "The two of you went together" }, { name: "Only Hungry", text: "{mate:He|She|Your classmate} listens to your belly every day" }],
      variants: [{ set: { life: { recall: { 2: { text: "The year of Dad’s operation wore you out. This time, she says, speak up when you are tired." } } }, who: "You are thirty-two, and she is pregnant", intro: "It is the second year of your marriage, and she is two months pregnant. She cannot stand the smell of cooking. She is sick in the morning, sleepy in the afternoon, and still going to work. The home is yours for now.", acts: { cook: "Mild meals" }, people: { ta: { far: "She lies with her back to you. The light is still on.", ask: ["“Who is frying fish?” Her hand is over her mouth.", "“I want those sour plums we had as children.”", "She has undone one button of her trousers.", "“Will it look like you or like me?”", "“I cried on the train today.”", "She is hugging the bin and waves you away."], say: ["“You don’t understand,” she said.", "She got down half a bowl of plain porridge.", "She put your hand on her belly."] } }, me: { say: ["You sniffed your coat and went out to the stairs to change it.", "You are in the corner shop, looking for a biscuit you have never heard of.", "You slept soundly beside her."] }, meters: { meal: { name: "Meals she missed", ask: ["She has been sick, and her stomach is empty.", "“Is there anything with no smell?”", "The porridge went cold, and now she is hungry.", "All at once she wants something icy."], end: { text: "She could not even keep water down. You sat in the hospital all night beside the drip. “You should have come sooner,” said the nurse." } }, home: { ask: ["The kitchen smells, and she cannot go in.", "The rubbish has to go before she is up.", "She has changed her clothes again and again."], end: { title: "She Did It Herself", text: "When you came home, she was on her knees on the kitchen floor, wiping the stove. Neither of you spoke." } }, job: { ask: { 1: "You wanted to earn a little more, and took on too much." } }, down: { end: { title: "She Looked After You", text: "Your fever reached thirty-nine. She held her breath and cooked you a bowl of noodles." } } }, night_name: "She wakes in the night", nights: { me: { label: "Get up with her" }, half: { label: "Hand her some water and go back to sleep" } }, net: { 0: { say: "Mum sent her a bag of dried tangerine peel, with a note on how to brew it." }, 1: { say: "She set your alarm half an hour later." }, 2: { say: "She sent Mum a photo of the scan, and Mum put it on her phone screen." } }, weeks: { 0: { events: { 0: { note: "Thursday afternoon: her first check-up. You have a presentation the same afternoon." } } }, 1: { text: "It is her worst week yet: the fridge door opens, and she has to run. At the weekend there is another scan. They say you may hear the heartbeat.", events: { 0: { name: "She does not want to go to work", note: "She is sitting on the edge of the bed with one shoe on.", opts: { 0: { label: "Think it through with her" }, 1: { label: "Ring in for her, and stay home too" } } }, 1: { note: "Saturday afternoon: she wants to look at baby clothes. Mum says she is coming too." } } } }, badges: { 0: { text: "She never missed a meal" }, 1: { text: "You were there, in the corridor" }, 2: { name: "Right Here", text: "She put your hand on her belly" } } } }, { set: { life: { recall: { 2: { text: "The year of Dad’s operation wore you out. Now he says on the phone: this time you lie down. I’ve sent you your mother." } } }, intro: "You thought about it for a long time and decided to have this baby on your own. You are two months along. You cannot stand the smell of cooking. You are sick in the morning, sleepy in the afternoon, and still going to work. Mum has moved in, and your old classmate comes by after work. Neither of them lets you into the kitchen. Dinner is often burnt.", people: { ta: { far: "Your classmate asked if you needed anything. You did not answer.", ask: { 0: "“No aftershave today, don’t worry.” He never wears any.", 1: "“So am I an uncle, or what?”", 4: "He is reading a book on pregnancy and has gone quite red." }, say: { 2: "He told your belly a joke and laughed first." } }, mom: { far: "Mum sits in the kitchen, listening for you.", ask: { 0: "Mum brings you a little dish of pickled radish." }, say: ["“You know your own mind,” she said.", "She adds one pinch of salt to each dish and lets you smell it first.", "She has learned to knock."] } }, meters: { meal: { end: { text: "You could not even keep water down. Mum sat with you all night beside the drip. “You should have come sooner,” said the nurse." } }, home: { end: { text: "The smell of grease kept you awake, so you got up and scrubbed the stove, a while of scrubbing, a while of being sick. Mum stood in the doorway, and took the cloth from you." } }, down: { end: { text: "Your fever reached thirty-nine, and you took two weeks off. Mum sat with you and cooked you noodles, with too much salt. You ate them all." } } }, nights: { half: { label: "Wake Mum for a glass of water" } }, help: { label: "Ask Mum to cook two mild meals just for you" }, net: { 0: { say: "Mum packed your classmate a box of dumplings and told him to mind the road." }, 1: { say: "Your classmate talked your morning meeting back to ten o’clock." }, 2: { say: "Your classmate taught Mum to call a taxi on her phone. The next day she went to three markets." } }, weeks: { 0: { text: "Nobody knows but Mum and your classmate. You mean to say nothing until the third month is over. You smile to yourself in the lift." }, 1: { events: { 0: { note: "You are sitting on the edge of the bed with one shoe on. Mum is crouching there with the other, waiting.", opts: { 0: { label: "Talk it over with Mum" } } }, 1: { note: "Saturday afternoon: your classmate wants to take you to look at baby clothes. Mum has made soup and is waiting for you." } } } }, done: { text: "It was dark in the scan room. Mum held your hand. You both heard the heartbeat, as fast as a little horse running. There is only a very small blur in the picture. You both looked at it all evening." }, badges: { 1: { text: "Your classmate went with you" }, 2: { name: "A Joke", text: "Someone comes to cheer up your belly every day" } } } }],
    },
    helpers: {
      life: {
        recall: [{ text: "In the worst of the sickness, plain porridge saw you through. Now everything smells good, except chicken soup." }, { text: "The picture from the first scan is still on the fridge, half hidden under Mum’s menu." }, { text: "There was a week in those first months you could not get through. Mum heard about it on the phone and bought a ticket the next day." }],
      },
      title: "Mum Comes to Help",
      who: "You are eight months pregnant",
      intro: "Mum has come from your home town to look after you, with three chickens and a quilt. She means well and has a view on everything. Your leave starts in two weeks, the hospital bag is not packed, and your back aches.",
      fact: { text: "In the last three months of pregnancy, about half of all women have back pain.", sources: [{ name: "Meta-analysis of back pain in pregnancy, 2023" }] },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { mom: "Mum", ta: "{mate:Husband|Wife|Classmate}", self: "My back", pack: "Pack", work: "Hand over", rest: "Rest" },
      people: {
        mom: {
          name: "Mum",
          far: "Mum is on the balcony, on the phone to Dad. “I’m only in the way,” she says.",
          ask: ["“Drink it hot. I skimmed the fat off.”", "“Not the air conditioning. You’ll catch cold.”", "Mum has rearranged your bookshelf.", "“With you, I worked till the day you came.”", "Mum holds up a tiny pair of shoes: aren’t they pretty?", "“You don’t like my cooking, do you?”"],
          say: ["She put dinner on the table and ate hers in her room.", "She asked if you want ginger in the soup.", "She told you about the day you were born. It was snowing hard."],
        },
        ta: {
          name: "Your {mate:husband|wife|old classmate}",
          far: "{mate:He|She|Your classmate} sat in the car for ten minutes before coming up.",
          ask: ["“Has Mum said something again?”", "“Let me rub your legs.”", "{mate:He|She|Your classmate} is staring at the instructions for the cot.", "“Have we got a name yet?”"],
          say: ["“I daren’t cross either of you.”", "{mate:He|She|Your classmate} passes on only the nice half of what each of you says.", "In front of Mum, {mate:he|she|your classmate} said: “This one is up to you.”"],
        },
      },
      me: {
        lost: "Your feet were too swollen for shoes, and you lay down for two days",
        say: ["You have to rest halfway through turning over.", "The baby kicked you right in the ribs.", "You slept on your side until daylight."],
      },
      meters: {
        body: {
          name: "Not minding yourself",
          unit: "times",
          ask: ["You have stood too long and cannot straighten up.", "Your ankles are a size bigger again.", "Time to get up and walk a little."],
          end: { title: "In Hospital Early", text: "You were taken to hospital in the night. “Lie down and stay there,” said the doctor. Mum sat in the corridor, wringing her hands." },
        },
        pack: {
          name: "Not packed yet",
          unit: "loads",
          ask: ["Eleven things on the list have no tick.", "The baby clothes are washed but not folded.", "Which drawer are the papers in?"],
          end: { title: "Empty-Handed", text: "The baby came early. You got to the hospital with nothing, and {mate:he|she|your classmate} ran home three times." },
        },
        job: {
          name: "Work not handed over",
          unit: "jobs",
          ask: ["“You’re the only one who knows this.”", "Your stand-in is asking for the third time.", "The handover notes are still on page one."],
          end: { title: "A Meeting from Bed", text: "On the first day of leave you took four calls in a hospital bed. {mate:He|She|Your classmate} took the phone away." },
        },
        cold: { name: "You and Mum not talking", unit: "weeks", end: { title: "The First Bus", text: "Mum left before dawn. There was a pot of soup on the table, still warm." } },
      },
      help: { label: "Ask {mate:him|her|your classmate} to talk to Mum" },
      net: [{ say: "Mum folded all the baby clothes and lined them up by month." }, { say: "{mate:He|She|Your classmate} took Mum to the park to hear opera all afternoon." }, { say: "Mum tucked a hot-water bottle behind your back." }],
      guest: { come: "Someone pushes the front door open and walks in, smells the chicken soup, and asks if there is a bowl to spare.", bye: "“A fine soup. A lower fire would make it finer.”" },
      weeks: [{ title: "Three Chickens", text: "The fridge is full. Your ice cream is gone.", events: [{ note: "Wednesday afternoon: Mum wants to take you to an old herbal doctor. {mate:He|She|Your classmate} has booked the birth class for the same hour." }] }, { title: "Who Decides", text: "Mum has moved the cot into her room. It is your last week at work. Your colleagues gave you a very large bear, and there is no room for that either.", events: [{ name: "The cot", note: "“I’ll take the nights, so you can sleep.”", opts: [{ label: "Say you want the nights yourself, and ask for her help by day" }, { label: "Say nothing and move it back" }, { label: "Leave it with her for now" }] }, { note: "Saturday afternoon: Mum wants to learn video calls for later on. Your feet are swollen." }] }],
      done: { title: "The Bag by the Door", text: "The hospital bag stands by the door. Mum has slipped in a pair of red socks, and not told you." },
      badges: [{ name: "Eleven Things", text: "Every one of them ticked" }, { name: "You Said It", text: "You told Mum what you wanted" }, { name: "The Day It Snowed", text: "Mum told you about the day you were born" }],
      variants: [{ set: { who: "She is eight months pregnant", intro: "Your mum has come from your home town to look after her, with three chickens and a quilt. Mum means well and has a view on everything. Your wife’s leave starts in two weeks, the hospital bag is not packed, and her back aches. Both of them tell their side to you.", life: { recall: { 0: { text: "In the worst of the sickness, plain porridge saw her through. Now she wants to eat everything, except chicken soup." }, 2: { text: "There was a week in those first months you could not get through. Mum heard about it on the phone and bought a ticket the next day." } } }, acts: { self: "Rub her back" }, people: { mom: { far: "Mum is on the balcony, on the phone to Dad. “Perhaps I should come home,” she says.", ask: { 0: "“Did she drink the soup? I skimmed the fat off.”", 1: "“Tell her, no air conditioning.”", 2: "Mum has rearranged your bookshelf.", 5: "“She doesn’t like my cooking, does she?”" }, say: { 1: "She came to ask you if ginger in the soup is all right." } }, ta: { far: "She shut the bedroom door and said she wanted to be alone for a while.", ask: ["“Is Mum upset?”", "“Rub my legs a little.”", "She is staring at the instructions for the cot.", "“Have we got a name yet?”", "She sat down on the sofa and cannot get up. She holds out a hand."], say: ["“She’s your mum. You tell her.”", "She finished the soup and said the ginger was just right.", "She and Mum sat together all afternoon, folding baby clothes."] } }, me: { lost: "You sat down in the car for a moment and slept until dark", say: ["You stand between two doors and do not know which to knock on first.", "The baby kicked, right into the palm of your hand.", "You slept until daylight, and nobody called you from either side."] }, meters: { body: { name: "Not minding her back", ask: ["She has stood too long and cannot straighten up.", "Her ankles are a size bigger again.", "“Come down for a walk with me.”"], end: { text: "She was taken to hospital in the night. “Lie down and stay there,” said the doctor. Mum sat in the corridor, wringing her hands." } }, pack: { end: { text: "The baby came early. You got to the hospital with nothing, and you ran home three times." } }, job: { ask: { 0: "“Your leave is approved. Hand the work over first.”" }, end: { title: "A Meeting in the Corridor", text: "The day she went into hospital early, you took four calls in the corridor. Mum switched your phone off." } } }, help: { label: "Let her talk to Mum herself" }, net: { 1: { say: "She went to the park with Mum to hear opera all afternoon." }, 2: { say: "Mum kept a bowl of soup warm for you in the pot." } }, weeks: { 0: { text: "The fridge is full. Her ice cream is gone.", events: { 0: { note: "Wednesday afternoon: Mum wants you both to go to an old herbal doctor. Your wife has booked the birth class for the two of you at the same hour." } } }, 1: { text: "Mum has moved the cot into her own room. It is your wife’s last week at work. Her colleagues gave her a very large bear, and there is no room for that either.", events: { 0: { note: "“I’ll take the nights, so you two can sleep.”", opts: { 0: { label: "Say you both want the nights yourselves, and ask for Mum’s help by day" }, 2: { label: "Leave it with Mum for now" } } }, 1: { note: "Saturday afternoon: Mum wants to learn video calls for later on. You can hardly keep your eyes open." } } } }, badges: { 1: { text: "You told Mum what the two of you wanted" } } } }, { set: { life: { recall: { 2: { text: "There was a week in those first months you could not get through. Mum made a trip home and came back with everything she could carry." } } }, intro: "Mum made a trip home and came back with three chickens and a quilt. She means well and has a view on everything. Your old classmate comes every other day to mend this and tighten that. Your leave starts in two weeks, the hospital bag is not packed, and your back aches.", people: { ta: { far: "He left the parts of the cot at the door and went.", ask: ["“Has your mum said something again?”", "“Noodles from downstairs. No chilli.”", "He is staring at the instructions for the cot.", "“Got a name yet? Don’t ask me to pick.”"], say: { 0: "“I daren’t cross you or your mum.”" } } }, meters: { job: { end: { text: "On the first day of leave you took four calls in a hospital bed. Mum took the phone away." } } }, net: { 1: { say: "Your classmate drove Mum to the park to hear opera all afternoon. He fell asleep." } }, weeks: { 0: { events: { 0: { note: "Wednesday afternoon: Mum wants to take you to an old herbal doctor. Your classmate has taken time off to go to the birth class with you at the same hour." } } }, 1: { events: { 0: { opts: { 2: { label: "Leave it with her for now" } } } } } } } }],
    },
    newborn: {
      life: {
        recall: [{ text: "The hospital bag had everything in it. At the very bottom was a pair of red socks. Nobody said who put them there." }, { text: "It was snowing hard the day you were born, Mum said. The day the baby came, the sun was out." }, { text: "There was a week before the birth you could not get through. The nurse remembered you, and poured you a glass of water first." }],
      },
      title: "The First Month",
      who: "You are thirty-three, and you have just given birth",
      intro: "It is a girl. You had a caesarean and came home on the third day. Your wound hurts, and you cannot hold her for long. The baby feeds eight to twelve times a day and needs about as many clean nappies, nights included. Mum has gone home to take Dad to his check-up, but she is one call away. This story runs at the real rate. One person cannot do it all, so do ask for help.",
      fact: {
        text: "About one birth in five worldwide is a caesarean, and about one new mother in six goes through postnatal depression. It is not because she is not strong enough.",
        sources: [{ name: "Review of 565 studies, 2021" }, { name: "World Health Organization, 2021" }, { name: "NHS, how often to feed" }, { name: "NHS, how often to change a nappy" }, { name: "Review of 28 crying diary studies, 2017" }, { name: "NHS, recovery after a caesarean" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { feed: "Feed", nappy: "Nappy", soothe: "Soothe", pill: "Pills", wound: "Wound", meal: "Hot meal", wash: "Wash", ta: "{mate:Husband|Wife|Mum}", work: "Paperwork", rest: "Nap" },
      care: {
        feed: { ask: ["The baby smacks her lips, looking for milk.", "The baby is crying with hunger.", "The baby has her whole fist in her mouth.", "Almost three hours since the last feed."] },
        nappy: { ask: ["The nappy is full.", "There is a smell.", "The baby kicks her legs. Something is uncomfortable.", "Just changed, and wet again."] },
        soothe: { ask: ["Fed, changed, and still crying.", "The baby wakes the moment you put her down.", "The baby has cried herself red."] },
        pill: { ask: ["Time for your painkillers.", "The pills are on the table. The water is cold.", "You hold the bed to get up, and the wound pulls."] },
        wound: { ask: ["The wound has not been cleaned today.", "You cannot see the wound when you look down. Where is the mirror?"] },
        meal: { ask: ["Time to eat. You are still hungry.", "The baby is on one arm. The other cannot reach the bowl.", "The food was warmed up, and it is cold again."] },
        wash: { ask: ["Not one clean bottle left.", "Leave the little clothes much longer and the basin will be too heavy.", "A basin of little clothes is soaking."] },
      },
      people: {
        ta: {
          name: "{mate:Your husband|Your wife|Mum}",
          far: "{mate:He|She|Mum} is asleep on the sofa, still holding a burp cloth.",
          ask: ["“Lie down. I’ll hold her.”", "“Who do you think she looks like?”", "{mate:He|She|Mum} holds up a nappy. Which way is the front?", "“Let me wash your hair for you.”", "{mate:He|She|Mum} is holding the baby, standing very straight, not daring to move.", "“Was that a smile just now?”", "“You have a bite too.”"],
          say: ["{mate:He|She|Mum} asked what was wrong. You said it was nothing.", "{mate:He|She|Mum} admits to being a little tired, and asks you the time.", "{mate:He|She|Mum} rocks the baby and hums half a song."],
        },
      },
      me: {
        lost: "You fell asleep holding the bottle and lay there all day",
        say: ["You look at the baby and think: am I no good at this?", "Your eyes sting. Your hands keep going.", "Three whole hours of sleep. It felt like a holiday."],
      },
      meters: {
        baby: {
          name: "Missed feeds and changes",
          unit: "times",
          end: { title: "Emergency at Night", text: "Hardly a wet nappy, always asleep, hard to wake. The doctor kept the baby in to watch. She will be all right. You two sit in the corridor and wait." },
        },
        wound: {
          name: "Times you pushed through",
          unit: "times",
          end: { title: "The Wound", text: "On an empty stomach, you bent down and lifted a big basin of washing. That night you had a fever, and went back to hospital." },
        },
        low: {
          name: "Keeping it to yourself",
          unit: "weeks",
          end: {
            title: "You Did Not Want to Hold the Baby",
            text: "You cried all night. At daybreak {mate:he|she|Mum} took you to hospital. The doctor said: sooner would have been better, but it is not too late. Your mum hurried over and is taking the baby for a few days.",
          },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: { title: "You Went Down Too", text: "With the baby in your arms, you swayed on the stairs. A neighbour caught you both. Your mum came that same evening." },
        },
        owed: {
          name: "Paperwork left",
          unit: "forms",
          ask: ["The birth certificate needs one more form.", "The claim needs one more stamp.", "Work is asking when your leave slip will come."],
          end: {
            title: "A Table Full of Forms",
            text: "The deadline passed, and the claim came back. You two sat in front of a table full of forms and said nothing. Your mum came the next day, and cleared the table first.",
          },
        },
      },
      night_name: "Who gets up when the baby wakes at night this week?",
      nights: { me: { label: "I always do" }, turns: { label: "Take turns" }, ta: { label: "{mate:He|She|Mum} does it" } },
      help: { label: "Ask Mum to stay two days, to cook and wash" },
      net: [{ say: "{mate:He|She|Mum} wrapped the baby into a little roll. On the fourth try it held." }, { say: "{mate:He|She|Mum} sent you to bed. Someone would keep watch this time." }],
      guest: { come: "Someone pushes the front door open and walks in with a bag of herbs on her back, and asks to stay for two days.", bye: "“Wherever I am needed, that is my place.”" },
      weeks: [{ title: "Home from Hospital", text: "The baby weighs just over three kilos and frowns even in her sleep. {mate:He|She|Mum} has a week off, and is studying the buckle of the car seat.", events: [{ note: "Tuesday evening: relatives want to see the baby. If they come, they can cook and hold the baby, but you will have to sit up with the guests.", opts: [{ label: "Let them come" }, { label: "Another day. Just the two of you, talking" }] }] }, { title: "You Cried", text: "You say it is nothing. At night you sat in the bathroom for a long time with the tap running.", events: [{ note: "Wednesday evening: the claim is due tonight. {mate:He|She|Mum} asks if you could sit down for a while; staying leaves 1 more form undone." }, { name: "The doctor", note: "“Let’s go and see someone. I’ll come with you.” It takes half a day and leaves 1 more form undone.", opts: [{ label: "Go" }, { label: "Wait and see" }] }] }],
      done: { title: "Before the First Month Is Out", text: "Before she fell asleep, the baby looked straight at you for a long time, the first time ever. For this one moment, the house makes no sound." },
      badges: [{ name: "Nappy Master", text: "Two weeks, and the baby hardly ever had to wait" }, { name: "An Appointment", text: "When you were low, you went to the doctor" }, { name: "Half a Song", text: "Someone at home is humming" }, { name: "You Did Not Bend Down", text: "You hardly touched a heavy job" }],
      variants: [{ set: { who: "You are thirty-three, and a new father", intro: "It is a girl. Your wife had a caesarean and came home on the third day. Her wound hurts, and she cannot hold the baby for long. The baby feeds eight to twelve times a day and needs about as many clean nappies, nights included. Your mum has gone home to take Dad to his check-up, but she is one call away. This story runs at the real rate. One person cannot do it all, so do ask for help.", acts: { pill: "Pills", meal: "Cook", ta: "Her", work: "Work" }, care: { pill: { ask: ["Time for her painkillers.", "“Could you get me some warm water?”", "“Help me up a moment. My wound hurts.”"] }, wound: { ask: { 1: "“Have a look. Is it a bit red?”" } }, meal: { ask: ["Time to cook. She has not eaten.", "She walks to the kitchen, one hand on the wall.", "The pot is still cold."] }, wash: { ask: { 1: "She bends down to pick up the laundry." } } }, people: { ta: { far: "She is still in the bedroom, the curtain half open.", ask: ["“My wound hurts. Give me a hand.”", "She hugs her knees and looks out of the window.", "“Who do you think the baby looks like?”", "“Could you get me some warm water?”", "She is holding the baby. Her arms are shaking.", "“I’d love to wash my hair.”", "“Sit down for a while, you too.”"], say: ["Looking at the baby, she says: “Am I no good at this?”", "She says she is a little tired, and asks you the time.", "She rocks the baby and hums half a song."] } }, me: { say: { 0: "How many scoops was that? You lost count halfway." } }, meters: { wound: { name: "Chores she forced herself to do", end: { text: "She bent down and lifted a basin of washing. That night she had a fever, and went back to hospital." } }, low: { name: "She stays low", end: { title: "She Did Not Want to Hold the Baby", text: "She cried all night. At daybreak you took her to hospital. The doctor said: sooner would have been better, but it is not too late. Your mum hurried over and is taking the baby for a few days." } }, owed: { name: "Work owed", ask: ["A colleague asks: can I have it today?", "Three more emails have come in.", "Someone in the group chat has called your name."], end: { title: "The Phone Rang All Night", text: "The company wants you back tomorrow. Only she and the baby are left at home." } } }, net: { 0: { say: "Propped on a pillow, she fed the baby once herself, very slowly." }, 1: { say: "She sent you to bed and said she would keep watch this time." } }, weeks: { 0: { text: "The baby weighs just over three kilos and frowns even in her sleep. You have one week of paternity leave left. Last night you practised the buckle of the car seat ten times.", events: { 0: { note: "Tuesday evening: relatives want to see the baby. If they come, they can cook and hold the baby, but she will have to sit up with the guests.", opts: { 1: { label: "Another day. Stay with her" } } } } }, 1: { title: "She Cried", text: "Your leave is over. She says it is nothing, but at night you hear her crying.", events: { 0: { note: "Wednesday evening: work is due tonight. She asks if you could sit with her a while; staying leaves 1 more job owed." }, 1: { note: "Taking half a day off to go with her leaves 1 more job owed.", opts: { 0: { label: "Go with her" } } } } } }, badges: { 1: { text: "When she was low, you went to the doctor with her" }, 2: { text: "She is humming again" }, 3: { name: "She Did Not Bend Down", text: "You kept nearly every heavy job away from her" } } } }, { set: { life: { recall: { 0: { text: "The hospital bag had everything in it. At the very bottom was a pair of red socks. “Oh,” said Mum, “who put those there?”" } } }, intro: "It is a girl. You had a caesarean and came home on the third day. Your wound hurts, and you cannot hold her for long. The baby feeds eight to twelve times a day and needs about as many clean nappies, nights included. Mum is staying on, and her back is not good either. Your old classmate says he is one call away. This story runs at the real rate. One person cannot do it all, so do ask for help.", people: { ta: { far: "Mum has been in the kitchen for a long time with the light off.", ask: ["“Lie down. I’ll hold her.”", "“She’s just like you were.”", "“Nappies with no pins? Since when?”", "“Let me wash your hair for you.”", "Mum is walking the baby round the room, lap twenty.", "“Was that a smile just now?”", "“Soup, while it’s hot.”"], say: ["Mum asked what was wrong. You said it was nothing.", "Mum says she is a little tired, and asks you the time.", "Mum rocks the baby and hums the song she used to sing to you."] } }, meters: { low: { end: { text: "You cried all night. At daybreak Mum took you to hospital. The doctor said: sooner would have been better, but it is not too late. The baby slept in Mum’s room for a few days." } }, down: { end: { text: "With the baby in your arms, you swayed on the stairs. A neighbour caught you both. Dad took a bus over that same evening." } }, owed: { end: { text: "The deadline passed, and the claim came back. You and Mum sat in front of a table full of forms and said nothing. Your classmate came the next day and pasted the receipts in for you, one by one." } } }, help: { label: "Ask your old classmate to stay two days, to cook and wash" }, net: { 0: { say: "Mum wrapped the baby into a little roll, right the first time." } }, weeks: { 0: { text: "The baby weighs just over three kilos and frowns even in her sleep. Mum has brought thirty nappies, cut from the sheets you slept on as a child.", events: { 0: { opts: { 1: { label: "Another day. Stay and talk with Mum" } } } } } }, badges: { 2: { text: "Mum is humming the old song" } } } }],
    },
    adopt: {
      life: {
        recall: [{ text: "That year you did not hide anything from Dad. Whatever she asks, you mean to tell her the truth too." }, { text: "Looking after Dad, you carried too much alone. This time the numbers of everyone who can help are on the fridge first." }],
      },
      title: "Bringing Her Home",
      who: "You are thirty-five",
      intro: "You two waited two years, and now your daughter is here. She is four. She has brought an old blanket and a rabbit with no ears. She does not cry, she will not sleep, and she calls you “hey”.",
      fact: {
        text: "In England, children adopted from local authority care are on average three years and two months old at the time. There are about three thousand of them a year.",
        sources: [{ name: "UK Department for Education, 2025" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { kid: "Daughter", ta: "{mate:Husband|Wife}", home: "Her room", work: "Work", rest: "Rest" },
      people: {
        kid: {
          name: "Your daughter",
          far: "She sits in the corner with her blanket, her back very straight.",
          ask: ["She stands at your bedroom door and says nothing.", "“Does this light go off by itself?”", "She has hidden a biscuit in her pillowcase.", "“Hey. Rabbit’s hungry.”", "She is counting the doors. This is the third time.", "“Will I still be here tomorrow?”"],
          say: ["She goes to bed with her shoes on. It is handier, she says.", "She finished her noodles and held up the empty bowl for you to see.", "She fell asleep against you and dribbled on your sleeve."],
        },
        ta: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} is out on the balcony, still holding the screwdriver.",
          ask: ["“She had two bites of egg today.”", "{mate:He|She} is putting the little bed together. There is one screw left over.", "“I sang off key just now, and she smiled.”", "“You go to bed. I’ll sit up a bit.”"],
          say: ["“She keeps hiding from me,” {mate:he|she} says.", "{mate:He|She} has learned to do plaits, one high and one low.", "{mate:He|She} counted the slippers by the door. Three pairs."],
        },
      },
      me: {
        lost: "You fell asleep on the floor by her bed, and woke at noon",
        say: ["At night you stand at her door and listen to her breathing.", "You have told the same story five times. The wolf gets nicer every time.", "You wake up with a rabbit beside your pillow."],
      },
      meters: {
        alone: {
          name: "Nobody came when she called",
          ask: ["She is sitting up in bed.", "She is looking for the toilet and is afraid to turn on the light.", "“Is anybody there?” she asks, very quietly."],
          unit: "times",
          end: {
            title: "The Bench Downstairs",
            text: "She took her rabbit and walked downstairs by herself. She said she was waiting for the car. A neighbour sat with her until you came running. No rush, said the social worker. She will come by more often for a few weeks.",
          },
        },
        room: {
          name: "Her room, unfinished",
          ask: ["The little bed is two screws short.", "The curtain is too short and lets in the morning.", "Her clothes are still in the suitcase."],
          unit: "things",
          end: { title: "The Suitcase", text: "Her clothes stayed in the suitcase. She asked if she would be leaving again in a few days. You carried the suitcase to the storeroom while she watched." },
        },
        job: {
          name: "Work owed",
          ask: ["“Sorry to bother you. Just one question.”", "You are on leave. Your inbox is not.", "A colleague asks where that file is."],
          unit: "jobs",
          end: { title: "Leave Ran Out Early", text: "The company called you back. Every morning she stands at the window and counts your steps." },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: { title: "Her Turn to Watch", text: "You are in bed with a fever. She has put her little stool in the doorway and looks in on you now and then. The family has come to help." },
        },
      },
      night_name: "She will not sleep",
      nights: { me: { label: "I sit by her bed" }, turns: { label: "Take turns with {mate:him|her}" }, door: { label: "Leave the door ajar and go to bed" } },
      help: { label: "Ask {mate:him|her} to take a day off and lend a hand" },
      net: [{ say: "{mate:He|She} let the curtain down. No more light at dawn." }, { say: "She lent {mate:him|her} the rabbit for one night, and came for it in the morning." }, { say: "{mate:He|She} sent you to bed and sat beside her, singing off key." }],
      guest: {
        come: "Someone pushes the front door open and walks in with a lamp in her hand, and asks if somebody here will not go to sleep.",
        bye: "“Never finish the story in one night. Keep a little for tomorrow.”",
      },
      weeks: [{ title: "Three Pairs of Slippers", text: "She looked into every room, and then asked which door leads out.", events: [{ note: "Wednesday afternoon: your parents want to visit, with a big bag of toys. She has crawled under the table.", opts: [{ label: "Ask them to come another day, and crawl in too" }, { label: "Let them come, and get the little bed built" }] }, { name: "The Old Blanket", note: "The blanket smells. She drags it everywhere and will not have it washed.", opts: [{ label: "Leave it, and tell her the blanket is hers to look after" }, { label: "Wash it while she is asleep" }] }] }, { title: "Hey", text: "You are still “hey”. But now it is “hey” twenty times a day.", events: [{ name: "She Asks", note: "“How many nights do I sleep here?”", opts: [{ label: "Say, all of them" }, { label: "Say, go to sleep, we’ll talk tomorrow" }] }, { note: "Saturday morning: for the first time she wants to go out. She wants to see ducks. You still owe a piece of work." }] }],
      done: { title: "Seven in the Morning", text: "She stood barefoot by your bed and said “{me:Daddy|Mummy}”. Then she ran off, and lost a slipper on the way." },
      badges: [{ name: "Somebody Is There", text: "Every time she called, somebody came" }, { name: "Her Blanket", text: "The blanket never got washed" }, { name: "All of Them", text: "She asked how many nights, and you said all of them" }, { name: "Dribble", text: "She fell asleep against you" }],
      variants: [{ set: { intro: "You waited two years, and now your daughter is here. She is four. She has brought an old blanket and a rabbit with no ears. She does not cry, she will not sleep, and she calls you “hey”. Your mother has come to stay for a while and lend a hand.", acts: { ta: "Mum" }, people: { ta: { name: "Mum", far: "Mum is in the kitchen, scrubbing a pot that is already clean.", ask: ["“Feed her first. The rest can wait.”", "Mum has her reading glasses on. She is sewing the rabbit an ear.", "“You never slept either. You were worse.”", "“Have you asked her what she likes to eat?”"], say: ["“Go and eat something first,” she says.", "She found the bowl you had as a child.", "She and the child took one end each and folded a towel."] } }, nights: { turns: { label: "Take turns with Mum" } }, help: { label: "Ask Mum to hold the fort for a day" }, net: [{ say: "Mum let the curtain down. No more light at dawn." }, { say: "She lent Granny the rabbit for one night, and came for it in the morning." }, { say: "Mum sent you to bed and sat beside her, humming the tune she used to hum to you." }], weeks: [{ events: [{ note: "Wednesday afternoon: your father would like to visit too, with a big bag of toys. She has crawled under the table.", opts: [{ label: "Ask him to come another day, and crawl in too" }, { label: "Let him come, and get the little bed built" }] }] }] } }, { set: { net: { 1: { say: "She lent Granny the rabbit for one night, and came for it in the morning." } } } }],
    },
    niece: {
      life: {
        recall: [{ text: "The year Dad was in hospital she was one month old, your brother could not get away, and you asked for a hand. This time it is your brother who asks." }, { text: "The year Dad was in hospital she was one month old, and your uncle took over in the end. Your brother has never forgotten the days you carried. Dinner is on him, he says." }],
      },
      title: "Your Niece Comes to Stay",
      who: "You are thirty-six",
      intro: "Your brother is away for work for two weeks, and his daughter, six, is staying with you. She has brought a suitcase. Half of it is stones. One of her teeth is loose, and nobody may touch it.",
      fact: {
        text: "Children start losing their milk teeth at about six, and two years earlier or later is perfectly normal. There are twenty of them, enough to keep a family busy for years.",
        sources: [{ name: "Better Health Channel, Victoria, Australia: teeth development in children" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { kid: "Niece", ta: "{mate:Husband|Wife}", work: "Work", home: "School things", rest: "Rest" },
      people: {
        kid: {
          name: "Your niece",
          far: "She is sending voice messages to her dad. That makes eleven.",
          ask: ["“{me:Uncle|Auntie}, feel it. It’s wobbling.”", "She is washing her stones in the bath.", "“Why don’t you have a snack drawer?”", "She asks whether snails have knees.", "She has taken the sofa apart. She is building a ship, she says.", "“One more. The last one. Really.”"],
          say: ["“My dad’s fried eggs are round,” she says.", "She put her best stone on your desk.", "On the phone to a friend she said “at our house”."],
        },
        ta: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} is doing the dishes with headphones on and did not hear you.",
          ask: ["{mate:He|She} has been made a pirate, with a plaster over one eye.", "“So do snails have knees or not?”", "“She’s asleep. Shall we finish that episode?”", "{mate:He|She} has stepped on a stone and comes hopping over."],
          say: ["“Why is it so loud in here?” {mate:he|she} says.", "{mate:He|She} sorted the stones and wrote labels for them.", "“It’s so loud in here,” {mate:he|she} says. “I like it.”"],
        },
      },
      me: {
        lost: "You fell asleep on her ship and slept all afternoon",
        say: ["You sent “night night, little bunny” to the office group chat.", "In your pocket there are a leaf and two buttons.", "You squatted by the road with her for ten minutes and watched a snail."],
      },
      meters: {
        school: {
          name: "Little things forgotten",
          ask: ["“We have to bring three different leaves tomorrow.”", "Her exercise book needs signing. It is at the very bottom of the bag.", "She left her water bottle at school.", "It is PE tomorrow, and her trainers are still wet."],
          unit: "things",
          end: {
            title: "Your Brother Came Back Early",
            text: "The teacher rang your brother three times. He changed his ticket and came back, saw his daughter holding up a wet shoe, and laughed until he had to sit down. You bought him dinner.",
          },
        },
        job: {
          name: "Work owed",
          ask: ["“Could you check this figure again?”", "Halfway through the meeting, half of her face appears at the door.", "“No hurry, by Friday is fine.” It is Thursday."],
          unit: "jobs",
          end: { title: "Overtime for Two", text: "At the weekend you took her to the office to catch up. She left a stone on every desk. Your brother said she had better join him for the last few days." },
        },
      },
      help: { label: "Ask {mate:him|her} to go to the parents’ meeting" },
      net: [{ say: "{mate:He|She} lay on the floor with her, looking for a stone that fell behind the sofa." }, { say: "She drew a portrait of {mate:him|her}. She took great care over the moustache." }, { say: "{mate:He|She} took her down for an ice lolly, and you had half an hour of quiet." }],
      guest: { come: "Someone pushes the front door open and walks in, hair still wet, and asks who put the stones in the bath.", bye: "“Stones go in, water goes up. She knows it at six. How old was I, now?”" },
      weeks: [{ title: "A Suitcase of Stones", text: "You cleared the study for her. The bed is nice, she says, but it is too quiet.", events: [{ name: "A Round Egg", note: "She looks at her plate. “My dad makes them round.”", opts: [{ label: "Fry another one, inside a bowl" }, { label: "Say, in this house eggs look like this" }] }, { note: "Saturday afternoon: {mate:he|she} has bought two cinema tickets. Your niece asks if a child can sit in the popcorn’s seat.", opts: [{ label: "Change to a cartoon and go, all three" }, { label: "Ask the neighbour for two hours, and go as two" }] }] }, { title: "The Tooth", text: "The tooth came out. It came out in the dumpling soup, and everybody searched all evening.", events: [{ note: "Thursday evening: she is a snail in the school play. She has no lines at all. You have a meeting at the same hour." }, { name: "A Call from Your Brother", note: "She crawls under the table. “Tell him I’m not here.”", opts: [{ label: "Crawl in with the phone, and talk down there" }, { label: "Say she is in the bath and will ring back" }] }] }],
      done: { title: "One Shoe", text: "Your brother came to fetch her, and one of her shoes was missing. It turned up in the fridge. “I’ll just go next week, then,” she said." },
      badges: [{ name: "Three Leaves", text: "Not one school thing was forgotten" }, { name: "Round", text: "You fried a round egg" }, { name: "A Snail with No Lines", text: "She was a snail, and you sat in the front row" }, { name: "Our House", text: "She told her friend “our house”" }],
      variants: [{ set: { intro: "Your brother is away for work for two weeks, and his daughter, six, is staying with you. She has brought a suitcase. Half of it is stones. One of her teeth is loose, and nobody may touch it. Your old classmate has heard, and comes every day to watch the fun.", acts: { ta: "Old classmate" }, people: { ta: { name: "Your old classmate", far: "He says he is busy these days and will drop by some other time.", ask: ["He has been made a pirate, with a plaster over one eye.", "“So do snails have knees or not?”", "“I brought dumplings. For three.”", "He has stepped on a stone and comes hopping over."], say: ["“Why is it so loud in here?” he says.", "He sorted the stones and wrote labels for them.", "“It’s so loud in here,” he says. “I like it.”"] } }, help: { label: "Ask your classmate to go to the parents’ meeting" }, net: [{ say: "Your classmate lay on the floor with her, looking for a stone that fell behind the sofa." }, { say: "She drew a portrait of your classmate and took great care over the moustache. He has no moustache." }, { say: "Your classmate took her down for an ice lolly, and you had half an hour of quiet." }], weeks: [{ text: "You cleared the study for her. The bed is nice, she says, but it is too quiet.", events: { 1: { note: "Saturday afternoon: your classmate has two spare cinema tickets. Your niece asks if a child can sit in the popcorn’s seat.", opts: { 1: { label: "Ask the neighbour for two hours, and go with him" } } } } }, { text: "The tooth came out. It came out in the dumpling soup, and the three of you searched all evening." }] } }],
    },
    second: {
      life: {
        recall: [{ text: "Three years ago she fell asleep against you for the first time. That spot is hers, she says now." }, { text: "The first time, the first month got the better of you. This time you can find the nappies with your eyes shut." }, { text: "When your eldest first came, none of you got it right at once. This time you told her first." }],
      },
      title: "The Second One",
      who: "You are thirty-eight",
      intro: "There is a new one in the house, two months old and very loud. Your eldest is five, and says he looks like a potato. Feeds and nappies still go by the clock. Only now there are two of them calling at once.",
      fact: {
        text: "In the United States, about 85% of children living with two parents also live with a brother or sister. Whoever came first was an only child for a while.",
        sources: [{ name: "US Census Bureau, 2020" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { feed: "Feed", nappy: "Nappy", soothe: "Soothe", meal: "Cook", wash: "Wash", kid: "Eldest", ta: "{mate:Husband|Wife}", rest: "Nap" },
      care: {
        feed: { ask: ["The little one is smacking his lips, looking for milk.", "The little one is crying with hunger.", "The little one has his whole fist in his mouth."] },
        nappy: { ask: ["“He stinks!” Your eldest comes to report, holding her nose.", "The little one’s nappy is full.", "Just changed, and wet again."] },
        soothe: { ask: ["Fed, changed, and still crying.", "He wakes the moment you put him down.", "Your eldest sang to him. Now he is louder."] },
        meal: { ask: ["Time to cook. Your eldest is chewing her fingers.", "The pot is still cold.", "“What’s for dinner? No carrots.”"] },
        wash: { ask: ["Not one clean bottle left.", "Two children’s worth of socks, and not one pair.", "A basin of little clothes is soaking."] },
      },
      people: {
        kid: {
          name: "Your eldest",
          far: "Your eldest has moved her little chair to the corner farthest from the cot.",
          ask: ["“I want to be held too.”", "Your eldest has climbed into the cot. She is a baby too, she says.", "“When can he play with me?”", "Your eldest has stuck a drawing on your back and is waiting for you to notice.", "“Listen to me first. I called first.”"],
          say: ["She asks if the potato can go back to the shop.", "She picked out three old toys and said he may borrow these.", "“This is my potato,” she tells the neighbours."],
        },
        ta: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} stands at the window holding the little one, and has not said a word for a while.",
          ask: ["“When did we last eat sitting down?”", "{mate:He|She} has a bottle in one hand and a small shoe in the other, and is looking for a third.", "“She asked me today if she’s the old one.”", "“Sit down. Drink something hot.”"],
          say: ["{mate:He|She} fell asleep leaning on the washing machine.", "One on each arm, {mate:his|her} hair like a bird’s nest.", "“Two more years of this,” {mate:he|she} says, “and she’ll have someone to play with.”"],
        },
      },
      me: {
        lost: "You fell asleep, one child in your arms and one against you",
        say: ["You called the big one by the little one’s name, and the little one “kettle”.", "You have learned to rock the cot with your foot.", "Both of them slept at the same time for forty minutes. You sat there and did nothing at all."],
      },
      meters: {
        baby: {
          name: "Missed feeds and changes",
          unit: "times",
          end: {
            title: "Emergency at Night",
            text: "The little one would not drink and hardly woke. The doctor kept him in for two days. He will be all right. Your eldest put her toy rabbit into the hospital bag.",
          },
        },
        mess: {
          name: "Cold pots and dirty washing",
          unit: "loads",
          end: { title: "Three Days of Biscuits", text: "The teacher rang: three days in a row, lunch was biscuits. Your eldest had no complaints. That same night your mother came with a pot under her arm." },
        },
        jealous: {
          name: "Your eldest called and nobody came",
          ask: ["“I called you three times.”", "Your eldest can’t put on her shoes. She could yesterday.", "Your eldest knocked down her tower. Then she did it again."],
          unit: "times",
          end: {
            title: "She Packed",
            text: "Your eldest put on her backpack and said she was moving to the slide in the playground. You sat on it with her until dark. Now somebody comes in for three hours a day.",
          },
        },
        down: {
          name: "Worn out",
          unit: "weeks",
          end: { title: "Three in One Bed", text: "You ran a fever. Your eldest covered you with her little blanket and offered you Potato’s dummy. It works, she said. Your mother came that same evening." },
        },
      },
      night_name: "Who gets up at night this week?",
      nights: { me: { label: "I always do" }, turns: { label: "Take turns" }, ta: { label: "{mate:He|She} does it" } },
      help: { label: "Ask Mum to come for a day, to cook and wash" },
      net: [{ say: "{mate:He|She} took your eldest out on her bike. Just the two of them, no potatoes allowed." }, { say: "Your eldest stood on tiptoe and tucked you in with a tea towel." }],
      guest: {
        come: "Someone pushes the front door open and walks in, his notebook full of birds, and asks if he may see how the baby’s hand takes hold of things.",
        bye: "“The older one keeps looking to see if you are looking.”",
      },
      weeks: [{ title: "Potato", text: "What she had asked for, says your eldest, was a dog.", events: [{ note: "Wednesday evening: your eldest is a tree in the nursery play, one night only. It is also the little one’s worst hour. Staying in would make for a calmer evening.", opts: [{ label: "Go, and watch the tree from the front row" }, { label: "Stay home, and ask someone to film it" }] }, { name: "Returns", note: "“He’s stayed long enough,” says your eldest. “Take him back.”", opts: [{ label: "Say not today, and ask her to choose his socks" }, { label: "Say she is the big sister now and should know better" }] }] }],
      done: { title: "Forty Minutes", text: "The little one has hold of her finger and will not let go. Your eldest does not dare to move. “Shh,” she whispers. “Potato’s asleep.”" },
      badges: [{ name: "Rocking with One Foot", text: "The little one hardly ever had to wait" }, { name: "The Front Row", text: "You went to see the tree" }, { name: "I Called First", text: "Every time your eldest called, you came" }, { name: "No Returns", text: "“This is my potato,” she told the neighbours" }],
      variants: [{ set: { intro: "Another one has come home, four months old and very loud. Your eldest is seven, and says he looks like a potato. Feeds and nappies go by the clock. And now there are two of them calling at once.", weeks: [{ events: [{ note: "Wednesday evening: your eldest is a tree in the school play, one night only. It is also the little one’s worst hour. Staying in would make for a calmer evening." }] }] } }, { set: { acts: { ta: "Mum" }, people: { ta: { name: "Mum", far: "Mum stands at the window with the little one, rubbing the small of her back.", ask: ["“When I had you, there weren’t this many bottles.”", "Mum has a bottle in one hand and a small shoe in the other, and is looking for a third.", "“She asked me today if she’s the old one.”", "“Sit down. Drink something hot.”"], say: ["She fell asleep leaning on the washing machine.", "One on each arm, she says it was harder in her day.", "“You wanted to send your brother back too,” she says."] } }, nights: { ta: { label: "Mum does it" } }, help: { label: "Ask your old classmate to come for a day, to cook and wash" }, meters: { mess: { end: { text: "The teacher rang: three days in a row, lunch was biscuits. Your eldest had no complaints. That same night your old classmate came with a pot under his arm." } }, down: { end: { text: "You ran a fever. Your eldest covered you with her little blanket and offered you Potato’s dummy. It works, she said. Your old classmate came that same evening." } } }, net: [{ say: "Mum took your eldest out on her bike. Just the two of them, no potatoes allowed." }] } }],
    },
    grandpa: {
      life: {
        recall: [{ text: "Fifteen years ago, after his operation, you walked every walk with him. He remembers. You were the one in a hurry, he says." }, { text: "Fifteen years ago, after his operation, your uncle had to take over. This time he says he is going nowhere but your place." }],
      },
      title: "Dad Is Getting Old",
      who: "You are forty-five",
      intro: "Dad is seventy-five. He slipped at the bathroom door and broke his hip. The operation is done, and he has come to stay with you, and Mum with him. He is unsteady for now and needs pads at night. You and your {mate:husband|wife} both work. Luckily your daughter is old enough to lend a hand.",
      fact: {
        text: "More than ten million people around the world break a hip every year, about one every three seconds. On the day they leave hospital, someone is waiting downstairs for them too.",
        sources: [{ name: "International hip fracture study, 2023, citing a widely used estimate" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { elder: "Dad", mom: "Mum", son: "Daughter", wife: "{mate:Husband|Wife}", work: "Work", rest: "Rest" },
      people: {
        elder: {
          name: "Dad",
          far: "Dad has to sit down every two steps, and says he needs no arm to lean on.",
          ask: ["“Where’s my water? I can reach it.”", "Dad pushes at the edge of the bed, trying to sit up.", "“You had a fall once too, remember?”", "“Turn the television down. You’ll wake the child.”", "Dad has been looking at the tree outside for a long time.", "“Where’s my stick?”"],
          say: ["His glass is still full. “Don’t bother about me,” he says.", "He says he woke in the night. He says it quietly.", "Holding the door frame, he asks: “Are we walking today?”"],
        },
        mom: {
          name: "Mum",
          far: "Mum is alone in the kitchen, mopping the floor for the third time.",
          ask: ["“It’s just his way. Don’t lose your temper with him.”", "Mum eats standing up. If she sits, she says, she won’t get up again.", "“You’ve got thin.” She says it every day."],
          say: ["“I’m not tired,” she says. “See to your father first.”", "She dozed off on the sofa, still holding the cloth.", "She and Dad had a little quarrel. It did them both good."],
        },
        son: {
          name: "Your daughter",
          far: "She walks last, headphones on.",
          ask: ["“Can you do this one? And don’t say ask the teacher.”", "She stands by the kitchen door and does not leave.", "“Will Grandpa be all right?”", "“Is there any bread left? I’m hungry again.”", "She has scrubbed her trainers and left them by the door.", "“Listen to this song.”"],
          say: ["Headphones on. “Mm,” she says.", "She asked what was for dinner.", "She wiped his stick clean and put a sticker on it."],
        },
        wife: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} is standing at the street door, and does not come up right away.",
          ask: ["“Come here a minute. Let’s talk.”", "{mate:He|She} rubs one shoulder and says nothing.", "“I’ve sorted his pills. Have a look.”", "{mate:He|She} warms up the cold tea again.", "“When did we last eat together?”"],
          say: ["Few words, and off to bed straight after dinner.", "{mate:He|She} warmed up your dinner and went to bed first.", "“You sleep tonight. I’ll listen out.”"],
        },
      },
      me: { lost: "You could not get up, and lay there all day", say: ["You read the same line three times.", "Yawning, but still standing.", "You wake, and it is already light outside."] },
      meters: {
        skin: {
          name: "Missed pad changes",
          unit: "times",
          end: { title: "Back in Hospital", text: "His skin has broken down, and the doctor wants him back in hospital. He says nothing the whole way, holding on to your sleeve." },
        },
        walk: {
          name: "Missed walks",
          ask: ["“Walk me to the door and back?”", "Dad has his shoes on and waits by the bed.", "“Just as far as the balcony today.”"],
          unit: "walks",
          end: { title: "Back in Hospital", text: "After lying down too long he cannot stand, and he has started to cough. The doctor asks him to come back for a few days." },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: { title: "You Went Down Too", text: "You slid to the kitchen floor and could not get up. Your brother drove over that same night and took your parents home with him. His turn now, he said." },
        },
        owed: {
          name: "Work owed",
          ask: ["The boss sends one more job.", "The client wants one more version.", "Your phone lights up: needed tomorrow morning."],
          unit: "jobs",
          end: { title: "No Leave Left", text: "The company will not wait any longer. You have to go back to the office, and Dad moves into a nursing home for now." },
        },
      },
      night_name: "Night changes",
      nights: { me: { label: "I get up" }, turns: { label: "Take turns with {mate:him|her}" }, wife: { label: "{mate:He|She} gets up" }, none: { label: "Nobody in particular" } },
      help: { label: "Ask your daughter to take Grandpa on 1 walk" },
      net: [{ say: "She took Grandpa for a walk on her own, explaining her maths to him on the way." }, { say: "Dad told her embarrassing stories about you as a child. They laughed for a long time." }, { say: "{mate:He|She} switched off your alarm and let you sleep a little longer." }, { say: "Mum washed Dad’s feet. The water was too hot, and they argued about it for a while." }],
      guest: {
        come: "Someone pushes the front door open and walks in with a bag of herbs, squats down by your flowerpot, and stays there.",
        bye: "“This plant is alive because somebody thinks of it every day. So is your father.”",
      },
      weeks: [{ title: "Home", text: "He needs pads at night, and someone to walk with him by day. He is sorry to be a bother. He says so eight times a day.", events: [{ note: "Thursday evening: the parents’ evening at your daughter’s school. And Dad is set on washing by himself today, whatever anyone says." }] }, { title: "The Check-up", text: "He can sit up on his own now. Friday’s check-up decides whether he can stay out of hospital.", events: [{ note: "Wednesday evening: it is {mate:his|her} birthday, and there is a small table booked. Work is due the same night; going leaves 1 more job owed." }, { name: "Friday check-up", note: "Taking time off to go with him leaves 1 more job owed. It counts as two visits with him, but not as walking.", opts: [{ label: "Take time off and go" }, { label: "Reschedule" }] }] }],
      done: {
        title: "Down to the Street",
        text: "The check-up went well. No more hospital. Leaning on the stick with the sticker, Dad walked all the way downstairs. Mum watched from the window and called to him to slow down.",
      },
      badges: [{ name: "Nappy Master", text: "Two weeks, and not one change missed" }, { name: "Footsteps on the Stairs", text: "You never skipped a walk with him" }, { name: "A Small Table", text: "Busy as you were, you went to that birthday dinner" }, { name: "Awake at Daylight", text: "Two weeks of nursing, and you still had something left" }],
      variants: {
        1: {
          set: {
            intro: "Dad is seventy-five. He slipped at the bathroom door and broke his hip. The operation is done, and he has come to stay with you, and Mum with him. He is unsteady for now and needs pads at night. You have a job to keep. Luckily your daughter is old enough to lend a hand, and your old classmate drops by every few days.",
            acts: { wife: "Old classmate" },
            people: {
              wife: {
                name: "Your old classmate",
                far: "“Call me when things calm down,” writes your old classmate.",
                ask: ["“The noodle place downstairs is open. Come on, ten minutes.”", "He is at the door with a bag of oranges, taking off his shoes.", "“I’ve borrowed a wheelchair. It has a horn.”", "He is playing chess with your father, and has taken back three moves."],
                say: ["“You carry on,” he says. “I was only passing.”", "He changed a light bulb for you and did not mention it.", "“I’ll listen out from the sofa tonight,” he says. “You sleep.”"],
              },
            },
            nights: { turns: { label: "Take turns with Mum" }, wife: { label: "Mum gets up" } },
            net: { 2: { say: "Your classmate switched off your alarm, let you sleep a little longer, and bought breakfast." } },
            weeks: { 1: { events: [{ note: "Wednesday evening: it is your classmate’s birthday, and there is a small table booked, for you and him. Work is due the same night; going leaves 1 more job owed." }] } },
          },
        },
        2: {
          set: {
            intro: "Dad is seventy-five. He slipped at the bathroom door and broke his hip. The operation is done, and he has come to stay with you, and Mum with him. He is unsteady for now and needs pads at night. You and your {mate:husband|wife} both work. Luckily your niece goes to school nearby, lives with you, and can lend a hand.",
            acts: { son: "Niece" },
            people: { son: { name: "Your niece", ask: { 2: "“Will Grandpa be all right?”" } } },
            help: { label: "Ask your niece to take Grandpa on 1 walk" },
            net: [{ say: "She took Grandpa for a walk on her own, explaining her maths to him on the way." }, { say: "Dad told her embarrassing stories about you and her father as children. They laughed for a long time." }],
            weeks: [{ events: [{ note: "Thursday evening: the parents’ evening at your niece’s school, and your brother cannot make it. And Dad is set on washing by himself today, whatever anyone says." }] }],
          },
        },
        3: {
          set: {
            intro: "Dad is seventy-five. He slipped at the bathroom door and broke his hip. The operation is done, and he has come to stay with you, and Mum with him. He is unsteady for now and needs pads at night. You have a job to keep. Luckily your niece goes to school nearby, lives with you, and can lend a hand. Your old classmate drops by every few days.",
          },
        },
        4: {
          set: { weeks: [{ text: "He needs pads at night, and someone to walk with him by day. The little one has taken his pillow to your brother’s for two weeks, to make room for the patient, he says." }] },
        },
      },
    },
    house: {
      life: {
        recall: [{ text: "A few years ago you walked him back onto his feet, one walk at a time. Now he walks a little too well. Turn round, and he is downstairs." }, { text: "A few years ago, when he broke his hip, your brother had to step in. Now he rings three times a week, and always asks about you first." }],
      },
      title: "A Full House",
      who: "You are forty-eight",
      intro: "Dad has Alzheimer’s, and walks out of the door by himself. Mum looks after him, and scolds from morning to night. Your {mate:husband|wife} hurt a hand and a knee at work and is doing exercises at home. Your daughter is at secondary school. Right now, only you bring in money. Do ask for help.",
      fact: {
        text: "About 57 million people in the world live with dementia, with nearly ten million new cases every year. Women give 70% of the hours of care.",
        sources: [{ name: "World Health Organization" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { kid: "Daughter", man: "{mate:Husband|Wife}", dad: "Dad", gran: "Mum", work: "Earn", rest: "Rest" },
      people: {
        kid: {
          name: "Your daughter",
          low: { text: "The teacher calls: she keeps falling asleep in class" },
          far: "Her door is shut. There is a light under it.",
          ask: ["“{me:Dad|Mum}, sign this. Don’t look at the mark.”", "“Grandpa took me for {me:his sister|you}. I said yes.”", "She leans on the kitchen door and says it’s nothing.", "“Do I have to take lunch tomorrow?”", "She stands at your door, hugging a pillow.", "“Granny cried again today. Don’t say I told you.”"],
          say: ["“Never mind. I’ll do it myself.”", "She put a cup of hot water by your hand, and left.", "She hugged you from behind and said your hair smells of onions."],
        },
        man: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} sits with {mate:his|her} back to everyone.",
          ask: ["“Tie my shoelace for me?”", "{mate:He|She} throws the remote on the sofa.", "“I’m a burden to you all, aren’t I.”", "“Did my work call today?”", "{mate:He|She} is trying to reach the pills on the shelf.", "“Sit down a minute. I’m not going anywhere.”"],
          say: ["“I’m no use for anything now.”", "Two exercises done alone, and not a word about it.", "{mate:He|She} did the dishes with one hand and broke none."],
        },
        gran: {
          name: "Mum",
          far: "Mum is in the back room, still talking.",
          ask: ["“I’m the only one who worries in this house!”", "Mum puts the bowls down hard.", "“He didn’t know me again yesterday.”", "“Vegetables have gone up again, did you know?”", "Mum does up Dad’s buttons again and again.", "“My back hurts too. Has anyone asked?”"],
          say: ["“Without me this family would have fallen apart.” From morning to night.", "She sighed, and picked over the vegetables.", "“You sit. I’ll do it.”"],
        },
      },
      me: {
        lost: "You locked yourself in the bathroom and sat there a long time",
        say: ["The tap is running. You are crying.", "You take a deep breath, then open the door.", "You fell asleep on the bus, and slept well."],
      },
      meters: {
        lost: {
          name: "Dad left unwatched",
          ask: ["Dad is working at the lock.", "Dad has his coat on. He says he is off to work.", "The front door is open a crack.", "Dad is looking for you. He has to pick you up from school, he says."],
          unit: "times",
          end: {
            title: "He Walked Out",
            text: "You searched all night. At dawn a street cleaner was sitting with him outside your old primary school. He said he was waiting for you to come out. The doctor suggests a care home for now.",
          },
        },
        drill: {
          name: "Missed exercises",
          ask: ["It is time for {mate:his|her} exercises.", "The exercise band still hangs on the chair.", "“Never mind. Let’s skip it today.”"],
          unit: "times",
          end: { title: "{mate:He|She} Stopped Trying", text: "The joint has stiffened and needs another operation. {mate:He|She} said not to waste the money. You paid it." },
        },
        down: {
          name: "Breaking down in a row",
          unit: "weeks",
          end: { title: "You Went Downstairs", text: "You sat on a bench until midnight. The phone rang a dozen times. The next day you called a helpline. Someone answered." },
        },
        cash: {
          name: "Money still short",
          ask: ["Another bill arrives.", "The manager asks if you can stay two more hours.", "The pharmacy bill is stuck in the door."],
          unit: "shares",
          end: { title: "The Rent Was Due", text: "You all moved into one room at your brother’s place. Five people, two beds and a mattress." },
        },
      },
      night_name: "Watching the door",
      nights: { me: { label: "I keep watch" }, turns: { label: "Turns with Mum" }, gran: { label: "Mum does" }, bell: { label: "Fit a door bell and sleep" } },
      help: { label: "Day care for Dad. It costs 1 share of money, and Mum hates it" },
      net: [{ say: "Mum took Dad by the hand and walked him round the block." }, { say: "{mate:He|She} spent an evening covering schoolbooks with your daughter, one-handed." }, { say: "She counted for {mate:his|her} exercises. When she lost count they started again." }],
      guest: { come: "Someone pushes the front door open and walks in, dew on his robe, and asks if he may borrow a window to look at the moon.", bye: "“The moon is not choosy. It shines in at every window.”" },
      weeks: [{ title: "Breakfast", text: "Half past six. Four people call you at once.", events: [{ note: "Wednesday evening: the parents’ evening at your daughter’s school. The shop is short of hands too, and pays double for overtime." }, { name: "Mum", note: "In front of the relatives she said you do not know how to look after people. She has looked after him for almost fifty years, and now he does not know her. Hearing her out takes an evening, and 2 shares of money.", opts: [{ label: "Answer back" }, { label: "Hold it in" }, { label: "Hear her out" }] }] }, { title: "The Memory Clinic", text: "After two months on the waiting list, your turn has come. Your daughter picks the same week to run a fever.", events: [{ note: "Tuesday evening: stay with your daughter, who has a fever, or go to the hospital with {mate:him|her} for the check-up." }, { note: "Saturday morning: take Dad there, or take the shift that pays double." }] }],
      done: { title: "One Table", text: "All at once Dad knew Mum again, and put some food in her bowl. Nobody spoke. “Too salty,” said Mum, and ate it all." },
      badges: [{ name: "You Heard Her Out", text: "That evening you listened to fifty years of her life" }, { name: "Someone at the Door", text: "Dad was never left unwatched" }, { name: "Dishes with One Hand", text: "{mate:He|She} never missed an exercise" }, { name: "Opening the Door", text: "Two weeks on, you are still standing" }],
      variants: {
        1: { set: { people: { kid: { ask: { 5: "“Granny cried again today. Don’t say I told you.”" } } } } },
        2: {
          set: {
            intro: "Dad has Alzheimer’s, and walks out of the door by himself. Mum looks after him, and scolds from morning to night. Your old classmate hurt his hand and knee at work, cannot manage alone, and is staying with you while he does his exercises. Your daughter is at secondary school. Right now, only you bring in money. Do ask for help.",
            acts: { man: "Old classmate" },
            people: {
              man: {
                name: "Your old classmate",
                far: "Your classmate has packed his bag and put it by the door. He has not said he is leaving.",
                ask: ["“Tie my shoelace for me? Not a granny knot.”", "Your classmate throws the remote on the sofa, then picks it up again.", "“How much trouble am I? Be honest.”", "“Did my work call today?”", "Your classmate is trying to reach the pills on the shelf.", "“Sit down a minute. I’m not going anywhere.”"],
                say: ["“At school I ran the relay, you know.”", "Two exercises done alone, and not a word about it.", "He did the dishes with one hand and broke one. For luck, he said."],
              },
            },
            meters: {
              drill: {
                ask: ["It is time for your classmate’s exercises."],
                end: { title: "He Stopped Trying", text: "The joint has stiffened and needs another operation. Leave it, he said, keep the money for the house. You paid it for him." },
              },
            },
            net: {
              1: { say: "Your classmate spent an evening covering schoolbooks with your daughter, one-handed." },
              2: { say: "She counted for your classmate’s exercises. When she lost count they started again." },
            },
            weeks: { 1: { events: [{ note: "Tuesday evening: stay with your daughter, who has a fever, or go to the hospital with your classmate for his check-up." }] } },
            badges: { 2: { text: "Your classmate never missed an exercise" } },
          },
        },
        3: {
          set: {
            intro: "Dad has Alzheimer’s, and walks out of the door by himself. Mum looks after him, and scolds from morning to night. Your {mate:husband|wife} hurt a hand and a knee at work and is doing exercises at home. Your niece still lives with you, with her final exams coming up. Right now, only you bring in money. Do ask for help.",
            acts: { kid: "Niece" },
            people: {
              kid: {
                name: "Your niece",
                ask: ["“{me:Uncle|Auntie}, sign this. Don’t look at the mark.”", "“Grandpa took me for {me:my dad|you}. I said yes.”", "She leans on the kitchen door and says it’s nothing.", "“Do I have to take lunch tomorrow?”", "She stands at your door, hugging a pillow.", "“Granny cried again today. Don’t say I told you.”"],
              },
            },
            net: { 1: { say: "{mate:He|She} peeled a bowl of oranges for your niece one-handed, and tested her on twenty words." } },
            weeks: [{ events: [{ note: "Wednesday evening: the parents’ evening at your niece’s school, and your brother cannot make it. The shop is short of hands too, and pays double for overtime." }] }, { text: "After two months on the waiting list, your turn has come. Your niece picks the same week to run a fever.", events: [{ note: "Tuesday evening: stay with your niece, who has a fever, or go to the hospital with {mate:him|her} for the check-up." }] }],
          },
        },
        4: {
          set: {
            intro: "Dad has Alzheimer’s, and walks out of the door by himself. Mum looks after him, and scolds from morning to night. Your old classmate hurt his hand and knee at work, cannot manage alone, and is staying with you while he does his exercises. Your niece still lives with you, with her final exams coming up. Right now, only you bring in money. Do ask for help.",
            net: { 1: { say: "Your classmate peeled a bowl of oranges for your niece one-handed, and tested her on twenty words." } },
            weeks: { 1: { events: [{ note: "Tuesday evening: stay with your niece, who has a fever, or go to the hospital with your classmate for his check-up." }] } },
          },
        },
        5: { set: { weeks: [{ text: "Half past six. Four people call you at once. The little one is staying at your brother’s this term, and rings up to call you too." }] } },
      },
    },
    afternoon: {
      life: {
        recall: [{ text: "One year you listened to Mum for a whole evening. Since then you have noticed how much you would like to say yourself." }, { text: "In the most crowded weeks you went to the bathroom just to breathe. Now every room is yours, and it takes some getting used to." }, { text: "When the house was at its fullest, you once sat on the bench downstairs. The bench is still there, says your classmate. It gets the sun." }],
      },
      title: "The Empty Afternoon",
      who: "You are fifty-five",
      intro: "Your daughter has gone to work in another city. Your {mate:husband|wife} has not retired yet. Since last month you have worked mornings only. It is three in the afternoon. The house is quiet, even the fridge. You do not know what to do.",
      fact: { text: "About one person in six in the world is lonely. Seeing other people often is good for the body too.", sources: [{ name: "World Health Organization, 2025" }] },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { home: "Chores", ask: "Her calls", man: "{mate:Husband|Wife}", friend: "Old classmate", self: "My own thing", rest: "Rest" },
      people: {
        man: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} is still on the phone.",
          ask: ["“Something happened at work today.”", "{mate:He|She} sits on the sofa, phone face down.", "“Shall we go for a walk?”", "“Where’s my blue shirt?”", "{mate:He|She} stands on the balcony in the dark.", "“Just the two of us. Shall we share a bowl of noodles?”"],
          say: ["{mate:He|She} came home late and fell straight asleep.", "{mate:He|She} asked how your day was, and did not wait for the answer.", "{mate:He|She} did the dishes, then sat down to listen."],
        },
        friend: {
          name: "Your old classmate",
          far: "Your old classmate did not come.",
          ask: ["Your old classmate sends a voice message, fifty-eight seconds long. For the first fifty he is laughing.", "“I’m just passing your place.” He lives on the other side of town.", "“Do you remember that song?”", "Your old classmate sends a photo from the market. What vegetable is this?", "“Got a minute? I just want to talk.”"],
          say: ["The last message is from New Year.", "He sent an old photograph. You are both thin in it.", "“Wednesday, the usual place. Don’t be late.”"],
        },
      },
      me: { lost: "You sat on the sofa until dark", say: ["The washing machine stopped. You did not move.", "The days go by. You can’t say what is wrong.", "You hear yourself humming in the kitchen."] },
      meters: {
        empty: {
          name: "Feeling empty",
          unit: "weeks",
          end: {
            title: "The Lights Were Off",
            text: "{mate:He|She} came home from work and found you sitting in the dark. {mate:He|She} left the light off and sat down beside you. The next day you went to the doctor together.",
          },
        },
        missed: {
          name: "Calls you missed",
          ask: ["“How long do I boil an egg?”", "“It’s snowing here. Look!”", "Your daughter is calling. Her camera shows the ceiling.", "“Nothing. I’m just bored on the way home.”"],
          unit: "calls",
          end: {
            title: "She Bought a Ticket",
            text: "You had not picked up for days. Your daughter bought a ticket, and on Friday evening she was at the door with a bag of eggs. “Good,” she said. “You can show me.”",
          },
        },
        pile: {
          name: "Chores piled up",
          ask: ["The washing machine beeps. There were three things in it.", "The breakfast bowls are still in the sink.", "There is dust on the floor again."],
          unit: "loads",
          end: { title: "The House Stopped", text: "The fridge was empty and the clothes were piled on a chair. Nobody blamed anybody. You cleaned together until midnight, and ordered a grilled fish." },
        },
      },
      help: { label: "Ask {mate:him|her} to take on 1 load of chores" },
      net: [{ say: "Your classmate brought over a pot of soup. No cooking tonight." }, { say: "Your classmate taught {mate:him|her} to play pool, and lost three games." }, { say: "{mate:He|She} did all the weekend dishes and told you to stay sitting." }],
      guest: {
        come: "Someone pushes the front door open and walks in, her hair down past her waist, one robe over another, and asks to borrow the small table to write something.",
        bye: "“Afternoons are long. That is when long things get written.”",
      },
      weeks: [{ title: "Three in the Afternoon", text: "You have dusted your daughter’s room, and then dusted it again. A message from your old classmate: “Nothing to do, have you?”", events: [{ note: "Tuesday afternoon: the one who laughed most in your class is in hospital, and your old classmate asks you to come along. {mate:He|She} is bringing colleagues home that evening and counts on you for two dishes." }, { note: "Thursday afternoon: the first rehearsal of the neighbourhood choir. They have kept a place for you. {mate:He|She} is home early for once and would like a walk by the river." }, { name: "Her Room", note: "{mate:He|She} stands in the doorway. “Shall we make it a study?”", opts: [{ label: "Put a desk in, and keep the bed" }, { label: "Leave it for now" }] }] }],
      done: { title: "Someone Is Waiting", text: "Wednesday afternoon. You lock the door and go downstairs. Your old classmate is honking at the corner, to the tune of that song." },
      badges: [{ name: "The Usual Place", text: "You and your old classmate see each other again" }, { name: "By the Hospital Window", text: "The one who laughed most laughed again that day" }, { name: "A Place Kept", text: "You went and sang" }, { name: "Boiled Eggs", text: "You did not miss one of her calls" }],
      variants: [{ set: { intro: "Your daughter has gone to work in another city. Since last month you have worked mornings only. It is three in the afternoon. The house is quiet, even the fridge. You do not know what to do.", meters: { empty: { end: { text: "Your old classmate knocked and found you sitting in the dark. He left the light off, sat down beside you and told you a terrible joke. The next day he went to the doctor with you." } }, pile: { end: { text: "The fridge was empty and the clothes were piled on a chair. Your old classmate came, said nothing, rolled up his sleeves and cleaned with you until midnight. Then he ordered a grilled fish." } } }, help: { label: "Ask your classmate to take on 1 load of chores" }, net: [{ say: "Your classmate brought over a pot of soup. No cooking tonight." }, { say: "Your classmate came to mend the tap. Now it drips louder. The two of you laughed all afternoon." }], weeks: [{ events: [{ note: "Tuesday afternoon: the one who laughed most in your class is in hospital, and your old classmate asks you to come along. The plumber says he is coming then too." }, { note: "Thursday afternoon: the first rehearsal of the neighbourhood choir. They have kept a place for you. Your classmate says, come and feed the fish with me first.", opts: [{ label: "Go and sing, and take him along" }, { label: "Go and feed the fish" }] }, { name: "Her Room", note: "Your classmate stands in the doorway. “Why not make it a study?”", opts: [{ label: "Put a desk in, and keep the bed" }, { label: "Leave it for now" }] }] }] } }, { set: { intro: "Your niece has gone to work in another city. Your {mate:husband|wife} has not retired yet. Since last month you have worked mornings only. It is three in the afternoon. The house is quiet, even the fridge. You do not know what to do.", acts: { ask: "Her calls" }, meters: { missed: { ask: { 2: "Your niece is calling. Her camera shows the ceiling." }, end: { text: "You had not picked up for days. Your niece bought a ticket, and on Friday evening she was at the door with a bag of eggs. “Good,” she said. “You can show me.”" } } }, weeks: [{ text: "You have dusted your niece’s room, and then dusted it again. A message from your old classmate: “Nothing to do, have you?”", events: { 2: { name: "Her Room" } } }], badges: { 3: { text: "You did not miss one of her calls" } } } }, { set: { intro: "Your niece has gone to work in another city. Since last month you have worked mornings only. It is three in the afternoon. The house is quiet, even the fridge. You do not know what to do." } }, { set: { weeks: [{ text: "Your daughter is away, and the little one boards at school until the weekend. You have dusted both rooms, and then dusted them again. A message from your old classmate: “Nothing to do, have you?”" }] } }],
    },
    retired: {
      life: {
        recall: [{ text: "You are still in the choir. You have moved up to the second row." }, { text: "You never missed a nappy in your day. Your hands still know how." }, { text: "One year the house was too quiet, and you learned to put all the lights on. Now somebody comes round and plays with the switches all afternoon." }],
      },
      title: "Lending a Hand",
      who: "You are sixty-six",
      intro: "You have retired and live with your {mate:husband|wife}. You take your own blood pressure and walk your own walks. Your daughter is raising a child, and when she cannot manage, you lend a hand. The little one is four, and has got as far as “why”.",
      fact: {
        text: "In Europe, between a quarter and six in ten grandparents look after a grandchild, depending on the country. Grandmothers do it more often than grandfathers.",
        sources: [{ name: "Study of grandparents in Europe, 2023" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { pa: "{mate:Husband|Wife}", girl: "Daughter", kid: "Little one", self: "Myself", cook: "Cook", rest: "Rest" },
      people: {
        pa: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} is downstairs alone, watching others play chess.",
          ask: ["“Where are my glasses?” They are on {mate:his|her} head.", "“Shall we go out for a walk?”", "{mate:He|She} keeps counting those pills, and one is missing.", "{mate:He|She} is arguing with someone on television."],
          say: ["“You only have eyes for that boy,” {mate:he|she} says.", "{mate:He|She} filled your glass as well.", "{mate:He|She} bought two tickets to the seaside."],
        },
        girl: {
          name: "Daughter",
          far: "“{me:Dad|Mum}, I can manage,” says your daughter.",
          ask: ["“{me:Dad|Mum}, he’s got a temperature of thirty-eight. Is that bad?”", "“{me:Dad|Mum}, how do you make that braised pork?”", "She leans on the door frame with her eyes shut.", "“Am I no good at this?”"],
          say: ["“People don’t do it that way now,” she said.", "She fell asleep on your sofa.", "“{me:Dad|Mum}, how did you ever get through it?”"],
        },
        kid: {
          name: "The little one",
          far: "He hides behind his mother’s legs.",
          ask: ["“{me:Grandpa|Granny}, up!”", "“What’s this bug called? Where’s its mum?”", "He has spilt the rice and is walking on it.", "“{me:Grandpa|Granny}, how many teeth have you got?”"],
          say: ["He wants his mum, not you.", "He broke his biscuit and gave you half.", "He is asleep, still holding your finger."],
        },
      },
      me: {
        lost: "You strained your back and lay two days with a heat plaster",
        say: ["Once you sit down, you need a hand to get up.", "You counted the steps up to the fourth floor.", "You did not skip one move of your morning exercises."],
      },
      meters: {
        body: {
          name: "Not minding yourself",
          ask: ["You have not taken your blood pressure.", "Your knees say it will rain.", "Time for a walk.", "The check-up form is still under the cup."],
          unit: "times",
          end: {
            title: "Their Turn",
            text: "You felt dizzy and sat down on the ground at the market. Your daughter came running with the child, and all three of you squeezed onto one hospital bed. The little one blew on it to make it better.",
          },
        },
        meal: {
          name: "Meals not cooked",
          ask: ["The rice is not on yet.", "{mate:He|She} stands at the kitchen door with a bowl.", "She is bringing the boy to dinner."],
          unit: "meals",
          end: { title: "A Cold Stove", text: "Your {mate:husband|wife} ate leftovers for three days and got a bad stomach ache. “Let’s hire someone to cook,” said your daughter." },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: {
            title: "She Told You to Stay Home",
            text: "“Rest, {me:Dad|Mum},” she said. You sat at home and listened to the clock. At the weekend she came with the child and the shopping, to rest at your place.",
          },
        },
      },
      help: { label: "Send your {mate:husband|wife} for the boy, and for two dishes on the way back" },
      net: [{ say: "She read him a story. It is the book you used to read to her." }, { say: "Your {mate:husband|wife} went down on all fours to be a horse. Getting up took five minutes." }, { say: "She bought you soft shoes, in just the right size." }],
      guest: {
        come: "Someone pushes the front door open and walks in with a straw hat on his back. He is tired of walking and would like to see the flowers.",
        bye: "“Go slowly. There is something to see all along the road.”",
      },
      weeks: [{ title: "After Work Ends", text: "You wake at seven and remember that you need not go in.", events: [{ note: "Thursday afternoon: the nursery closes early, and his mother cannot get away. Your {mate:husband|wife} has asked you to go dancing." }] }, { title: "A Fever", text: "The little one has a fever. His mother has not slept for two nights.", events: [{ name: "Bringing the fever down", note: "Her way is not the way you did it.", opts: [{ label: "Do it her way, and go and rinse the towels" }, { label: "Say “Listen to me”" }] }, { note: "Saturday afternoon: she would like to sleep. You can hardly walk yourself." }] }],
      done: { title: "Two Tickets", text: "It is windy by the sea, and your {mate:husband|wife} ties your scarf. The phone buzzes. A photo of the little one, with rice on his front teeth." },
      badges: [{ name: "Normal Reading", text: "You did not forget yourself" }, { name: "Her Way", text: "You left it to her" }, { name: "Holding a Finger", text: "The little one fell asleep at your side" }],
      variants: {
        1: {
          set: {
            intro: "You have retired and live by yourself, and your old classmate has moved in across the landing. You take your own blood pressure and walk your own walks. Your daughter is raising a child, and when she cannot manage, you lend a hand. The little one is four, and has got as far as “why”.",
            acts: { pa: "Old classmate" },
            people: {
              pa: {
                name: "Your old classmate",
                far: "He is downstairs alone, watching others play chess.",
                ask: ["“Where are my glasses?” They are on his head.", "“Shall we go out for a walk?”", "He knocks. He is out of salt. He was out of salt last week too.", "He is arguing with someone on your television."],
                say: ["“You only have eyes for that boy,” he says.", "He filled your glass as well.", "He bought two tickets to the seaside."],
              },
            },
            meters: {
              meal: {
                ask: { 1: "He stands at your kitchen door with his bowl." },
                end: { text: "You and your classmate ate leftovers for three days, and both got bad stomachs. “Let’s hire someone to cook,” said your daughter." },
              },
            },
            help: { label: "Send your classmate for the boy, and for two dishes on the way back" },
            net: { 1: { say: "Your classmate went down on all fours to be a horse. Getting up took five minutes." } },
            weeks: [{ events: [{ note: "Thursday afternoon: the nursery closes early, and his mother cannot get away. Your classmate has asked you to go dancing, and the partners are all arranged." }] }],
            done: { text: "It is windy by the sea. Your classmate’s hat blew off, and the two of you chased it along the beach. The phone buzzes. A photo of the little one, with rice on his front teeth." },
          },
        },
        2: {
          set: {
            intro: "You have retired and live with your {mate:husband|wife}. You take your own blood pressure and walk your own walks. Your niece has moved back to this city and is raising a child. When she cannot manage, you lend a hand. The little one is four, and has got as far as “why”.",
            acts: { girl: "Niece" },
            people: {
              girl: {
                name: "Your niece",
                far: "“{me:Uncle|Auntie}, I can manage,” says your niece.",
                ask: ["“{me:Uncle|Auntie}, he’s got a temperature of thirty-eight. Is that bad?”", "“{me:Uncle|Auntie}, how do you make that braised pork?”"],
                say: { 2: "“How did you put up with me, that time I came to stay?” she says." },
              },
              kid: { ask: { 0: "“{me:Uncle|Auntie}, up!”", 3: "“{me:Uncle|Auntie}, how many teeth have you got?”" } },
            },
            meters: {
              body: {
                end: {
                  text: "You felt dizzy and sat down on the ground at the market. Your niece came running with the child, and all three of you squeezed onto one hospital bed. The little one blew on it to make it better.",
                },
              },
              meal: { end: { text: "Your {mate:husband|wife} ate leftovers for three days and got a bad stomach ache. “Let’s hire someone to cook,” said your niece." } },
              down: { end: { text: "“Rest, {me:Uncle|Auntie},” she said. You sat at home and listened to the clock. At the weekend she came with the child and the shopping, to rest at your place." } },
            },
            net: [{ say: "She told him a story about somebody who went to stay for two weeks with a suitcase of stones." }],
          },
        },
        3: {
          set: {
            intro: "You have retired and live by yourself, and your old classmate has moved in across the landing. You take your own blood pressure and walk your own walks. Your niece has moved back to this city and is raising a child. When she cannot manage, you lend a hand. The little one is four, and has got as far as “why”.",
            meters: { meal: { end: { text: "You and your classmate ate leftovers for three days, and both got bad stomachs. “Let’s hire someone to cook,” said your niece." } } },
          },
        },
      },
    },
    couple: {
      life: {
        recall: [{ text: "Your little blood pressure notebook is now in its ninth volume." }, { text: "The little one who used to fall asleep holding your finger has bigger hands than you now." }, { text: "The children never forgot how you overdid it that year. So the two of you have a deal: you keep an eye on each other." }],
      },
      title: "The Old Couple",
      who: "You are seventy-four",
      intro: "Since the stroke, your {mate:husband|wife} needs an arm to walk. You have high blood pressure yourself. You have a deal: each reminds the other to eat and to take the pills. Your daughter lives nearby, and the little one, twelve now, often drops in after school to be fed. At night there are only the two of you.",
      fact: {
        text: "In England about one person in three over sixty-five falls at least once a year, and one in two over eighty. There is no shame in a night light.",
        sources: [{ name: "UK government: falls, applying All Our Health" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { wife: "{mate:Husband|Wife}", kid: "Little one", cook: "Cook", self: "My health", rest: "Rest" },
      people: {
        wife: {
          name: "Your {mate:husband|wife}",
          far: "Your {mate:husband|wife} sits by the window and has not come down.",
          ask: ["“Old {me:man|girl}, help me up.”", "{mate:He|She} cannot reach the comb on the table.", "“Is it nice out today?”", "“Have you taken your pills? Don’t fib.”", "{mate:He|She} has done up a button wrong.", "“That tune on the radio. Is it the one from back then?”"],
          say: ["“Send me away,” {mate:he|she} says. “It would be easier on you.”", "{mate:He|She} held on to the table and stood for a while.", "{mate:He|She} says you cut the vegetables too thick, and laughs."],
        },
        kid: {
          name: "The little one",
          far: "These days he goes straight home after school.",
          ask: ["“{me:Grandpa|Granny}, is there anything to eat? Anything.”", "He is doing his homework at the dinner table. By now it is a tank.", "“Give me your phone. I’ll make the letters bigger.”", "He stands against the door frame. He wants to be measured.", "“{me:Grandpa|Granny}, did you have homework too?”"],
          say: ["He asked if there was meat, and said no more.", "He took the rubbish down. Nobody had asked.", "“I’ll do the lifting,” he says. “I’m strong.”"],
        },
      },
      me: {
        lost: "You could not get up until noon",
        say: ["On the third floor you leaned on the wall for a long time.", "Your knees creak, but they still carry you.", "This morning you walked a full lap of the park."],
      },
      meters: {
        meal: {
          name: "Makeshift meals",
          ask: ["It is mealtime and the pot is cold.", "The rice is almost gone.", "The little one lifts the lid, looks in, and puts it back."],
          unit: "meals",
          end: { title: "An Empty Fridge", text: "The little one went home and reported one spring onion in the fridge. Your daughter came that same evening, took you both home, and fed you for a month." },
        },
        body: {
          name: "Own health ignored",
          ask: ["Time to take your blood pressure.", "You stand up, and it goes dark for a moment.", "Your morning pills are still on the table."],
          unit: "times",
          end: {
            title: "You Were Taken to Hospital",
            text: "Your blood pressure was too high. You sat down at the market gate and did not get up. You will recover, but for now someone else has to hold this home together.",
          },
        },
        slip: {
          name: "Nights without an arm to hold",
          unit: "times",
          end: { title: "A Fall", text: "{mate:He|She} did not want to wake you, and went to the toilet alone. It means a while in hospital, but it will mend." },
        },
        down: {
          name: "Exhausted in a row",
          unit: "weeks",
          end: {
            title: "You Went Down Too",
            text: "The little one knocked after school and nobody answered. The neighbour had a key. Your daughter came and said she was in charge of you both now, and no bargaining.",
          },
        },
      },
      night_name: "Helping {mate:him|her} at night",
      nights: { me: { label: "Get up every time" }, half: { label: "If I wake up" }, none: { label: "{mate:He|She} manages alone" } },
      help: { label: "Call your daughter and ask her to come for two days, only once" },
      net: [{ say: "{mate:He|She} pushed your pills and a glass of water across to you, and watched until you swallowed." }, { say: "{mate:He|She} went through the medicine boxes with the little one. None of these words are in his schoolbook, he said." }, { say: "The little one massaged {mate:his|her} legs and counted to two hundred. Then somebody fell asleep. It was him." }],
      guest: {
        come: "Someone pushes the front door open and walks in, bald, a brush in his hand, and says he would like to draw your window.",
        bye: "“Seventy-four? I was past seventy myself before I could draw a little.”",
      },
      weeks: [{ title: "As Usual", text: "On the phone your daughter asks how things are. You say: all fine.", events: [{ note: "Thursday afternoon: {mate:his|her} physiotherapy. The little one is running in the school relay, on the last leg." }] }, { title: "Dumplings", text: "When you got up this morning, the room turned. You held on to the bed and waited for it to stop.", events: [{ name: "You feel dizzy", note: "The clinic means a whole morning in the queue, and 1 meal not cooked.", opts: [{ label: "Go and see" }, { label: "Bear with it" }] }, { note: "Saturday afternoon: the little one wants to learn to make dumplings. {mate:His|Her} old friends are waiting in the park, and you would have to push the wheelchair." }] }],
      done: { title: "Three Bowls", text: "Some dumplings are big, some small. The one the boy made looks like a shoe. {mate:He|She} ate seven, and the shoe as well." },
      badges: [{ name: "The Call You Made", text: "You asked your daughter for help" }, { name: "The House Speciality", text: "Two weeks, and never a makeshift meal" }, { name: "Blood Pressure Taken", text: "You counted yourself among those who need care" }, { name: "A Laugh", text: "{mate:He|She} complained about your chopping again" }],
      variants: {
        1: {
          set: {
            title: "Housemates",
            intro: "Your old classmate had a stroke last year and needs an arm to walk. He has moved in: two people, one pot. You have high blood pressure yourself. You have a deal: each reminds the other to eat and to take the pills. Your daughter lives nearby, and the little one, twelve now, often drops in after school to be fed. At night there are only the two of you.",
            acts: { wife: "Old classmate" },
            people: {
              wife: {
                name: "Your old classmate",
                far: "Your classmate sits by the window and says he is not going down today.",
                ask: ["“Class monitor, help me up.” You were never class monitor.", "He cannot reach the comb on the table. He has hardly any hair.", "“Is it nice out today?”", "“Have you taken your pills? Don’t fib.”", "He has done up a button wrong.", "“That tune on the radio. Is it the one from back then?”"],
                say: ["“I’m in your way here, aren’t I,” he says.", "He held on to the table and stood for a while.", "He says you cut the vegetables too thick, just like your handwriting."],
              },
            },
            done: { text: "Some dumplings are big, some small. The one the boy made looks like a shoe. Your classmate ate seven, and the shoe as well." },
          },
        },
        2: {
          set: {
            intro: "Since the stroke, your {mate:husband|wife} needs an arm to walk. You have high blood pressure yourself. You have a deal: each reminds the other to eat and to take the pills. Your niece lives nearby, and the little one, twelve now, often drops in after school to be fed. At night there are only the two of you.",
            people: { kid: { ask: { 0: "“{me:Uncle|Auntie}, is there anything to eat? Anything.”", 4: "“{me:Uncle|Auntie}, did you have homework too?”" } } },
            meters: {
              meal: { end: { text: "The little one went home and reported one spring onion in the fridge. Your niece came that same evening, took you both home, and fed you for a month." } },
              down: { end: { text: "The little one knocked after school and nobody answered. The neighbour had a key. Your niece came and said she was in charge of you both now, and no bargaining." } },
            },
            help: { label: "Call your niece and ask her to come for two days, only once" },
            weeks: [{ text: "On the phone your niece asks how things are. You say: all fine." }],
            badges: [{ text: "You asked your niece for help" }],
          },
        },
        3: {
          set: {
            intro: "Your old classmate had a stroke last year and needs an arm to walk. He has moved in: two people, one pot. You have high blood pressure yourself. You have a deal: each reminds the other to eat and to take the pills. Your niece lives nearby, and the little one, twelve now, often drops in after school to be fed. At night there are only the two of you.",
          },
        },
        4: { set: { weeks: [{ text: "On the phone your daughter asks how things are. A little later your son rings and asks too. You say it twice: all fine." }] } },
      },
    },
    cared: {
      life: {
        recall: [{ text: "One year you held Dad’s arm, walk after walk. Now somebody holds yours, and you know how carefully he was stepping." }, { text: "The last time you rang and asked for help, the answer was: “You should have called ages ago.”" }, { text: "You once listened to Mum for a whole evening. These days somebody else sits down and listens to you." }],
      },
      title: "A Hand on Your Arm",
      who: "You are eighty-three",
      intro: "You two have moved in with your daughter. Mrs Chen looks after you by day. The little one is twenty-one, very tall, and comes home whenever he can. You have looked after others most of your life. Now you have to learn to ask.",
      fact: { text: "By 2050 there will be 426 million people aged eighty or over in the world, three times as many as in 2020.", sources: [{ name: "World Health Organization, Ageing and health" }] },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { girl: "Daughter", aide: "Mrs Chen", ta: "{mate:Husband|Wife}", boy: "Little one", ask: "Call someone", self: "Move a little", rest: "Rest" },
      people: {
        girl: {
          name: "Daughter",
          far: "She stood outside the door for a while and did not come in.",
          ask: ["“{me:Dad|Mum}, who came by today?”", "“{me:Dad|Mum}, who is this in the old photo?”", "She squats down to cut your toenails.", "“{me:Dad|Mum}, what would you like for dinner? And don’t say anything will do.”"],
          say: ["“Don’t move, {me:Dad|Mum}. I’ll do it.”", "She sat beside you for a whole episode, her hand on yours.", "She asked if you were ever afraid, back then. “Of course,” you said. “Every day.”"],
        },
        aide: {
          name: "Mrs Chen",
          far: "Her work is done. She sits in the kitchen and waits to go home.",
          ask: ["“Shall we go down and sit in the sun?”", "“My boy has an exam today.”", "“This button, me or you?”", "She brings a basin of hot water and tests it with her hand."],
          say: ["“You never called me,” she said.", "She remembers that you like your tea strong.", "She told you about the river where she grew up."],
        },
        ta: {
          name: "Your {mate:husband|wife}",
          far: "{mate:He|She} is dozing by the window. The blanket has slipped down.",
          ask: ["“Old {me:man|girl}, what year was this?”", "{mate:He|She} has peeled an orange and hands it to you, piece by piece.", "“Turn the radio up. I like this one.”"],
          say: ["“Go to sleep,” {mate:he|she} says. “I’ll watch you.”", "{mate:He|She} cleaned your glasses and put them back on your nose.", "{mate:He|She} remembers the colour of your very first pot."],
        },
        boy: {
          name: "The little one",
          far: "He writes that he can’t make it this week either.",
          ask: ["“{me:Grandpa|Granny}, show me how to fold a paper boat. I’ve forgotten.”", "“What were you doing when you were twenty-one?”", "He ducks as he comes in, and still hits the lamp.", "He opens the fridge and looks into it for a long time."],
          say: ["He walked past with his headphones on, then came back and said hello.", "He made the letters on your phone one size bigger.", "“I’ll do the lifting,” he said. “I’m strong.” “You said that when you were twelve,” you said."],
        },
      },
      me: { lost: "You did not get out of bed all day", say: ["You look at the window. It gets dark early.", "You held on to the chair and stood for a while.", "You did up every button yourself."] },
      meters: {
        held: {
          name: "Kept to yourself",
          ask: ["You are thirsty, and the glass is across the table.", "You need the toilet, and your legs won’t obey.", "The remote has dropped on the floor.", "You are cold, and the blanket is on the top shelf.", "You stood up, and sat down again."],
          unit: "times",
          end: { title: "You Reached for It Yourself", text: "You climbed on a stool to reach the blanket and twisted your ankle. “{me:Dad|Mum},” said your daughter, holding the ice pack, “just call me.”" },
        },
        still: {
          name: "Not moving",
          ask: ["You have sat all morning, and your legs are numb.", "The sun has reached the foot of the chair.", "Your hands are stiff. Time to move them."],
          unit: "times",
          end: { title: "Unable to Get Up", text: "You sat too long, and your legs lost their strength. You will have to start again from the beginning, said the doctor. “Bed to window, then,” said Mrs Chen." },
        },
      },
      help: { label: "Ask Mrs Chen to look in on you more often" },
      net: [{ say: "Mrs Chen kept a bowl of soup for her, for when she got in late." }, { say: "The little one took {mate:him|her} to the hairdresser’s. They came back with the same haircut." }, { say: "{mate:He|She} said good night to you before falling asleep. Twice." }],
      guest: { come: "Someone pushes the front door open and walks in, looks at the window, looks at your blanket, and nods.", bye: "“Quite right to have the window open. Do close it at night.”" },
      weeks: [{ title: "Asking", text: "Mrs Chen put the bell by your hand. You pushed it a little further away.", events: [{ name: "Her Back", note: "Your daughter lifted you up, and winced. She is fifty herself.", opts: [{ label: "Say Mrs Chen can do it, and she should sit down" }, { label: "Say you can get up by yourself" }] }, { note: "Saturday morning: the little one is home. He has a basin of water and a pile of paper, and wants to make boats. You are a little sleepy." }] }],
      done: {
        title: "All the Lights Are On",
        text: "It is dark out, and one by one the lights come on. Somebody is chopping vegetables in the kitchen, much too thick. The little one has fallen asleep against you, and the paper boats are still afloat. {mate:He|She} pulls the blanket over to your side and asks if you are cold. There is a hand on your arm. “Just right,” you say.",
      },
      badges: [{ name: "You Called", text: "Not once did you keep it to yourself" }, { name: "Go and Sit Down", text: "You noticed her back" }, { name: "A Basin of Boats", text: "The little one likes to be next to you" }],
      variants: [{ set: { weeks: [{ events: [{ note: "Your daughter lifted you up, and winced. She is fifty-two herself." }] }] } }, { set: { intro: "You have moved in with your daughter, and your old classmate has a flat for seniors downstairs and takes the lift up every day. Mrs Chen looks after you by day. The little one is twenty-one, very tall, and comes home whenever he can. You have looked after others most of your life. Now you have to learn to ask.", acts: { ta: "Old classmate" }, people: { ta: { name: "Your old classmate", far: "Your classmate did not come up today. The lift would not listen to him, he says.", ask: ["“Class monitor, what year was this?”", "He has peeled an orange and hands it to you, piece by piece.", "“Come on, one game. I won’t take any moves back this time.”"], say: ["“Go to sleep,” he says. “I’ll play your moves for you.”", "He cleaned your glasses and put them back on your nose.", "He still knows who owes whom a bowl of noodles from the year you shared a flat."] } }, net: { 1: { say: "The little one took your classmate to the hairdresser’s. They came back with the same haircut." }, 2: { say: "Your classmate said “see you tomorrow” before he went down. Twice." } }, done: { text: "It is dark out, and one by one the lights come on. Somebody is chopping vegetables in the kitchen, much too thick. The little one has fallen asleep against you, and the paper boats are still afloat. Your classmate pulls the blanket over to your side and calls the game a draw. There is a hand on your arm, and somebody asks if you are cold. “Just right,” you say." } } }, { set: { intro: "You two have moved in with your niece. Mrs Chen looks after you by day. The little one is twenty-one, very tall, and comes home whenever he can. You have looked after others most of your life. Now you have to learn to ask.", acts: { girl: "Niece" }, people: { girl: { name: "Your niece", ask: ["“{me:Uncle|Auntie}, who came by today?”", "“Look, you still have my suitcase of stones.”", "She squats down to cut your toenails.", "“{me:Uncle|Auntie}, what would you like for dinner? And don’t say anything will do.”"], say: { 0: "“Don’t move, {me:Uncle|Auntie}. I’ll do it.”", 2: "She says that when she was six she put her shoe in the fridge on purpose." } }, boy: { ask: ["“{me:Uncle|Auntie}, show me how to fold a paper boat. I’ve forgotten.”"] } }, meters: { held: { end: { text: "You climbed on a stool to reach the blanket and twisted your ankle. “{me:Uncle|Auntie},” said your niece, holding the ice pack, “just call me.”" } } }, weeks: [{ events: [{ note: "Your niece lifted you up, and winced. She is past fifty herself." }] }] } }, { set: { intro: "You have moved in with your niece, and your old classmate has a flat for seniors downstairs and takes the lift up every day. Mrs Chen looks after you by day. The little one is twenty-one, very tall, and comes home whenever he can. You have looked after others most of your life. Now you have to learn to ask." } }],
    },
    granny: {
      title: "Days Are Mine",
      who: "You are the grandmother",
      intro: "Maternity leave is over and your daughter has gone back to work. By day the baby is yours. You are sixty-one, your back is bad, and your husband has never changed a nappy.",
      fact: {
        text: "In a survey across ten Chinese provinces, more than four in ten children under three were looked after with the help of relatives, and nine in ten of those relatives were grandparents.",
        sources: [{ name: "Hong Xiumin et al., 2022" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { baby: "Baby", girl: "Daughter", pa: "Husband", cook: "Cook", self: "My back", rest: "Rest" },
      people: {
        girl: {
          name: "Your daughter",
          far: "Your daughter stands in the doorway, still answering work messages.",
          say: ["“Mum, didn’t I tell you not to hold him like that?”", "She washes her hands, picks up the baby and goes quiet.", "“Mum, my turn today. You sit.”"],
          ask: ["“Mum, how long did he sleep today?”", "Your daughter comes in from work, shoes still on.", "“Mum, maybe I shouldn’t have gone back to work.”", "“Mum, is this how you wash the bottles?”", "Your daughter texts from work: has he eaten?", "“Mum, your hair has gone so white.”"],
        },
        pa: {
          name: "Your husband",
          far: "Your husband is downstairs alone, watching others play chess.",
          say: ["He went out with his radio and came back for dinner.", "He watches, not knowing where to put his hands.", "He hums old opera while he changes a nappy."],
          ask: ["“Old girl, where are my glasses?”", "Your husband hovers beside you with his tea.", "“Take a break. Watch a game of chess with me.”", "“Why does he cry whenever he sees me?”", "Your husband holds the nappy one way up, then the other.", "“The osmanthus is out downstairs. Shall we go and smell it?”"],
        },
      },
      me: {
        lost: "You could not straighten your back, and lay down all day",
        say: ["You squatted down with the baby and could not get up.", "A plaster on your back, but you can move.", "This morning you went out and danced."],
      },
      meters: {
        baby: {
          name: "Baby left unwatched",
          unit: "times",
          end: { title: "He Rolled off the Bed", text: "You only turned to pour a glass of water. The doctor says he is fine, and keeps him for one night. Your daughter does not blame you. You wish she would." },
          ask: ["The baby wakes and wants to be held.", "The baby has rolled over to the edge of the bed.", "The baby has put something in his mouth."],
        },
        meal: {
          name: "Makeshift meals",
          unit: "meals",
          end: { title: "Nobody Had a Proper Meal", text: "Your daughter’s stomach cramped, and she sank to the floor at work. She has taken long leave. “Mum,” she says, “let’s both stop toughing it out.”" },
          ask: ["Nearly mealtime, and nothing is washed.", "There are leftovers for one.", "The soup has nearly boiled away."],
        },
        back: {
          name: "Own back ignored",
          unit: "times",
          end: {
            title: "You Cannot Get Up",
            text: "In the morning you tried to sit up and could not move. The baby was crying, and all you could do was reach out and pat him. Your daughter ran home, and hugged you first.",
          },
          ask: ["Your back aches again. The patches are in the drawer.", "You bend down, and it takes a while to straighten up.", "You have not done the stretches the doctor showed you."],
        },
        down: { name: "Exhausted in a row", unit: "weeks", end: { title: "You Went Down Too", text: "You fell asleep on the sofa and could not be woken. Your husband, hands shaking, made the call." } },
      },
      night_name: "He wakes at night",
      nights: { me: { label: "I go" }, turns: { label: "Turns with my daughter" }, girl: { label: "My daughter goes" } },
      help: { label: "Teach your husband to mind the baby for a while (harder than doing it yourself)" },
      net: [{ say: "Your husband went shopping on his own, and cooked it too." }, { say: "Your daughter put a plaster on your back, a little crooked." }, { say: "Your daughter bought her father a new chess set." }],
      guest: { come: "Someone pushes the front door open and walks in, looks at the cradle, and says he would like to stay a few days.", bye: "“Do not hurry to grow up, and do not hurry to grow old.”" },
      weeks: [{ title: "The First Day", text: "Your daughter looked back three times before she left.", events: [{ note: "Thursday afternoon: the baby’s vaccination. Your husband has a check-up and would like you there." }] }, { title: "First Foods", text: "Your daughter has bought a book. You have raised two children.", events: [{ name: "Salt or no salt", note: "Your daughter says no salt before the age of one. You say you all ate it when you were small.", opts: [{ label: "My way" }, { label: "Her way" }, { label: "Ask the clinic doctor together" }] }] }, { title: "The Business Trip", text: "Your daughter will be away for four days. She sat in front of her suitcase for a long time.", events: [{ note: "Saturday morning: your daughter wants you all to see her off at the station. Your dance group competes today." }] }],
      done: { title: "She Is Back", text: "The baby reached for the door and called out. Nobody knows whose name it was." },
      badges: [{ name: "His First Nappy", text: "You taught your husband, and he learned" }, { name: "You Asked the Doctor", text: "Neither you nor your daughter won. You went and asked together" }, { name: "A Crooked Plaster", text: "You never once neglected your back" }, { name: "Nappy Master", text: "Three weeks, and the baby was never alone" }],
    },
    teen: {
      title: "After School",
      who: "You are fifteen",
      intro: "Mum has dialysis three times a week and lies down when she gets back. Dad is away on a building site. Your brother is seven. You are in your last year of middle school. You put down your bag and go to the kitchen first. Nobody knows. You have never said.",
      fact: {
        text: "In wealthy countries, an estimated 2% to 8% of children and young people look after someone in the family. In a class of forty, that is one to three of them.",
        sources: [{ name: "Review of research on young carers, 2020" }],
      },
      slots: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { mom: "Mum", bro: "Brother", home: "Chores", study: "Homework", rest: "Fun" },
      people: {
        mom: {
          name: "Mum",
          far: "Mum holds on to the door, too weak to come down.",
          say: ["“I’m a burden to you.”", "Her eyes are closed, her hand on yours.", "She sits up and wants to do your hair."],
          ask: ["“How was school today?”", "Mum tries to pour her own water. Her hand shakes.", "“Come here, let me see your hands.”", "“Is it cold out? Put something warm on.”", "Mum has folded your uniform, very slowly.", "“Just sit with me a little.”"],
        },
        bro: {
          name: "Your brother",
          far: "Your brother is kicking stones by himself.",
          say: ["He slammed the door and is crying behind it.", "“What’s for dinner, sis?”", "He washed his school scarf himself and hung it up crooked."],
          ask: ["“I’m hungry.”", "Your brother pushes his exercise book at you.", "“When will Mum get better?”", "“I can’t find my school scarf.”", "Your brother has his ear against Mum’s door.", "“Tell me a story.”"],
        },
      },
      me: {
        lost: "You fell asleep at your desk, and it was dark when you woke",
        say: ["The teacher called your name three times.", "The cuffs of your uniform are wet.", "A classmate told a joke, and you laughed out loud."],
      },
      meters: {
        clinic: {
          name: "Mum at dialysis alone",
          unit: "times",
          end: { title: "She Sat Down on the Way", text: "Someone called a car. The nurse knows her, and knows you. The nurse asks: is there any other adult at home?" },
          ask: ["Time for Mum’s dialysis. She is looking for her coat.", "The dialysis bus will be downstairs in ten minutes.", "“I can go by myself,” says Mum."],
        },
        chores: {
          name: "Chores piled up",
          unit: "loads",
          end: { title: "Your Brother Knocked Next Door", text: "He said he was hungry. The neighbour stood in your kitchen, silent for a long while, then made a few phone calls." },
          ask: ["Another pile of bowls in the sink.", "The washing machine has stopped, the clothes still inside.", "The bin bag is full and leaning by the door."],
        },
        study: {
          name: "Homework owed",
          unit: "sets",
          end: { title: "The Teacher Came to Visit", text: "At the door she saw you in an apron. She did not mention homework. The next day, someone came from the school." },
          ask: ["The teacher hands out one more paper.", "A classmate asks: yours is the only one missing.", "The last big problem is still blank."],
        },
        down: {
          name: "At the end of your strength",
          unit: "weeks",
          end: { title: "You Fainted in Class", text: "When you woke, your teacher was sitting by the bed. For the first time, you told someone about home." },
        },
      },
      help: { label: "Tell your teacher about things at home" },
      net: [{ say: "Your brother set out Mum’s slippers and waited for her." }, { say: "Mum leaned back in bed and listened to your brother read aloud." }, { say: "Mum left a light on for you, and a note." }],
      guest: { come: "Someone pushes the front door open and walks in, sees the maths problem on the table, sits down, and stays.", bye: "“Numbers have feelings, if you are willing to keep them company.”" },
      weeks: [{ title: "Monthly Exam", text: "A countdown is taped to the corner of your desk.", events: [{ note: "Thursday: your best friend’s birthday, and your brother is waiting to be picked up." }] }, { title: "Parents’ Meeting", text: "The notice has been in your bag for three days.", events: [{ name: "Parents’ meeting", note: "Should Mum know? She would drag herself there.", opts: [{ label: "Tell her" }, { label: "Say there isn’t one" }] }] }, { title: "The Weekend", text: "Dad calls. He can’t come home this month either.", events: [{ note: "Saturday afternoon: a classmate asks you to the library. Your brother wants you to watch him play football." }] }],
      done: { title: "The Light Is Still On", text: "You are doing homework. Mum peels a tangerine beside you. Your brother is asleep." },
      badges: [{ name: "You Said It", text: "You told an adult" }, { name: "Out Loud", text: "In these weeks you got to be fifteen, too" }, { name: "Never Alone", text: "You were there for every dialysis" }, { name: "Handed In", text: "No homework owed at all" }],
    },
    child: {
      title: "I’m Minding the House",
      who: "You are eight",
      intro: "It is the winter holiday. Dad drives a long-distance lorry and will be back in a while. Grandma has hurt her back and can’t get up. Your sister is four. You know how to boil noodles and how to use the phone.",
      fact: {
        text: "In the 2021 census, about 120,000 children aged five to seventeen in England were looking after someone in the family. And those are only the ones whose adults wrote it on the form.",
        sources: [{ name: "UK Office for National Statistics" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { gran: "Grandma", sis: "Sister", home: "Chores", work: "Homework", play: "Play" },
      people: {
        gran: {
          name: "Grandma",
          far: "Grandma waves to you through the window.",
          say: ["She was asleep, and answered only the second time.", "“There, there. Grandma just needs to lie down a bit.”", "She sat up and had half a bowl of porridge."],
          ask: ["“There’s a good child. Some water for Grandma?”", "Grandma tries to turn over and cannot.", "“Have you eaten?”", "“Is the window shut? There’s a draught.”", "Grandma’s phone is ringing. She can’t reach it.", "“Come here, let me warm your hands.”"],
        },
        sis: {
          name: "Your sister",
          far: "Your sister hides behind the door with her rag doll.",
          say: ["She wants Daddy, and cries until she hiccups.", "She follows you everywhere, one step behind.", "She tucked her own little blanket round Grandma."],
          ask: ["“I want Daddy!”", "Your sister has her shoes on the wrong feet.", "“You be the big bad wolf.”", "“I need a wee!”", "Your sister has put on Grandma’s glasses.", "“How many sleeps till Daddy comes?”"],
        },
      },
      me: {
        lost: "You hid under the covers and did not want to come out",
        say: ["You want to cry, but your sister is watching.", "You counted the days until Dad comes back.", "The snow stopped, and you made a very small snowman."],
      },
      meters: {
        alone: {
          name: "No grown-up knows yet",
          unit: "weeks",
          end: { title: "You Called an Ambulance", text: "Grandma would not wake up. You told them the house number clearly, every word right. They came very fast. Dad drove back through the night." },
        },
        home: {
          name: "Nobody tidied up",
          unit: "loads",
          end: { title: "Dad Came Back Early", text: "He stood at the door and saw a sink full of bowls, and you on a stool. He knelt down and held you for a long time." },
          ask: ["Your sister has spilled biscuits everywhere.", "The noodles are done. The pot still needs washing.", "Wet socks are piled by the heater."],
        },
        work: {
          name: "Holiday homework owed",
          unit: "sets",
          end: { title: "The First Day of School", text: "The teacher asked for your homework. You said: I was minding the house. The teacher put down the red pen." },
          ask: ["Another page of holiday homework, still blank.", "Your diary has only the date in it.", "There is still a whole page of sums."],
        },
        down: { name: "Unhappy in a row", unit: "weeks", end: { title: "You Called Dad", text: "You said nothing, you only cried. Dad said: you don’t have to hold on, I’m coming home right now." } },
      },
      help: { label: "Knock on the neighbour’s door" },
      net: [{ say: "Lying down, Grandma told your sister a story, and fell asleep halfway through." }, { say: "Your sister gave her own apple to Grandma." }, { say: "Your sister drew you as a superhero." }],
      guest: { come: "Someone pushes the front door open and walks in with a lamp in her hand, and asks to spend the night here.", bye: "“Told to those who want to listen, a story never ends.”" },
      weeks: [{ title: "Holidays", text: "Before he left, Dad said: you’re the grown-up of the house now.", events: [{ note: "Thursday afternoon: a snowball fight downstairs. Your sister won’t take her nap." }] }, { title: "Fever", text: "Grandma’s back is still bad, and now she has a fever.", events: [{ name: "Dad calls", note: "Dad asks: is everything all right at home?", opts: [{ label: "Say it’s all fine" }, { label: "Say Grandma has a fever" }] }] }, { title: "Almost New Year", text: "Grandma’s fever is gone and she can sit up. Someone has put up New Year couplets on the stairs.", events: [{ note: "Saturday afternoon: your sister wants to stick paper flowers on the window. You still have a thick book of homework." }] }],
      done: { title: "Dad’s Lorry", text: "Headlights sweep the yard, and your sister runs out first. Dad says: you’ve done so well. I’ll take it from here." },
      badges: [{ name: "You Knocked", text: "You went and found a grown-up to help" }, { name: "The Truth", text: "You told Dad that Grandma had a fever" }, { name: "A Very Small Snowman", text: "You had a real holiday, too" }, { name: "The Little Blanket", text: "Your sister learned to look after Grandma" }],
    },
    summer: {
      title: "The Whole Summer",
      who: "You are twelve",
      intro: "It is the summer holiday. Mum leaves before dawn to set up her stall, and Dad works far away. By day there is only you, your six-year-old brother, and Grandpa, whose memory is not so good. There is a river at the edge of the village.",
      fact: {
        text: "In 2021 about 300,000 people around the world drowned, and nearly a quarter of them were children under five. Day care with an adult watching can make that number smaller.",
        sources: [{ name: "World Health Organization" }],
      },
      slots: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { bro: "Brother", gpa: "Grandpa", mom: "Mum", home: "Chores", study: "Homework", play: "Play" },
      people: {
        bro: {
          name: "Your brother",
          far: "Your brother has run on ahead by himself.",
          say: ["“You’re not my dad!”", "He follows you around, asking why cicadas sing.", "“I’ve finished my homework. Will you check it?”"],
          ask: ["“I’m bored.”", "Your brother has caught a cicada to show you.", "“Teach me to shoot hoops.”", "“I’ve grazed my knee.”", "Your brother lies on the mat, counting your basketball stickers.", "“Are there any ice lollies left?”"],
        },
        gpa: {
          name: "Grandpa",
          far: "Grandpa sits at the door, waiting for someone he cannot place.",
          say: ["He called you three times, each time by your uncle’s name.", "He waves his fan and asks if today is Sunday.", "He remembers you like the tip of the watermelon slice."],
          ask: ["“Whose boy are you?”", "Grandpa is looking for the straw hat he lost long ago.", "“Time to water the field.”", "“Is your mother home from school yet?”", "Grandpa has put the keys in the rice jar.", "“Come, I’ll teach you to read the clouds.”"],
        },
        mom: {
          name: "Mum",
          far: "Mum is still packing up her stall.",
          say: ["She fell asleep the moment she got home, shoes still on.", "Counting coins, she asks if you two have eaten.", "“I’m closing early today. I’ll cook.”"],
          ask: ["“Is everything all right at home?”", "Mum sits on the doorstep, rubbing her legs.", "“What do you want for dinner?”", "“Was your brother good today?”", "There is a new cut on Mum’s hand.", "“Come here, let me look. You’ve grown again.”"],
        },
      },
      me: {
        lost: "You had heatstroke and lay in bed all day",
        say: ["You shouted at your brother, then cried before he did.", "You are a shade darker, and asleep the moment you lie down.", "You learned a new move and scored three baskets."],
      },
      meters: {
        water: {
          name: "Brother left unwatched",
          unit: "times",
          end: {
            title: "By the River",
            text: "When your brother slipped in, there was an adult nearby. He is all right; he swallowed some water. Mum came running and hugged you both at once. She said it was the grown-ups’ fault.",
          },
          ask: ["Your brother heads out of the door with a bucket.", "The gate is open and your brother’s sandals are gone.", "Your brother says everyone is down at the river."],
        },
        chores: {
          name: "Chores piled up",
          unit: "loads",
          end: { title: "Mum Closed Her Stall", text: "She saw a room full of dirty bowls and the two of you asleep on the floor. The next day she did not go out to sell." },
          ask: ["The washing is still out in the yard.", "Ants are all over the watermelon rind.", "The water jar needs filling."],
        },
        study: {
          name: "Summer homework owed",
          unit: "sets",
          end: { title: "A Whole Book of Blank Pages", text: "Three days before school, you hid the workbook behind the cupboard. The teacher rang, and the first question was: how was your summer?" },
          ask: ["The wind opens your workbook. The rest is blank.", "The essay title is: A Day I Will Remember.", "You count them up: forty-two pages to go."],
        },
        down: {
          name: "At the end of your strength",
          unit: "weeks",
          end: { title: "You Ran Out", text: "You sat on the court until dark. Mum found you with a torch and did not scold you. She said: tomorrow we’ll ask about the holiday club." },
        },
      },
      help: { label: "Tell Mum, and sign your brother up for the holiday club" },
      net: [{ say: "Grandpa taught your brother to weave a grasshopper out of grass." }, { say: "Your brother fanned Grandpa until he fell asleep himself." }, { say: "Mum came back from her stall with a slice of watermelon saved for you." }, { say: "Mum closed early and did all the washing." }],
      guest: { come: "Someone pushes the front door open and walks in, shoes covered in dust, says he has walked a long way, and would like to rest his feet.", bye: "“Whatever you meet on the road is a poem.”" },
      weeks: [{ title: "School’s Out", text: "Your brother threw his school bag on top of the cupboard.", events: [{ note: "Thursday: your friends ask you to play basketball. Your brother says he’s coming too, and then you won’t get to play." }] }, { title: "By the River", text: "Thirty-eight degrees. All the big kids in the village are running to the river.", events: [{ note: "Wednesday: Grandpa went to buy salt and forgot the way home. Three days of washing are piled up." }, { name: "They call you to the river", note: "If you go, your brother will follow. That counts as 2 times unwatched.", opts: [{ label: "Go, just for a bit" }, { label: "Take your brother home" }] }] }, { title: "The Hottest Day", text: "Mum fainted at her stall, drank some water, and stood up again.", events: [{ note: "Saturday morning: help Mum at the stall, or go with Grandpa to his hospital check-up." }] }, { title: "Before School Starts", text: "Fewer cicadas now. You open your workbook.", events: [{ note: "Sunday afternoon: the team’s last game. Your brother’s craft project is not done." }] }],
      done: { title: "The Night Before School", text: "The bamboo bed was carried out into the yard. Your brother counted stars, and fell asleep at seventeen." },
      badges: [{ name: "The Holiday Club", text: "You spoke up, and now an adult watches your brother by day" }, { name: "Not into the River", text: "You took your brother home" }, { name: "Three Baskets", text: "Part of this summer was yours, too" }, { name: "He Remembered You", text: "Grandpa got your name right" }],
    },
  });
})(globalThis.CY = globalThis.CY || {});
