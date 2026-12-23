# Fawcett Football Shirt Star Skillz

A football shirt hunting game in the style of the original Game Boy monster-collecting RPGs.

## Play

    npm start

Then open http://localhost:8000. Needs Python 3 and a modern browser; there is nothing to install.

- **Arrow keys or WASD:** walk
- **Z, Space or Enter:** talk, rummage and choose
- **X or Escape:** open and close the Kit Bag

Progress is saved in your browser.

## Develop

`npm test` runs the tests (Node 22). Towns and dialogue live in `src/maps.js`, and shirts in
`src/shirts.js`. New shirt art goes in `art/incoming/`, then `python3 tools/cut_out_shirts.py` (needs Pillow)
makes the game version. `python3 tools/recolour_art.py` does the same for
buildings and portraits.
See [docs/DESIGN.md](docs/DESIGN.md) for the design and roadmap.
