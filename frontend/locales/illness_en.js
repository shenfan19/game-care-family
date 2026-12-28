/* Illness in the story levels, in English. Same structure as config/templates/illness.yaml, text only. */
(function (CY) {
  CY.i18n.levels('en', {
    unit: 'boxes',
    meter: 'Illness',
    list: {
      fever: {
        name: 'Fever', about: "The kind that starts after a cold, most often a virus, and goes by itself in three or four days. It runs higher in the evening and at night. What you can do is keep {he:him|her} comfortable, offer drinks and keep watch.",
        sign: '{name} is limp and answers only after you have called for a long time.',
        read: [{ label: 'Temperature', bands: [{ word: 'no fever' }, { word: 'a little warm' }, { word: 'high' }] }],
        needs: {
          temp: { name: 'Take the temperature', ask: ["{name}'s forehead is hot to the touch.", '{name} kicks the blanket off, then says it is cold.', '{name} is red in the face and does not want to talk.'] },
          drink: { name: 'Offer water', ask: ["{name}'s lips are dry and cracked.", '"I don\'t want water. It tastes of nothing."', 'The cup is still full. {name} has not touched it.'] },
          comfort: { name: 'Lie down together', ask: ['"Don\'t go."', '{name} dozes, wakes, and wants you there.', '"Tell me a story. A short one."'] },
        },
        end: { title: 'To the Hospital at Midnight', text: "{name} was hard to wake, so you picked {he:him|her} up and went. The doctor said you were right to come. A drip, and two days on the ward. The first thing {he:he|she} asked was whether there was school tomorrow." },
        signs: ["Hard to wake, or far more limp than usual", "Working hard to breathe, with the skin pulling in under the ribs", "No urine for eight hours or more and a very dry mouth", "A rash that does not fade when pressed"],
        sources: [{"name": "NHS: High temperature (fever) in children"}, {"name": "CDC: Signs and symptoms of flu"}],
      },
      diabetes: {
        name: 'Diabetes', about: 'Common in later life. Meals, movement and medicine on time all push the blood sugar up or down. It cannot be hurried; a look every day is enough.',
        sign: '{name} is always thirsty, gets up several times a night and has no energy.',
        read: [{ label: 'Blood sugar', bands: [{ word: 'fine' }, { word: 'on the high side' }, { word: 'too high' }] }],
        needs: {
          sugar: { name: 'Check the sugar', ask: ['{name} says the finger prick hurts. Can it wait today?', "Yesterday's box in {name}'s notebook is empty.", '{name} gets drowsy right after the meal.'] },
          pill: { name: 'Medicine together', ask: ['"I took it, didn\'t I? I did." It is still on the table.', '{name} picks up the pill box and puts it down again.', "{name} has not touched today's compartment."] },
        },
        end: { title: 'The Sugar Shot Up', text: '{name} could not stop drinking, and then the words came out wrong. The doctors kept {he:him|her} for a few days to bring the sugar down slowly. "From now on," {he:he|she} said, "I write in that notebook myself."' },
        signs: ["Very thirsty, passing a lot of urine, and more and more drained", "Confused, or drowsy all the time", "Low blood sugar, and still hard to wake after something sweet"],
        sources: [{"name": "NHS: Type 2 diabetes complications"}, {"name": "NHS: Low blood sugar"}],
      },
      asthma: {
        name: 'Asthma', about: 'Runs about like any other child. It gets tight at night, after hard running and when the season turns. The inhaler every day, and the one for emergencies always at hand.',
        sign: '{name} has to stop for breath twice in one sentence.',
        read: [{ label: 'Breathing', bands: [{ word: 'very hard' }, { word: 'a little tight' }, { word: 'easy' }] }],
        needs: {
          control: { name: 'Inhaler together', ask: ['{name} says there is no wheeze today, so no inhaler.', "{name} has not had today's puff yet.", 'The inhaler has rolled under the sofa.'] },
          breath: { name: 'Help sit up', ask: ['{name} is coughing, one after another.', '"My chest is tight."', '{name} sits up in bed, shoulders rising with every breath.'] },
        },
        end: { title: 'Out of Breath', text: 'The emergency inhaler had been used and {name} was still wheezing. You called an ambulance. In the hospital, behind the mask, {he:he|she} gave you a thumbs up.' },
        signs: ['Too breathless to finish a sentence', 'Lips turning blue', 'No better after the emergency inhaler', 'Breathing getting weaker, and drowsy'],
        sources: [{"name": "MedlinePlus: Signs of an asthma attack"}, {"name": "NHS: Asthma"}],
      },
      hypertension: {
        name: 'High blood pressure', about: 'You cannot feel it, so it is easy to forget. Less salt, some walking, medicine on time and a reading every day.',
        sign: '{name} has had a headache all day and things look blurred.',
        read: [{ label: 'Upper pressure', bands: [{ word: 'fine' }, { word: 'on the high side' }, { word: 'too high' }] }],
        needs: {
          check: { name: 'Take the pressure', ask: ['{name} says there is nothing wrong, so why measure.', 'The cuff hangs on the chair. {name} has not touched it today.', '{name} put a hand on the wall when getting up.'] },
          pill: { name: 'Medicine together', ask: ['"Nothing hurts. What do I need pills for?"', "{name} has not touched today's compartment.", '{name} is looking for the glasses to see which bottle it is.'] },
          calm: { name: 'Go for a walk', ask: ['{name} has sat all morning without moving.', '{name} is angry with somebody on television.', '"A walk downstairs? If you come, I will."'] },
        },
        end: { title: 'The Pressure Shot Up', text: '{name} said the headache was terrible and the chest felt tight. The doctor measured twice and kept {he:him|her} in. The card over the bed said: medicine on time.' },
        signs: ["Chest pain or shortness of breath", "Weakness on one side or slurred speech", "Sight suddenly blurred", "A reading above 180/120 and feeling unwell"],
        sources: [{"name": "American Heart Association: When to call 911 about high blood pressure"}],
      },
      arthritis: {
        name: 'Arthritis', about: 'Hands and knees are stiff in the morning and hurt more in the cold. Moving loosens them; resting too long stiffens them again.',
        sign: "{name}'s knee is red and hot and must not be touched.",
        read: [{ label: 'Pain', bands: [{ word: 'not much' }, { word: 'sore' }, { word: 'very sore' }] }],
        needs: {
          joint: { name: 'Warm compress', ask: ['{name} cannot open the jar.', '{name} sat rubbing both knees before getting out of bed.', '"The weather is turning. My knees know."'] },
          move: { name: 'Move together', ask: ['{name} sat for hours and winced on standing up.', '"If I keep still it doesn\'t hurt."', '{name} reached for the tea on the shelf and stopped halfway.'] },
        },
        end: { title: 'The Knee Swelled Up', text: "{name}'s knee was so swollen the trouser leg would not go over it, and then came a fever. The doctors wanted a few days to find out why. {he:He|She} told you to bring the stick: {he:he|she} meant to walk out." },
        signs: ["One joint suddenly red, hot and swollen", "Joint pain together with a fever", "Unable to stand after a fall"],
        sources: [{"name": "NHS: Joint pain"}],
      },
      heart: {
        name: 'Heart failure', about: 'The heart is not strong enough and water gathers in the body. A weight every morning, little salt, feet up.',
        sign: '{name} is breathless lying flat and needs three pillows.',
        read: [{ label: 'Weight', bands: [{ word: 'compare every day' }] }],
        needs: {
          weigh: { name: 'Step on the scale', ask: ['{name} says yesterday will do for today.', "{name}'s socks have left a deep mark.", "Today's line in the notebook is empty."] },
          pill: { name: 'Medicine together', ask: ['"They only make me run to the toilet. No more."', "{name} has not touched today's compartment.", '{name} counted the pills twice and got two answers.'] },
          breath: { name: 'Raise the pillows', ask: ['{name} walked to the kitchen and leaned on the door frame, panting.', '{name} sits on the edge of the bed at night and will not lie down.', '"Put something under my feet, would you?"'] },
        },
        end: { title: 'Water in the Legs', text: '{name} could not lie down for want of breath, and a finger left a dent in the leg. A few days in hospital to draw the water off. {he:He|She} asked for pickles, and you and the doctor shook your heads together.' },
        signs: ["Breathless when lying down, or waking up gasping", "More than one kilogram gained in a day, or two in a week", "Feet and legs swelling more and more", "Chest pain or fainting"],
        sources: [{"name": "NHS: Heart failure"}, {"name": "MedlinePlus: Heart failure: home monitoring"}, {"name": "MedlinePlus: Heart failure"}],
      },
      forgetful: {
        name: 'Failing memory', about: 'What was just said is gone. It is worse towards evening, and sometimes {he:he|she} wants to go home to a house that is no longer there. Do not argue. Stay close.',
        sign: '{name} suddenly knows nobody, a different person from this morning.',
        read: [{ label: 'Clear', bands: [{ word: 'confused' }, { word: 'a little muddled' }, { word: 'clear' }] }],
        needs: {
          settle: { name: 'Sit and talk', ask: ['"I have to go home. My mother is waiting with dinner."', '{name} is at the front door with shoes on.', '"Whose child are you?"'] },
          remind: { name: 'Remind to eat and drink', ask: ['The meal is on the table. {name} says it has been eaten.', 'The kettle has boiled, and {name} stands there wondering why.', '{name} put the keys in the fridge.'] },
        },
        end: { title: 'Gone for Half a Day', text: '{name} went out alone and was found after dark, cold and thirsty. The hospital kept {he:him|her} for observation. In {he:his|her} pocket was a sweet, saved for you.' },
        signs: ["Much more confused within hours or a day or two", "Hard to wake after a blow to the head", "Being sick after a blow to the head"],
        sources: [{"name": "NHS: Sudden confusion"}, {"name": "NHS: Head injury and concussion"}],
      },
      parkinson: {
        name: "Parkinson's", about: 'The hands shake and the first step is the hard one. It is hardest when the medicine wears off. Medicine on the dot, and no hurrying on the way.',
        sign: '{name} fell twice today and keeps choking on water.',
        read: [{ label: 'Moving', bands: [{ word: 'cannot start' }, { word: 'slow' }, { word: 'gets about' }] }],
        needs: {
          ontime: { name: 'Medicine on the dot', ask: ['The alarm rang. {name} cannot hold the pill for shaking.', "{name}'s steps are getting smaller and smaller.", '"Is it time?"'] },
          steady: { name: 'Walk arm in arm', ask: ['{name} stands at the threshold as if glued to it.', '{name} tried three times to get up from the sofa.', '"Count one, two, one for me and I can go."'] },
        },
        end: { title: 'A Fall on the Threshold', text: '{name} fell while turning round and the arm needed plaster. In the hospital {he:he|she} worried about one thing: the four o\'clock dose, and that the nurse should not be late.' },
        signs: ['A fall, above all with a blow to the head', 'Choking on food and drink, with a fever', 'Medicine suddenly stopped, and too stiff to move', 'Sudden confusion, or seeing things that are not there'],
        sources: [{"name": "NHS: Falls"}, {"name": "MedlinePlus: Levodopa and carbidopa"}, {"name": "MedlinePlus: Parkinson disease"}],
      },
      stroke: {
        name: 'After a stroke', about: 'The most dangerous days are over. Now it is slow practice: hands, walking, turning after a long lie, sitting upright to eat.',
        sign: '{name} chokes on every meal and has been listless for two days.',
        read: [{ label: 'Can do alone', bands: [{ word: 'needs help' }, { word: 'about half' }, { word: 'nearly all' }] }],
        needs: {
          rehab: { name: 'Practise together', ask: ['"No more practice. It makes no difference."', '{name} bends the fingers of one hand with the other, good one.', "{name} has done three of today's twenty."] },
          turn: { name: 'Change position', ask: ['{name} has slid to one side and cannot sit straight.', '{name} has sat the same way for hours.', '"Shift me a bit. I\'ve gone numb."'] },
          swallow: { name: 'Sit by at the meal', ask: ['{name} took a sip of soup and coughed for a long time.', 'The rice stays in {name}\'s mouth and does not go down.', '{name} wants to eat lying down. Sitting is tiring.'] },
        },
        end: { title: 'Back in Hospital', text: 'Something went down the wrong way into the lungs, then came a fever, and {name} was back on the same ward. The nurse knew {he:him|her}: "We kept your bed."' },
        signs: ['A drooping face, an arm that will not lift, slurred speech: call an ambulance at once', 'A fever or breathlessness after choking', 'One leg suddenly swollen and painful', 'A red patch of skin that does not fade when pressed'],
        sources: [{"name": "NHS: Symptoms of a stroke"}, {"name": "NHS: Swallowing problems"}, {"name": "NHS: Deep vein thrombosis"}, {"name": "NHS: Pressure ulcers"}],
      },
      covid: {
        name: 'COVID-19', about: 'Fever, cough and no strength in the first days. Most people recover at home. Around the second week keep a closer watch, all the more with somebody old.',
        sign: '{name} is breathless sitting still, and the number on the finger clip keeps falling.',
        read: [{ label: 'Oxygen', bands: [{ word: 'too low' }, { word: 'on the low side' }, { word: 'normal' }] }, { label: 'Temperature', bands: [{ word: 'no fever' }, { word: 'a little warm' }, { word: 'high' }] }],
        needs: {
          oxygen: { name: 'Finger clip', ask: ['{name} coughs for a long time behind the door.', '{name} says it is nothing, in a hoarse voice.', 'The clip is by the bed. {name} has not used it today.'] },
          drink: { name: 'Bring food and water', ask: ['"Nothing tastes of anything."', 'The porridge by the door is untouched. {name} left it.', "{name}'s lips are dry and cracked."] },
          comfort: { name: 'Keep company, masked', ask: ['"Don\'t come in. You\'ll catch it."', '{name} aches all over and cannot lie still.', '{name} knocks on the wall twice to ask if you are there.'] },
        },
        end: { title: 'On the Isolation Ward', text: '{name} could hardly breathe, and the ambulance took {he:him|her} to be given oxygen for a few days. Outside the window you held up a sheet of paper: dumplings when you are home. Inside, {he:he|she} nodded.' },
        signs: ['Breathless even at rest', 'Chest pain or pressure that does not go away', 'Sudden confusion, or hard to wake', 'Lips or nails turning grey or blue', 'Oxygen that stays low'],
        sources: [{"name": "WHO: COVID-19"}, {"name": "CDC: Symptoms of COVID-19"}, {"name": "FDA: Pulse oximeter basics"}],
      },
    },
  }, 'illness');
})(globalThis.CY = globalThis.CY || {});
