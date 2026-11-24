"""Tint the Mac OS 9 lavender folder icon into one PNG per library colour.

    python3 scripts/build-folder-icons.py

Reads public/macos9/folder-32.png and writes public/macos9/folder-<colour>-32.png.
Like a Mac OS 9 label colour, only the folder's coloured pixels change; the
grey drop shadow and white highlights are left alone. The colours must match
LibraryColour in src/sanity/lib/types.ts. Needs Pillow.
"""

import colorsys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/macos9/folder-32.png"

# Lightness of the lavender folder's main face; each colour's lightness is
# measured relative to it so dark colours give darker folders.
BASE_LIGHTNESS = 0.82

COLOURS = {
    "red": "#e03030",
    "blue": "#3070e0",
    "yellow": "#f8d038",
    "green": "#30a050",
    "purple": "#9040c8",
    "orange": "#f08828",
}


def tint(img: Image.Image, hex_colour: str) -> Image.Image:
    r, g, b = (int(hex_colour[i : i + 2], 16) / 255 for i in (1, 3, 5))
    hue, lightness, saturation = colorsys.rgb_to_hls(r, g, b)
    shift = (lightness - BASE_LIGHTNESS) * 0.6
    out = img.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            pr, pg, pb, a = px[x, y]
            if a == 0:
                continue
            _, l, s = colorsys.rgb_to_hls(pr / 255, pg / 255, pb / 255)
            if s < 0.15:  # shadow, white highlight, black outline: leave as is
                continue
            # Keep the folder's shading, but bring its saturation towards the label colour's.
            nl = min(1.0, max(0.0, l + shift * (1 - abs(2 * l - 1))))
            ns = min(1.0, (s + saturation) / 2)
            nr, ng, nb = colorsys.hls_to_rgb(hue, nl, ns)
            px[x, y] = (round(nr * 255), round(ng * 255), round(nb * 255), a)
    return out


def main() -> None:
    img = Image.open(SRC).convert("RGBA")
    for name, hex_colour in COLOURS.items():
        dest = SRC.with_name(f"folder-{name}-32.png")
        tint(img, hex_colour).save(dest, optimize=True)
        print("wrote", dest.relative_to(ROOT))


if __name__ == "__main__":
    main()
