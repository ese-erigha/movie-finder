"""Generate the social preview PNG. Install Pillow, then run this file with Python 3.

The screenshot is a checked-in product image. Run from any directory.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
TITLE = "MFlix"
CATEGORY = "Movie discovery|and details"
SCREENSHOT = "home.png"
ACCENT = "#f5c96b"


def font(size, bold=False):
    paths = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in paths:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


def main():
    canvas = Image.new("RGB", (1200, 630), "#101827")
    draw = ImageDraw.Draw(canvas)
    for x in range(0, 1200, 40):
        draw.line((x, 0, x, 630), fill="#182335")
    for y in range(0, 630, 40):
        draw.line((0, y, 1200, y), fill="#182335")
    draw.rounded_rectangle((48, 66, 92, 74), radius=4, fill=ACCENT)
    draw.text((48, 105), "PROJECT CASE STUDY", font=font(17, True), fill=ACCENT)
    draw.text((45, 180), TITLE, font=font(53, True), fill="#ffffff")
    y = 270
    for line in CATEGORY.split("|"):
        draw.text((48, y), line, font=font(25), fill="#d4ddec")
        y += 36
    draw.line((48, 530, 350, 530), fill="#40516a", width=2)
    draw.text((48, 552), "Ese Erigha", font=font(20, True), fill="#ffffff")

    # Preserve the top of the product screen where the interface identifies itself.
    with Image.open(ROOT / SCREENSHOT) as source:
        shot = ImageOps.fit(source.convert("RGB"), (742, 478), centering=(0.5, 0.12))
    draw.rounded_rectangle((424, 72, 1180, 558), radius=18, fill="#35435a")
    mask = Image.new("L", shot.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 741, 477), radius=12, fill=255)
    canvas.paste(shot, (431, 76), mask)
    output = ROOT / "public/social-preview.png"
    canvas.save(output, "PNG", optimize=True)
    print(output)


if __name__ == "__main__":
    main()
