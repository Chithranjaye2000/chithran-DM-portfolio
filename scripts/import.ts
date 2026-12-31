import { createRequire } from "node:module";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  statSync,
  readdirSync,
} from "node:fs";
import { basename, join, extname } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import sharp from "sharp";
import { unzipSync } from "fflate";
import {
  artworks,
  films,
  projects,
  certificates,
  type Manifest,
} from "../src/data/catalog";

const ffmpeg: string = requireFFmpeg();
function requireFFmpeg(): string {
  // Resolve the platform binary at import time only.
  return createRequire(join(process.cwd(), "package.json"))(
    "@ffmpeg-installer/ffmpeg",
  ).path;
}
const dir = "public/media";
mkdirSync(dir, { recursive: true });
const seen = new Set<string>();
function digest(input: Buffer) {
  return createHash("sha256").update(input).digest("hex");
}
function save(id: string, ext: string, data: Buffer) {
  const path = "/media/" + id + "-" + digest(data).slice(0, 12) + ext;
  writeFileSync("public" + path, data);
  return path;
}
const files: { name: string; source: string; data: Buffer }[] = [];
function add(source: string, data: Buffer) {
  const key = digest(data);
  if (seen.has(key)) return;
  seen.add(key);
  files.push({
    name: basename(source),
    source: source.replaceAll("\\", "/"),
    data,
  });
}
const allowed = /\.(png|jpe?g|webp|mp4|vtt)$/i;
function ingest(path: string) {
  if (statSync(path).isDirectory()) {
    for (const f of readdirSync(path, { withFileTypes: true }))
      if (!f.isSymbolicLink()) ingest(join(path, f.name));
  } else if (extname(path).toLowerCase() === ".zip") {
    let size = 0;
    const zip = unzipSync(readFileSync(path), {
      filter: (e) => {
        if (
          !allowed.test(e.name) ||
          e.name.includes("..") ||
          e.name.startsWith("/") ||
          e.name.includes(":")
        )
          return false;
        size += e.originalSize;
        if (size > 400_000_000 || e.originalSize > 100_000_000)
          throw Error("Archive exceeds import limits");
        return true;
      },
    });
    for (const [name, bytes] of Object.entries(zip))
      add(name, Buffer.from(bytes));
  } else if (allowed.test(path)) add(path, readFileSync(path));
}

async function still(id: string, data: Buffer, width: number, small = false) {
  const { data: full, info } = await sharp(data)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 91, smartSubsample: true })
    .toBuffer({ resolveWithObject: true });
  const thumb = small
    ? save(
        id + "-sm",
        ".webp",
        await sharp(data)
          .rotate()
          .resize({ width: 200 })
          .webp({ quality: 80 })
          .toBuffer(),
      )
    : undefined;
  return {
    src: save(id, ".webp", full),
    width: info.width,
    height: info.height,
    thumb,
  };
}

