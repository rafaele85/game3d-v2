import * as fs from "node:fs";
import * as path from "node:path";
import sharp from "sharp";
import * as globOriginal from "glob";

// Use the classic sync API via default export (works in TS/ESM & Windows)
const globSync: (pattern: string, options?: any) => string[] = (globOriginal as any).sync;

type Facing5 = "front"|"rear"|"left"|"right"|"front34R"|"front34L";

// Resolve absolute paths up front (Windows-safe)
const CWD = process.cwd();
const IN_DIR = path.resolve(CWD, "in");                  // <-- absolute
const OUT_DIR = path.resolve(CWD, "out");                 // <-- absolute
const NORM_DIR = path.resolve(OUT_DIR, "normalized");     // <-- absolute

// Settings
const TARGET_SIZE = 1024;        // width & height per cell
const PAD_PX = 0;                // extra transparent padding inside cell (keep 0 for atlas)
const ALPHA_TRIM_THRESHOLD = 1;  // 0..255, trims pure transparent edges
const REQUIRED: (keyof Record<Facing5, string>)[] = ["front","rear","left","right"];

function infoHeader() {
  return `\n  cwd: ${CWD}\n  inDir: ${IN_DIR}\n  outDir: ${OUT_DIR}\n`;
}

async function ensureDirs() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(NORM_DIR, { recursive: true });
}

function listPngs(dirAbs: string): string[] {
  if (!fs.existsSync(dirAbs)) return [];
  // Windows-safe glob: use cwd + forward-slash pattern
  return globSync("*.png", { cwd: dirAbs, absolute: true, nocase: true });
}

async function loadInput() {
  const files = listPngs(IN_DIR);
  if (files.length === 0) {
    throw new Error(
      `No .png files found.\n${infoHeader()}  Looked for: ${path.join(IN_DIR, "*.png")}`
    );
  }

  const map: Partial<Record<Facing5, string>> = {};
  for (const f of files) {
    const base = path.basename(f).toLowerCase();
    if (base.startsWith("front34r")) map.front34R = f;
    else if (base.startsWith("front34l")) map.front34L = f;
    else if (base.startsWith("front")) map.front = f;
    else if (base.startsWith("rear") || base.startsWith("back")) map.rear = f;
    else if (base.startsWith("left")) map.left = f;
    else if (base.startsWith("right")) map.right = f;
  }

  const seen = files.map(f => "    - " + f).join("\n");

  for (const k of REQUIRED) {
    if (!map[k]) {
      throw new Error(
        `Missing required image: ${k}.png in ${IN_DIR}\n${infoHeader()}  Found PNGs:\n${seen}`
      );
    }
  }
  if (!map.front34R && !map.front34L) {
    throw new Error(
      `Missing a 3/4 view (front34R.png or front34L.png).\n${infoHeader()}  Found PNGs:\n${seen}`
    );
  }
  return map as Partial<Record<Facing5, string>>;
}

