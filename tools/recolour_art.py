"""Turn four-shade green art into full-colour game sprites.

Reads from art/incoming/ and writes to assets/ at game size.
Colours match src/palette.js.
"""
from collections import namedtuple
from pathlib import Path

from PIL import Image

PROJECT = Path(__file__).resolve().parent.parent
RAW_FOLDER = PROJECT / "art" / "incoming"
GAME_FOLDER = PROJECT / "assets"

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

HAIR = {"lightest": "#f8f0a0", "light": YELLOW, "dark": YELLOW, "darkest": "#805010"}
FACE = {"lightest": "#f8c8a0", "light": "#d89070", "dark": "#a05840", "darkest": INK}
PURPLE_KIT = {"lightest": "#a070e0", "light": "#7048b0", "dark": YELLOW, "darkest": INK}
SHORTS = {"lightest": PAPER, "light": "#f8c8a0", "dark": "#a8a8b8", "darkest": INK}
RED_BOOTS = {"lightest": PAPER, "light": RED, "dark": "#a02020", "darkest": INK}

TRADER_COAT = {"lightest": PAPER, "light": "#c88850", "dark": "#905030", "darkest": INK}
TRADER_SHIRTS = {"lightest": YELLOW, "light": RED, "dark": BLUE, "darkest": INK}

ORANGE_SHOPFRONT = {"lightest": PAPER, "light": "#f8a030", "dark": "#c06010", "darkest": INK}
CHARCOAL_ROOF = {"lightest": "#a8a8b8", "light": "#888898", "dark": "#585868", "darkest": "#303040"}
AWNING = {"lightest": PAPER, "light": PAPER, "dark": RED, "darkest": INK}
STALL_TABLE = {"lightest": "#78c8f8", "light": "#c88850", "dark": "#905030", "darkest": INK}
STALL_SHIRTS = {"lightest": YELLOW, "light": YELLOW, "dark": BLUE, "darkest": "#702028"}
CAR_PAINT = {"lightest": PAPER, "light": "#58c0b0", "dark": "#288080", "darkest": INK}
CAR_GLASS = {"lightest": PAPER, "light": "#c8f0f8", "dark": "#78c8f8", "darkest": INK}
BOOT_SHIRTS = {"lightest": PAPER, "light": YELLOW, "dark": RED, "darkest": INK}

# Bounds are inclusive pixels in the game-sized image.
Region = namedtuple("Region", "left top right bottom ramp")
Artwork = namedtuple("Artwork", "source target size base_ramp regions")

ARTWORK = [
    Artwork("tile-charity-shop-front", "buildings/charity-shop-front", (96, 64), TEAL, [
        Region(0, 0, 95, 18, SLATE_ROOF),
        Region(17, 33, 40, 53, SHIRT_WINDOW),
        Region(47, 33, 61, 57, BLUE_DOOR),
        Region(16, 22, 78, 30, BLANK_SIGN),
    ]),
    Artwork("tile-player-home", "buildings/player-home", (80, 64), PLASTER, [
        Region(0, 0, 79, 32, BRICK_ROOF),
        Region(17, 37, 26, 45, WINDOW_PANES),
        Region(53, 37, 61, 45, WINDOW_PANES),
        Region(34, 36, 44, 50, RED_DOOR),
        Region(32, 51, 47, 55, STONE),
    ]),
    Artwork("tile-charity-shop-front", "buildings/sports-shop-front", (96, 64), ORANGE_SHOPFRONT, [
        Region(0, 0, 95, 18, CHARCOAL_ROOF),
        Region(17, 33, 40, 53, SHIRT_WINDOW),
        Region(47, 33, 61, 57, RED_DOOR),
        Region(16, 22, 78, 30, BLANK_SIGN),
    ]),
    Artwork("tile-market-stall", "buildings/market-stall", (48, 32), STALL_TABLE, [
        Region(0, 0, 47, 11, AWNING),
        Region(8, 17, 38, 20, STALL_SHIRTS),
    ]),
    Artwork("tile-car-boot", "buildings/car-boot", (32, 32), CAR_PAINT, [
        Region(9, 5, 24, 8, CAR_GLASS),
        Region(9, 14, 22, 18, BOOT_SHIRTS),
        Region(8, 23, 24, 29, BOOT_SHIRTS),
    ]),
    Artwork("portrait-rival", "portraits/rival", (56, 56), PURPLE_KIT, [
        Region(0, 0, 55, 11, HAIR),
        Region(0, 12, 55, 23, FACE),
        Region(0, 34, 55, 42, SHORTS),
        Region(0, 43, 55, 55, RED_BOOTS),
    ]),
    Artwork("portrait-trader", "portraits/trader", (56, 56), TRADER_COAT, [
        Region(0, 13, 55, 21, FACE),
        Region(16, 30, 19, 34, FACE),
        Region(43, 30, 48, 34, FACE),
        Region(23, 32, 42, 38, TRADER_SHIRTS),
    ]),
]


def parse_colour(colour):
    return tuple(int(colour[start:start + 2], 16) for start in (1, 3, 5))


def nearest_shade(pixel):
    def distance(shade):
        return sum((one - other) ** 2 for one, other in zip(pixel, parse_colour(SOURCE_SHADES[shade])))
    return min(SOURCE_SHADES, key=distance)


def ramp_at(artwork, x, y):
    for region in artwork.regions:
        if region.left <= x <= region.right and region.top <= y <= region.bottom:
            return region.ramp
    return artwork.base_ramp


def recolour(raw, artwork):
    width, height = artwork.size
    sprite = Image.new("RGBA", artwork.size, (0, 0, 0, 0))
    for y in range(height):
        for x in range(width):
            centre = (int((x + 0.5) * raw.width / width), int((y + 0.5) * raw.height / height))
            shade = nearest_shade(raw.getpixel(centre))
            if shade != BACKGROUND:
                sprite.putpixel((x, y), parse_colour(ramp_at(artwork, x, y)[shade]) + (255,))
    return sprite


def stand_on_bottom_edge(sprite):
    _, _, _, lowest = sprite.getbbox()
    grounded = Image.new("RGBA", sprite.size, (0, 0, 0, 0))
    grounded.paste(sprite, (0, sprite.height - lowest))
    return grounded


def main():
    for artwork in ARTWORK:
        raw = Image.open(RAW_FOLDER / f"{artwork.source}.png").convert("RGB")
        game_path = GAME_FOLDER / f"{artwork.target}.png"
        game_path.parent.mkdir(parents=True, exist_ok=True)
        stand_on_bottom_edge(recolour(raw, artwork)).save(game_path)
        print(game_path.relative_to(PROJECT))


if __name__ == "__main__":
    main()
