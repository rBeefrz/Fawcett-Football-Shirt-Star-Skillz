"""Turn raw shirt art into transparent, game-sized images.

Reads art/incoming/hd-shirt-<id>.png and writes assets/shirts/<id>.webp.
Only redoes images older than their raw art, so hand repairs survive until new art arrives.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

PROJECT = Path(__file__).resolve().parent.parent
RAW_FOLDER = PROJECT / "art" / "incoming"
GAME_FOLDER = PROJECT / "assets" / "shirts"
RAW_PREFIX = "hd-shirt-"
GAME_SIZE = (512, 512)
BACKGROUND_TOLERANCE = 12
OPAQUE = 255
TRANSPARENT = 0


def has_transparency(image):
    return image.mode == "RGBA" and image.getchannel("A").getextrema()[0] == TRANSPARENT


def background_mask(image):
    """Opaque where the shirt is, found by flooding in from the corners."""
    backdrop = Image.new("RGB", image.size, image.getpixel((0, 0)))
    red, green, blue = ImageChops.difference(image, backdrop).split()
    distance = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    mask = distance.point(lambda value: OPAQUE if value > BACKGROUND_TOLERANCE else 1)
    right, bottom = image.width - 1, image.height - 1
    for corner in [(0, 0), (right, 0), (0, bottom), (right, bottom)]:
        if mask.getpixel(corner) == 1:
            ImageDraw.floodfill(mask, corner, TRANSPARENT)
    return mask.point(lambda value: OPAQUE if value else TRANSPARENT)


def soften_edge(mask):
    return mask.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))


def cut_out(image):
    if has_transparency(image):
        return image
    shirt = image.convert("RGB")
    shirt.putalpha(soften_edge(background_mask(shirt)))
    return shirt


def main():
    GAME_FOLDER.mkdir(parents=True, exist_ok=True)
    for raw_path in sorted(RAW_FOLDER.glob(f"{RAW_PREFIX}*.png")):
        game_path = GAME_FOLDER / f"{raw_path.stem[len(RAW_PREFIX):]}.webp"
        if game_path.exists() and game_path.stat().st_mtime >= raw_path.stat().st_mtime:
            continue
        cut_out(Image.open(raw_path)).resize(GAME_SIZE, Image.LANCZOS).save(game_path, quality=90)
        print(f"{raw_path.name} -> {game_path.relative_to(PROJECT)}")


if __name__ == "__main__":
    main()
