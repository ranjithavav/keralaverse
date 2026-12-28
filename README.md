# keralaverse
A 3D game set in a Kerala village that runs in the browser. Players drive an auto, run a chaya kada, meet friends and join festivals.

**Developed by Ranjith A V**

![Home screen over a view of the village](docs/screenshots/1-home.png)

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
