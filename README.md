# Inkrail

A railway-building board game on a hex board, for 2 to 6 players or more (up to 30, bots included), on one screen or online from separate devices. Any seat can be a bot, of five kinds. There is also a single-player mode. It plays by the rules of Rail, also known as Dampfross and Railway Rivals: build a network, then race trains between cities.

## Start

There is nothing to install or build.

```sh
git clone https://github.com/JoelNiemela/rail.git
cd rail
```

Then open `index.html` in a browser. That is enough to play on one screen.

To play online, or to use a local web server, start the game's own server. It needs [Node.js](https://nodejs.org) and no packages:

```sh
node server.js
```

and go to <http://localhost:8000>. For another port, run `node server.js 8080`.

The game saves itself in your browser. The page loads its fonts from Google Fonts, and uses your system font when offline.

## Play

The game opens on the western USA map. To change players or map, open **New game** in the side panel, choose who plays each colour, pick a **Map**, and press **Start new game**. **Choose on the world map** opens the map picker: click a continent, a country and a region to zoom in (or scroll, or use the list beside it), tick the styles of map you want to see (official, fan-made, generated and so on), pick a variant where a place has several maps, and press **Use this map**. The plain list has:

- maps read off the published boards and map sheets: Western USA, South Sweden, France and Benelux, Germany (these four are the boards of Alga's Rail), Austria, Bavaria, Central Scotland, Czech Republic, Eastern USA, European Russia, France (sheet FR), Ireland, Kentucky and Tennessee, Lake District, London and Liverpool, New England, Northern Italy, Sardinia, Scotland, Southern England (1979, an earlier edition of London and Liverpool), Southern Italy, South Germany, South Scotland, South Sweden (cards), South Wales Coalfield (East), Switzerland, Washington and Yorkshire;
- fan-made maps, converted from their designers' sheets and shown with the designer's credit: Afghani-Paki-Stan, Africa, Belarus, Cambodia, Canterbury, Central Asia (Whyte), East Africa (Whyte), Kyushu, Middle Earth, New South Wales, Nigeria (Whyte), Nile Delta, Otago and Southland, Poland, Queensland, South Africa (sheets A and B), South-East Australia, Sri Lanka, Thailand, Tokyo and the Kanto Plain, Victoria and Western Australia;
- maps computed from real geographical data: Stockholm, Large Stockholm (nearly every metro, commuter and local railway station; zoom in to read it), Greater Stockholm (from Uppsala to Nynäshamn, with distances stretched in the centre and shortened outside it; best with three or four players), Great Britain, a set of whole countries and larger areas made by one generator (Sweden (small) and the United States, each with its two halves on one board, the whole Earth (131 cities on 102 by 49 hexes, a long game, best with four or more), Earth (huge) (the largest: 399 cities on 205 by 102 hexes, with ferries that leave one side of the board and come in on the other; a very long game, best with four or more), Earth (small) for a shorter one, Africa as a continent, Africa (large) with 128 cities on 53 by 67 hexes (a long game, best with four or more; the Dar es Salaam to Mahajanga ferry is worth having early), Asia, Asia (large) with 128 cities on 67 by 58 hexes (a long game, best with three or four players), Australia, the Balkans, Brazil, the British Isles, Canada, China and Taiwan, Europe, Europe (large) with 120 cities on 51 by 53 hexes (a long game), Italy, Japan and Korea, Mexico and the Caribbean, the Middle East, New Zealand, North America, North America (large) with 121 cities on 61 by 65 hexes (a long game), Oceania, Russia, South America, South America (large) with 123 cities on 48 by 78 hexes (a long game), South Asia, South-East Asia, Southern Africa, West Africa and Western Europe; best with three or four players, Sweden (small) with four), five maps designed one by one, and Sweden, which is the official South Sweden sheet, unchanged, with Northern Sweden joined on top of it (61 cities on 31 by 93 hexes; best with players starting in both halves). Sweden (straightened) has the same official sheet in the south and the north drawn anew in the same direction and scale, so that north is up all the way, with eleven more towns (72 cities on 44 by 111 hexes; a long game). The set and the five were each accepted by three independent reviews. The five are Benelux (a dense sheet with paired towns), Central Japan (Okayama to Sendai; north leans right), Nordic Countries (Finland lies behind two ferries; for a more open game, agree on one Finland crossing per player), Northern Sweden (the companion to South Sweden; the board is turned so that up is about 25 degrees east of north) and Spain and Portugal;
- maps in progress, marked WIP: drafts to try out, which change without notice and have not passed review;
- a random map, the size of the western USA map;
- any maps you saved in the Map editor.

South Sweden (cards), which is the designer's own later sheet, and Scotland name their stations by playing cards instead of dice numbers, and Large Stockholm by plain numbers. Any map with more than 36 cities can do that: boards may be up to 250 by 250 hexes, with as many cities as fit.

### Passengers (prototype)

**Passengers**, under **New game**, is a game about money for 2 or more people or bots at one screen (not online yet). It is separate from the usual game and uses the same maps. You build lines, set fares and live off the people who travel. The most coins, less debt, after the last round wins.

- People choose the trip that **feels** shortest. Detours, stops on the way, a change of company, crowded trains and high fares make it feel longer; faster trains and a line's age make it feel shorter. So a direct line can win a busy pair of cities from a rival whose trains stop on the way.
- A few players may have lines side by side on one stretch: the square root of the number of players, rounded up. Who meets or follows a rival's track pays them for it. Full lines can be doubled.
- Each round some cities boom, most often badly served ones, so there is something to build all game. **New game** suggests how many players a map has room for.
- Before the first round everybody builds in three short laps, in order, backwards, and in order again, so that nobody is crowded out before their first turn. Income comes once a round, to all at once.

The rules and the bot are in `trade.js`, with all the numbers to tune in `TUNE` at the top; the panel is in `trade-ui.js`. `node trade.test.js` checks the rules and plays a game on every map; `node trade.test.js play 0/3` plays a third of them.

Under **New game** you also choose the **Rules**: the Schmidt rulebook of 1984, which Alga's Rail was made from, the same rulebook's basic game, or the Laurin rulebook of 1993. In the basic game station numbers can come up again, and the first to 250 coins wins (225 with four players, 200 with five or six, and more on maps with over 36 cities); the others play a fixed number of races and use each number once. The rulebooks are for up to six players; you can seat up to 30, as many as the map has towns. On boards of 300 cities or more two dice are rolled for building and three for a train, there are more races, prizes are 40 and 20, a ferry costs 10, and up to 30 coins may be paid to one rival in a race. The basic game's balance rises with them. Maps can have ferries, special races to places off the map, lines that end one hex across a border, and small towns that share a station number; both rulebooks play them.

**Full screen**, beside the zoom buttons, gives the whole screen to the map, which helps on the larger boards; **Hide panel** folds the side panel down to the coins and the buttons for your turn, and the same button or Escape leaves. There, **Move map** lets you drag the map about (two fingers zoom), and Ctrl with the mouse wheel zooms.

When the game is over, **One More Turn** lets you keep playing just for fun.

**How to play** in the side panel has the full rules.

## Bots

Under **New game**, set the number of **Players**. Each gets a row of its own, where you choose a **Person**, a **Random bot** or one of five kinds of bot:

- **Planner** builds a straight main line, then short cuts between its cities.
- **Sprinter** races you to every city.
- **Homebody** settles one region, keeps a way out open and avoids fees.
- **Raider** pushes into the leader's region and takes the hubs and passes.
- **Scout** watches where the others are going, then picks its place.

Each has two openings, drawn by chance, and moods set off by what happens on the board. The log tells of a mood with the first track that shows it, never twice in the same words. A Random bot is one of the five, not one already at the table while others are free. The game says which one when it is over; until then its play and the log are your clues.

Bots use only what a player at the table can see. Their chance comes from the game's seed, so the same seed and the same moves give the same game. The simulator in **Test tools** plays the bots against each other on the current map and shows how often each one wins.

## Single player

Under **New game**, choose **Single player**, pick any map and press **Start single player**. There are no opponents, dice, money or races: you draw track, take it up again, and try to beat your best score.

The score is connectivity times thrift, out of 10000.

- **Connectivity** is the average over all trips between two cities. A trip counts 100% if your track goes the shortest way the map allows, 50% if it is twice as long, and 0 if the two are not joined.
- **Thrift** is 2 × par / (2 × par + your length): 100% with no track, 67% at par, 50% at twice par. Par is the shortest way to join every city by lines from city to city. A network that branches between cities can beat it.

Length is the usual cost of track: 1 on plains, 3 into or out of mountains, 5 from mountain to mountain, 2 more for a river and 4 for a broad one. A ferry counts as its price, usually 6, however far it sails. Trips are measured the same way. A network that joins every city with a few shortcuts beats both a bare tree and a dense web.

Compare scores only on the same map. Your best score on each map is kept in your browser with its network, and **Bring back my best** puts it back on the board.

In a game with others, **Networks** in the side panel shows the same counters for every player, by their own track and ferries, and in the row **Combined** for everybody's together, where two tracks side by side count twice. They are only for fun.

## Play online

Start the server as above, on a computer the other players can reach. It prints its addresses on your network. For players elsewhere, put it on a host or behind a tunnel, ideally one that adds HTTPS.

1. Open the game from the server. Under **New game**, set each colour to Person or to a bot, pick a map, and press **Host online game**. Each Person is a seat for one device, and you take the first.
2. Send the others the **Link to join**, or the five-letter room code for **Join an online game**. They choose a free colour.
3. Play as usual. The board waits for whoever's turn it is. Bots play on the server.

A reload keeps your seat. If you close the tab, open the link again in the same browser and press **Carry on as** your colour. The host can free the seat of someone who has gone for good, so another player can take it. Anyone with the link can watch.

The server holds the game and rolls the dice, so nobody can see a roll in advance. Undo takes back track built and ferries bought in the current turn only. Test tools are off in an online game. Games live in the server's memory: they end when it stops, and are dropped after a day without a move.

The other tabs:

- **Test tools**: undo, fixed dice, free drawing, rule numbers and a bot simulator.
- **Map editor**: draw or generate your own maps.

## Tests

This needs [Node.js](https://nodejs.org), with no packages.

```sh
node engine.test.js
node bots.test.js
node server.test.js
node think.test.js
```

The first takes under a minute. Add `rules` for only the rules, or `2`, `3` or `4` for only the bot games with that many players. `node engine.test.js maps 0/7` plays bot games on every map under both rulebooks; run parts `0/7` to `6/7` side by side. The second plays every bot under every rulebook with 2 to 6 players, and takes a few minutes: `node bots.test.js basics` and parts `0/4` to `3/4` take under a minute each. The third plays online games through the server on a spare port, in under a minute.

## Files

| File | What it does |
|---|---|
| `engine.js` | Rules and random maps |
| `bots.js` | The bots: how they choose a move |
| `think.js` | Lets the bots and the simulator run in a Web Worker beside the page; on the page itself where a browser has none |
| `bot-styles.js` | What sets the five apart: their habits and moods |
| `solo.js` | Single player: its rules and scoring |
| `maps.js` | Maps based on the published boards |
| `fan-maps.js` | Fan-made maps, each with its designer's credit and licence |
| `../rail-maps/rail-maps.js` | Optional and not in the repository: private maps in a folder beside this one, loaded if it exists and listed as "Private maps". The server hands it only to the computer it runs on |
| `real-maps.js` | Generated maps, computed from real geographical data |
| `REAL-MAPS.md` | Sources, rules and coordinates for those maps |
| `picker.js` | The map picker: the zooming world map |
| `atlas.js` | The places in the picker, and which map belongs to which place |
| `outline.js`, `regions.js` | Outlines of countries, and of states and provinces, for the picker, simplified from Natural Earth (public domain) |
| `board.js` | Draws the board |
| `app.js` | Interface, online play, test tools and map editor |
| `server.js` | Serves the game and holds online games |

## Adding a map

1. Put it in one of the map files as `Rail.PRESETS.push({ name, kind, credit, map })`. `kind` is `'fan'`, `'made'` (generated) or left out (official). The Map editor can export `map`.
2. In `atlas.js`, add one line under `MAPS`: `'Name of the map': 'place'`. If that place already has a map, both appear as its variants.
3. If the place is new, add a line under `PLACES`: its name, the place it lies in, and its country codes or a box in degrees, for example `norway: ['Norway', 'nordic', { iso: 'NOR' }]`.

A map with no line in `atlas.js` still appears, under "Not on the globe". `node engine.test.js rules` checks the list.

## Credits

Railway Rivals, also published as Dampfross and Rail, was designed by David Watts. The maps in `maps.js` are based on published maps for that game. They are for testing and are not affiliated with or endorsed by its designer or publishers.

The maps in `fan-maps.js` are by their named designers (B.R. Whyte, C.J. Reader, Bob Gingell and others); the credit printed on each sheet is shown in the game when the map is chosen. Afghani-Paki-Stan, Cambodia, Canterbury, Central Asia (Whyte), East Africa (Whyte), Kyushu, Middle Earth, New South Wales, Nigeria (Whyte), Nile Delta, Otago and Southland, Queensland, South Africa, South-East Australia, Sri Lanka, Thailand, Tokyo and the Kanto Plain, Victoria and Western Australia are published under the Creative Commons Attribution-ShareAlike 4.0 International licence, and their converted map data here is shared under the same licence. Belarus prints a copyright line and no licence. Africa (David Oya) and Poland (Eric Brosius), both in `maps.js`, state none.

The maps in `real-maps.js` use open data:

- Stockholm: Map data © OpenStreetMap contributors (ODbL, openstreetmap.org/copyright). Passengers: Region Stockholm, Fakta om SL och länet 2022. Terrain: Mapzen terrain tiles, with EU-DEM (Copernicus data and information funded by the European Union), ETOPO1 (US NOAA), GMTED2010 and SRTM (US Geological Survey).
- Great Britain: Made with Natural Earth. Towns and population: © GeoNames, geonames.org (CC BY 4.0). Terrain: Mapzen terrain tiles, with EU-DEM (Copernicus data and information funded by the European Union), ETOPO1 (US NOAA), GMTED2010 and SRTM (US Geological Survey).
- Large Stockholm, Greater Stockholm (warped): the same sources as Stockholm.
- Spain and Portugal: Made with Natural Earth; town data © GeoNames (CC BY 4.0); elevation: Mapzen terrain tiles (Copernicus EU-DEM, SRTM/USGS, ETOPO1/NOAA).
- Africa (continent), Africa (large), Asia, Asia (large), Australia, The Balkans, Brazil, British Isles, Canada, China and Taiwan, Earth, Earth (small), Earth (huge), Europe, Europe (large), Italy, Japan and Korea, Mexico and the Caribbean, Middle East, New Zealand, North America, North America (large), Oceania, Russia, South America, South America (large), South Asia, South-East Asia, Southern Africa, Sweden (small), United States, West Africa, Western Europe: Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL).
- Northern Sweden, and the northern half of Sweden: Made with Natural Earth; places © GeoNames (CC BY 4.0); terrain: Mapzen terrain tiles (EU-DEM/Copernicus, ETOPO1, GMTED2010, SRTM).
- Benelux: coast, lakes, rivers, borders © Natural Earth (public domain); towns © GeoNames (CC BY 4.0); Sambre, Ourthe, railways and fixed links © OpenStreetMap contributors (ODbL); relief from Mapzen/Tilezen terrain tiles.
- Central Japan: coast and lakes: Natural Earth; cities: GeoNames (CC BY 4.0); rivers, railways, ferries: © OpenStreetMap contributors (ODbL); river lengths: Wikidata; heights: Mapzen terrain tiles (ETOPO1, SRTM, GMTED2010).
- Nordic Countries: Natural Earth (public domain); GeoNames (CC BY 4.0); Mapzen terrain tiles (EU-DEM/Copernicus, ETOPO1, GMTED2010/SRTM).
