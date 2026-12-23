# Inkrail

A railway-building board game on a hex board, for 2 to 4 players on one screen. Any seat can be a bot.

## Start

There is nothing to install or build.

```sh
git clone https://github.com/JoelNiemela/rail.git
cd rail
```

Then open `index.html` in a browser. To use a local web server instead:

```sh
python3 -m http.server 8000
```

and go to <http://localhost:8000>.

The game saves itself in your browser. The page loads its fonts from Google Fonts, and uses your system font when offline.

## Play

Open **New game** in the side panel, choose who plays each colour, and pick one:

- **Start on this map** or **Start on a random map**: Inkrail's own rules. Roll two dice, use one to draw track and the other to drive, and deliver orders for coins.
- **TESTING: Rail**: the western USA map with the original Rail / Dampfross rules. Build a network, then race trains between cities.

**How to play** in the side panel has the full rules for the current game.

The other tabs:

- **Test tools**: undo, fixed dice, free drawing, rule numbers and a bot simulator.
- **Map editor**: draw or generate your own maps.

## Tests

These need [Node.js](https://nodejs.org), with no packages.

```sh
node engine.test.js    # Inkrail rules and bot games
node rail.test.js      # original Rail rules and bot games
```

Each takes well under a minute. Add `2`, `3` or `4` to run only the bot games with that many players, or `rules` after `rail.test.js` to skip the bot games.

## Files

| File | What it does |
|---|---|
| `engine.js` | Inkrail rules, maps, bots and presets |
| `rail.js` | Original Rail rules and their bots |
| `board.js` | Draws the board |
| `app.js` | Interface, test tools and map editor |

## Credits

Railway Rivals, also published as Dampfross and Rail, was designed by David Watts. The Rail preset is for testing and is not affiliated with or endorsed by its designer or publishers.