// Matte for the supplied 864 x 1102 studio original. Only the alpha plane
// changes. The lighter shirt and collar inside the outline stay fully opaque.
async function portrait(data: Buffer) {
  const {
    data: rgb,
    info: { width: w, height: h },
  } = await sharp(data)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (w !== 864 || h !== 1102)
    throw Error(
      "The portrait matte requires the original Photo.jpg at 864 × 1102.",
    );
  const alpha = Buffer.alloc(w * h, 0);
  const contour = [
    [143, 404, 415],
    [156, 385, 435],
    [165, 350, 461],
    [182, 329, 505],
    [205, 304, 527],
    [238, 304, 524],
    [260, 305, 517],
    [300, 310, 520],
    [333, 314, 514],
    [342, 297, 530],
    [362, 300, 533],
    [399, 313, 525],
    [419, 313, 503],
    [447, 321, 503],
    [480, 342, 518],
    [504, 349, 533],
    [534, 324, 585],
    [574, 231, 678],
    [595, 211, 709],
    [643, 197, 727],
    [752, 188, 751],
    [853, 180, 756],
    [944, 167, 761],
    [1010, 162, 759],
    [1102, 153, 744],
  ];
  for (let y = 144; y < h; y++) {
    const k = contour.findIndex((p) => p[0] >= y);
    const a = contour[k - 1],
      b = contour[k],
      t = (y - a[0]) / (b[0] - a[0]);
    for (const side of [1, 2]) {
      const sign = side === 1 ? 1 : -1;
      const edge = Math.round(a[side] * (1 - t) + b[side] * t);
      const bg = (y * w + edge - sign * 36) * 3;
      const mid = 410;
      for (let x = edge - sign * 34; (x - mid) * sign <= 0; x += sign) {
        const i = y * w + x,
          n = 3 * i;
        const d = Math.max(
          ...[0, 1, 2].map((c) => Math.abs(rgb[n + c] - rgb[bg + c])),
        );
        let coverage = (d - 18) / (y < 330 ? 132 : y < 515 ? 60 : 133);
        if (y > 230 && y < 480) coverage = Math.max(coverage, (d - 14) / 36);
        if (y > 500 && y < 541 && side === 1)
          coverage = Math.max(
            coverage,
            (x - (y < 505 ? 349 : 349 - (y - 505) * 0.72) + 1) / 1.6,
          );
        if (y > 463 && y < 489 && side === 2)
          coverage = Math.max(coverage, (501 + (y - 463) * 0.57 - x) / 1.6);
        if (y > 180 && (x - edge) * sign > 19) coverage = 1;
        alpha[i] = Math.round(255 * Math.min(1, Math.max(0, coverage)));
      }
    }
  }
  const matte = await sharp(alpha, {
    raw: { width: w, height: h, channels: 1 },
  })
    .blur(0.55)
    .greyscale()
    .raw()
    .toBuffer();
  const crop = { left: 125, top: 126, width: 663, height: h - 126 };
  const output = await sharp(
    await sharp(data)
      .joinChannel(matte, { raw: { width: w, height: h, channels: 1 } })
      .png()
      .toBuffer(),
  )
    .extract(crop)
    .webp({ quality: 94, alphaQuality: 94, smartSubsample: true })
    .toBuffer();
  return {
    src: save("chithran", ".webp", output),
    width: crop.width,
    height: crop.height,
  };
}
async function main() {
  const inputs = process.argv.slice(2);
  if (!inputs.length)
    throw Error("Pass all source ZIP files or an asset directory.");
  for (const path of inputs) ingest(path);
  const result: Manifest = {
    art: {},
    clips: {},
    certificates: {},
    technical: {},
  };
  for (const item of artworks) {
    const match = files.find(
      (f) => f.name.startsWith(item.prefix) && allowed.test(f.name),
    );
    if (match)
      result.art[item.id] = await still(item.id, match.data, 1600, true);
  }
  for (const item of projects) {
    const match = files.find(
      (f) =>
        f.name === item.original ||
        (f.source.includes("02-Video-Thumbnails/") &&
          f.name.startsWith(item.id + "-")),
    );
    if (match)
      result.technical[item.id] = await still(
        "slt-" + item.id,
        match.data,
        1365,
      );
  }
  for (const item of certificates) {
    const match = files.find(
      (f) => f.name.replace(/^\d+-/, "").split(".")[0] === item.id,
    );
    if (match)
      result.certificates[item.id] = await still(item.id, match.data, 2100);
  }
  const head = files.find((f) =>
    /^(Photo|Chithran-Jayathunga)\.(webp|jpg)$/i.test(f.name),
  );
  if (head) result.portrait = await portrait(head.data);
  for (const item of films) {
    const match = files.find((f) => f.name === item.file);
    if (!match) continue;
    const src = save(item.id, ".mp4", match.data);
    const details = spawnSync(ffmpeg, ["-hide_banner", "-i", "public" + src], {
      encoding: "utf-8",
    }).stderr;
    const time = details.match(/Duration: (\d+):(\d+):([\d.]+)/);
    if (!time) throw Error("Unreadable clip: " + item.file);
    const duration = +time[1] * 3600 + +time[2] * 60 + +time[3];
    const frame = execFileSync(
      ffmpeg,
      [
        "-loglevel",
        "error",
        "-ss",
        String(item.frame),
        "-i",
        "public" + src,
        "-frames:v",
        "1",
        "-vf",
        "scale=trunc(ih*dar/2)*2:ih,setsar=1",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-",
      ],
      { maxBuffer: 15e6 },
    );
    const poster = await still(item.id, frame, 1080);
    const vtt = files.find((f) => f.name === item.id + ".vtt");
    result.clips[item.id] = {
      src,
      poster: poster.src,
      width: poster.width,
      height: poster.height,
      duration,
      captions: vtt ? save(item.id, ".vtt", vtt.data) : undefined,
    };
  }
  writeFileSync("src/data/media.json", JSON.stringify(result, null, 2) + "\n");
  console.log(
    "Unique inputs:",
    seen.size,
    "Imported:",
    Object.fromEntries(
      Object.entries(result).map(([key, v]) => [
        key,
        key === "portrait" ? 1 : Object.keys(v).length,
      ]),
    ),
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
