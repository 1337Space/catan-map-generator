# Catan map generator

A random board generator for Catan, written in plain HTML, CSS and JavaScript.
Claude Code was used to generate this entire thing, mainly because I do not have the time, effort nor anything else to create this myself.

## Features

- **Base game boards**: 3–4 players (19 hexes, 18 number tokens, 9 harbors) and the 5–6 player extension (30 hexes, 28 tokens, 11 harbors).
- **Harbor layout switch**: base-game harbor positions, or random positions and types.
- **Seafarers** island maps on a hexagon-shaped sea frame like the rulebook (fixed sea hex at each side), with sea and gold field hexes:
  - New World (fully random islands)
  - Heading for New Shores (3 and 4 players)
  - The Four Islands (3 and 4 players)
  - The Fog Islands (3 and 4 players), with a diagonal band of fog hexes between two starting islands
  - Through the Desert (3 and 4 players), with the desert strip
  - The Wonders of Catan
- **Traders & Barbarians** boards:
  - The Fishermen of Catan (lake hex and fishing grounds)
  - The Caravans (oasis in the centre)
  - Barbarian Attack (castle, inner and outer rings)
  - Traders & Barbarians (castle, quarry and glassworks trade hexes)
- **Custom tile counts**: open *Tiles* to change how many of each hex to use, such as adding gold fields to New World. On Seafarers maps the rest of the map is sea, and you can pick a bigger map for more land.
- **Optional house rules** (checkboxes):
  - No two same resources touching
  - No two same numbers touching
  - No 6 & 8 touching (also stops 6–6 and 8–8)
  - No 2 & 12 touching (also stops 2–2 and 12–12)
  - No 6 or 8 on gold fields (Seafarers)
  - Desert in the centre (base boards)
  - Show or hide harbors
- **Scenario notes** with the victory points and setup reminders for each scenario.
- **Pip count per resource**, so you can see at a glance whether a board is lopsided.
- **Shareable links**: every board, including custom tile counts, is stored in the URL. Press *Copy link* and anyone who opens it sees the exact same board.
- Settings are remembered in your browser. Press <kbd>Space</kbd> to generate a new board.

The rules are enforced with a randomised backtracking search, so a board that satisfies every ticked rule is found almost instantly instead of by reshuffling thousands of times.

### How close are the scenarios to the printed maps?

The scenario presets use the tile counts, harbor counts and victory points from the rulebooks, but the island shapes are generated at random rather than copied from the printed maps. Number tokens are a balanced set sized to the number of producing hexes. The Forgotten Tribe, Cloth for Catan, The Pirate Islands and The Rivers of Catan are not included, because they depend on fixed maps and extra pieces.

## Run it locally

Just open `index.html` in a browser. If you prefer a local server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Customising

- Tile colours and names are in the `TYPES` object at the top of `app.js`.
- Scenarios (tile counts, harbors, notes) are in the `SCENARIOS` list. Add a new entry to add a scenario.
- New house rules go in `generate()`: tile rules in `tileOk`, number rules in `numOk`.

## Disclaimer

Fan-made tool. Catan is a trademark of Catan GmbH; this project is not affiliated with or endorsed by them.
