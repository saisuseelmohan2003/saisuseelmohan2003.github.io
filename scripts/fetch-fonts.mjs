// Downloads the Switzer font files from Fontshare at build time.
//
// Why: the Switzer licence (ITF Free Font License) does not allow the font files to be
// hosted in a public repository, so they are never committed. `npm run build` runs this
// first (the "prebuild" script) and fetches them from the official source instead.
//
// What it writes (all four are gitignored):
//   src/assets/fonts-ttf/Switzer-Regular.otf   (used by the build-time og.png and field.png)
//   src/assets/fonts-ttf/Switzer-Medium.otf
//   src/assets/fonts-ttf/Switzer-Semibold.otf
//   public/fonts/switzer-var.woff2             (the unmodified Switzer-Variable.woff2, served to visitors)
//
// Behaviour: if all four files exist and their sha256 matches, it exits 0 without output.
// Otherwise it downloads the kit, checks every hash, writes the files that were missing or
// wrong, and exits 0. On any failure it prints what failed and what to do, and exits 1.
// Node built-ins only: no dependency to install.
//
// Test overrides (not needed in normal use):
//   FETCH_FONTS_ROOT  write under this folder instead of the project root
//   FETCH_FONTS_URL   download the kit from this URL instead of Fontshare

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const KIT_URL = 'https://api.fontshare.com/v2/fonts/download/kit?f[]=switzer';
const FONTSHARE_PAGE = 'https://www.fontshare.com/fonts/switzer';
const MAX_ZIP_BYTES = 20 * 1024 * 1024;
const MAX_FILE_BYTES = 1024 * 1024;