// Trim transparent borders, resize to TARGET_SIZE height, bottom-align on square canvas,
// premultiply alpha (prevents halos in mipmaps).
async function normalizeOne(srcPath: string, outName: string) {
  if (!fs.existsSync(srcPath)) {
    throw new Error(`File not found: ${srcPath}\n${infoHeader()}`);
  }

  let trimmedBuf: Buffer;
  try {
//    trimmedBuf = await sharp(srcPath).trim(ALPHA_TRIM_THRESHOLD).toBuffer();
    trimmedBuf = await sharp(srcPath)
    .trim({ threshold: ALPHA_TRIM_THRESHOLD })  // pass object, not number
    .toBuffer();
  } catch (e: any) {
    throw new Error(`Failed to read/trim image: ${srcPath}\n  ${e?.message || e}\n${infoHeader()}`);
  }

  const meta = await sharp(trimmedBuf).metadata();
  if (!meta.height || !meta.width) throw new Error(`Bad image (no dimensions): ${srcPath}`);

  // Scale to target height
  const scaled = await sharp(trimmedBuf)
    .resize({ height: TARGET_SIZE, fit: "contain", withoutEnlargement: false })
    .toBuffer();

  // Place on square canvas, bottom-aligned
  const canvas = sharp({
    create: {
      width: TARGET_SIZE,
      height: TARGET_SIZE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  });
  const scaledMeta = await sharp(scaled).metadata();
  const placed = await canvas
    .composite([{
      input: scaled,
      top: TARGET_SIZE - (scaledMeta.height ?? TARGET_SIZE),
      left: Math.floor((TARGET_SIZE - (scaledMeta.width ?? TARGET_SIZE)) / 2)
    }])
    .png()
    .toBuffer();

  // Optional internal padding (kept 0 for atlas)
  const padded = PAD_PX > 0
    ? await sharp(placed).extend({
        top: PAD_PX, bottom: PAD_PX, left: PAD_PX, right: PAD_PX,
        background: { r:0,g:0,b:0,alpha:0 }
      }).resize({ width: TARGET_SIZE, height: TARGET_SIZE }).toBuffer()
    : placed;

  // Premultiply alpha for safer minification in atlases (if available on this Sharp)
  const outPath = path.resolve(NORM_DIR, `${outName}.png`);

  let finalBuf: Buffer;
  const inst: any = sharp(padded);

  // If premultiply() exists (newer Sharp), use it; otherwise just save PNG.
  if (typeof inst.premultiply === "function") {
    finalBuf = await inst.premultiply(true).png({ compressionLevel: 9 }).toBuffer();
  } else {
    console.warn(`(info) sharp.premultiply() not available; writing non-premultiplied PNG for ${outName}`);
    finalBuf = await sharp(padded).png({ compressionLevel: 9 }).toBuffer();
  }

   await sharp(finalBuf).toFile(outPath);
   return outPath;
}

// Mirror helper (create left from right or vice versa)
async function mirrorHoriz(srcPngPath: string, outName: string) {
  const outPath = path.resolve(NORM_DIR, `${outName}.png`);
  const buf = await sharp(srcPngPath).flop(true).toBuffer(); // horizontal mirror
  await sharp(buf).toFile(outPath);
  return outPath;
}

async function makeAtlas(order: string[], outFileName: string) {
  const cellW = TARGET_SIZE, cellH = TARGET_SIZE;
  const atlasW = cellW * order.length, atlasH = cellH;
  const composites: sharp.OverlayOptions[] = [];

  for (let i = 0; i < order.length; i++) {
    const p = path.resolve(NORM_DIR, `${order[i]}.png`);
    if (!fs.existsSync(p)) {
      throw new Error(
        `Missing normalized frame: ${order[i]}\n  Expected at: ${p}\n${infoHeader()}`
      );
    }
    composites.push({ input: p, top: 0, left: i * cellW });
  }

  const atlasPath = path.resolve(OUT_DIR, outFileName);
  await sharp({
    create: {
      width: atlasW, height: atlasH, channels: 4,
      background: { r:0,g:0,b:0,alpha:0 }
    }
  }).composite(composites).png({ compressionLevel: 9 }).toFile(atlasPath);

  // meta
  const meta = {
    cellSize: [cellW, cellH],
    order,
    cells: Object.fromEntries(order.map((name, idx) => [name, idx])),
    inDir: IN_DIR,
    outAtlas: atlasPath
  };
  fs.writeFileSync(path.resolve(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
}

(async () => {
  try {
    console.log(`Running build_sprites\n${infoHeader()}`);

    await ensureDirs();
    const map = await loadInput();

    // Normalize mandatory 4
    await normalizeOne(map.front!, "front");
    await normalizeOne(map.rear!,  "rear");
    await normalizeOne(map.left!,  "left");
    await normalizeOne(map.right!, "right");

    // Handle 3/4s: we want both front34R and front34L
    if (map.front34R) {
      const r = await normalizeOne(map.front34R, "front34R");
      await mirrorHoriz(r, "front34L");
    } else {
      const l = await normalizeOne(map.front34L!, "front34L");
      await mirrorHoriz(l, "front34R");
    }

    // Build 6-cell horizontal atlas
    const order = ["front","front34R","right","rear","left","front34L"];
    await makeAtlas(order, "caco6.png");

    console.log("? Done. See out/caco6.png, out/normalized/, out/meta.json");
  } catch (e:any) {
    console.error("? Error:\n" + (e?.stack || e?.message || e));
    process.exit(1);
  }
})();
