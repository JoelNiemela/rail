# Inkrail

A railway-building board game on a hex board, for 2 to 4 players, on one screen or online from separate devices. Any seat can be a bot. It plays by the rules of Rail, also known as Dampfross and Railway Rivals: build a network, then race trains between cities.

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

The game opens on the western USA map. To change players or map, open **New game** in the side panel, choose who plays each colour, pick a **Map**, and press **Start new game**. The list has the western USA, South Sweden, France, Germany, Stockholm, Switzerland, Great Britain, a random map, and any maps you saved in the Map editor. Random maps are the size of the western USA map. South Sweden names its 45 stations by playing cards instead of dice numbers.

## Play online

Start the server as above, on a computer the other players can reach. It prints its addresses on your network. For players elsewhere, put it on a host or behind a tunnel, ideally one that adds HTTPS.

1. Open the game from the server. Under **New game**, set each colour to Person or Bot, pick a map, and press **Host online game**. Each Person is a seat for one device, and you take the first.
2. Send the others the **Link to join**, or the five-letter room code for **Join an online game**. They choose a free colour.
3. Play as usual. The board waits for whoever's turn it is. Bots play on the server.

A reload keeps your seat. If you close the tab, open the link again in the same browser and press **Carry on as** your colour. The host can free the seat of someone who has gone for good, so another player can take it. Anyone with the link can watch.

The server holds the game and rolls the dice, so nobody can see a roll in advance. Undo takes back track built in the current turn only. Test tools are off in an online game. Games live in the server's memory: they end when it stops, and are dropped after a day without a move.

When the game is over, **One More Turn** lets you keep playing just for fun.

**How to play** in the side panel has the full rules.

The other tabs:

- **Test tools**: undo, fixed dice, free drawing, rule numbers and a bot simulator.
- **Map editor**: draw or generate your own maps.

## Tests

This needs [Node.js](https://nodejs.org), with no packages.

```sh
node engine.test.js
node server.test.js
```

The first takes under a minute. Add `rules` for only the rules, or `2`, `3` or `4` for only the bot games with that many players. The second plays one online game through the server on a spare port, in a few seconds.

## Files

| File | What it does |
|---|---|
| `engine.js` | Rules, random maps and bots |
| `maps.js` | Maps based on the published boards |
| `real-maps.js` | Stockholm, Switzerland and Great Britain, computed from real geographical data |
| `REAL-MAPS.md` | Sources, rules and coordinates for those three |
| `board.js` | Draws the board |
| `app.js` | Interface, online play, test tools and map editor |
| `server.js` | Serves the game and holds online games |

## Credits

Railway Rivals, also published as Dampfross and Rail, was designed by David Watts. The maps in `maps.js` are based on published maps for that game. They are for testing and are not affiliated with or endorsed by its designer or publishers.

The maps in `real-maps.js` use open data:

- Stockholm: Map data © OpenStreetMap contributors (ODbL, openstreetmap.org/copyright). Passengers: Region Stockholm, Fakta om SL och länet 2022. Terrain: Mapzen terrain tiles, with EU-DEM (Copernicus data and information funded by the European Union), ETOPO1 (US NOAA), GMTED2010 and SRTM (US Geological Survey).
- Switzerland: Made with Natural Earth. Stations and passengers: Source: data.sbb.ch. Terrain: Mapzen terrain tiles, with EU-DEM (Copernicus data and information funded by the European Union), ETOPO1 (US NOAA), GMTED2010 and SRTM (US Geological Survey).
- Great Britain: Made with Natural Earth. Towns and population: © GeoNames, geonames.org (CC BY 4.0). Terrain: Mapzen terrain tiles, with EU-DEM (Copernicus data and information funded by the European Union), ETOPO1 (US NOAA), GMTED2010 and SRTM (US Geological Survey).
