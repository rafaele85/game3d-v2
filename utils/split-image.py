from PIL import Image

def split_transparent_objects(input_path, output_prefix="monster"):
    img = Image.open(input_path).convert("RGBA")
    w, h = img.size
    pix = img.load()
   
    visited = [[False] * w for _ in range(h)]
    objects = []
   
    def is_nontransparent(x, y):
        return pix[x, y][3] > 0  # alpha > 0 means visible
   
    def flood_fill(x, y):
        stack = [(x, y)]
        min_x, min_y, max_x, max_y = x, y, x, y
        while stack:
            cx, cy = stack.pop()
            if not (0 <= cx < w and 0 <= cy < h):
                continue
            if visited[cy][cx] or not is_nontransparent(cx, cy):
                continue
            visited[cy][cx] = True
            min_x, min_y = min(min_x, cx), min(min_y, cy)
            max_x, max_y = max(max_x, cx), max(max_y, cy)
            stack.extend([
                (cx+1, cy), (cx-1, cy),
                (cx, cy+1), (cx, cy-1)
            ])
        return (min_x, min_y, max_x+1, max_y+1)
   
    for y in range(h):
        for x in range(w):
            if not visited[y][x] and is_nontransparent(x, y):
                bbox = flood_fill(x, y)
                objects.append(bbox)
   
    for i, bbox in enumerate(objects, start=1):
        cropped = img.crop(bbox)
        cropped.save(f"{output_prefix}_{i}.png")

# Example usage:
# split_transparent_objects("aliens.png")

if __name__ == "__main__":
    split_transparent_objects("source.png", "target")

