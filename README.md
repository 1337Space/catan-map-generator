# Catan map generator

A random board generator for Catan, written in plain HTML, CSS and JavaScript.
Claude Code was used to generate this entire thing, mainly because I do not have the time, effort nor anything else to create this myself.

## Features

- **Classic 3–4 player board**: 19 hexes (4 wood, 4 wool, 4 grain, 3 brick, 3 ore, 1 desert), the standard 18 number tokens and 9 harbors (four 3:1, one 2:1 of each resource).
- **5–6 player extension board**: 30 hexes (6 wood, 6 wool, 6 grain, 5 brick, 5 ore, 2 deserts), 28 number tokens and 11 harbors.
- **Optional house rules** (checkboxes):
  - No two same resources touching
  - No two same numbers touching
  - No 6 & 8 touching (also stops 6–6 and 8–8)
  - No 2 & 12 touching (also stops 2–2 and 12–12)
  - Desert in the centre (3–4 player board only)
  - Show or hide harbors
- **Pip count per resource**, so you can see at a glance whether a board is lopsided.
- **Shareable links**: every board has a seed in the URL (for example `#4-111001-k3j9x2`). Press *Copy link* and anyone who opens it sees the exact same board.
- Settings are remembered in your browser. Press <kbd>Space</kbd> to generate a new board.

The rules are enforced with a randomised backtracking search, so a board that satisfies every ticked rule is found almost instantly instead of by reshuffling thousands of times.

## Future Goals for the Generator

- Seafarers Support
  - With scenario support too
- Traders and Barbarians Support

## Run it locally

Just open `index.html` in a browser. If you prefer a local server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Customising

- Tile colours and names are in the `RES` object at the top of `app.js`.
- Tile, number and harbor counts for each board size are in `BOARDS`.
- New house rules go in `generate()`: resource rules in `resOk`, number rules in `numOk`.

## Disclaimer

Fan-made tool. Catan is a trademark of Catan GmbH; this project is not affiliated with or endorsed by them.
