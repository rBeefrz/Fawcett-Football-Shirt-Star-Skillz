"""Turn four-shade green building art into full-colour game sprites.

Reads art/incoming/tile-<name>.png and writes assets/buildings/<name>.png at game size.
Colours match src/palette.js.
"""
from collections import namedtuple
from pathlib import Path

from PIL import Image

PROJECT = Path(__file__).resolve().parent.parent
RAW_FOLDER = PROJECT / "art" / "incoming"
GAME_FOLDER = PROJECT / "assets" / "buildings"

BACKGROUND = "background"
SOURCE_SHADES = {
    "lightest": "#e0f8d0", "light": "#88c070", "dark": "#346856", "darkest": "#081820", BACKGROUND: "#ff00ff",
}

INK, PAPER, YELLOW, BLUE, RED = "#201828", "#f8f8f0", "#f8d030", "#3868d8", "#e03838"
PLASTER = {"lightest": PAPER, "light": "#f8f0d8", "dark": "#d8c8a8", "darkest": INK}
STONE = {"lightest": PAPER, "light": "#d8c8a8", "dark": "#a08870", "darkest": INK}
TEAL = {"lightest": PAPER, "light": "#58c0b0", "dark": "#288080", "darkest": INK}
BRICK_ROOF = {"lightest": "#f8b898", "light": "#e87858", "dark": "#c04838", "darkest": "#702028"}
SLATE_ROOF = {"lightest": "#c0c8e8", "light": "#8898d0", "dark": "#5868a0", "darkest": "#283060"}
BLUE_DOOR = {"lightest": "#c8f0f8", "light": YELLOW, "dark": BLUE, "darkest": INK}
RED_DOOR = {"lightest": "#c8f0f8", "light": YELLOW, "dark": RED, "darkest": INK}
SHIRT_WINDOW = {"lightest": "#c8f0f8", "light": RED, "dark": "#905030", "darkest": INK}
WINDOW_PANES = {"lightest": PAPER, "light": PAPER, "dark": "#3890e0", "darkest": "#78c8f8"}

BLANK_SIGN = {"lightest": PAPER, "light": PAPER, "dark": PAPER, "darkest": PAPER}

# Bounds are inclusive pixels in the game-sized image.
Region = namedtuple("Region", "left top right bottom ramp")
Building = namedtuple("Building", "size walls regions")

BUILDINGS = {
    "charity-shop-front": Building((96, 64), TEAL, [
        Region(0, 0, 95, 18, SLATE_ROOF),
        Region(17, 33, 40, 53, SHIRT_WINDOW),
        Region(47, 33, 61, 57, BLUE_DOOR),
        Region(16, 22, 78, 30, BLANK_SIGN),
    ]),
    "player-home": Building((80, 64), PLASTER, [
        Region(0, 0, 79, 32, BRICK_ROOF),
        Region(17, 37, 26, 45, WINDOW_PANES),
        Region(53, 37, 61, 45, WINDOW_PANES),
        Region(34, 36, 44, 50, RED_DOOR),
        Region(32, 51, 47, 55, STONE),
    ]),
}


def parse_colour(colour):
    return tuple(int(colour[start:start + 2], 16) for start in (1, 3, 5))


def nearest_shade(pixel):
    def distance(shade):
        return sum((one - other) ** 2 for one, other in zip(pixel, parse_colour(SOURCE_SHADES[shade])))
    return min(SOURCE_SHADES, key=distance)


def ramp_at(building, x, y):
    for region in building.regions:
        if region.left <= x <= region.right and region.top <= y <= region.bottom:
            return region.ramp
    return building.walls


def recolour(raw, building):
    width, height = building.size
    sprite = Image.new("RGBA", building.size, (0, 0, 0, 0))
    for y in range(height):
        for x in range(width):
            centre = (int((x + 0.5) * raw.width / width), int((y + 0.5) * raw.height / height))
            shade = nearest_shade(raw.getpixel(centre))
            if shade != BACKGROUND:
                sprite.putpixel((x, y), parse_colour(ramp_at(building, x, y)[shade]) + (255,))
    return sprite


def stand_on_bottom_edge(sprite):
    _, _, _, lowest = sprite.getbbox()
    grounded = Image.new("RGBA", sprite.size, (0, 0, 0, 0))
    grounded.paste(sprite, (0, sprite.height - lowest))
    return grounded


def main():
    GAME_FOLDER.mkdir(parents=True, exist_ok=True)
    for name, building in BUILDINGS.items():
        raw = Image.open(RAW_FOLDER / f"tile-{name}.png").convert("RGB")
        stand_on_bottom_edge(recolour(raw, building)).save(GAME_FOLDER / f"{name}.png")
        print(f"assets/buildings/{name}.png")


if __name__ == "__main__":
    main()
