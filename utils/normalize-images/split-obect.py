# split_objects_fixed.py
from PIL import Image, features

def pad_to_square(img: Image.Image, size: int, allow_scale: bool = False) -> Image.Image:
    """Center 'img' on a transparent size x size canvas. Optionally scale down to fit."""
    w, h = img.size
    if w > size or h > size:
        if not allow_scale:
            raise ValueError(
                f"Object {w}x{h} exceeds pad size {size}x{size}. "
                f"Enable scaling to fit."
            )
        # Scale down proportionally to fit within the square
        scale = min(size / w, size / h)
        new_w, new_h = max(1, int(w * scale)), max(1, int(h * scale))
        img = img.resize((new_w, new_h), Image.LANCZOS)
        w, h = img.size

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - w) // 2
    y = (size - h) // 2
    canvas.paste(img, (x, y), img)
    return canvas

def split_transparent_objects(
    input_path="source.webp",
    output_prefix="target",
    min_width=200,
    min_height=200,
    debug=False,
    pad_size=1024,
    pad_fit=True,
):
    # Ensure WEBP support if input is .webp
    if str(input_path).lower().endswith(".webp") and not features.check("webp"):
        raise RuntimeError(
            "Your Pillow build lacks WEBP support. Reinstall Pillow wheels that include WEBP."
        )

    img = Image.open(input_path).convert("RGBA")
    w, h = img.size
    pix = img.load()

    visited = [[False] * w for _ in range(h)]
    objects = []

    def is_nontransparent(x, y):
        return pix[x, y][3] > 0  # alpha > 0 means visible

    def flood_fill(x, y):
        stack = [(x, y)]
        min_x = max_x = x
        min_y = max_y = y
        opaque_count = 0

        while stack:
            cx, cy = stack.pop()
            if not (0 <= cx < w and 0 <= cy < h):
                continue
            if visited[cy][cx] or not is_nontransparent(cx, cy):
                continue

            visited[cy][cx] = True
            opaque_count += 1

            if cx < min_x: min_x = cx
            if cy < min_y: min_y = cy
            if cx > max_x: max_x = cx
            if cy > max_y: max_y = cy

            stack.extend([(cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)])

        return (min_x, min_y, max_x + 1, max_y + 1, opaque_count)

    # Find connected opaque regions
    for y in range(h):
        for x in range(w):
            if not visited[y][x] and is_nontransparent(x, y):
                left, top, right, bottom, count = flood_fill(x, y)
                if count == 0:
                    continue
                bw, bh = right - left, bottom - top
                if bw < min_width or bh < min_height:
                    continue
                objects.append((left, top, right, bottom))

    # Save each region as PNG, pad to square
    for i, bbox in enumerate(objects, start=1):
        cropped = img.crop(bbox)

        # Tighten to alpha
        alpha_bbox = cropped.getchannel("A").getbbox()
        if not alpha_bbox:
            continue
        cropped = cropped.crop(alpha_bbox)

        # Debug border
        if debug:
            cw, ch = cropped.size
            bordered = Image.new("RGBA", (cw + 2, ch + 2), (0, 0, 0, 255))
            bordered.paste(cropped, (1, 1))
            out_img = bordered
        else:
            out_img = cropped

        # Pad to square
        if pad_size:
            out_img = pad_to_square(out_img, pad_size, allow_scale=pad_fit)

        out_name = f"{output_prefix}_{i}.png"
        out_img.save(out_name, format="PNG")
        print(f"Saved {out_name} ({out_img.size[0]}x{out_img.size[1]})")

if __name__ == "__main__":
    split_transparent_objects()