const root = process.env.FETCH_FONTS_ROOT
  ? path.resolve(process.env.FETCH_FONTS_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = process.env.FETCH_FONTS_URL || KIT_URL;

// `entry` is the path inside the kit zip. The kit's top folder is "FontshareKit-<number>",
// so entries are matched on the part after it.
const TARGETS = [
  {
    out: 'src/assets/fonts-ttf/Switzer-Regular.otf',
    entry: '/Switzer/Fonts/OTF/Switzer-Regular.otf',
    sha256: '6208450253b06898c2b58b38d8dab5f6a35059b3fd9b25ab98c5f25cfeeebee7',
  },
  {
    out: 'src/assets/fonts-ttf/Switzer-Medium.otf',
    entry: '/Switzer/Fonts/OTF/Switzer-Medium.otf',
    sha256: 'dc1000a1cfd8e9269bd4c26630966e67f9bbb3abe6689aac3d913e99927c6825',
  },
  {
    out: 'src/assets/fonts-ttf/Switzer-Semibold.otf',
    entry: '/Switzer/Fonts/OTF/Switzer-Semibold.otf',
    sha256: '0b1652d8384fcd5038dc19317ab0e0c4f4b7317e6a9729d8ef38fba375b01921',
  },
  {
    out: 'public/fonts/switzer-var.woff2',
    entry: '/Switzer/Fonts/WEB/fonts/Switzer-Variable.woff2',
    sha256: 'd1bf801ffb1a6096def70a7c532255722ad87d948b13a8a586e342f7091f8ee4',
  },
];

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const abs = (t) => path.join(root, ...t.out.split('/'));

class FetchError extends Error {}

function isPresent(t) {
  try {
    return sha256(fs.readFileSync(abs(t))) === t.sha256;
  } catch {
    return false;
  }
}

async function download() {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) {
        await res.body?.cancel(); // release the socket before throwing
        if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
        throw new FetchError(`The server answered HTTP ${res.status} ${res.statusText}.`);
      }
      const declared = Number(res.headers.get('content-length') || 0);
      if (declared > MAX_ZIP_BYTES) {
        await res.body?.cancel();
        throw new FetchError(`The download is ${declared} bytes, larger than the ${MAX_ZIP_BYTES} byte limit.`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > MAX_ZIP_BYTES) throw new FetchError(`The download is larger than the ${MAX_ZIP_BYTES} byte limit.`);
      return buf;
    } catch (err) {
      if (err instanceof FetchError) throw err;
      lastError = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
  const cause = lastError?.cause?.code || lastError?.cause?.message || lastError?.message || String(lastError);
  throw new FetchError(`The download did not complete after 3 tries (${cause}).`);
}

// Reads the zip's central directory and returns { name -> { method, csize, usize, offset } }.
function readZipDirectory(buf) {
  const minEocd = 22;
  let eocd = -1;
  for (let i = buf.length - minEocd; i >= Math.max(0, buf.length - minEocd - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new FetchError('The download is not a zip file (no end-of-archive record).');
  const count = buf.readUInt16LE(eocd + 10);
  const dirOffset = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || dirOffset === 0xffffffff) throw new FetchError('The zip uses the zip64 format, which this script does not read.');
  const entries = new Map();
  let p = dirOffset;
  for (let i = 0; i < count; i++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) throw new FetchError('The zip central directory is damaged.');
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    entries.set(name, {
      method: buf.readUInt16LE(p + 10),
      csize: buf.readUInt32LE(p + 20),
      usize: buf.readUInt32LE(p + 24),
      offset: buf.readUInt32LE(p + 42),
    });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

function readZipEntry(buf, name, e) {
  if (e.usize > MAX_FILE_BYTES) throw new FetchError(`${name} is ${e.usize} bytes, larger than the ${MAX_FILE_BYTES} byte limit.`);
  if (buf.readUInt32LE(e.offset) !== 0x04034b50) throw new FetchError(`The zip entry ${name} is damaged.`);
  const dataStart = e.offset + 30 + buf.readUInt16LE(e.offset + 26) + buf.readUInt16LE(e.offset + 28);
  const raw = buf.subarray(dataStart, dataStart + e.csize);
  if (e.method === 0) return Buffer.from(raw);
  if (e.method === 8) return inflateRawSync(raw, { maxOutputLength: MAX_FILE_BYTES });
  throw new FetchError(`The zip entry ${name} uses compression method ${e.method}, which this script does not read.`);
}

async function main() {
  const missing = TARGETS.filter((t) => !isPresent(t));
  if (missing.length === 0) return;

  const zip = await download();
  const entries = readZipDirectory(zip);
  const staged = [];
  for (const t of missing) {
    const hits = [...entries.keys()].filter((n) => n.endsWith(t.entry));
    if (hits.length !== 1) throw new FetchError(`Expected one file ending in ${t.entry} in the kit, found ${hits.length}.`);
    let data;
    try {
      data = readZipEntry(zip, hits[0], entries.get(hits[0]));
    } catch (err) {
      if (err instanceof FetchError) throw err;
      throw new FetchError(`Could not unpack ${hits[0]} (${err.message}).`);
    }
    const got = sha256(data);
    if (got !== t.sha256) {
      throw new FetchError(
        `${path.posix.basename(t.out)} does not match the expected checksum.\n  expected ${t.sha256}\n  got      ${got}\n` +
          'Fontshare may have released a new version of Switzer. Check the change, then update the sha256 values in scripts/fetch-fonts.mjs.',
      );
    }
    staged.push({ t, data });
  }

  // Everything verified; only now touch the disk.
  for (const { t, data } of staged) {
    const file = abs(t);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, file);
  }
  console.log(`fetch-fonts: downloaded and verified ${staged.length} Switzer file${staged.length === 1 ? '' : 's'} from Fontshare.`);
}

main().catch((err) => {
  const detail = err instanceof FetchError ? err.message : `${err?.message || err}`;
  console.error(
    [
      '',
      'fetch-fonts: could not get the Switzer font files.',
      `  Problem: ${detail}`,
      `  URL:     ${url}`,
      '',
      'What to do:',
      '  1. Check your internet connection and run the build again.',
      `  2. If it keeps failing, open ${FONTSHARE_PAGE}, choose "Download family", and unzip it.`,
      '     Copy these files from the zip into this project:',
      ...TARGETS.map((t) => `       ${path.posix.basename(t.entry)}  ->  ${t.out}`),
      '     (the .otf files are in Fonts/OTF, the .woff2 is in Fonts/WEB/fonts).',
      '  Do not commit these files: the Switzer licence does not allow it, and .gitignore already excludes them.',
      '',
    ].join('\n'),
  );
  // exitCode, not process.exit(): on Windows an immediate exit can crash libuv while a socket is closing.
  process.exitCode = 1;
});
