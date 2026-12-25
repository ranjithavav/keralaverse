# KeralaVerse: HTML game plan

A 3D game set in a Kerala village that runs in the browser. Players drive an auto, run a chaya kada, meet friends and join festivals. It is hosted free on GitHub Pages, in English and Malayalam.

This plan adapts the *KeralaVerse Game Development Blueprint*, which was written for the Roblox platform, to HTML and JavaScript.

**Status:** phases 1 to 7 are built. You can play with friends in a private room, make an Onam pookalam against another team, choose how your character looks, walk around the village, finish missions for its ten people, work as an auto driver, run the chaya kada, and go inside any house and eat from the fridge, in English or Malayalam, on a phone or a computer.

> The screenshots below are concept images. They show where the game is heading, including parts that are not built yet.

## What it will look like

### 1. Home
Play, join friends or change your avatar. Jobs and events are shown below.

![Home screen over a view of the village](docs/screenshots/1-home.png)

### 2. Payyur village
Walk around the village, talk to people and pick up missions.

![Two players walking past the chaya kada, bus stop and paddy fields](docs/screenshots/2-village.png)

### 3. Auto driver
Pick up a passenger, follow the route and arrive in time.

![Driving an auto with a bus coming the other way](docs/screenshots/3-auto.png)

### 4. Chaya kada
Boil tea, pour it, add snacks and serve customers before they lose patience.

![Tea shop with two customers and their orders](docs/screenshots/4-chaya.png)

### 5. Onam
A seasonal event where teams make a pookalam.

![Four players around a pookalam](docs/screenshots/5-onam.png)

### 6. Phone, in the rain
The same game with touch controls. Rain comes and goes in the village.

![Phone view with buttons in the rain](docs/screenshots/6-mobile.png)

## Mobile support

Phones come first. Every phase must work on a phone before it counts as done.

- **Controls:** arrow buttons on the left move you, the right thumb turns the camera, and a big red round button does whatever is possible at that place (talk, sit, eat, pray, bathe). A smaller Jump button is beside it. Holding an arrow starts a run. Instructions show at the top on upright phones. Two fingers on the right side zoom.
- **Screen:** works upright and sideways, and keeps buttons clear of notches and rounded corners.
- **Speed:** the village is joined into a few large meshes, and phones get less paddy and lighter shadows. If the game still runs slowly, it lowers the resolution, then turns shadows off.
- **Browsers:** Chrome on Android, and Safari on iPhone with iOS 16.4 or later. The full screen button appears only where the browser allows it, which is not on iPhones.

## First release

One small, polished village, and nothing outside it.

| Part | What is included |
|---|---|
| Map | A loop of village roads with houses, a chaya kada, a school, a bus stop, paddy fields and coconut palms |
| Buildings | 14 traditional Kerala houses (tiled roof, carved gable, pillared veranda, tulsi plant), a school, 6 shops and 3 malls; only the chaya kada can be used at first |
| Jobs | Auto driver and chaya kada |
| Vehicles | Auto and bicycle; buses drive by themselves |
| People | 12 villagers |
| Missions | 12 short missions |
| Weather | Sun, rain, day and night |
| Language | English and Malayalam |
| Devices | Computer and phone |

**Later:** farming, fishing, driving the bus, buying a house, then Alappuzha, Kochi, Munnar and the coast. Each new region is a separate map that loads when you travel there.

## Coins and levels

The blueprint lists job rewards but no job lengths or prices, and it locks basic jobs until level 5. These starting values fix both. They are guesses to adjust after playtesting.

Every job pays about 50 coins a minute, so players choose the one they enjoy. In automated tests, the auto job paid 47 coins a minute and the chaya kada 47 to 60 for an average player.

| Job | Time | Pays | Opens at |
|---|---|---|---|
| Auto driver | About 30 seconds a trip | 13 to 27 by distance, half if late | Level 1 |
| Chaya kada | 3 min a shift | About 140 to 180, less if customers leave | Level 1 |
| Farming (later) | 3 min | 150 | Level 3 |
| Bus driver (later) | 5 min | 250 | Level 8 |

| Item | Price | Time to earn |
|---|---|---|
| Bicycle | 500 | 10 min |
| Motorcycle (later) | 2,500 | 50 min |
| Your own auto (later) | 6,000 | 2 hours |
| House (later) | 15,000 | 5 hours |

Players start with 200 coins. The auto used for the job is lent for free.

## What changes from the Roblox blueprint

GitHub Pages only serves files. It cannot run a game server or a database.

| Blueprint | HTML version | Limit |
|---|---|---|
| Roblox Studio and Luau | Three.js and JavaScript | We build the camera, controls and physics setup ourselves |
| DataStore saves | Saved in the browser, with export to a file | Stays on that device |
| Public servers | Private rooms with a code | About 8 players; some school or office networks will block it |
| Server checks on money and ownership | Not possible | Players can cheat in their own save, so there is no global leaderboard or trading |
| Roblox moderation | Private rooms, mute, and chat that can be turned off | No public chat. Messages are picked from a list; nobody can type their own. A name can be typed, but only 16 letters and spaces with at most 4 digits, and the host can remove anyone |
| Paid items | Left out | None |

