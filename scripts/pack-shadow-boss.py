"""Pack the generated 3x2 Shadow sheet without changing the character artwork."""

import argparse
import json
from pathlib import Path

from PIL import Image


def pack(source: Path, destination: Path):
    sheet = Image.open(source).convert("RGBA")
    if sheet.width % 3 or sheet.height % 2:
        raise ValueError("Expected a three-column, two-row source sheet")
    # A pale painted backdrop must be corrected in image_gen, never keyed out here.
    for point in [(0, 0), (sheet.width - 1, 0), (0, sheet.height - 1)]:
        if sheet.getpixel(point)[3] > 8:
            raise ValueError("Source background is not transparent")

    cell_w, cell_h = sheet.width // 3, sheet.height // 2
    atlas = Image.new("RGBA", (6 * 256, 256))
    frames = {}
    geometry = {}
    for row, view in enumerate(["city", "side"]):
        cells = [sheet.crop((column * cell_w, row * cell_h,
                             (column + 1) * cell_w, (row + 1) * cell_h))
                 for column in range(3)]
        boxes = [cell.getchannel("A").point(lambda value: 255 if value > 16 else 0).getbbox()
                 for cell in cells]
        if any(box is None for box in boxes):
            raise ValueError("An animation cell is empty")
        common = (min(box[0] for box in boxes), min(box[1] for box in boxes),
                  max(box[2] for box in boxes), max(box[3] for box in boxes))
        width, height = common[2] - common[0], common[3] - common[1]
        scale = min(224 / width, 216 / height)
        size = (round(width * scale), round(height * scale))
        geometry[view] = {"commonSourceBounds": common, "outputSize": size,
                          "feetBaseline": 240}
        for column, cell in enumerate(cells):
            frame_index = row * 3 + column
            name = f"{view}-idle-{column + 1:02d}"
            # Anchor the boots, retaining one scale for the whole view. The generated
            # sheet has slight horizontal drift between cells; this is placement only.
            opaque = cell.getchannel("A").point(lambda value: 255 if value > 128 else 0)
            bounds = opaque.getbbox()
            feet = opaque.crop((0, bounds[3] - 16, cell_w, bounds[3])).getbbox()
            feet_x = (feet[0] + feet[2]) / 2
            position = (round(128 - (feet_x - common[0]) * size[0] / width),
                        round(240 - (bounds[3] - common[1]) * size[1] / height))
            artwork = cell.crop(common).resize(size, Image.Resampling.LANCZOS)
            atlas.alpha_composite(artwork, (frame_index * 256 + position[0], position[1]))
            frames[name] = {"frame": {"x": frame_index * 256, "y": 0, "w": 256, "h": 256},
                            "rotated": False, "trimmed": False,
                            "spriteSourceSize": {"x": 0, "y": 0, "w": 256, "h": 256},
                            "sourceSize": {"w": 256, "h": 256}}
    destination.mkdir(parents=True, exist_ok=True)
    atlas.save(destination / "shadow-boss-v1.png", optimize=True)
    payload = {"frames": frames, "meta": {"image": "shadow-boss-v1.png",
               "format": "RGBA8888", "size": {"w": atlas.width, "h": atlas.height}, "scale": "1"}}
    (destination / "shadow-boss-v1.json").write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"atlas": str(destination / "shadow-boss-v1.png"), "geometry": geometry}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    arguments = parser.parse_args()
    pack(arguments.source, Path(__file__).resolve().parents[1] / "public/game/sprites")
