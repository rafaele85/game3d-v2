# normalize_views.py
from PIL import Image, ImageFilter, ImageDraw
import glob
import os

# ======= CONFIG =======
INPUT_GLOB = "target_*.png"     # your 6 images, e.g., target_1.png ... target_6.png
OUTPUT_DIR = "normalized_out"   # outputs go here
CANVAS = 1024                   # final canvas size (square)
TARGET_DIAMETER = 880           # desired body diameter in pixels (exclude thin horns/fins)
EROSION_RADIUS = 5              # how aggressively we ignore thin protrusions for measuring
RESAMPLE = Image.LANCZOS        # high quality down/up sampling

DEBUG = False                    # when True, draw guides (circle + crosshair)
GUIDE_COLOR = (0, 255, 0, 255)  # RGBA for guides
GUIDE_WIDTH = 1                 # line width for guides
# ======================

os.makedirs(OUTPUT_DIR, exist_ok=True)

def alpha_bbox(img_rgba):
    a = img_rgba.getchannel("A")
    return a.getbbox()

def eroded_body_bbox(img_rgba, radius):
    # Build a binary mask from alpha (255 = opaque, 0 = transparent)
    a = img_rgba.getchannel("A")
    mask = a.point(lambda v: 255 if v > 0 else 0)
    # Erode to remove thin bits like horns/fins (MinFilter shrinks white regions)
    k = 1 + 2 * max(0, int(radius))
    if k > 1:
        mask = mask.filter(ImageFilter.MinFilter(k))
    return mask.getbbox()

def pad_center(img_rgba, size):
    w, h = img_rgba.size
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - w) // 2
    y = (size - h) // 2
    canvas.paste(img_rgba, (x, y), img_rgba)
    return canvas

def draw_guides(img_rgba, diameter, color=(0, 255, 0, 255), width=1):
    draw = ImageDraw.Draw(img_rgba)
    cx = img_rgba.width // 2
    cy = img_rgba.height // 2
    # crosshair
    draw.line((0, cy, img_rgba.width, cy), fill=color, width=width)
    draw.line((cx, 0, cx, img_rgba.height), fill=color, width=width)
    # diameter circle
    r = diameter // 2
    box = (cx - r, cy - r, cx + r, cy + r)
    draw.ellipse(box, outline=color, width=width)

def process_one(path):
    base = os.path.splitext(os.path.basename(path))[0]
    img = Image.open(path).convert("RGBA")

    # Tighten to alpha bbox first (remove any extra padding)
    bbox = alpha_bbox(img)
    if not bbox:
        print(f"Skip {path}: fully transparent.")
        return
    img = img.crop(bbox)

    # Measure body using eroded alpha (ignores thin protrusions)
    body_bbox = eroded_body_bbox(img, EROSION_RADIUS)
    if not body_bbox:
        print(f"Warning: could not find body bbox in {path}. Using normal alpha bbox.")
        body_bbox = img.getchannel("A").getbbox()

    l, t, r, b = body_bbox
    body_w = max(1, r - l)
    body_h = max(1, b - t)
    body_diam = max(body_w, body_h)

    # Compute scale to reach TARGET_DIAMETER
    scale = TARGET_DIAMETER / float(body_diam)
    new_w = max(1, int(round(img.width * scale)))
    new_h = max(1, int(round(img.height * scale)))
    img = img.resize((new_w, new_h), RESAMPLE)

    # Center on canvas
    out_img = pad_center(img, CANVAS)

    # Optional guides
    if DEBUG:
        draw_guides(out_img, TARGET_DIAMETER, color=GUIDE_COLOR, width=GUIDE_WIDTH)

    out_path = os.path.join(OUTPUT_DIR, f"{base}_norm.png")
    out_img.save(out_path, "PNG")
    print(f"Saved {out_path} (canvas {CANVAS}x{CANVAS}, target diameter {TARGET_DIAMETER})")

def main():
    files = sorted(glob.glob(INPUT_GLOB))
    if not files:
        print(f"No files match {INPUT_GLOB}. Put your six PNGs in this folder.")
        return
    for p in files:
        process_one(p)

if __name__ == "__main__":
    main()