An outside service such as Firebase or Supabase could add accounts and shared saves later. Secure money and large public worlds would need a real game server.

## Technology

- **Three.js** for 3D graphics.
- **Our own simple physics** for walking and driving, already built.
- **PeerJS** for multiplayer. It uses a free public service to introduce players to each other, then the game data goes between browsers.
- **Plain HTML, CSS and JavaScript**, with no build step. Three.js currently loads from the jsDelivr CDN, so the first visit needs internet access to it.
- **Models made from simple shapes in code**, as in the screenshots. Blender models can replace them later.

## Files

```
index.html            Home screen and game page
css/style.css
js/main.js            Starts the game and switches screens
js/engine/            Graphics, physics, camera, controls, sound, voices
js/world/             Village, houses inside and out, trees, weather, day and night
js/player/            Character, avatar, vehicles
js/game/              Jobs, missions, coins, levels, villagers
voice/                Recorded English and Malayalam voices, with their credit and licence
js/net/               Rooms and player syncing
js/storage.js         Save and load (export comes later)
js/game/autojob.js    Auto job, with its fares and times at the top
js/game/teashop.js    Chaya kada rules, with its prices and times at the top
js/game/missions.js   The villagers and missions, with their places and rewards
js/lang/en.js         All the English text
js/lang/ml.js         All the Malayalam text
lib/                  Any libraries or fonts we decide to host ourselves
```

All text lives in the two language files, so wording can be changed without touching the rest of the code.

## Build order

Each phase ends with something you can play on GitHub Pages, and is tested on a real phone.

| Phase | What gets built | Done when |
|---|---|---|
| 1. Walk in the village (built) | Road, houses, palms, paddy fields, character, camera, keyboard and touch controls | You can explore the village on a computer and a phone |
| 2. Auto driver (built) | Driving, passengers, route, timer, coins, saving | You can finish trips, and your coins survive a reload |
| 3. Chaya kada (built) | Orders, making tea, serving, customer patience | You can run a full shift |
| 4. Living village (built) | Villagers, missions, levels, buses, weather, day and night, sound, spoken words | All missions can be finished |
| 5. Home, avatar and language (built) | Home screen, avatar choices, Malayalam | The whole game can be played in either language |
| 6. Friends (built) | Room codes, other players, picked or typed names, ready-made messages | Two people on different networks can play together (still to be tried on two real phones) |
| 7. Onam (built) | Pookalam contest, open all year, against the computer or friends | Two teams can finish a contest |
| Extras (built) | House insides with a fridge, recorded Malayalam voices, exit button that resets the game | Every house can be entered and left; a fluent speaker still needs to check the voices |
| Extras 2 (built) | Typed chat in green popups, names for invited friends, scores and levels, bus rides with five stops, 12 things to buy at the malls, an arrow to the next task, faster drawing and loading | Two players can chat, ride and see each other's scores (still to be tried on two real phones) |
| Extras 3 (built) | One shared auto in a room (the first person drives, two friends can ride and only get out), Alappuzha south of the village with a snake boat race (up to 8 friends in a room race each other) and fishing, two more villagers and missions | Three friends can share the auto, and both new missions can be finished (still to be tried on real phones) |
| Extras 4 (built) | Swimming, Thrissur Pooram, Guruvayoor Anakotta, Chavakkad Beach, an install button and Indian English voices | All the new missions can be finished |
| Extras 5 (built) | Going inside five temples to pray, Puthur Zoological Park with ten animals, three hotels serving rice, Athirappilly waterfall with swimming and bathing, sitting on chairs and benches, rounder people with faces, better elephants and fish | All 17 missions can be finished and the auto reaches every stop (still to be tried on real phones) |
| 8. More to do | Farming, houses to buy and decorate, then a second region | Decided after people have played phases 1 to 7 |

The first release is phases 1 to 5. Phases 1 and 2 matter most: if walking and driving feel good, the rest is worth building.

## Risks

- **Slow phones.** Palms and paddy are the heaviest parts. Draw them in groups, show fewer on phones and keep the village small.
- **Driving feel.** Autos are light and can tip over. Use simple arcade handling, not realistic physics.
- **Multiplayer.** The room's host runs the game, so the room closes if they leave. Direct connections can also reveal players' IP addresses to each other, so rooms are for people you know.
- **Culture and language.** Keep places of worship respectful. People can go inside to ring the bell, light lamps and pray, but there are no games, jobs, coins or scores there. The temples carry real names, chosen by the owner. They are simple buildings, not copies of the real ones, and someone who knows them should check their look and spelling. A fluent Malayalam speaker should check all Malayalam text, including the text in these screenshots.
- **Names.** Check that "Payyur" is fine to use if a real place has the same name. Avoid real bus company names and logos.

## Putting it on GitHub

1. Create a public repository and push this folder.
2. In the repository, open **Settings > Pages**.
3. Choose **Deploy from a branch**, then `main` and `/ (root)`.
4. The game appears at `https://<your-username>.github.io/<repository>/`, and each push updates it.
