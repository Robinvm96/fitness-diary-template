"""Optional: cuts you out of your side photos (for the body journey page).

Runs completely on your computer. On the first run rembg downloads a
cut-out model once. Your photos never leave your computer.

Install once:
    pip install -r tools/cutout-requirements.txt

Usage:
    python tools/cutout_side.py          # all weeks without a cut-out
    python tools/cutout_side.py --redo   # redo all of them

side.jpg becomes side-cutout.png in the same folder. The original
stays unchanged.
"""

from __future__ import annotations

import argparse
import sys

from diary import MY_DATA, find_image


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--redo", action="store_true", help="overwrite existing cut-outs")
    args = parser.parse_args()

    try:
        import numpy as np
        from PIL import Image, ImageOps
        from rembg import new_session, remove
        from scipy import ndimage
    except ImportError:
        print("Please install first: pip install -r tools/cutout-requirements.txt")
        return

    def only_the_person(image: Image.Image) -> Image.Image:
        # Keep the largest connected area, fill holes, soften the edge a little.
        rgba = np.asarray(image.convert("RGBA")).copy()
        foreground = rgba[:, :, 3] >= 128
        parts, count = ndimage.label(foreground)
        if count == 0:
            raise ValueError("no person found")
        sizes = np.bincount(parts.ravel())
        sizes[0] = 0
        person = ndimage.binary_fill_holes(ndimage.binary_closing(parts == sizes.argmax(), iterations=1))
        alpha = ndimage.gaussian_filter(person.astype(np.float32), sigma=0.65)
        rgba[:, :, 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
        rgba[rgba[:, :, 3] == 0, :3] = 0
        return Image.fromarray(rgba, "RGBA")

    session = new_session("u2net_human_seg")
    folders = [MY_DATA / "start"] + sorted((MY_DATA / "weeks").glob("*"))
    for folder in folders:
        source = find_image(folder, "side")
        target = folder / "side-cutout.png"
        if source is None or source.suffix == ".svg" or (target.exists() and not args.redo):
            continue
        with Image.open(source) as opened:
            image = ImageOps.exif_transpose(opened).convert("RGBA")
        image.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
        cutout = only_the_person(remove(image, session=session))
        box = cutout.getchannel("A").getbbox()
        if box:
            cutout = cutout.crop(box)
        cutout.save(target, "PNG", optimize=True)
        print(f"{target.relative_to(MY_DATA.parent)}")
    print("Done. Now: python tools/build_book.py")


if __name__ == "__main__":
    sys.exit(main())
