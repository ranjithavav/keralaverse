const S = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export default {
  ui: {
    voices: 'Voices:', credit: 'Developed by Ranjith A V',
    intro: 'Meet the people of Payyur, help them with missions, drive the auto, serve tea and make an Onam pookalam.',
    play: 'Play', character: 'Your character', language: 'Language', menu: 'Menu', map: 'Map', game: 'KeralaVerse game',
    progress: 'Level {level}, {coins} coins, {done} of {all} missions done',
    soundOn: 'Sound on', soundOff: 'Sound off', full: 'Full screen', exitFull: 'Exit full screen', exit: 'Exit game', bye: 'See you soon!', exitAsk: 'Exit and start over?', exitNote: 'Your coins, level and missions will be cleared. This cannot be undone.', exitYes: 'Exit and reset', exitNo: 'Go back', wasReset: 'The game has been reset. You can close this page now.', again: 'Play again',
    coins: 'coins', level: 'Level', missions: 'Missions', levelLabel: 'Level and missions', kmh: 'km/h', jump: 'Jump', horn: 'Horn', metres: '{n} m', of: '{have} of {need}', seconds: '{n} s', nCoins: '{n} coins',
    keysWalk: 'WASD to walk, Shift to run, Space to jump, E to talk or drive, drag to look', keysDrive: 'WASD to drive, Space to brake, H for horn, E to get out',
    sit: 'Sit', stand: 'Stand up', talk: 'Talk', drive: 'Drive', tea: 'Make tea', out: 'Get out',
    noSave: 'This browser is blocking saves, so progress will be lost', levelUp: 'Level {level}. You get a bonus of {bonus} coins',
    stopMenu: 'Stop before you open the menu', stopMissions: 'Stop before you open the missions', stopOut: 'Stop before you get out', noRoom: 'There is no room to get out here', back: 'Back on the road',
    welcome: 'Welcome to Alappuzha! Race a boat or go fishing',
    found: 'Found: {place} ({n} of {all} places)', foundAll: 'You found every place in Payyur',
    install: 'Install app', installHow: 'Tap Share, then Add to Home Screen',
    inAnakotta: 'Welcome to Guruvayoor Anakotta! Feed and bathe the elephants', inChavakkad: 'Welcome to Chavakkad Beach! Go for a swim', inPooram: 'Welcome to Thrissur Pooram! Join the umbrella contest', inZoo: 'Welcome to Puthur Zoological Park! See the animals', inFalls: 'Welcome to Athirappilly Waterfalls! Swim in the pool or bathe under the falls', swim: 'You are swimming. Move to the edge to climb out',
    no3d: 'This browser cannot show 3D graphics. Try an up-to-date Chrome, Edge, Firefox or Safari.', graphics: 'The graphics stopped. Reload the page to continue.', crash: 'The game could not start. Reload the page to try again.',
    clock: ({ h, m, wet, night }) => `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}, ${wet ? 'rain' : night ? 'night' : 'clear'}`
  },
  look: {
    skin: 'Skin', hair: 'Hair', face: 'Face', clothes: 'Clothes', color: 'Colour', extra: 'Extras', done: 'Done', random: 'Surprise me', choice: '{what} {n}',
    hairs: { short: 'Short', long: 'Long', bun: 'Bun', none: 'None' },
    faces: { none: 'Plain', moustache: 'Moustache', beard: 'Beard' },
    outfits: { trousers: 'Trousers', mundu: 'Mundu', sari: 'Saree', skirt: 'Skirt' },
    extras: { none: 'None', glasses: 'Glasses', cap: 'Cap', thorthu: 'Thorthu' }
  },
  mission: {
    nextTask: 'Next task: talk to {name}',
    help: 'Help ({n} coins)', notNow: 'Not now', bye: 'Goodbye', close: 'Close', drop: 'Give up this mission', done: 'Done', ask: 'Ask {name}', level: 'Level {n}',
    next: 'Level {level}. {n} more coins earned for level {next}.', step: '{title}: {have} of {need}', back: 'Done. Go back to {name}', goBack: 'Go back to {name}', already: 'Done already. Talk to {name} again', slow: 'Too slow. Ask {name} to try again',
    reward: '{text} Here are {n} coins.', locked: '{text} Come back at level {n}. I will have a job for you.'
  },
  job: {
    pickup: 'Pick up {name} at {stop}', take: 'Take {name} to {stop}', getIn: 'Get back in the auto', board: '{name} is going to {stop}', late: 'Late', paid: '{name} paid {n} coins', paidTip: '{name} paid {n} coins, with a {tip} coin tip', paidLate: 'Late, so {name} paid half: {n} coins'
  },
  tea: {
    stop: 'Stop', boil: 'Boil', boiling: 'Boiling', left: '{n} of {all} left', chaya: 'Chaya', black: 'Black tea', fry: 'Fry snacks', frying: 'Frying', plate: 'Pazhampori {n}', keys: '1 to 4 for tea and snacks (hold 2 or 3 to pour), A, S or D to serve', tray: 'Tray',
    served: '{n} served', still: 'There is still tea in the pot', full: 'The tray is full. Tap a customer to serve', wait: 'Wait for the tea to boil', first: 'Boil the tea first', wants: '{name} wants {list}',
    perfect: 'Perfect glass', weak: 'A bit weak. Hold longer next time', over: 'Very full. Let go sooner next time', spilled: 'Spilled. Let go in the green', tired: '{name} got tired of waiting', paid: '{name} paid {n} coins', paidTip: '{name} paid {n} coins, {tip} of it a tip',
    tipBoiling: 'The tea is boiling', tipGreen: 'Let go in the green', tipServe: 'Tap {name} to serve', tipBoil: 'Tap Boil to make tea', tipTake: 'Tap Pazhampori to take one', tipFry: 'Tap Fry snacks', tipChaya: 'Hold Chaya to pour', tipBlack: 'Hold Black tea to pour', tipComing: 'A customer is coming',
    thanks: 'Thank you', slow: 'Too slow', serve: 'Serve {name}: {list}', bin: 'Throw away {item}', empty: 'Empty tray space',
    over_: 'Shift finished', earned: 'You earned {n} coins', best: 'You earned {n} coins, your best shift yet', again: 'Work again', leave: 'Leave the shop',
    sum: ({ served, lost, perfect }) => `${served} served, ${lost} left waiting, ${S(perfect, 'perfect glass', 'perfect glasses')}`
  },
  onam: {
    join: 'Make a pookalam', design: 'The design to copy', pick: 'Flowers', place: 'Place', go: 'Start now', starts: 'Starts in {n} s', you: 'You', computer: 'the computer', again: 'Play again', leave: 'Leave',
    teams: ['Payyur', 'Riverside'], score: '{team} {n}%', winner: '{team} wins!', draw: 'It is a draw!', prize: 'You get {n} coins. Happy Onam!', half: 'Finish half the design to get coins.',
    busy: 'A contest is going on. Join the next one', stopped: 'The contest has stopped', first: 'Copy the picture. Pick a flower, then tap the pookalam',
    flowers: { marigold: 'Marigold', mukkutti: 'Mukkutti (yellow)', chethi: 'Chethi (red)', thumba: 'Thumba (white)', kakka: 'Kakkapoovu (purple)', leaves: 'Green leaves' }
  },
  bus: {
    on: 'Get on the bus', off: 'Get off', next: 'Next stop: {stop}', here: 'Now at: {stop}', hint: 'Get off when the bus stops', keys: 'Drag to look around, E to get off when the bus stops'
  },
  ride: {
    in: 'Get in', got: '{name} got in', with: '{name} is driving', alone: 'Nobody is driving. Get out to take the wheel', hint: 'You can get out when the auto stops', taken: '{name} is already driving', full: 'The auto is full', keys: 'Drag to look around, E to get out when the auto stops'
  },
  water: {
    raceIn: 'Start boat race', fishIn: 'Go fishing', leave: 'Go back', race: 'Boat race', fish: 'Fishing', howRace: 'Tap Row when the white mark is in the green', howFish: 'Throw the line, then pull when a fish bites',
    begin: 'Start now', starts: 'Starts in {n} s', next: 'Next race starts in {n} s', invite: '{name} is starting a boat race in Alappuzha. Join at the pier!', busy: 'A race is on. Join the next one', stopped: 'The race has stopped', bot: 'Computer',
    row: 'Row', again: 'Race again', cast: 'Throw the line', waiting: 'Wait...', pull: 'Pull!', go: 'Go!', now: '{place}, {n} m to go', nth1: '1st', nth2: '2nd', nth3: '3rd', nth4: '4th', nth5: '5th', nth6: '6th', nth7: '7th', nth8: '8th', placeN: 'You came {place}',
    perfect: 'Perfect stroke!', good: 'Good stroke', off: 'Wait for the green', fast: 'Too fast. One tap each time',
    place1: 'You won the race!', place2: 'You came second!', place3: 'You came third', place0: 'Time is up', prize: 'You get {n} coins', slow: 'Tap in the green to go faster',
    watch: 'Watch the red float', bite: 'A bite! Pull now!', early: 'Too early. The fish swam away', lost: 'Too late. The fish got away', caught: 'You caught a {fish}! {n} coins', slipper: 'Oh no, an old slipper!',
    names: { mathi: 'sardine', chemmeen: 'prawn', karimeen: 'karimeen', slipper: 'slipper' }
  },
  ana: { take: 'Take palm leaves', taken: 'You have {n} bundles of leaves. Feed the elephants', feed: 'Feed the elephant', fed: 'Yum! {n} coins. {left} bundles left', wash: 'Bathe the elephant', washed: 'A happy, clean elephant! {n} coins' },
  pooram: {
    join: 'Join umbrella contest', fire: 'Light fireworks', lit: 'Look up at the sky!', title: 'Umbrella contest', how: 'Raise the same colour as the other side', score: 'Score {n}, round {round} of {all}', raise: 'Raise {colour}!', good: 'The crowd cheers!', bad: 'Wrong colour', late: 'Too slow',
    won: 'You won: {n} of {all}!', lost: '{n} of {all}', prize: 'You get {n} coins', more: 'You get {n} coins. Match {need} to win', colours: { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue' }
  },
  mall: {
    in: 'Go shopping', have: 'Your coins:', buy: '{n} coins', wear: 'Wear', off: 'Take off', leave: 'Leave the mall', pick: 'What would you like to buy?', bought: 'You bought: {item}. You are wearing it now.', short: 'You need {n} more coins', mine: 'From the malls',
    items: { hat: 'Straw hat', sunglasses: 'Sunglasses', chain: 'Gold chain', bag: 'School bag', headphones: 'Headphones', balloon: 'Balloon', scarf: 'Scarf', stars: 'Star glasses', crown: 'Crown', garland: 'Flower garland', umbrella: 'Umbrella', wings: 'Butterfly wings' }
  },
  friend: {
    joinPlay: 'Join and play', rename: 'Name', giveFor: 'New name for {name}', give: 'Give name', guest: 'Name for the friend you invite (optional)', named: 'You are now called {name}', write: 'Write a message', send: 'Send', me: 'You', plain: 'Use words in your message. Links are not allowed', lv: 'Lv {n}', score: 'Level {level}, score {n}', scores: 'Scores',
    open: 'Friends', title: 'Play with friends', you: 'Your name', another: 'Another name', own: 'Or type your own. Friends will see it, so a nickname is best.', save: 'Use this name', make: 'Make a room', or: 'Or join with a code', code: 'Room code', join: 'Join', close: 'Close', codeIs: 'Room code', share: 'Send invite', leave: 'Leave the room', remove: 'Remove', chat: 'Chat', chatLabel: 'Messages',
    care: 'Only share the code with people you know. Phones in a room connect directly, so their internet addresses can be visible to each other. Never send your phone number, address or passwords in a message.',
    name: '{colour} {animal}', invite: 'Join me in KeralaVerse. The room code is {code}', count: '{n} of {all} players', shut: 'Close to new people', unshut: 'Open to new people', mute: 'Turn messages off', unmute: 'Turn messages on',
    came: '{name} joined', went: '{name} left', wait: 'Wait a second before the next message',
    colours: ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Golden', 'Silver', 'Little'], animals: ['Elephant', 'Peacock', 'Tiger', 'Parrot', 'Squirrel', 'Kingfisher', 'Dolphin', 'Hornbill', 'Butterfly', 'Tortoise'],
    phrases: { hi: 'Hi!', come: 'Come here', follow: 'Follow me', wait: 'Wait for me', drive: "Let's drive", tea: "Let's have tea", pond: 'Meet at the pond', great: 'Well done!', thanks: 'Thank you', yes: 'Yes', no: 'No', bye: 'Bye!' },
    notes: {
      gave: 'Everyone sees the new name now', called: 'Your friend chose this name for you. You can change it, then press Join.',
      named: 'Your name is saved', badName: 'Use letters or numbers for your name',
      making: 'Making a room', joining: 'Looking for the room', ready: 'Your room is ready. Share the code, then press Play. The room closes if you leave the game.', joined: 'You are in. Press Play to meet your friends.', short: 'The code has 6 letters and numbers', copied: 'Invite link copied', noCopy: 'Could not copy. Tell your friends the code instead.', left: 'You left the room',
      nobody: 'No room has that code. Check it, and make sure your friend still has the game open.', network: 'Could not connect. Check your internet connection and try again.', slow: 'This is taking too long. One of the networks may be blocking the connection. Try another Wi-Fi or mobile data.', browser: 'This browser cannot play with friends. Try an up-to-date Chrome or Safari.',
      gone: 'The connection to the room was lost, or the room was closed', full: 'The room is full', shut: 'The room is closed to new people', version: 'You have different versions of the game. Reload the page on both phones.', removed: 'You were removed from the room'
    }
  },
  menu: { chaya: 'chaya', black: 'black tea', snack: 'pazhampori' },
  places: { 'Chaya kada': 'Chaya kada', 'Bus stop': 'Bus stop', 'Paddy fields': 'Paddy fields', 'Vegetable shop': 'Vegetable shop', 'Textile shop': 'Textile shop', Pond: 'Pond' },
  stops: { chaya: 'the chaya kada', bus: 'the bus stop', vegetable: 'the vegetable shop', textile: 'the textile shop', north: 'the north houses', pond: 'the pond', school: 'the school', paddy: 'the paddy fields', south: 'the south lane', east: 'the east houses', shops: 'the Greenstar shops', kaders: 'Kaders Mall', shoba: 'Shoba Mall', hilight: 'Hi Light Mall', alappuzha: 'Alappuzha', anakotta: 'Anakotta', chavakkad: 'Chavakkad Beach', pooram: 'Thrissur Pooram', zoo: 'Puthur zoo', falls: 'Athirappilly falls' },
  names: {
    raman: 'Raman', suresh: 'Suresh', gopi: 'Gopi', unni: 'Unni', kuttan: 'Kuttan', leela: 'Leela', sarasu: 'Sarasu', ammini: 'Ammini', vasu: 'Vasu', paru: 'Paru', thoma: 'Thoma', mariamma: 'Mariamma', appu: 'Appu', chandran: 'Chandran', krishnan: 'Krishnan', devaki: 'Devaki', bindu: 'Bindu',
    Anu: 'Anu', Joseph: 'Joseph', Fathima: 'Fathima', Biju: 'Biju', Meera: 'Meera', Rahul: 'Rahul', Lakshmi: 'Lakshmi', Hari: 'Hari'
  },
  chat: {
    raman: 'I have sold tea on this road for thirty years.', suresh: 'The bus goes round the village all day. Mind the road.', gopi: 'So many letters, and only two legs.', unni: 'Can you jump over the wall? I tried. You cannot.', kuttan: 'Good rain means good rice.',
    leela: 'Every child in Payyur comes to this school.', sarasu: 'Fresh tomatoes today, picked this morning.', ammini: 'Everyone wants new clothes before Onam.', vasu: 'Sit by the pond a while. It is good for you.', paru: 'I am eighty, and I still sweep my own yard.',
    thoma: 'When the boat songs start, my hands begin to row.', mariamma: 'The karimeen here is the best in Kerala.',
    appu: 'I can swim faster than a fish. Almost.', chandran: 'The sea gives us everything. We only have to wake up early.', krishnan: 'An elephant never forgets a friend.', devaki: 'My heart beats with the drums every Pooram.', bindu: 'The animals know my voice. The tiger knows my lunch time.'
  },
  story: {
    rush: { title: 'Morning rush', goal: 'Serve 5 customers at the chaya kada', ask: 'My hands are tired today. Could you serve 5 customers for me?', wait: 'The customers are waiting at the counter.', thanks: 'They all went away smiling. Thank you.' },
    trips: { title: 'Extra passengers', goal: 'Finish 2 auto trips', ask: 'The bus is full. Can you take 2 passengers in the auto?', wait: 'The yellow auto is yours to use.', thanks: 'Good driving. Nobody was left behind.' },
    letters: { title: 'Three letters', goal: 'Give letters to Paru, Leela and Vasu', ask: 'I still have letters for Paru, Leela and Vasu. Will you take them?', wait: 'Paru lives in the north, Leela is at the school and Vasu is by the pond.', got: 'A letter for me? Thank you for bringing it.', thanks: 'All three delivered. You should have my job.' },
    marbles: { title: 'Lost marbles', goal: 'Find 5 marbles', ask: 'I dropped 5 marbles near the south houses. Will you help me find them?', wait: 'They are shiny and blue.', thanks: 'My marbles! You found all of them!' },
    harvest: { title: 'Harvest help', goal: 'Collect 8 bundles of rice', ask: 'Rain is coming and my rice is cut. Can you bring in 8 bundles from the fields?', wait: 'The bundles are in the two fields behind me.', thanks: 'All dry and safe. Take this, you earned it.' },
    school: { title: 'Late for class', goal: 'Tell Unni that class has started', ask: 'Class has started, but Unni is not here. Please find him. He plays on the main road, south of the fields.', wait: 'Have you seen Unni yet?', got: 'Class already? Tell teacher I am coming!', thanks: 'He ran in just now. Thank you.' },
    lunch: { title: 'Fast vegetables', goal: 'Take the vegetables to Leela', ask: 'The school kitchen needs these vegetables in 25 seconds. Can you get them to Leela?', wait: 'Hurry, Leela is waiting at the school!', got: 'Just in time for lunch. Thank you!', thanks: 'You are faster than the bus.' },
    jasmine: { title: 'Jasmine for a wedding', goal: 'Pick 6 jasmine flowers', ask: 'I need 6 jasmine flowers for a wedding. They grow around here. Will you pick them?', wait: 'Look near the houses and the pond.', thanks: 'They smell lovely. The bride will be happy.' },
    tour: { title: 'See the village', goal: 'Find all 6 places in Payyur', ask: 'Have you seen all of Payyur? Find all 6 places, then come and tell me about them.', wait: 'The shops, the bus stop, the fields and this pond. Have you seen them all?', thanks: 'Now you know Payyur as well as I do.' },
    lamps: { title: 'Light the lamps', goal: 'Light 6 lamps along the road', ask: 'My knees hurt, and the lamps along the main road need lighting. Would you light all 6?', wait: 'The brass lamps stand beside the main road.', thanks: 'Look how the road shines. Bless you, child.' },
    race: { title: 'Boat race', goal: 'Come first or second in the boat race', ask: 'One of my rowers is away today. Will you row in the boat race and come first or second?', wait: 'The boat is waiting at the end of the left pier.', thanks: 'What a race! The whole shore was cheering.' },
    fish: { title: 'Fish for lunch', goal: 'Catch 3 fish', ask: 'Guests are coming for lunch. Can you catch 3 fish for me?', wait: 'The fish bite best at the end of the pier.', thanks: 'Fresh fish! Now I can make the curry.' },
    coconuts: { title: 'Floating coconuts', goal: 'Swim and collect 5 coconuts', ask: 'My 5 coconuts fell in the water and floated away. Can you swim out and get them?', wait: 'Just walk into the water and swim. They float near the piers.', thanks: 'You swim like a fish! Thank you.' },
    shells: { title: 'Sea shells', goal: 'Find 6 shells on the beach', ask: 'My daughter wants to make a necklace. Can you find 6 shells on the beach?', wait: 'Walk along the sand. The sea leaves shells everywhere.', thanks: 'So pretty! She will be very happy.' },
    feed: { title: 'Hungry elephants', goal: 'Feed the elephants 5 times at Anakotta', ask: 'The elephants are hungry. Can you take palm leaves and feed them 5 times?', wait: 'Take leaves from the green pile, then stand in front of an elephant.', thanks: 'Listen, they are thanking you too.' },
    kudam: { title: 'Umbrella contest', goal: 'Win the umbrella contest at the Pooram', ask: 'Our side needs quick hands for the umbrella contest. Will you join and match 7 colours?', wait: 'Watch the other side, and raise the same colour.', thanks: 'What a show! Our side has never looked so good.' },
    zoo: { title: 'A day at the zoo', goal: 'See all 10 animals at Puthur zoo', ask: 'Welcome to Puthur Zoological Park! Can you visit all our animals and tell me if they are well?', wait: 'Walk along the path and look into every pen. There are 10 of them.', thanks: 'All of them happy and healthy! Thank you, my friend.' }
  },
  zoo: {
    look: { deer: 'See the deer', peacock: 'See the peacock', monkey: 'See the monkeys', gaur: 'See the gaur', giraffe: 'See the giraffe', tiger: 'See the tiger', lion: 'See the lion', crocodile: 'See the crocodile', hippo: 'See the hippo', zebra: 'See the zebra' },
    facts: { deer: 'Spotted deer: the white spots help it hide among sunlit leaves.', peacock: 'Peacock: the national bird of India. He opens his tail to impress the peahen.', monkey: 'Lion-tailed macaque: lives only in the forests of the Western Ghats.', gaur: 'Indian gaur: the largest wild cattle in the world.', giraffe: 'Giraffe: the tallest animal on land. Its tongue is about half a metre long.', tiger: 'Tiger: the national animal of India. No two tigers have the same stripes.', lion: 'Lion: its roar can be heard about 8 km away.', crocodile: 'Crocodile: it can rest with its mouth open to stay cool.', hippo: 'Hippo: it spends most of the day in water to keep its skin cool.', zebra: 'Zebra: every zebra has its own pattern of stripes.' }
  },
  hotel: {
    in: 'Go inside hotel', sit: 'Sit and eat', title: 'Menu', pick: 'You have {n} coins. What would you like to eat?', close: 'Not now', done: 'That was a wonderful meal. Your tummy is full!',
    dishes: { curd: 'Curd rice', meals: 'Rice meals (oonu)', fish: 'Rice and fish curry', biryani: 'Chicken biryani' }
  },
  falls: { bathe: 'Bathe in the falls', fresh: 'Ah, so cool and fresh!' },
  temple: { in: 'Go inside temple', pray: 'Pray', bell: 'Ring the bell', light: 'Light a lamp', lit: 'All the lamps are lit. How beautiful!', done: 'You feel calm and happy. The priest gives you prasadam.' },
  home: {
    in: 'Go inside', out: 'Go outside', fridge: 'Open fridge', title: 'Fridge', choose: 'What would you like?', empty: 'You ate everything! It will be full again next time you visit.', close: 'Close the fridge',
    foods: { mango: 'Mango', banana: 'Banana', watermelon: 'Watermelon', laddu: 'Laddu', payasam: 'Payasam', sambharam: 'Sambharam (spiced buttermilk)' },
    after: { mango: 'What a sweet mango!', banana: 'That was a good banana!', watermelon: 'Cool and juicy!', laddu: 'So soft and sweet!', payasam: 'Tastes like Onam!', sambharam: 'Cool and spicy. Just right for a hot day!' }
  }
};
