/* Story levels in English. Same structure as config/templates/levels/<id>.yaml, text only. */
(function (CY) {
  CY.i18n.levels('en', {
    seven: {
      title: "Five of Us",
      who: "You are seven",
      intro: "You are in your first year at school, and you live with Mum and Dad and Grandma and Grandpa. Somebody cooks, somebody ties your laces, and when you kick the quilt off at night somebody comes to put it back. All you have to do is hold out your arms, and somebody picks you up.",
      fact: {
        text: "In 2021 nearly sixty million people in the United States lived in a home with several generations under one roof. That is about one person in six.",
        sources: [{ name: "Pew Research Center, 2022" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { gran: "Grandma", gpa: "Grandpa", mom: "Mum", dad: "Dad", study: "Writing", play: "Play" },
      people: {
        gran: {
          name: "Grandma",
          far: "Grandma leaves the peeled orange on the table for you.",
          ask: ["“Come here and let Grandma hold you.”", "Grandma has peeled an orange. The biggest piece is yours.", "“Who tied your school scarf today? It’s crooked.”", "Grandma pats the edge of the bed. She has a story for you."],
          say: ["She says the story can wait until you have time.", "She slipped two sweets into your school bag.", "“This is our treasure,” she tells everyone she meets."],
        },
        gpa: {
          name: "Grandpa",
          far: "Grandpa winds up the kite string and hangs the kite back on the wall.",
          ask: ["“Climb up. Grandpa will carry you.”", "Grandpa has folded a hat out of newspaper.", "“Guess which hand has the sweet.” They both do.", "Grandpa is being a cat. He is not very good at it."],
          say: ["He says you are too big now to ride on Grandpa’s back.", "He carved you a wooden sword.", "He carried you around the building, three times."],
        },
        mom: {
          name: "Mum",
          far: "Mum stands at your door for a while, then turns the light down.",
          ask: ["“Let me see. Have you grown?”", "Mum opens her arms and waits for you to run.", "“Brushed your teeth? Show me a smile.”", "A corner of something sticks out of Mum’s bag. It looks like a new picture book."],
          say: ["She kissed your forehead. You were asleep.", "She let you draw a flower in her notebook.", "One hug, she says, and today is not tiring any more."],
        },
        dad: {
          name: "Dad",
          far: "By the time Dad gets home, you are asleep.",
          ask: ["“Who is that behind the door? I can’t see anyone.”", "Dad is down on the floor. He says he is a horse.", "“Let me see your homework. This ‘duck’ really looks like a duck.”", "Dad’s chin is scratchy, and he will kiss you anyway."],
          say: ["He says he will be all yours at the weekend.", "He lifted you right above his head.", "This horse can’t run any more, he says. It needs some grass."],
        },
      },
      me: {
        lost: "You played until you dropped and fell asleep on the floor. Grandpa carried you to bed",
        say: ["You push out your lip and wait for somebody to ask.", "You drew all five of you on the wall. Everyone is round.", "You sing your way from one room to the next."],
      },
      meters: {
        unheard: { name: "Calls you left unanswered", good: "Answering calls", unit: "calls", end: { title: "Under the Quilt", text: "They called you for days, and you never answered. Grandma felt your forehead. Mum took the day off and brought you to the doctor, who found nothing wrong. Dad carried you home, and nobody said a word on the way." } },
        word: {
          name: "Writing not done",
          good: "Copying words",
          ask: ["You have written “big” three times. Two more to go.", "The exercise book is open. The pencil has rolled under the bed."],
          unit: "lines",
          end: { title: "A Little Red Flower", text: "The teacher says it is all right, you can finish tomorrow. Mum holds your hand all the way home." },
        },
      },
      net: [
        { say: "Grandma gave Dad a third bowl of soup. He said he was full, and finished it." },
        { say: "Grandpa was rubbing Grandma’s back, and after a while they were both singing opera." },
        { say: "Mum and Dad are talking quietly on the balcony. It seems to be about you." },
      ],
      weeks: [
        {
          title: "The Biggest Piece",
          text: "When there is an orange on the table, the biggest piece is always yours. When somebody calls you, go over, even just for a hug.",
          events: [
            {
              note: "Wednesday evening: the wind is up. Grandpa is at the door with the kite, and Grandma’s story has just got to the fox.",
              opts: [{ label: "Go down and fly the kite with Grandpa" }, { label: "Lie on Grandma’s lap and hear the end" }],
            },
            {
              name: "Grown-up faces",
              note: "In the evening Mum and Dad sit in the kitchen without a word. They look tired.",
              opts: [{ label: "Run in and hug a leg each" }, { label: "Do Grandpa’s cat for them" }],
            },
          ],
        },
      ],
      done: {
        title: "One Light Left On",
        text: "You are in bed. The grown-ups turn off the lights, one room after another. The one in the hallway they leave on, for you.",
      },
      moment: [
        { text: "Grandma turns off the light in the living room." },
        { text: "Dad turns off the one in the kitchen. Grandpa goes to see to the hallway." },
        {
          text: "Soon the hallway will be dark too.",
          label: "Call out: leave one on",
          yes: "Grandpa’s hand stops on the switch and comes down again. “All right. One stays on.”",
          late: "You say nothing. Halfway back, Grandma turns round and switches it on again.",
        },
        { text: "In the hallway, one light is on." },
      ],
      badges: [
        { name: "A Leg Each", text: "You hugged the tired grown-ups" },
        { name: "Some for Everyone", text: "Four grown-ups, and you went to hug them all" },
        { name: "A Duck Like a Duck", text: "Not one line of writing left over" },
      ],
      variants: [{ set: {
        title: "Six of Us",
        intro: "You are in your first year at school, and you live with Mum and Dad and Grandma and Grandpa. Your little {sib:|brother|sister} is five, goes to kindergarten, sleeps in the bed next to yours and copies everything you do. Somebody cooks, somebody ties your laces, and when you kick the quilt off at night somebody comes to put it back. All you have to do is hold out your arms, and somebody picks you up.",
        acts: {
          sib: "{sib:|Brother|Sister}",
        },
        people: {
          sib: {
            name: "{sib:|Brother|Sister}",
            far: "Your {sib:|brother|sister} puts the blocks away in {sib:|his|her} own box. You are not to play with them.",
            ask: ["Your {sib:|brother|sister} is running round the house with one of your slippers, waiting to be chased.", "“Tell me the one about the fox.”", "Your {sib:|brother|sister} has built a tower taller than {sib:|himself|herself} and wants you to see.", "{sib:|He|She} wants to write too, and has drawn your name as a circle."],
            say: ["{sib:|He|She} says you are not friends any more.", "{sib:|He|She} broke a biscuit and gave you the bigger half.", "{sib:|He|She} calls out to you at bedtime, and only sleeps once you have answered."],
          },
        },
        me: {
          say: {
            1: "You drew all six of you on the wall. Everybody is round.",
          },
        },
      } }],
    },
    nest: {
      life: {
        recall: [
          { text: "When you were small you hung on to Mum’s and Dad’s legs. Now you are taller than Mum." },
          { text: "Grandpa says that when you were seven he could carry you three times around the building." },
        ],
      },
      title: "Taller than Mum",
      who: "You are seventeen",
      intro: "You are in your second year of high school, still living with Mum and Dad and Grandma and Grandpa. Grandma has high blood pressure and pills three times a day, which she often forgets. Grandpa hurt his knee last year and needs an arm on the stairs. Mum and Dad come home from work and sit on the sofa for a while before they start to cook. You have homework, and it is time you lent a hand.",
      fact: {
        text: "Across eighteen countries and economies, 82% of parents said they sit down to the main meal with their fifteen-year-old every day or almost every day.",
        sources: [{ name: "OECD, PISA 2015, Students’ Well-Being" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { gran: "Grandma", gpa: "Grandpa", mom: "Mum", dad: "Dad", home: "Chores", study: "Homework", play: "Play" },
      people: {
        gran: {
          name: "Grandma",
          far: "Gran has switched the radio off and sits on her bed, waiting for somebody to talk to.",
          ask: ["“Come and thread this needle for me.”", "“What does it say on this box? The letters are too small.”", "Grandma slips two sweets into your pocket, the way she did when you were little.", "“Your father was up this late over his homework too.”"],
          say: ["“You get on with your work,” she says. “Grandma is fine.”", "She said you have grown, and said it again.", "She tells everyone that you are the one who sorts her pills."],
        },
        gpa: {
          name: "Grandpa",
          far: "Grandpa makes his own way to the window, one hand on the wall.",
          ask: ["“Come on, one game of chess.”", "Grandpa would like to sit in the sun downstairs. He looks at the steps.", "“My knee hurts. It’ll rain tomorrow.”", "Grandpa stops at your door, then walks on."],
          say: ["Never mind going down, he says. There is sun at the window too.", "He has set out the chessboard and is waiting for you.", "He goes down the stairs with a hand on your shoulder. “Now you carry me,” he says."],
        },
        mom: {
          name: "Mum",
          far: "Mum is in the kitchen and hears you shut your door.",
          ask: ["“The soup is ready. Have it hot.”", "Mum rubs her back. She has been on her feet all day.", "“It’s getting cold tomorrow. Your coat is on your chair.”", "“What did you have for lunch today?”"],
          say: ["She warmed the food up a second time.", "She asked what you want to eat this weekend.", "She sat and watched you do the dishes. First time in her life, she said."],
        },
        dad: {
          name: "Dad",
          far: "Dad is watching television with the sound turned low. He is already asleep.",
          ask: ["Dad is fixing the chain on your bike, squinting to see it.", "“Have you got enough money?”", "“Give me a hand. I can’t lift this water bottle on my own.”", "Dad stops at the top of the stairs to catch his breath."],
          say: ["“Don’t stay up late,” he said.", "He polished your bike.", "He started to tell you about when he was seventeen, and halfway through he laughed."],
        },
      },
      me: {
        lost: "You overslept, and Mum rang the school for you",
        say: ["You fell asleep on the desk, with a crease across your cheek.", "You draw little people in the margin.", "You take the stairs three at a time."],
      },
      meters: {
        unheard: { name: "Calls you left unanswered", good: "Answering calls", unit: "calls", end: { title: "A Closed Door", text: "Your door had been closed for days, and you answered nobody. In the evening Dad knocked and sat down on the floor with a bowl of noodles. You don’t have to talk, he said. Eat first." } },
        pill: {
          name: "Pills Grandma forgot",
          good: "Grandma's pills on time",
          ask: ["Grandma’s pills are still in the box.", "“Have I taken them or not?”", "Grandma has not touched this morning’s pills."],
          unit: "meals",
          end: {
            title: "Grandma Felt Dizzy",
            text: "Grandma swayed in the kitchen and caught hold of the table. Dad carried her to hospital, and she will be home in two days. You sorted the pill box again and put big letters on it.",
          },
        },
        home: {
          name: "Chores piled up",
          good: "A tidy home",
          ask: ["Five people’s dishes are soaking in the sink.", "The washing is done, and nobody has hung it up.", "The rubbish bag is full and leaning by the door."],
          unit: "jobs",
          end: {
            title: "The Washing Machine at Midnight",
            text: "It was midnight and the washing machine was still going. Mum sat on a stool waiting for it to stop, and fell asleep. From the next day on, hanging up the washing was your job.",
          },
        },
        work: {
          name: "Homework not handed in",
          good: "Homework handed in",
          ask: ["Two long maths problems still to go.", "The vocabulary list is half copied.", "The essay has a title and nothing else."],
          unit: "jobs",
          end: { title: "The Teacher Rang", text: "Mum answered. She said she understood, and then she warmed you a glass of milk." },
        },
      },
      net: [
        { say: "Mum filled Dad’s tea. He did not look up, but he said thank you." },
        { say: "Grandma puts a hot towel on Grandpa’s knee, and scolds him while she does it." },
        { say: "Dad did the dishes, and Mum sat through a whole episode." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in, sees your maths paper, and his eyes light up.",
        bye: "“This one is beautiful. Take your time with it.”",
      },
      weeks: [
        {
          title: "After the Mid-terms",
          text: "There is a sheet of paper on the fridge, saying which pills Grandma takes on which day. It is in Mum’s writing. One box is empty.",
          events: [
            { note: "Wednesday, after school: the classmate behind you wants you for basketball. Grandpa’s knee needs a new dressing today." },
            {
              name: "Mum’s birthday",
              note: "There is a very small circle around Sunday on the calendar. She drew it herself and told nobody.",
              opts: [{ label: "You will cook that day" }, { label: "Get a cake in secret" }],
            },
          ],
        },
      ],
      done: {
        title: "The Light Is On",
        text: "You come home in the evening. The hallway light is on and there is soup in the pot. You finish the soup and leave the light on for Dad, who is not back yet.",
      },
      moment: [
        { text: "The soup is still hot. You finish it and wash the bowl." },
        {
          text: "Dad is not home yet. There is one more bowl in the pot.",
          label: "Put a plate over it for him",
          yes: "The plate is on. The steam turns round and round underneath.",
          late: "Mum comes out of her room and quietly puts a plate over it.",
        },
        {
          text: "The hallway light is just within reach.",
          label: "Leave it on",
          yes: "You take your hand back.",
          late: "You are so sleepy you forget to turn it off. That will do too.",
        },
        { text: "Much later the door clicks, very softly." },
      ],
      badges: [
        { name: "A Very Small Circle", text: "You noticed the day on the calendar" },
        { name: "One Game of Chess", text: "You took Grandpa to have his knee dressed, and played a game when you got back" },
        { name: "Big Letters on the Box", text: "Grandma did not miss a single pill" },
      ],
      variants: [{ set: {
        intro: "You are in your second year of high school, still living with Mum and Dad and Grandma and Grandpa. Your {sib:|brother|sister} is fifteen and shares your room. Grandma has high blood pressure and pills three times a day, which she often forgets. Grandpa hurt his knee last year and needs an arm on the stairs. Mum and Dad come home from work and sit on the sofa for a while before they start to cook. You have homework, and it is time you lent a hand.",
        acts: {
          sib: "{sib:|Brother|Sister}",
        },
        people: {
          sib: {
            name: "{sib:|Brother|Sister}",
            far: "Your {sib:|brother|sister} came in with headphones on and did not say hello.",
            ask: ["Your {sib:|brother|sister} knocks and asks to borrow your charging cable.", "“Talk to Mum for me. Let me go out at the weekend, will you?”", "{sib:|He|She} has failed a test, and shows it to you first.", "“Stop writing. Two games.”"],
            say: ["{sib:|He|She} says you are like a grown-up now, and no fun.", "{sib:|He|She} put the last rib in your bowl.", "{sib:|He|She} says this room will be kept for you when you go to university."],
          },
        },
        meters: {
          home: {
            ask: {
              0: "The dishes of six people are soaking in the sink.",
            },
          },
        },
      } }],
    },
    solo: {
      life: {
        recall: [
          { text: "On the day you moved out, Grandpa slipped his chess set into your suitcase." },
          { text: "Mum circles days on the calendar. You have brought the habit with you." },
        ],
      },
      title: "Moving Out",
      who: "You are twenty-four",
      intro: "You share a two-room flat with a flatmate you have only just met. You have agreed to take turns with the rubbish. Your {mate:boyfriend|girlfriend|} works across town, rings every day, and comes at weekends. Nobody wakes you up, and nobody tells you to eat. Work, meals, washing, sleep: for the first time it is all yours to arrange.",
      fact: {
        text: "In 2024, young people in the EU left their parents’ home at 26.2 on average. Finland was earliest, at 21.4, and Croatia latest, at 31.3.",
        sources: [{ name: "Eurostat, 2025" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: {
        work: "Work",
        cook: "Cook",
        home: "Chores",
        call: "Answer",
        self: "Exercise",
        rest: "Rest",
        pal: "Flatmate",
        ta: "{mate:Boyfriend|Girlfriend|}",
        mom: "Mum",
      },
      people: {
        pal: {
          name: "Flatmate",
          far: "Your flatmate comes in with headphones on and goes straight to {me:his|her} room.",
          ask: ["“There’s a new rice roll place downstairs.”", "“Who opened a tin with my screwdriver?”", "Your flatmate is holding a pot of mint that will not live.", "“Dishes. Rock, paper, scissors.”", "“You haven’t seen this one? Sit down. From the beginning.”"],
          say: ["{me:He|She} left a note on the fridge, signed “Flatmate”.", "{me:He|She} put in too many noodles and brought you half a bowl.", "{me:He|She} knocks on your door and never waits for an answer."],
        },
        ta: {
          name: "{mate:Boyfriend|Girlfriend|}",
          far: "Your {mate:boyfriend|girlfriend|} has to work late this week. Another day, then.",
          ask: ["“I was passing. I brought you something hot.”", "{mate:He|She|} is at the door with rain in {mate:his|her|} hair.", "“A whole flat, and one pillow?”", "{mate:He|She|} opens your fridge and laughs for a long time."],
          say: ["A message from {mate:him|her|}: “Are you asleep?”", "{mate:He|She|} kept you company on the phone through a whole bowl of noodles.", "{mate:He|She|} left an umbrella at your place. It can stay there for now, {mate:he|she|} says."],
        },
        mom: {
          name: "Mum",
          far: "Mum picks up her phone, looks at the clock, and puts it down.",
          ask: ["Mum is here with a box of wontons, just wrapped.", "“When did you last air this quilt?”", "Mum opens your fridge and says nothing.", "“You’ve lost weight.”"],
          say: ["“Nothing, just asking,” she said.", "She posted you a whole box of tangerines.", "She says all is well at home, get on with your things."],
        },
      },
      me: {
        lost: "You slept all day and woke in the dark",
        say: ["The takeaway boxes are three high.", "You ate the whole meal looking at a screen.", "You woke before the alarm."],
      },
      meters: {
        job: {
          name: "Work owed",
          good: "Work on time",
          ask: ["“Can we have the plan today?”", "One more message marked in red.", "The meeting is over, and there are two more things to do.", "“It’s only a small change.”"],
          unit: "jobs",
          end: {
            title: "Your Team Lead Rang",
            text: "The team leader says the work will go to someone else for now. You say all right. You hang up, close the laptop, and sleep for twelve hours.",
          },
        },
        meal: {
          name: "Makeshift meals",
          good: "Proper meals",
          ask: ["Your stomach rumbles.", "One pack of instant noodles left.", "The greens have gone yellow in the bag.", "You have opened the takeaway app again."],
          unit: "meals",
          end: {
            title: "A Night of Stomach Pain",
            text: "You were crouching on the floor, in too much pain to stand up. You took a taxi to hospital on your own. Mum came on the first train, with a pot of porridge.",
          },
        },
        home: {
          name: "Chores piled up",
          good: "A tidy home",
          ask: ["The washing has hung for three days and is still damp.", "A bulb has gone. You showered in the dark.", "The water and electricity bill is stuck to the door."],
          unit: "jobs",
          end: {
            title: "No Water, No Light",
            text: "The bill had been lying there for two weeks, and the water and the power went off together. By the light of your phone you tidied the whole place until morning.",
          },
        },
        missed: {
          name: "Calls you missed",
          good: "Picking up the phone",
          ask: ["Mum is on the phone, asking if your quilt is thick enough.", "The phone is ringing. It is {mate:him|her|}.", "The phone has rung six times.", "“It’s nothing. I just wanted to hear your voice.”"],
          unit: "calls",
          end: {
            title: "Someone at the Door",
            text: "You had not picked up for days. Early on Saturday there was a knock, and Mum stood at the door, out of breath from running. “You’re all right,” she said. “You’re all right.”",
          },
        },
      },
      help: { label: "Ask your flatmate to cook, and do the dishes yourself" },
      net: [
        { say: "After Mum left, you found the fridge full." },
        { say: "Your flatmate came home from work and dragged you out for two laps around the estate." },
        { say: "{mate:He|She|} read you something over the phone, and you fell asleep listening." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in, shakes the rain from his sleeves, and asks where your family is.",
        bye: "“When you have time, write home.”",
      },
      weeks: [
        {
          title: "The Key",
          text: "The landlord hands each of you a key. Your flatmate grabbed the sunny room and promised to take out the rubbish for a year. All there is in the medicine box is a roll of gauze. You will buy some things another day.",
          events: [
            {
              name: "Mum asks",
              note: "“Are you getting used to it there?”",
              opts: [{ label: "Say it’s fine" }, { label: "Say you miss home a little" }],
            },
            {
              name: "Ill",
              note: "In the night your temperature is 38.5°C. You want water and cannot get up.",
              opts: [{ label: "Knock on your flatmate’s wall" }, { label: "Ring Mum" }, { label: "Hold out until morning" }],
            },
            {
              note: "Saturday afternoon: your {mate:boyfriend|girlfriend|} is on the way with food to cook. Three days of dishes are still in the sink.",
              opts: [{ label: "Open the door and do it together" }, { label: "Say another day, and tidy up first" }],
            },
          ],
        },
      ],
      done: { title: "One Dish, One Soup", text: "You cooked a dish and a soup and sent a photo home. Mum sent back three thumbs up." },
      moment: [
        { text: "The greens go into the pan, and the oil hisses." },
        {
          text: "The soup is ready too. One dish and one soup, the first you have ever made.",
          label: "Take a picture and send it home",
          yes: "Sent. You hold the phone and wait.",
          late: "You are so hungry that you take a bite first, and only then think of a picture.",
        },
        { text: "Mum is typing." },
        { text: "She stops. She is typing again." },
      ],
      badges: [
        { name: "Made It Yourself", text: "A week without one makeshift meal" },
        { name: "A Little Homesick", text: "You told Mum the truth" },
        { name: "You Said So", text: "On the night you were ill, you did not hold out alone" },
      ],
      variants: [
        {
          set: {
            intro: "You rent a small flat facing south and live there alone. Your {mate:boyfriend|girlfriend|} works across town, rings every day, and comes at weekends. Nobody wakes you up, and nobody tells you to eat. Work, meals, washing, sleep: for the first time it is all yours to arrange.",
            help: { label: "Have the roast meat shop downstairs send up meals for two days" },
            net: [
              { say: "After Mum left, you found the fridge full." },
              { say: "{mate:He|She|} read you something over the phone, and you fell asleep listening." },
            ],
            weeks: [
              {
                text: "The landlord gives you two keys. One goes on your ring. You think about the other, and post it to Mum. All there is in the medicine box is a roll of gauze. You will buy some things another day.",
                events: {
                  1: {
                    opts: [{ label: "Ring Mum" }, { label: "Message the congee shop downstairs for something hot" }, { label: "Hold out until morning" }],
                  },
                },
              },
            ],
          },
        },
        {
          set: {
            intro: "You share a two-room flat with a flatmate you have only just met. You have agreed to take turns with the rubbish. Nobody wakes you up, and nobody tells you to eat. Work, meals, washing, sleep: for the first time it is all yours to arrange.",
            meters: { missed: { ask: { 1: "The phone is ringing. It is a number from your home town." } } },
            net: [
              { say: "After Mum left, you found the fridge full." },
              { say: "Your flatmate came home from work and dragged you out for two laps around the estate." },
            ],
            weeks: [
              {
                events: {
                  2: {
                    note: "Saturday afternoon: the fever is gone and the sky has cleared. There are still unopened boxes by the door.",
                    opts: [{ label: "Go down and sit in the sun" }, { label: "Unpack the boxes" }],
                  },
                },
              },
            ],
          },
        },
        {
          set: {
            intro: "You rent a small flat facing south and live there alone. Nobody wakes you up, and nobody tells you to eat. Work, meals, washing, sleep: for the first time it is all yours to arrange.",
            net: [{ say: "After Mum left, you found the fridge full." }],
          },
        },
      ],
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
      acts: { pal: "Classmate", mom: "Mum", self: "Mind myself", work: "Work", rest: "Rest" },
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
        recall: [
          { text: "At seventeen you took Grandpa to have his knee dressed. This time it is {op:Dad|Mum}." },
          { text: "You once told Mum you missed home. This time, home has come to stay with you." },
          { text: "You were ill once, and you asked for help. You know now that it is not so hard to ask." },
        ],
      },
      title: "{op:Dad|Mum}’s Operation",
      who: "You are thirty",
      intro: "{op:Dad|Mum} was rushed into the operating theatre. After a few days in hospital the doctor sent {op:him|her} home to recover. For now {op:he|she} is staying with you, and {op:Mum|Dad} has come too. The two of them can just about look after themselves, but not at night, and not when it comes to walking. You have a job, and the hospital to run to. Luckily your {mate:husband|wife|} is there to lend a hand.",
      fact: {
        text: "In the United States 63 million people look after a family member, and six in ten of them have a job as well.",
        sources: [{ name: "AARP, 2025" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { sick: "{op:Dad|Mum}", kin: "{op:Mum|Dad}", ta: "{mate:Husband|Wife|}", run: "Errands", work: "Work", rest: "Rest" },
      people: {
        sick: {
          name: "{op:Dad|Mum}",
          far: "{op:Dad|Mum} faces the wall and says {op:he|she} is asleep.",
          ask: ["“I can get up on my own.” {op:He|She} does not get up.", "“Go to work. Don’t mind me.”", "{op:Dad would like a shave.|Mum would like her hair combed.}", "“What did the doctor really say?”", "{op:Dad|Mum} is looking at you, as if there is something to say."],
          say: ["“How much did it cost?” {op:he|she} says. “Don’t hide it from me.”", "{op:He|She} finished a whole bowl of porridge.", "{op:He|She} walked to the window alone, and looked back at you."],
        },
        kin: {
          name: "{op:Mum|Dad}",
          far: "{op:Mum|Dad} is in the kitchen, and the tap has been running for a long time.",
          ask: ["{op:Mum|Dad} reads the pill box for the third time.", "“{op:He|She} didn’t sleep again last night.”", "{op:Mum|Dad} ate a whole bowl of rice standing up.", "“I can’t make out this form. You look.”"],
          say: ["“I’m fine,” {op:she|he} says. “You see to your {op:dad|mum}.”", "{op:She|He} dozed off on the sofa.", "{op:She|He} sat down at last and had a hot meal."],
        },
        ta: {
          name: "{mate:Husband|Wife|}",
          far: "Your {mate:husband|wife|} works late. The house is full, {mate:he|she|} says, and one more would only be in the way.",
          ask: ["“I took half a day off. You go and sleep.”", "“Have you eaten today?”", "{mate:He|She|} puts a hot coffee by your hand.", "“What does your {op:dad|mum} like to eat?”"],
          say: ["A message from {mate:him|her|}: “Tell me when you’re done.”", "{mate:He|She|} plugged your phone in for you.", "Together with {op:Mum|Dad}, {mate:he|she|} sorted the bills into three piles."],
        },
      },
      me: {
        lost: "You fell asleep on a chair in the hospital corridor, and nobody woke you",
        say: ["You pressed the wrong floor in the lift.", "You know the colour of every pill.", "You slept six hours without waking."],
      },
      meters: {
        walk: {
          name: "Walks {op:he|she} missed",
          good: "{op:His|Her} walks",
          ask: ["The doctor said two walks today.", "{op:Dad|Mum} holds the edge of the bed and waits for your hand.", "“All right, all right. Give me your arm.”"],
          unit: "walks",
          end: {
            title: "Back on the Ward",
            text: "{op:He|She} had been lying down too long, and a fever came. The doctor wants {op:him|her} back in for a few days. “I’m sorry,” {op:he|she} says.",
          },
        },
        form: {
          name: "Errands not run",
          good: "Hospital errands",
          ask: ["The doctor wants to see {op:Dad|Mum}’s wound in person.", "Only one day of pills left.", "The claim needs one more stamp."],
          unit: "walks",
          end: {
            title: "A Day without Pills",
            text: "The medicine ran out for a day, and {op:he|she} lay awake all night in pain. Your uncle drove over and took charge of the rest.",
          },
        },
        job: {
          name: "Work owed",
          good: "Work on time",
          ask: ["“No hurry. Today, though.”", "A colleague sat in for you and took three pages of notes.", "They asked about your leave again."],
          unit: "jobs",
          end: { title: "Unpaid Leave", text: "You asked for a long leave. Family comes first, said your manager. The pay stopped that day." },
        },
        down: {
          name: "Worn out",
          unit: "weeks",
          end: { title: "Two Beds", text: "You went down in front of the hospital counter. This time it is {op:Dad|Mum} who sits by your bed." },
        },
      },
      night_name: "Who stays up tonight",
      nights: { me: { label: "I will" }, turns: { label: "Take turns with {mate:him|her|}" }, kin: { label: "{op:Mum|Dad} stays up" } },
      help: { label: "Ask your {mate:husband|wife|} to take {op:Dad|Mum} for a walk and do one hospital run" },
      net: [
        { say: "{mate:He|She|} took {op:Mum|Dad} downstairs for a bowl of dumpling soup." },
        { say: "{op:Mum is cutting Dad’s nails, one at a time.|Dad is combing Mum’s hair, not very straight.}" },
        { say: "{op:Dad|Mum} pulled the quilt over you, thinking you were asleep." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in very quietly, and asks if the patient is asleep.",
        bye: "“Leave the lamp on. Morning comes by itself.”",
      },
      weeks: [
        {
          title: "Waiting for the Results",
          text: "The nurse gave you a long list, and it is all in your phone. One more test result will not be in until the weekend. Nobody mentions it.",
          events: [
            { note: "Thursday afternoon: {op:Dad|Mum} has the stitches out. The meeting at work is at the same time. If you do not go, {op:Mum|Dad} goes along." },
            {
              name: "{op:He|She} asks you",
              note: "“It’s bad, isn’t it? Tell me the truth.”",
              opts: [{ label: "Say {op:he|she} will be the first to know when the results are in" }, { label: "Say it’s nothing, don’t worry" }],
            },
            { note: "Saturday afternoon: your {mate:husband’s|wife’s|} birthday. And you can hardly leave the house." },
          ],
        },
      ],
      done: {
        title: "Nothing Marked",
        text: "There is not a single asterisk on the lab report. {op:Dad|Mum} folds it and puts it in {op:his|her} breast pocket.",
      },
      moment: [
        { text: "{op:Dad|Mum} would like to see the window. From the bed it is seven steps." },
        {
          text: "{op:He|She} takes hold of your arm.",
          label: "Take a step",
          early: "{op:He|She} is not steady yet.",
          yes: "The first step.",
          late: "{op:He|She} sets off without waiting for you.",
        },
        {
          text: "{op:He|She} stops to catch {op:his|her} breath.",
          label: "A few more",
          early: "Give {op:him|her} a moment.",
          yes: "The fourth step. You go as fast as {op:he|she} goes.",
          late: "{op:He|She} has rested enough and pulls you along.",
        },
        {
          text: "The window is right there.",
          label: "Help {op:him|her} to the window",
          early: "No hurry.",
          yes: "The seventh step.",
          late: "{op:He|She} walks the last few steps alone.",
        },
        { text: "“See?” {op:he|she} says. “We made it.”" },
      ],
      badges: [
        { name: "Every Walk", text: "You walked every walk with {op:him|her}" },
        { name: "The Truth", text: "You hid nothing from {op:him|her}" },
        { name: "Family", text: "{mate:He|She|} stood with you" },
        { name: "You Go and Sleep", text: "You asked for a hand" },
      ],
      variants: {
        1: {
          set: {
            intro: "{op:Dad|Mum} was rushed into the operating theatre. After a few days in hospital the doctor sent {op:him|her} home to recover. For now {op:he|she} is staying with you, and {op:Mum|Dad} has come too. Grandma and Grandpa are eighty-three and eighty-five. There was nobody to look after them at home, so they have come along as well. They say they are here to help. You have a job, and the hospital to run to. Luckily your {mate:husband|wife|} is there to lend a hand.",
            acts: { gran: "Grandma", gpa: "Grandpa" },
            people: {
              gran: {
                name: "Grandma",
                far: "Grandma sat on her bed all morning, afraid of being in the way.",
                ask: ["“I’ll cook.” Grandma cannot find the salt.", "Grandma asks if your {op:dad|mum} is any better today. It is the fourth time.", "“I’m not thirsty, you’re busy.” Grandma’s cup is empty."],
                say: ["“I’m nothing but trouble to you,” she says.", "She peeled you an orange and gave you the biggest piece.", "She sat all afternoon holding your {op:dad’s|mum’s} hand."],
              },
              gpa: {
                name: "Grandpa",
                far: "Grandpa wanted to go down. He stood at the door for a while and went back in.",
                ask: ["“Which button is it, in this lift?”", "Grandpa has forgotten where he put his hearing aid.", "“Come on, one game of chess.” He has set one knight in the wrong place."],
                say: ["He says little. He is afraid that asking would bother you.", "He polished your shoes, all four pairs.", "“I used to carry you,” he says. “Now you have to hold me up.”"],
              },
            },
            meters: {
              old: {
                name: "Nobody saw to the old people",
                good: "The grandparents looked after",
                ask: ["Nobody has sorted Grandma’s pills today.", "Grandpa needs the toilet and cannot get up from the chair.", "The two of them sit at the table, waiting for the meal."],
                unit: "times",
                end: {
                  title: "Three Patients",
                  text: "Grandma got up in the night and tripped in a hallway she did not know. Luckily nothing was broken. Your uncle came the next day and took the two of them home.",
                },
              },
            },
            net: [
              { say: "{mate:He|She|} took {op:Mum|Dad} downstairs for a bowl of dumpling soup." },
              { say: "{op:Mum is cutting Dad’s nails, one at a time.|Dad is combing Mum’s hair, not very straight.}" },
              { say: "{op:Dad|Mum} pulled the quilt over you, thinking you were asleep." },
              { say: "Grandma sits on the bed telling {op:Dad|Mum} about the time you had a fever as a child." },
            ],
          },
        },
      },
    },
    expecting: {
      life: {
        recall: [
          { text: "In the year of the operation you promised they would be the first to know. This time too, your family is the first to hear." },
          { text: "In the year of the operation you asked for a hand. It will be useful this time as well." },
          { text: "In the year of the operation you wore yourself out and could not go on. This time you have a deal: whoever is tired says so." },
        ],
      },
      title: "Two Lines",
      who: "You are thirty-two and pregnant",
      intro: "It is the second year of your marriage, and you are two months pregnant. You cannot stand the smell of cooking. You are sick in the morning, sleepy in the afternoon, and still going to work. When your parents heard, they moved in with all their bags. They already call themselves Grandma and Grandpa.",
      fact: {
        text: "About seven in ten pregnant women feel sick or vomit. The figure sums up studies of more than ninety thousand women in thirteen countries.",
        sources: [{ name: "Meta-analysis of nausea and vomiting in pregnancy, 2013" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { ta: "{mate:Husband|Wife|}", po: "Grandma", gong: "Grandpa", cook: "Something to eat", home: "Chores", work: "Work", rest: "Rest" },
      people: {
        ta: {
          name: "{mate:Husband|Wife|}",
          far: "Your {mate:husband|wife|} stood on the balcony for a long time and came in without a word.",
          ask: ["“I changed the soap too. This one has no smell.”", "“Who do you think it will look like?”", "{mate:He|She|} has brought home three kinds of sour plums for you to choose from.", "“Sit down, I’ll do it.” A lid hits the floor.", "“It says here it’s as big as a blueberry now.”"],
          say: ["“Drink plenty of hot water,” {mate:he|she|} says.", "{mate:He|She|} has learned to make plain porridge, the kind that does not burn.", "{mate:He|She|} put an ear to your belly and heard something. It was you, being hungry."],
        },
        po: {
          name: "Grandma",
          far: "Grandma sits in the kitchen, listening for sounds from your room.",
          ask: ["Grandma brings you a small dish of pickled radish.", "“Be careful these first three months.”", "“With you I was sick till the day you came.”", "Grandma has dug out the jumper you wore as a baby."],
          say: ["“You young people have your own ideas,” she said.", "She adds one pinch of salt to each dish and lets you smell it first.", "She has learned to knock."],
        },
        gong: {
          name: "Grandpa",
          far: "Grandpa is downstairs alone, walking around the flower bed.",
          ask: ["Grandpa is drawing plans for a cot. There are seven months to go.", "“I’ve thought of twelve names.”", "Grandpa threw his own cigarettes away."],
          say: ["He did not know what to say, so he changed every light bulb in the house.", "He goes to three markets a day, looking for the plums you mean.", "He said hello to your belly, very quietly."],
        },
      },
      me: {
        lost: "You fell asleep against the washing machine",
        say: ["You are sitting on the bathroom floor, hugging the bin.", "You are in the corner shop, looking for a biscuit you have never heard of.", "You took a nap and woke up hungry, of all things."],
      },
      meters: {
        unheard: { name: "Calls you left unanswered", good: "Answering calls", unit: "calls", end: { title: "Three at the Table", text: "For days you had answered nobody. The table was laid for four, and three sat down. {mate:He|She|} opened the door, sat on the edge of the bed and said, let’s stop work for a while, shall we?" } },
        meal: {
          name: "Meals you missed",
          good: "Your meals",
          ask: ["You have been sick, and your stomach is empty.", "Everything has a smell. Even water has one.", "The porridge went cold, and now you are hungry.", "All at once you want something icy."],
          unit: "meals",
          end: {
            title: "On a Drip",
            text: "You could not even keep water down. {mate:He|She|} sat with you in the hospital all night beside the drip. “You should have come sooner,” said the nurse.",
          },
        },
        home: {
          name: "Chores piled up",
          good: "A tidy home",
          ask: ["The kitchen smells, and you cannot go in.", "The rubbish bag is by the door. You hold your breath and go round it.", "You have changed your clothes again and again."],
          unit: "jobs",
          end: {
            title: "The Stove at Midnight",
            text: "The smell of grease kept you awake. In the middle of the night you got up to wipe the cooker hood, wiping a while and being sick a while. {mate:He|She|} woke up and took the cloth from you.",
          },
        },
        job: {
          name: "Work owed",
          good: "Work on time",
          ask: ["“Can you travel next week?”", "You had to run out of the meeting twice.", "The subject line says “Second reminder”."],
          unit: "jobs",
          end: { title: "No Bonus", text: "The project went to someone else. You sat downstairs for a while before you went up." },
        },
      },
      night_name: "You wake in the night, feeling sick",
      nights: { me: { label: "Get up quietly on your own" }, half: { label: "Wake {mate:him|her|} for a glass of water" } },
      help: { label: "Ask Grandma to cook something plain, twice" },
      net: [
        { say: "Grandma is teaching {mate:him|her|} to make porridge. By the third pot she has learned to use less salt herself." },
        { say: "{mate:He|She|} set your alarm half an hour later." },
        { say: "Grandpa walked Grandma around the park, and came back to report that the children’s slide is new." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in with a lamp, and says that children like stories even before they are born.",
        bye: "“That is all for tonight. Tomorrow I shall go on.”",
      },
      weeks: [
        {
          title: "Not Yet",
          text: "Nobody outside the family has been told. You agreed to wait until three months. There is a check-up this week, and they say you may hear the heartbeat.",
          events: [
            { note: "Thursday afternoon: the first check-up, and {mate:he|she|} has taken time off. You also have a presentation that afternoon." },
            {
              name: "Not going to work",
              note: "You are sitting on the edge of the bed with one shoe on. {mate:He|She|} is crouching there with the other, waiting.",
              opts: [{ label: "Talk it over with {mate:him|her|}" }, { label: "Take the day off and go back to sleep" }],
            },
            { note: "Saturday afternoon: {mate:he|she|} wants to go and look at baby clothes. Grandma has made soup and is waiting for you." },
          ],
        },
      ],
      done: {
        title: "A Black and White Picture",
        text: "It was dark in the scan room. You both heard the heartbeat, as fast as a little horse running. There is only a very small blur in the picture. You both looked at it all evening.",
      },
      moment: [
        { text: "The light goes off in the examination room, and every sound stops." },
        { text: "Listen." },
        { text: "As fast as a little horse." },
        { text: "Neither of you says a word, in case it stops." },
      ],
      badges: [
        { name: "Half a Bowl", text: "You managed nearly every meal" },
        { name: "The First Check-up", text: "The two of you went together" },
        { name: "Only Hungry", text: "{mate:He|She|} comes to listen to your belly every day" },
      ],
      variants: [
        {
          set: {
            who: "You are thirty-two, and she is pregnant",
            intro: "It is the second year of your marriage, and she is two months pregnant. She cannot stand the smell of cooking. She is sick in the morning, sleepy in the afternoon, and still going to work. The home is yours for now. Her parents have moved in with all their bags. They already call themselves Grandma and Grandpa.",
            acts: { cook: "Mild meals" },
            people: {
              ta: {
                far: "She lies with her back to you. The light is still on.",
                ask: ["“Who is frying fish?” Her hand is over her mouth.", "“I want those sour plums we had as children.”", "She has undone one button of her trousers.", "“Will it look like you or like me?”", "She is hugging the bin and waves you away."],
                say: ["“You don’t understand,” she said.", "She got down half a bowl of plain porridge.", "She put your hand on her belly."],
              },
              po: {
                far: "Grandma sits in the kitchen, listening for sounds from her daughter’s room.",
                ask: {
                  2: "“When I was carrying her, I was sick until the day she was born.”",
                  3: "Grandma has dug out the jumper her daughter wore as a baby.",
                },
                say: { 1: "She adds one pinch of salt to each dish and lets her daughter smell it first." },
              },
              gong: {
                say: {
                  1: "He goes to three markets a day, looking for the plums his daughter means.",
                  2: "He said hello to his daughter’s belly, very quietly.",
                },
              },
            },
            me: {
              say: ["You sniffed your coat and went out to the stairs to change it.", "You are in the corner shop, looking for a biscuit you have never heard of.", "You slept soundly beside her."],
            },
            meters: {
              unheard: { end: { text: "For days you had answered nobody. The table was laid for four, and three sat down. She opened the door, sat down beside you and said, let’s both stop toughing it out, shall we?" } },
              meal: {
                name: "Meals she missed",
                good: "Her meals",
                ask: ["She has been sick, and her stomach is empty.", "“Is there anything with no smell?”", "The porridge went cold, and now she is hungry.", "All at once she wants something icy."],
                end: {
                  text: "She could not even keep water down. You sat in the hospital all night beside the drip. “You should have come sooner,” said the nurse.",
                },
              },
              home: {
                ask: ["The kitchen smells, and she cannot go in.", "The rubbish has to go before she is up.", "She has changed her clothes again and again."],
                end: {
                  title: "She Did It Herself",
                  text: "When you came home, she was on her knees on the kitchen floor, wiping the stove. Neither of you spoke.",
                },
              },
              job: { ask: { 1: "You wanted to earn a little more, and took on too much." } },
            },
            night_name: "She wakes in the night",
            nights: { me: { label: "Get up with her" }, half: { label: "Hand her some water and go back to sleep" } },
            net: { 1: { say: "She set your alarm half an hour later." } },
            weeks: [
              {
                events: [
                  { note: "Thursday afternoon: her first check-up. You have a presentation the same afternoon." },
                  {
                    name: "She does not want to go to work",
                    note: "She is sitting on the edge of the bed with one shoe on.",
                    opts: [{ label: "Think it through with her" }, { label: "Ring in for her, and stay home too" }],
                  },
                  { note: "Saturday afternoon: she wants to go and look at baby clothes. Grandma has made soup and is waiting for you both." },
                ],
              },
            ],
            badges: [
              { text: "She managed nearly every meal" },
              { text: "You were there, in the corridor" },
              { name: "Right Here", text: "She put your hand on her belly" },
            ],
          },
        },
        {
          set: {
            meters: { unheard: { end: { title: "Two Bowls", text: "For days {mate:he|she|} had been calling, and you never answered. Two bowls on the table, and only one was touched. {mate:He|She|} opened the door, sat down beside you and said, let’s both stop toughing it out, shall we?" } } },
            intro: "It is the second year of your marriage, and you are two months pregnant. You cannot stand the smell of cooking. You are sick in the morning, sleepy in the afternoon, and still going to work. At home {mate:he|she|} rushes to do everything, and does it none too well.",
            help: { label: "Ask {mate:him|her|} to take half a day off and cook something plain, twice" },
            net: [
              { say: "{mate:He|She|} set your alarm half an hour later." },
              { say: "{mate:He|She|} scrubbed the kitchen from end to end, even the walls." },
            ],
            weeks: [{ events: { 2: { note: "Saturday afternoon: {mate:he|she|} wants to go and look at baby clothes. You only want to lie down." } } }],
          },
        },
        {
          set: {
            intro: "It is the second year of your marriage, and she is two months pregnant. She cannot stand the smell of cooking. She is sick in the morning, sleepy in the afternoon, and still going to work. The home is yours for now.",
            help: { label: "Take half a day off and cook her something plain, twice" },
            net: [{ say: "She set your alarm half an hour later." }, { say: "Between bouts of sickness she folded all the clothes." }],
            weeks: [{ events: { 2: { note: "Saturday afternoon: she wants to go and look at baby clothes. You can hardly keep your eyes open either." } } }],
          },
        },
      ],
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
        recall: [
          { text: "The black-and-white picture from the first check-up is still on the fridge. The person in it is yawning in your arms." },
          { text: "{mate:He|She|} used to listen to your belly every day. No need to press an ear to it now. The whole building can hear." },
          { text: "There was a time in the pregnancy when you could not go on. This time, who gets up when is written on the fridge." },
        ],
      },
      title: "The First Month",
      who: "You are thirty-three, and you have just given birth",
      intro: "It is a {baby:boy|girl}. You came home on the third day after a caesarean. The wound hurts, and you cannot hold the baby for long. You have agreed to ask nobody in this month. It is just the two of you. The baby wants seven or eight feeds a day. After each feed comes a clean nappy, then rocking. Getting the baby to sleep is hard, and you can only lay the baby down once the sleep is deep. Then there is peace for one to three hours, nights included. One person cannot do it all; it takes two, in turns.",
      fact: {
        text: "About one birth in five worldwide is a caesarean, and about one new mother in six goes through postnatal depression. It is not because she is not strong enough.",
        sources: [
          { name: "Review of 565 studies, 2021" },
          { name: "World Health Organization, 2021" },
          { name: "NHS, how often to feed" },
          { name: "NHS, how often to change a nappy" },
          { name: "Review of 28 crying diary studies, 2017" },
          { name: "NHS, recovery after a caesarean" },
        ],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: {
        feed: "Feed",
        nappy: "Nappy",
        soothe: "Soothe",
        pill: "Pills",
        wound: "Wound",
        meal: "Hot meal",
        wash: "Wash",
        ta: "{mate:Dad|Mum|}",
        work: "Paperwork",
        rest: "Lie down",
      },
      care: {
        feed: {
          ask: ["The baby smacks {baby:his|her} lips, looking for milk.", "The baby is crying with hunger.", "The baby has {baby:his|her} whole fist in {baby:his|her} mouth.", "Almost three hours since the last feed."],
        },
        nappy: {
          ask: ["The nappy is full.", "There is a smell.", "The baby kicks {baby:his|her} legs. Something is uncomfortable.", "Just changed, and wet again."],
        },
        soothe: { ask: ["Fed, changed, and still crying.", "The baby wakes the moment you put {baby:him|her} down.", "The baby has cried herself red."] },
        pill: { ask: ["Time for your painkillers.", "The pills are on the table. The water is cold.", "You hold the bed to get up, and the wound pulls."] },
        wound: { ask: ["The wound has not been cleaned today.", "You cannot see the wound when you look down. Where is the mirror?"] },
        meal: {
          ask: ["Time to eat. You are still hungry.", "The baby is on one arm. The other cannot reach the bowl.", "The food was warmed up, and it is cold again."],
        },
        wash: {
          ask: ["Not one clean bottle left.", "Leave the little clothes much longer and the basin will be too heavy.", "A basin of little clothes is soaking."],
        },
      },
      people: {
        ta: {
          name: "{mate:Dad|Mum|}",
          far: "{mate:Dad|Mum|} is asleep on the sofa, still holding a dribble cloth.",
          ask: ["“Lie down. I’ll hold {baby:him|her}.”", "“Who do you think {baby:he|she} looks like?”", "{mate:He|She|} is holding up a nappy, trying to tell front from back.", "“Let me wash your hair for you.”", "{mate:He|She|} is holding the baby, standing perfectly straight and not daring to move.", "“Was that a smile just now?”", "“You have a bite too.”"],
          say: ["{mate:He|She|} asked what was wrong. You said nothing was.", "{mate:He|She|} says it is a little tiring, and asks you the time.", "{mate:He|She|} rocked the baby and hummed half a song."],
        },
      },
      me: {
        lost: "You fell asleep holding the bottle and lay there all day",
        say: ["You look at the baby and think: am I no good at this?", "Your eyes sting. Your hands keep going.", "Three whole hours of sleep. It felt like a holiday."],
      },
      meters: {
        baby: {
          name: "Missed feeds and changes",
          good: "Feeds and nappies",
          unit: "times",
          end: {
            title: "Emergency at Night",
            text: "Hardly a wet nappy, and the baby slept and would not wake. The doctor is keeping {baby:him|her} in for observation. {baby:He|She} will be all right. The two of you sit in the corridor and wait.",
          },
        },
        wound: {
          name: "Times you pushed through",
          good: "Your recovery",
          unit: "times",
          end: {
            title: "The Wound",
            text: "On an empty stomach, you bent down and lifted a big basin of washing. That night you had a fever, and went back to hospital.",
          },
        },
        low: {
          name: "Keeping it to yourself",
          unit: "weeks",
          end: {
            title: "You Did Not Want to Hold the Baby",
            text: "You cried all night. At daybreak {mate:he|she|} took you to the hospital. The doctor said it would have been better to come sooner, but it was not too late. On the way back the two of you sat in the car for a long time, and neither was in a hurry to get out.",
          },
        },
        down: {
          name: "Worn out",
          unit: "weeks",
          end: {
            title: "You Went Down Too",
            text: "You swayed on the stairs with the baby in your arms. A neighbour caught you both, took you home, and left a pot of ginger and pork trotter stew at the door.",
          },
        },
        owed: {
          name: "Paperwork left",
          good: "Paperwork",
          ask: ["The birth certificate needs one more form.", "The claim needs one more stamp.", "Work is asking when your leave slip will come."],
          unit: "jobs",
          end: {
            title: "A Table Full of Forms",
            text: "The date had passed, and the claim came back. You sat among a table full of papers and nobody spoke. Then one of you laughed first and said, tomorrow.",
          },
        },
      },
      night_name: "Who gets up when the baby wakes at night this week?",
      nights: { me: { label: "I always do" }, turns: { label: "Take turns" }, ta: { label: "{mate:He|She|} gets up" } },
      help: { label: "Tell {mate:him|her|} you cannot go on, and ask {mate:him|her|} to take half a day" },
      net: [
        { say: "{mate:He|She|} rolled the baby into a little bundle. On the fourth try it held." },
        { say: "{mate:He|She|} sent you to bed. Somebody will be on watch, {mate:he|she|} said." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in with a bag of herbs on her back, and asks to stay for two days.",
        bye: "“Wherever I am needed, that is my place.”",
      },
      weeks: [
        {
          title: "Home from Hospital",
          text: "The baby weighs 3.1 kilos and frowns even when asleep. {mate:Dad|Mum|} has a week of leave and is studying the buckle of the car seat. You say you are fine. At night you turn on the tap and sit in the bathroom for a long time.",
          events: [
            {
              note: "Tuesday evening: the baby is asleep at last. The dishes are soaking, and {mate:he|she|} is sitting in the dark living room.",
              opts: [{ label: "Go and sit close for a while" }, { label: "You cannot go on either; go to bed" }],
            },
            {
              note: "Wednesday evening: the claim closes tonight. {mate:He|She|} asks if you could sit for a while; staying leaves 1 more form owed.",
            },
            {
              name: "The doctor",
              note: "“Let’s go and see someone. I’ll come with you.” It takes half a day and leaves 1 more form undone.",
              opts: [{ label: "Go and see" }, { label: "Wait and see" }],
            },
          ],
        },
      ],
      done: {
        title: "Before the First Month Is Out",
        text: "Before falling asleep, the baby looked straight at you for a long time, the first time ever. For this one moment, the house makes no sound.",
      },
      moment: [
        { text: "Four in the morning, the last feed of the night." },
        { text: "The baby is full and does not sleep, but looks at you with open eyes." },
        {
          text: "Nobody that small has ever looked at you for so long.",
          label: "Look back at {baby:him|her}",
          yes: "There is no sound in the house.",
          late: "You can hardly keep your eyes open. {baby:He|She} is still looking at you.",
        },
        { text: "The blinks grow slower. And slower." },
        { text: "Asleep." },
      ],
      badges: [
        { name: "Nappy Master", text: "For a week, the baby hardly ever had to wait" },
        { name: "An Appointment", text: "When you were low, you went to the doctor" },
        { name: "Half a Song", text: "Someone at home is humming" },
        { name: "You Did Not Bend Down", text: "You hardly touched a heavy job" },
      ],
      variants: [
        {
          set: {
            who: "You are thirty-three, and a new father",
            life: {
              recall: [
                { text: "The black-and-white picture from the first check-up is still on the fridge. The person in it is yawning on your shoulder." },
                { text: "She used to put your hand on her belly. Now those two little feet push against your palm." },
              ],
            },
            intro: "It is a {baby:boy|girl}. She came home on the third day after a caesarean. The wound hurts, and she cannot hold the baby for long. You have agreed to ask nobody in this month. It is just the two of you. The baby wants seven or eight feeds a day. After each feed comes a clean nappy, then rocking. Getting the baby to sleep is hard, and you can only lay the baby down once the sleep is deep. Then there is peace for one to three hours, nights included. One person cannot do it all; it takes two, in turns.",
            acts: { pill: "Pills", meal: "Cook", ta: "Her", work: "Work" },
            care: {
              pill: { ask: ["Time for her painkillers.", "“Could you get me some warm water?”", "“Help me up a moment. My wound hurts.”"] },
              wound: { ask: { 1: "“Have a look. Is it a bit red?”" } },
              meal: { ask: ["Time to cook. She has not eaten.", "She walks to the kitchen, one hand on the wall.", "The pot is still cold."] },
              wash: { ask: { 1: "She bends down to pick up the laundry." } },
            },
            people: {
              ta: {
                far: "She is still in the bedroom, the curtain half open.",
                ask: ["“My wound hurts. Give me a hand.”", "She hugs her knees and looks out of the window.", "“Who do you think the baby looks like?”", "“Could you get me some warm water?”", "She is holding the baby. Her arms are shaking.", "“I’d love to wash my hair.”", "“Sit down for a while, you too.”"],
                say: ["Looking at the baby, she says: “Am I no good at this?”", "She says she is a little tired, and asks you the time.", "She rocks the baby and hums half a song."],
              },
            },
            me: { say: ["How many scoops was that? You lost count halfway."] },
            meters: {
              wound: {
                name: "Chores she forced herself to do",
                good: "Her recovery",
                end: { text: "She bent down and lifted a basin of washing. That night she had a fever, and went back to hospital." },
              },
              low: {
                name: "She stays low",
                end: {
                  title: "She Did Not Want to Hold the Baby",
                  text: "She cried all night. At daybreak you took her to the hospital. The doctor said it would have been better to come sooner, but it was not too late. On the way back the two of you sat in the car for a long time, and neither was in a hurry to get out.",
                },
              },
              owed: {
                name: "Work owed",
                good: "Work on time",
                ask: ["A colleague asks: can I have it today?", "Three more emails have come in.", "Someone in the group chat has called your name."],
                end: { title: "The Phone Rang All Night", text: "The company wants you back tomorrow. Only she and the baby are left at home." },
              },
            },
            net: [
              { say: "Propped on a pillow, she fed the baby once herself, very slowly." },
              { say: "She sent you to bed and said she would keep watch this time." },
            ],
            weeks: [
              {
                text: "The baby weighs 3.1 kilos and frowns even when asleep. You have taken a week of leave, and last night you practised the buckle of the car seat ten times. She says she is fine. At night you hear her crying.",
                events: [
                  { note: "Tuesday evening: the baby is asleep at last. The dishes are soaking, and she is sitting in the dark living room." },
                  {
                    note: "Wednesday night: work has followed you home and is due tonight. She asks if you can sit down for a while. If you do, you will owe 1 more.",
                  },
                  { note: "Taking half a day off to go with her leaves 1 more job owed.", opts: [{ label: "Go with her" }] },
                ],
              },
            ],
            badges: {
              1: { text: "When she was low, you went to the doctor with her" },
              2: { text: "She is humming again" },
              3: { name: "She Did Not Bend Down", text: "You kept nearly every heavy job away from her" },
            },
          },
        },
      ],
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
    toddler: {
      life: {
        recall: [
          {
            text: "On those nights before the first month was out, you could change a nappy with your eyes shut. Now you start, and the customer runs away.",
          },
          { text: "The half a song {mate:he|she|} used to hum is the whole family’s lullaby now." },
          { text: "In the first month there was a time you two could not go on. So this time you asked early." },
        ],
      },
      title: "First Birthday",
      who: "You are thirty-four",
      intro: "The baby is one, and walks along the sofa but will not let go of it. You have a job too, {mate:Dad|Mum|} leaves in the morning and is back in the evening, and {side:his parents have|her parents have} moved in to look after the baby. More people, more hands, and more opinions.",
      fact: {
        text: "Healthy children start walking on their own at very different ages. Some do it at just over eight months, some at over seventeen, and neither is out of the ordinary.",
        sources: [{ name: "World Health Organization, motor development study, 2006" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { kid: "Baby", nai: "Grandma", ye: "Grandpa", ta: "{mate:Dad|Mum|}", work: "Work", rest: "Rest" },
      people: {
        kid: {
          name: "Baby",
          far: "The baby fell over and held out both arms, to Grandma.",
          ask: ["The baby holds the sofa with one hand and reaches for you with the other.", "The baby pushes a biscuit into your mouth.", "The baby hangs on to your leg and will not let you walk away.", "The baby points at the lamp and waits for you to say the word.", "The baby climbs on to your lap with a book, upside down."],
          say: ["You finished work and came over. {baby:He|She} looked at you once and went back to Grandma.", "{baby:He|She} called out. Perhaps it was for you, perhaps for the cat.", "When {baby:he|she} hears your footsteps, {baby:he|she} crawls towards you."],
        },
        nai: {
          name: "Grandma",
          far: "Grandma has got the baby to sleep and sits by the cot alone.",
          ask: ["“Such cold hands. One more layer.”", "Grandma picks bricks up off the floor, one hand on her back.", "“Half a bowl today. The egg yolk came back up.”", "“That book of yours, what does it actually say?”", "Grandma has been carrying the baby all morning."],
          say: ["“If you don’t like the way I do it, just say so,” she said.", "The lullaby she hums is older than the two of you together.", "“My back is much better,” she says. “You two get on with your work, and don’t worry.”"],
        },
        ye: {
          name: "Grandpa",
          far: "Grandpa is downstairs alone, pushing an empty pram around.",
          ask: ["Grandpa is on the floor, barking like a puppy.", "“I only gave one lick of the ice lolly. Just one.”", "Grandpa has wrapped every table corner in old towels."],
          say: ["The vegetable patch at home must be all weeds by now, he says.", "He is teaching the baby about cars. He got two of them wrong.", "He pushes the pram and tells the whole estate: walking, any day now."],
        },
        ta: {
          name: "{mate:Dad|Mum|}",
          far: "After work {mate:Dad|Mum|} sat in the car for twenty minutes before coming up.",
          ask: ["“Could you have a word with Grandma? About all the feeding.”", "{mate:He|She|} filmed the baby standing, and has shown you three times.", "“Tonight, just the two of us, once around the block?”"],
          say: ["{mate:He|She|} is caught in the middle and says nothing to either side.", "It is your turn to tell the story tonight, {mate:he|she|} says.", "{mate:He|She|} and Grandma made the baby’s dinner into a little bear."],
        },
      },
      me: {
        lost: "You were telling the baby a story, and fell asleep first",
        say: ["During work you watched the video of the baby standing up, three times.", "There is a tiny sock in your pocket.", "You dropped out of the meeting before it was over. Nobody said a word."],
      },
      meters: {
        miss: {
          name: "Times you were not there",
          good: "Time with the baby",
          ask: ["The baby is at the door, patting it.", "The baby has been holding up a book for quite a while.", "The baby will not sleep, and keeps looking at the door."],
          unit: "times",
          end: {
            title: "Not You",
            text: "You held out your arms. {baby:He|She} turned away and held on tight to Grandma’s neck. That evening you told the office that from now on you stop at half past five.",
          },
        },
        back: {
          name: "Grandma got no rest",
          good: "Rest for Grandma",
          ask: ["Grandma is frying with one hand and holding the baby back with one foot.", "“Let me, let me. You’ve been at work all day.” Grandma has a hand on her back.", "Grandma is on her third pain patch."],
          unit: "times",
          end: {
            title: "She Could Not Straighten Up",
            text: "Grandma bent down for the baby and could not straighten up again. Two weeks lying down, said the doctor. Even lying down she was saying that the milk is on the second shelf.",
          },
        },
        job: {
          name: "Work owed",
          good: "Work on time",
          ask: ["“You go and see to the baby. Can I have it first thing tomorrow?”", "The meeting is set for half past five.", "The email is marked in red."],
          unit: "jobs",
          end: {
            title: "A Different Post",
            text: "Your manager is moving you to something quieter for a while. You said all right. You shut the laptop and sat in the chair for a bit.",
          },
        },
        down: {
          name: "Worn out",
          unit: "weeks",
          end: {
            title: "A Cold for Three",
            text: "You, the baby and Grandma all came down with a fever together. {mate:He|She|} took a week off, and there was nothing in the house but porridge.",
          },
        },
      },
      help: { label: "Hire a helper for a day, so that the older ones can rest" },
      net: [
        { say: "Grandma got the baby to sleep with a very, very old song." },
        { say: "{mate:He|She|} bought Grandma a back support, and said it was a free one from work." },
        { say: "Grandpa crouches three steps away, clapping his hands. Come on, come on." },
      ],
      weeks: [
        {
          title: "One Step Short",
          text: "You wrote two full pages: when to sleep, when to eat. {side:Grandma|Granny} put on her glasses, read them, and said, I have raised one too, I know. The baby stood up alone and counted as far as five before sitting down. Nobody dares to go out, in case they miss it.",
          events: [
            {
              name: "One more layer",
              note: "Grandma says three layers. {mate:He|She|} says two will do. They are both looking at you.",
              opts: [{ label: "Do as Grandma says" }, { label: "Do as {mate:he|she|} says" }, { label: "Two layers on, and one in the bag" }],
            },
            {
              name: "The smell of the patch",
              note: "In the night you can smell a pain patch. Grandma sees you and takes her hand off her back.",
              opts: [{ label: "Take half a day off tomorrow, and make her lie down" }, { label: "Sit down and rub it for her" }, { label: "Say nothing" }],
            },
            {
              note: "Saturday afternoon: the first birthday. {side:Grandma|Granny} wants a big table and the old custom, where the baby picks one thing from a tray. {mate:Dad|Mum|} wants a cake, and only the family.",
              opts: [{ label: "The big table and the tray" }, { label: "Just a cake" }],
            },
          ],
        },
      ],
      done: {
        title: "Two Steps",
        text: "{baby:He|She} let go of the sofa, looked at you, took one step, then another, and sat down. At first there was no sound in the room. Then everybody shouted at once.",
      },
      moment: [
        { text: "The baby is holding on to the sofa and looking at you. One hand lets go." },
        {
          text: "The other hand lets go too.",
          label: "Crouch down and hold out your hands",
          yes: "A step. Another step. {baby:He|She} falls into your arms.",
          late: "Before you know it, {baby:he|she} has taken two steps. {mate:Dad|Mum|} filmed it, and you have watched it many times since.",
        },
        { text: "Not a sound in the room." },
        { text: "Then everybody shouts at once." },
      ],
      badges: [
        { name: "The Sound of Footsteps", text: "When {baby:he|she} looked for you, you were there" },
        { name: "Rubbing It Better", text: "You noticed Grandma’s back" },
        { name: "The One in the Bag", text: "You upset nobody" },
        { name: "Walking towards You", text: "The first two steps were for you" },
      ],
      variants: [
        {
          set: {
            intro: "The baby is one, and walks along the sofa but will not let go of it. You have a job too, {mate:Dad|Mum|} leaves in the morning and is back in the evening, and {side:his mother has|her mother has} moved in on her own to look after the baby. One more pair of hands, and one more opinion.",
            net: [
              { say: "Grandma got the baby to sleep with a very, very old song." },
              { say: "{mate:He|She|} bought Grandma a back support, and said it was a free one from work." },
              { say: "The baby copies Grandma and puts a hand on {baby:his|her} own back. Grandma laughs so hard she has to sit down on the floor." },
            ],
          },
        },
      ],
    },
    second: {
      life: {
        recall: [
          { text: "Your eldest took those first two steps towards you. Now {baby:he|she} can run ten laps around the cot." },
          { text: "The first time, the first month got the better of you. This time you can find the nappies with your eyes shut." },
        ],
      },
      title: "The Second One",
      who: "You are thirty-eight",
      intro: "There is a new one at home, two months old and very loud. Your eldest is five, and says the baby looks like a potato. This month you and {mate:Dad|Mum|} are both at home, one on maternity leave and one on paternity leave. Feeds and nappies still come by the clock, only now there are two people calling you at once.",
      fact: {
        text: "In the United States, about 85% of children living with two parents also live with a brother or sister. Whoever came first was an only child for a while.",
        sources: [{ name: "US Census Bureau, 2020" }],
      },
      slots: ["Mon eve", "Tue eve", "Wed eve", "Thu eve", "Fri eve", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { feed: "Feed", nappy: "Nappy", soothe: "Soothe", meal: "Cook", wash: "Wash", kid: "Eldest", ta: "{mate:Dad|Mum|}", rest: "Lie down" },
      care: {
        feed: {
          ask: ["The little one is smacking {two:his|her} lips, looking for milk.", "The little one is crying with hunger.", "The little one has {two:his|her} whole fist in {two:his|her} mouth."],
        },
        nappy: {
          ask: ["“{two:He|She} stinks!” Your eldest reports, holding {baby:his|her} nose.", "The little one’s nappy is full.", "Just changed, and wet again."],
        },
        soothe: {
          ask: ["Fed, changed, and still crying.", "The baby wakes the moment you put {two:him|her} down.", "Your eldest sings to the baby. The baby cries louder."],
        },
        meal: { ask: ["Time to cook. Your eldest is chewing {baby:his|her} fingers.", "The pot is still cold.", "“What’s for dinner? No carrots.”"] },
        wash: { ask: ["Not one clean bottle left.", "Two children’s worth of socks, and not one pair.", "A basin of little clothes is soaking."] },
      },
      people: {
        kid: {
          name: "Eldest",
          far: "Your eldest has moved {baby:his|her} little chair to the corner farthest from the cot.",
          ask: ["“I want to be held too.”", "Your eldest has climbed into the cot. “I’m a baby too.”", "“When can {two:he|she} play with me?”", "Your eldest has stuck a drawing on your back and is waiting for you to notice.", "“Listen to me first. I called first.”"],
          say: ["{baby:He|She} asks if the potato can be returned.", "{baby:He|She} picked out three old toys that the potato may borrow.", "{baby:He|She} tells the neighbours: this is my potato."],
        },
        ta: {
          name: "{mate:Dad|Mum|}",
          far: "{mate:Dad|Mum|} stands at the window with the little one, and has not spoken for a while.",
          ask: ["“When did we last eat sitting down?”", "A bottle in one hand, a small shoe in the other. {mate:He|She|} is looking for a third hand.", "“Your eldest asked me today if {baby:he|she} is the old one.”", "“Sit down. Drink something hot.”"],
          say: ["{mate:He|She|} fell asleep against the washing machine.", "{mate:He|She|} has one on each arm, and hair like a bird’s nest.", "Two more tired years, {mate:he|she|} says, and they will play with each other."],
        },
      },
      me: {
        lost: "You fell asleep, one child in your arms and one against you",
        say: ["You called the big one by the little one’s name, and the little one “kettle”.", "You have learned to rock the cot with your foot.", "Both of them slept at the same time for forty minutes. You sat there and did nothing at all."],
      },
      meters: {
        baby: {
          name: "Missed feeds and changes",
          good: "Feeds and nappies",
          unit: "times",
          end: {
            title: "Emergency at Night",
            text: "The little one would not feed and would hardly wake. The doctor kept {two:him|her} in for two days. {two:He|She} will be all right. Your eldest slipped {baby:his|her} own rabbit into the hospital bag.",
          },
        },
        mess: {
          name: "Cold pots and dirty washing",
          good: "Warm food, clean clothes",
          unit: "jobs",
          end: {
            title: "Three Days of Biscuits",
            text: "The teacher rang: your eldest has had biscuits for lunch three days running. {baby:He|She} thinks it is a fine arrangement. Grandma came that same night with her pots.",
          },
        },
        jealous: {
          name: "Your eldest called and nobody came",
          good: "Answering the elder one",
          ask: ["“I called you three times.”", "Your eldest will not put {baby:his|her} own shoes on. {baby:He|She} could yesterday.", "Your eldest knocked the tower down. Then again."],
          unit: "times",
          end: {
            title: "{baby:He|She} Has Packed",
            text: "Your eldest put on a rucksack and said {baby:he|she} was moving to the slide downstairs. You sat on the slide together until dark. Now someone comes in to help for three hours a day.",
          },
        },
        down: {
          name: "Worn out",
          unit: "weeks",
          end: {
            title: "Three in One Bed",
            text: "You have a fever. Your eldest laid a small blanket over you and handed you the potato’s dummy, because it works. Grandma came that same evening.",
          },
        },
      },
      night_name: "Who gets up at night this week?",
      nights: { me: { label: "I always do" }, turns: { label: "Take turns" }, ta: { label: "{mate:He|She|} gets up" } },
      help: { label: "Ask Grandma to stay for a day, to cook and wash" },
      net: [
        { say: "{mate:He|She|} and your eldest went cycling, just the two of them. No little ones allowed." },
        { say: "Your eldest stood on tiptoe and tucked you in with a tea towel." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in, his notebook full of birds, and asks if he may see how the baby’s hand takes hold of things.",
        bye: "“The bigger one kept looking to see if you were looking.”",
      },
      weeks: [
        {
          title: "Potato",
          text: "What {baby:he|she} had ordered, says your eldest, was a dog.",
          events: [
            {
              note: "Wednesday, after nursery: your eldest is a tree in the nursery play, one time only. It is also the little one’s worst hour. Staying in would make for a calmer afternoon.",
              opts: [{ label: "Go, and watch the tree from the front row" }, { label: "Stay home, and ask someone to film it" }],
            },
            {
              name: "Returns",
              note: "“{two:He|She}’s stayed long enough,” says your eldest. “Send {two:him|her} back.”",
              opts: [
                { label: "Say no returns today, and ask {baby:him|her} to pick socks for the potato" },
                { label: "Say: you are the big {baby:brother|sister}, be sensible" },
              ],
            },
          ],
        },
      ],
      done: {
        title: "Forty Minutes",
        text: "The little one has hold of a finger and will not let go. Your eldest does not dare to move. “Shh,” {baby:he|she} whispers. “{mate:Dad|Mum|}’s asleep.”",
      },
      moment: [
        { text: "Two in the afternoon. {mate:Dad|Mum|} is catching up on sleep in the next room. The little one is awake and not crying. Your eldest keeps watch by the bed, with one finger on loan to {two:him|her}." },
        { text: "Nobody is calling you." },
        {
          text: "Really nobody.",
          label: "Just sit",
          yes: "You sit and listen to the hum of the fridge.",
          late: "You are about to get up, but your eldest shakes {baby:his|her} head at you.",
        },
        { text: "A whole forty minutes." },
      ],
      badges: [
        { name: "Rocking with One Foot", text: "The little one hardly ever had to wait" },
        { name: "The Front Row", text: "You went to see the tree" },
        { name: "I Called First", text: "Every time your eldest called, you came" },
        { name: "No Returns", text: "“This is my potato,” {baby:he|she} told the neighbours" },
      ],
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
      phone: { far: { big: { name: "Your eldest" }, small: { name: "Your younger one" } } },
      life: {
        recall: [
          { text: "The child who once played a tree goes to work now. The photo of you in the front row is still under the glass on the desk." },
          { text: "At twenty-four you told Mum you missed home a little. Now it is your children who tell you they are fine." },
          {
            text: "In those weeks when two children called you at once, there was a time you could not go on. Now nobody calls, and you cannot sleep.",
          },
        ],
      },
      title: "The Empty Afternoon",
      who: "You are fifty-six",
      intro: "Your eldest has a job, and this autumn the younger one left for university. {mate:Dad|Mum|} has not retired yet; since last month you only work mornings. At three in the afternoon the house is very quiet, and even the fridge has stopped humming. For the first time there are three arrows on your medical report.",
      fact: {
        text: "About one person in six in the world is lonely. Seeing other people often is good for the body too.",
        sources: [{ name: "World Health Organization, 2025" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { home: "Chores", ask: "Answer the children", man: "{mate:Dad|Mum|}", friend: "Old classmate", self: "Get moving", rest: "Rest" },
      people: {
        man: {
          name: "{mate:Dad|Mum|}",
          far: "{mate:Dad|Mum|} is still on the phone.",
          ask: ["“Something happened at work today.”", "{mate:He|She|} is on the sofa, phone face down.", "“Shall we go for a walk?”", "“Where’s my blue shirt?”", "{mate:He|She|} is standing on the balcony with the light off.", "“Just the two of us. Shall we share a bowl of wonton noodles?”"],
          say: ["{mate:He|She|} came home late and went straight to sleep.", "{mate:He|She|} asked how your day was, and did not wait for the answer.", "{mate:He|She|} did the dishes, then sat down to listen to you."],
        },
        friend: {
          name: "Old classmate",
          far: "Your old classmate did not come.",
          ask: ["Your old classmate sends a voice message, fifty-eight seconds long. The first fifty are laughter.", "“I was just passing your place.” {me:He|She} lives across town.", "“Do you remember that song?”", "Your old classmate sends a photo from the market. What vegetable is this?", "“Got a minute? I just want to talk.”"],
          say: ["The last message is from New Year.", "{me:He|She} sent an old photo. You were both thin.", "“Wednesday, the usual place. Don’t be late.”"],
        },
      },
      me: {
        lost: "You sat on the sofa until dark",
        say: ["The washing machine stopped. You did not move.", "The days go by. You can’t say what is wrong.", "You hear yourself humming in the kitchen."],
      },
      meters: {
        empty: {
          name: "Feeling empty",
          unit: "weeks",
          end: {
            title: "The Lights Were Off",
            text: "{mate:He|She|} came home and found you sitting in the dark living room. {mate:He|She|} left the light off and sat down close to you. The next day you went to see a doctor together.",
          },
        },
        missed: {
          name: "Calls you missed",
          good: "Picking up the phone",
          ask: ["“How long do you boil an egg?” asks your eldest.", "“It’s snowing here. Look!”", "The younger one is on a video call, with the camera facing the ceiling.", "“Nothing. I’m just bored on the way home.”"],
          unit: "calls",
          end: {
            title: "Raw Eggs at the Door",
            text: "You had not picked up for days. Your eldest bought a ticket and stood at the door on Friday evening with a bag of raw eggs. “Good,” said the visitor. “Now you can teach me how to boil them.”",
          },
        },
        body: {
          name: "Own health ignored",
          good: "Looking after your health",
          ask: ["The medical report is still in the drawer, with its three arrows.", "You have to push your glasses up to read the label on the bottle.", "You joined the walking group downstairs. You have been once."],
          unit: "times",
          end: {
            title: "On the Stairs",
            text: "On the fourth floor your chest went tight, and you sat down on the steps. You came in time, said the doctor. From now on, the pills on time and a walk every day. {mate:He|She|} held your hand all the way home.",
          },
        },
        pile: {
          name: "Chores piled up",
          good: "A tidy home",
          ask: ["The washing machine beeps. There were three things in it.", "The breakfast bowls are still in the sink.", "There is dust on the floor again."],
          unit: "jobs",
          end: {
            title: "The House Stopped",
            text: "The fridge was empty and clothes were piled on the chairs. Neither of you blamed the other. At the weekend you cleared up together until midnight and ordered a clay pot of seafood congee.",
          },
        },
      },
      help: { label: "Ask {mate:him|her|} to take on 1 household job" },
      net: [
        { say: "Your classmate brought over a pot of soup. No cooking tonight." },
        { say: "Your old classmate taught {mate:him|her|} to play pool, and lost three games to {mate:him|her|}." },
        { say: "{mate:He|She|} did all the weekend dishes and told you to stay in your chair." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in, her hair down past her waist, one robe over another, and asks to borrow the small table to write something.",
        bye: "“Afternoons are long. That is when long things get written.”",
      },
      weeks: [
        {
          title: "Three in the Afternoon",
          text: "You have dusted the two children’s rooms, and then dusted them again. A message from your old classmate: “Home alone? Come out for a bit.”",
          events: [
            {
              note: "Tuesday afternoon: the one who laughed the most in your class is in hospital, and your old classmate wants to visit with you. {mate:He|She|} is bringing people from work home for dinner and is counting on you for two dishes.",
            },
            {
              note: "Thursday afternoon: the community choir has its first rehearsal and has kept you a place. {mate:He|She|} is off early for once, and would like to walk by the river with you.",
            },
            {
              name: "Dad got lost again",
              note: "Mum is on the phone. Dad went out for salt and was gone for two hours. She is eighty-two, and she is keeping her voice down.",
              opts: [
                { label: "Drive over tonight" },
                { label: "Talk to {mate:him|her|} about having them live here" },
                { label: "Say it is all right, and hang up for now" },
              ],
            },
          ],
        },
      ],
      done: {
        title: "Someone Is Waiting",
        text: "Wednesday afternoon. You lock the door and go down. At the corner your old classmate is sounding the horn, to the tune of that song. “Come on,” {me:he|she} says. “There’s a good breeze today.”",
      },
      moment: [
        { text: "Three o’clock on Wednesday. Down in the street somebody sounds a horn." },
        {
          text: "It is that song, with two wrong notes.",
          label: "Take the keys and lock the door",
          yes: "The key turns twice.",
          late: "The horn plays it again, louder. You laugh, and there are the keys.",
        },
        {
          text: "A breeze comes up the stairwell.",
          label: "Go down",
          yes: "You walk faster than usual.",
          late: "Somebody shouts your name from below, and the whole building hears it.",
        },
        { text: "The car door is open, and that song is on the radio too." },
      ],
      badges: [
        { name: "The Usual Place", text: "You and your old classmate see each other again" },
        { name: "By the Hospital Window", text: "The one who laughed most laughed again that day" },
        { name: "A Place Kept", text: "You went and sang" },
        { name: "Boiled Eggs", text: "You did not miss one call from the children" },
      ],
    },
    retired: {
      life: {
        recall: [
          { text: "You are still in the choir. You have moved up to the second row." },
          { text: "The year Grandma looked after the baby, you rubbed her back for her. Now you know where it hurts." },
          { text: "You hardly missed a nappy in those days. Now you lead someone who runs, and your hand is still steady." },
          {
            text: "One year the house was too quiet, and you learned to put all the lights on. Now somebody comes round and plays with the switches all afternoon.",
          },
        ],
      },
      title: "Lending a Hand",
      who: "You are sixty-six",
      intro: "You are retired, and it is just the two of you at home. Your blood pressure needs taking and your walks need walking. Your eldest is married with a child, and when things get too much, you are the one who gets the call. The little one is four, and is asking why. At home everybody goes by what the little one calls them: you are {me:Grandpa|Grandma}, your eldest is {baby:Dad|Mum}, and {baby:his wife is Mum|her husband is Dad}.",
      fact: {
        text: "In Europe, between a quarter and six in ten grandparents look after a grandchild, depending on the country. Grandmothers do it more often than grandfathers.",
        sources: [{ name: "Study of grandparents in Europe, 2023" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { law: "{baby:Mum|Dad}", pa: "{mate:Husband|Wife}", girl: "Eldest", kid: "Little one", self: "Mind myself", cook: "Cook", rest: "Rest" },
      people: {
        law: {
          name: "{baby:Mum|Dad}",
          far: "{baby:Mum|Dad} is working this weekend and will not be coming up.",
          ask: ["“Sit down, {me:Dad|Mum}. I’ll do the dishes.”", "{baby:Mum|Dad} stands at the door with a bag of fruit, taking a long time over {baby:her|his} shoes.", "“How do you pickle these? I’d like to learn.”", "{baby:She|He} wants to tell you something, and takes the rubbish out first."],
          say: ["{baby:She|He} sat on the very edge of the sofa.", "{baby:She|He} changed every bulb that had gone in your home.", "{baby:She|He} opened the fridge without asking, and asked if you wanted one too."],
        },
        pa: {
          name: "{mate:Husband|Wife}",
          far: "Your {mate:husband|wife|} is downstairs alone, watching others play chess.",
          ask: ["“Where are my reading glasses?” They are on {mate:his|her|} head.", "“Shall we go for a walk?”", "{mate:He|She} keeps counting those pills, and one is missing.", "{mate:He|She} is arguing with someone on television."],
          say: ["You only have eyes for that little one, {mate:he|she|} says.", "{mate:He|She|} filled your cup too.", "{mate:He|She|} bought two tickets to the seaside."],
        },
        girl: {
          name: "Eldest",
          far: "“{me:Dad|Mum}, I can manage,” says your eldest.",
          ask: ["“{me:Dad|Mum}, {gkid:he|she} has a temperature of 38. Is that bad?”", "“{me:Dad|Mum}, how do you make that braised pork?”", "Your eldest leans on the door frame, eyes closed.", "“Am I no good at this?”"],
          say: ["Children are not brought up like that any more, {baby:he|she} says.", "{baby:He|She} fell asleep on your sofa.", "“{me:Dad|Mum},” {baby:he|she} says, “how did you ever get through it?”"],
        },
        kid: {
          name: "Little one",
          far: "The little one hides behind {gkid:his|her} {baby:dad’s|mum’s} legs.",
          ask: ["“{me:Grandpa|Grandma}, up.”", "“What’s this bug called? Where’s its mum?”", "{gkid:He|She} has spilled the rice all over the floor and is walking on it.", "“{me:Grandpa|Grandma}, how many teeth have you got?”"],
          say: ["{gkid:He|She} wants {baby:Dad|Mum}, not you.", "{gkid:He|She} broke a biscuit and gave you half.", "{gkid:He|She} fell asleep, still holding your finger."],
        },
      },
      me: {
        lost: "You strained your back and lay two days with a heat plaster",
        say: ["Once you sit down, you need a hand to get up.", "You counted the steps up to the fourth floor.", "You did not skip one move of your morning exercises."],
      },
      meters: {
        body: {
          name: "Own health ignored",
          good: "Looking after your health",
          ask: ["You have not taken your blood pressure.", "Your knees say it will rain.", "Time for a walk.", "The check-up form is still under the cup."],
          unit: "times",
          end: {
            title: "Their Turn",
            text: "You felt dizzy, and sat down on the ground at the market. Your eldest came running with the little one. The three of you squeezed on to one hospital bed, and the little one blew on you to make it better.",
          },
        },
        meal: {
          name: "Meals not cooked",
          good: "Family meals",
          ask: ["The rice is not on yet.", "{mate:He|She} stands at the kitchen door with a bowl.", "Your eldest is bringing the little one to dinner tonight."],
          unit: "meals",
          end: {
            title: "A Cold Stove",
            text: "After three days of leftovers your {mate:husband|wife|} was doubled up with stomach ache. Your eldest says someone should come in to cook from now on.",
          },
        },
        down: {
          name: "Worn out",
          unit: "weeks",
          end: {
            title: "You Are Told to Stay at Home",
            text: "“{me:Dad|Mum},” {baby:he|she} says, “have a rest.” You sit at home and listen to the clock. At the weekend {baby:he|she} comes with the child and the shopping, to have a rest at your place.",
          },
        },
      },
      help: { label: "Send your {mate:husband|wife|} to fetch the little one, with two dishes on the way back" },
      net: [
        { say: "Your eldest is reading the little one a story. It is a book you used to read to {baby:him|her}." },
        { say: "Your {mate:husband|wife} went down on all fours to be a horse. Getting up took five minutes." },
        { say: "Your eldest bought you a pair of soft shoes, exactly the right size." },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in with a straw hat on his back. He is tired of walking and would like to see the flowers.",
        bye: "“Go slowly. There is something to see all along the road.”",
      },
      weeks: [
        {
          title: "After Work Ends",
          text: "Seven in the morning. You wake up and remember that there is no work today. The phone rings. It is your eldest, asking if you have any time this week.",
          events: [
            {
              note: "Thursday afternoon: nursery finishes early, and the little one’s {baby:dad|mum} cannot get away. Your {mate:husband|wife|} has asked you to go dancing.",
            },
            {
              name: "Bringing the fever down",
              note: "The little one has a fever, and your eldest has not slept for two nights. {baby:His|Her} way of bringing a fever down is not the way you did it.",
              opts: [{ label: "Do it {baby:his|her} way, and go and rinse the towels" }, { label: "Say “Listen to me”" }],
            },
            {
              note: "Saturday afternoon: your eldest is catching up on sleep. The little one’s fever is gone, and {gkid:he|she} wants to fold a paper lotus lantern with you, to float on the river at the Mid-Autumn Festival. You can hardly walk yourself.",
              opts: [{ label: "Fold the lantern with {gkid:him|her}" }, { label: "Rest for a while first" }],
            },
          ],
        },
      ],
      done: {
        title: "Two Tickets",
        text: "It is windy by the sea, and your {mate:husband|wife|} ties your scarf. The phone buzzes. A photo of the little one, with rice on {gkid:his|her} front teeth.",
      },
      moment: [
        { text: "The little one is asleep, holding on to one of your fingers." },
        {
          text: "The kettle is boiling in the kitchen.",
          label: "Ease your hand away",
          yes: "{gkid:He|She} holds on tighter.",
          late: "You do not move. Your {mate:husband|wife|} goes and turns it off.",
        },
        {
          text: "The phone rings twice, and stops.",
          label: "Try again",
          yes: "Never mind. {gkid:He|She} can borrow this hand for now.",
          late: "You have not moved at all. Your hand has gone a little numb. It feels good.",
        },
        { text: "Outside the window the sky slowly grows dark." },
      ],
      badges: [
        { name: "Normal Reading", text: "You did not forget yourself" },
        { name: "{baby:His|Her} Way", text: "You let {baby:him|her} decide" },
        { name: "Holding a Finger", text: "The little one fell asleep at your side" },
      ],
      variants: [{ set: {
        intro: "You are retired, and it is just the two of you at home. Your blood pressure needs taking and your walks need walking. Your eldest is married with a child, and when things get too much, you are the one who gets the call. The little one is four, and is asking why. {gsib:|His|Her} little {gsib:|brother|sister} is two, and is saying no. At home everybody goes by what the little one calls them: you are {me:Grandpa|Grandma}, your eldest is {baby:Dad|Mum}, and {baby:his wife is Mum|her husband is Dad}.",
        acts: {
          kidb: "{gsib:|Grandson|Granddaughter}",
        },
        people: {
          kidb: {
            name: "{gsib:|Grandson|Granddaughter}",
            far: "{gsib:|He|She} saw you and hid {gsib:|his|her} face.",
            ask: ["“No!” {gsib:|He|She} has both shoes on the wrong feet.", "{gsib:|He|She} holds up a sock. You are to put it on the bear.", "{gsib:|He|She} copies what {gsib:|his|her} big {gkid:brother|sister} says, and forgets the second half.", "{gsib:|He|She} stands at your feet with both arms up."],
            say: ["{gsib:|He|She} follows {gsib:|his|her} big {gkid:brother|sister} about and does not look at you.", "{gsib:|He|She} holds up a chewed apple. You are to have a bite too.", "{gsib:|He|She} can say two words together now. The first time, it was to call you."],
          },
        },
      } }],
    },
    couple: {
      phone: { far: { big: { name: "Your eldest" } } },
      life: {
        recall: [
          { text: "Your little blood pressure notebook is now in its ninth volume." },
          { text: "The little one who used to fall asleep holding your finger has bigger hands than you now." },
          { text: "At seventeen you put big letters on Grandma’s pill box. Now someone has put them on yours." },
        ],
      },
      title: "The Old Couple",
      who: "You are seventy-six",
      intro: "Last month you slipped in the bathroom. Your right arm is still in a sling, and you need an arm to walk. Your {mate:husband|wife|} is seventy-seven and has high blood pressure. You have a deal: you look after {mate:his|her|} pills, and {mate:he|she|} looks after your hand. The children are at their busiest and ring every few days. Your {gkid:grandson|granddaughter} is fourteen and often drops in after school, and on Sundays the whole family comes. At night there are only the two of you.",
      fact: {
        text: "In England about one person in three over sixty-five falls at least once a year, and one in two over eighty. There is no shame in a night light.",
        sources: [{ name: "UK government: falls, applying All Our Health" }],
      },
      slots: ["Mon p.m.", "Tue p.m.", "Wed p.m.", "Thu p.m.", "Fri p.m.", "Sat a.m.", "Sat p.m.", "Sun a.m.", "Sun p.m."],
      acts: { law: "{baby:Mum|Dad}", big: "{baby:Dad|Mum}",
        wife: "{mate:Husband|Wife}",
        kid: "{gkid:Grandson|Granddaughter}",
        cook: "Lend a hand cooking",
        self: "Pills and exercise",
        call: "Answer the children",
        rest: "Rest",
      },
      people: {
        law: {
          name: "{baby:Mum|Dad}",
          far: "{baby:Mum|Dad} waited in the car and did not come up.",
          ask: ["{baby:Mum|Dad} is on the bathroom floor, putting up a handrail for you.", "“{me:Dad|Mum}, are these taken before meals or after?”", "{baby:Mum|Dad} has made a pot of tea, and pours yours first."],
          say: ["{baby:She|He} said hello and went to take a call on the balcony.", "{baby:She|He} shook the handrail and said it would hold.", "{baby:She|He} remembers that you do not eat coriander."],
        },
        big: {
          name: "{baby:Dad|Mum}",
          far: "On the way out {baby:Dad|Mum} says next Sunday may not work.",
          ask: ["{baby:Dad|Mum} opens the fridge and takes out everything that is past its date, one by one.", "“Lift your hand. Let me see how far it goes.”", "{baby:Dad|Mum} sits down next to you. After a while: “I should have come last month.”", "“{me:Dad|Mum}, what would you like for lunch?”"],
          say: ["{baby:He|She} looked at the time three times.", "{baby:He|She} put a new non-slip mat in the bathroom.", "{baby:He|She} says it will be every Sunday from now on."],
        },
        wife: {
          name: "{mate:Husband|Wife}",
          far: "Your {mate:husband|wife|} sits by the window and does not call you. You could not get up anyway, {mate:he|she|} says.",
          ask: ["“Arm up. Let me do your buttons.”", "{mate:He|She|} has the pan on and asks you to lend a hand. The left one will do, {mate:he|she|} says.", "“Have you taken your pills? Don’t fib.”", "{mate:He|She|} held you up, and you held {mate:him|her|} up, all the way to the window.", "“On the radio, isn’t that the opera scene from that year?”"],
          say: ["“If I go down first,” {mate:he|she|} says, “what will you do?”", "{mate:He|She|} tied your shoelaces, in a knot that will not come undone.", "Your left hand is too slow with the chopsticks. {mate:He|She|} put some food in your bowl, and laughed."],
        },
        kid: {
          name: "{gkid:Grandson|Granddaughter}",
          far: "These days your {gkid:grandson|granddaughter} goes straight home after school.",
          ask: ["“{me:Grandpa|Grandma}, is there anything to eat? Anything.”", "{gkid:He|She} is doing homework at the dinner table. By now it is a tank.", "“Give me your phone. I’ll make the letters bigger.”", "“{me:Grandpa|Grandma}, what were you doing when you were fourteen?”", "{gkid:He|She} drops the school bag on the floor. “I’ll take you downstairs.”"],
          say: ["{gkid:He|She} asked if there was meat, and said no more.", "{gkid:He|She} took the rubbish down. Nobody had asked.", "“I’ll do the holding up from now on,” {gkid:he|she} says. “I’m strong.”"],
        },
      },
      me: {
        lost: "You could not get up until noon",
        say: ["You write with your left hand, like a child.", "You walked to the kitchen on your own, one hand on the wall.", "Your right hand can hold a cup today."],
      },
      meters: {
        meal: {
          name: "Makeshift meals",
          good: "Proper meals",
          ask: ["It is mealtime and the pot is cold.", "The rice is almost gone.", "Your {gkid:grandson|granddaughter} lifts the lid, looks in, and puts it back."],
          unit: "meals",
          end: {
            title: "An Empty Fridge",
            text: "Your {gkid:grandson|granddaughter} went home and reported one spring onion in the fridge. Your eldest came that same evening, took you both home, and fed you for a month.",
          },
        },
        body: {
          name: "Own health ignored",
          good: "Looking after your health",
          ask: ["Your morning pills are still on the table.", "You are supposed to lift the arm twenty times. You are on the seventh.", "You stand up, and it goes dark for a moment."],
          unit: "times",
          end: {
            title: "Back in Hospital",
            text: "Your blood pressure was too high. You sat down on the sofa and did not get up. You will recover. There are two beds in the room, and your {mate:husband|wife|} says the other one is taken.",
          },
        },
        slip: {
          name: "Nights alone in the dark",
          good: "A hand at night",
          unit: "times",
          end: {
            title: "Another Fall",
            text: "You did not want to wake {mate:him|her|}, and went to the toilet alone. {mate:He|She|} heard it and came running barefoot, and sat on the floor holding you until the ambulance came.",
          },
        },
        missed: {
          name: "Calls you missed",
          good: "Picking up the phone",
          ask: ["Your eldest is in a meeting, and has slipped into the corridor to ring you.", "The phone rang. With your left hand it took you three tries.", "“Nothing, just asking. How’s the hand?”"],
          unit: "calls",
          end: {
            title: "Knocking at Midnight",
            text: "Nobody answered the phone. Your eldest drove over in the middle of the night and stood at the door, knocking and calling. You were both asleep. Since the next day there has been a spare key with the neighbour.",
          },
        },
      },
      night_name: "You need to get up in the night",
      nights: {
        wife: { label: "Wake {mate:him|her|} to help you" },
        half: { label: "Put the small light on and go slowly" },
        none: { label: "Go in the dark, and let {mate:him|her|} sleep" },
      },
      help: { label: "Ring your eldest and have the children come in turns for two days; only once" },
      net: [
        { say: "{mate:He|She|} pushes your pills and a glass of water across the table, and watches until you swallow." },
        {
          say: "{mate:He|She|} is going through old photos with your {gkid:grandson|granddaughter}, and points at the one holding a baby. That is your {me:grandpa|grandma}.",
        },
        {
          say: "Your {gkid:grandson|granddaughter} was rubbing your {mate:husband’s|wife’s|} legs, counted to two hundred, and fell asleep. The {gkid:grandson|granddaughter}, that is.",
        },
      ],
      guest: {
        come: "Someone pushes the front door open and walks in, bald, a brush in his hand, and says he would like to draw your window.",
        bye: "“Seventy-six? I was past seventy myself before I could draw a little.”",
      },
      weeks: [
        {
          title: "A Night Light",
          text: "Your eldest calls to ask how things are, and a little later the younger one does too. Neither can get time off, so they send a night light with your {gkid:grandson|granddaughter}, who climbs on a stool and puts it up in the hallway for you.",
          events: [
            {
              name: "To say or not to say",
              note: "Last night you nearly slipped again. Your eldest happens to ring.",
              opts: [{ label: "Say it’s all fine" }, { label: "Tell the truth" }],
            },
            {
              name: "Washing your hair",
              note: "You cannot wash your hair with one hand. {mate:He|She|} has brought a stool and the water is just right. You are a little embarrassed.",
              opts: [{ label: "Bend your head and let {mate:him|her|} wash it" }, { label: "Say you can manage" }],
            },
            {
              note: "Saturday afternoon: your {gkid:grandson|granddaughter} wants to learn to wrap wontons, and the skins and the filling are ready. A few old friends of your {mate:husband’s|wife’s|} are waiting in the park and want you both to come.",
              opts: [{ label: "Wrap wontons" }, { label: "Go to the park" }],
            },
          ],
        },
      ],
      done: {
        title: "All the Lights Are On",
        text: "Some wontons are big and some are small, and the one your {gkid:grandson|granddaughter} wrapped looks like a shoe. It gets dark. {gkid:He|She} turns on the lights, one room after another. The one in the hallway, {gkid:he|she} says, stays on for you.",
      },
      moment: [
        { text: "It is dark. “I’ll do the lights,” says your {gkid:grandson|granddaughter}." },
        { text: "The light in the kitchen comes on." },
        { text: "The light in the living room comes on." },
        {
          text: "The hallway comes last. On tiptoe, {gkid:he|she} asks: “This one, off or on when you sleep?”",
          label: "Leave one on",
          yes: "“All right. One stays on.”",
          late: "Your {mate:husband|wife|} says to leave it on. You were thinking the same.",
        },
        { text: "In the hallway, one light is on." },
      ],
      badges: [
        { name: "The Call You Made", text: "You asked the children for help" },
        { name: "The Truth", text: "You did not say it was all fine" },
        { name: "The Hallway Light", text: "You never went in the dark at night" },
        { name: "A Laugh", text: "{mate:He|She|} put some food in your bowl" },
      ],
      variants: [{ set: {
        intro: "Last month you slipped in the bathroom. Your right arm is still in a sling, and you need an arm to walk. Your {mate:husband|wife|} is seventy-seven and has high blood pressure. You have a deal: you look after {mate:his|her|} pills, and {mate:he|she|} looks after your hand. The children are at their busiest and ring every few days. Your {gkid:grandson|granddaughter} is fourteen and often drops in after school, and on Sundays the whole family comes, with {gkid:his|her} little {gsib:|brother|sister}, who is twelve. At night there are only the two of you.",
        acts: {
          kidb: "{gsib:|Grandson|Granddaughter}",
        },
        people: {
          kidb: {
            name: "{gsib:|Grandson|Granddaughter}",
            far: "{gsib:|He|She} had a match this Sunday and did not come.",
            ask: ["“{me:Grandpa|Grandma}, were you a fast runner?”", "{gsib:|He|She} has lost the fight for the television and comes to you for justice.", "{gsib:|He|She} tries a few moves with your stick, then puts it back by your hand.", "“{gkid:He|She} won’t show me how to do this one.”"],
            say: ["{gsib:|He|She} looked at a phone the whole time.", "{gsib:|He|She} peeled an orange and gave you half.", "{gsib:|He|She} says: “I’m coming next Sunday too.”"],
          },
        },
      } }],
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
