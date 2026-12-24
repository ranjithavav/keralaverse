const S = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export default {
  ui: {
    intro: 'Meet the people of Payyur, help them with missions, drive the auto and serve tea.',
    play: 'Play', character: 'Your character', language: 'Language', menu: 'Menu', map: 'Map', game: 'KeralaVerse game',
    progress: 'Level {level}, {coins} coins, {done} of {all} missions done',
    soundOn: 'Sound on', soundOff: 'Sound off', full: 'Full screen', exitFull: 'Exit full screen',
    coins: 'coins', level: 'Level', missions: 'Missions', levelLabel: 'Level and missions', kmh: 'km/h', jump: 'Jump', horn: 'Horn', metres: '{n} m', of: '{have} of {need}', seconds: '{n} s', nCoins: '{n} coins',
    keysWalk: 'WASD to walk, Shift to run, Space to jump, E to talk or drive, drag to look', keysDrive: 'WASD to drive, Space to brake, H for horn, E to get out',
    talk: 'Talk', drive: 'Drive', tea: 'Make tea', out: 'Get out',
    noSave: 'This browser is blocking saves, so progress will be lost', levelUp: 'Level {level}. You get a bonus of {bonus} coins',
    stopMenu: 'Stop before you open the menu', stopMissions: 'Stop before you open the missions', stopOut: 'Stop before you get out', noRoom: 'There is no room to get out here', back: 'Back on the road',
    found: 'Found: {place} ({n} of {all} places)', foundAll: 'You found every place in Payyur',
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
  menu: { chaya: 'chaya', black: 'black tea', snack: 'pazhampori' },
  places: { 'Chaya kada': 'Chaya kada', 'Bus stop': 'Bus stop', 'Paddy fields': 'Paddy fields', 'Vegetable shop': 'Vegetable shop', 'Textile shop': 'Textile shop', Pond: 'Pond' },
  stops: { chaya: 'the chaya kada', bus: 'the bus stop', vegetable: 'the vegetable shop', textile: 'the textile shop', north: 'the north houses', pond: 'the pond', school: 'the school', paddy: 'the paddy fields', south: 'the south lane', east: 'the east houses' },
  names: {
    raman: 'Raman', suresh: 'Suresh', gopi: 'Gopi', unni: 'Unni', kuttan: 'Kuttan', leela: 'Leela', sarasu: 'Sarasu', ammini: 'Ammini', vasu: 'Vasu', paru: 'Paru',
    Anu: 'Anu', Joseph: 'Joseph', Fathima: 'Fathima', Biju: 'Biju', Meera: 'Meera', Rahul: 'Rahul', Lakshmi: 'Lakshmi', Hari: 'Hari'
  },
  chat: {
    raman: 'I have sold tea on this road for thirty years.', suresh: 'The bus goes round the village all day. Mind the road.', gopi: 'So many letters, and only two legs.', unni: 'Can you jump over the wall? I tried. You cannot.', kuttan: 'Good rain means good rice.',
    leela: 'Every child in Payyur comes to this school.', sarasu: 'Fresh tomatoes today, picked this morning.', ammini: 'Everyone wants new clothes before Onam.', vasu: 'Sit by the pond a while. It is good for you.', paru: 'I am eighty, and I still sweep my own yard.'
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
    lamps: { title: 'Light the lamps', goal: 'Light 6 lamps along the road', ask: 'My knees hurt, and the lamps along the main road need lighting. Would you light all 6?', wait: 'The brass lamps stand beside the main road.', thanks: 'Look how the road shines. Bless you, child.' }
  }
};
