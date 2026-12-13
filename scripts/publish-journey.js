// Publishes the journey page's data from the private trip folder.
//
//   npm run journey                 publish everything that's at least a week old
//   npm run journey -- --today 2027-05-01   pretend it's another day (for testing)
//
// Source (gitignored, never pushed):
//   Journey content/stops.json      every stop, including future ones
//   Journey content/<slug>/         photos for that stop, any size
//
// Output (public):
//   journey/stops.json              only stops that ended at least `delayDays` ago
//   assets/images/journey/<slug>/   01-full.jpg, 01-thumb.jpg ... and manifest.json
//
// Privacy: a stop is published only once its end date is `delayDays` (default 7)
// in the past, so the public site never holds where we are now or where we're
// going next. Sharp writes JPEGs without EXIF, so camera GPS and timestamps are
// stripped from every published photo.

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SOURCE_DIR = path.join(ROOT, 'Journey content');
const SOURCE_FILE = path.join(SOURCE_DIR, 'stops.json');
const OUT_JSON = path.join(ROOT, 'journey', 'stops.json');
const OUT_IMAGES = path.join(ROOT, 'assets', 'images', 'journey');

const SIZES = [
  { suffix: '-full', width: 2400, quality: 80 },
  { suffix: '-thumb', width: 1200, quality: 75 },
];

function argValue(name) {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : null;
}

function localDate(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function addDays(ymd, days) {
  const [y, m, d] = ymd.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

async function publishPhotos(stop) {
  const srcDir = path.join(SOURCE_DIR, stop.slug);
  if (!fs.existsSync(srcDir)) return { photos: [], cover: null };

  const outDir = path.join(OUT_IMAGES, stop.slug);
  fs.mkdirSync(outDir, { recursive: true });

  const files = fs.readdirSync(srcDir)
    .filter(f => /\.(jpe?g|png|tiff?|webp)$/i.test(f))
    .sort();
  const alts = stop.photos || {};
  const photos = [];
  const manifest = {};
  let cover = null;

  for (let i = 0; i < files.length; i++) {
    const n = String(i + 1).padStart(2, '0');
    for (const size of SIZES) {
      const outPath = path.join(outDir, `${n}${size.suffix}.jpg`);
      if (fs.existsSync(outPath)) continue;
      // No .withMetadata(): output carries no EXIF, so no GPS or capture time.
      await sharp(path.join(srcDir, files[i]))
        .rotate()
        .resize(size.width, null, { withoutEnlargement: true })
        .jpeg({ quality: size.quality, mozjpeg: true })
        .toFile(outPath);
    }
    const meta = await sharp(path.join(outDir, `${n}-full.jpg`)).metadata();
    manifest[n] = {
      width: meta.width,
      height: meta.height,
      orientation: meta.height > meta.width ? 'portrait' : 'landscape',
    };
    if (!alts[files[i]]) console.warn(`  ! ${stop.slug}/${files[i]} has no alt text in stops.json`);
    photos.push({ n, w: meta.width, h: meta.height, alt: alts[files[i]] || '' });
    if (stop.cover === files[i]) cover = n;
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return { photos, cover };
}

async function main() {
  if (!fs.existsSync(SOURCE_FILE)) {
    console.error(`Missing ${path.relative(ROOT, SOURCE_FILE)}. See README.md, "Journey page".`);
    process.exit(1);
  }
  const source = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf8'));
  const delay = Number(source.delayDays ?? 7);
  const today = argValue('--today') || localDate(new Date());
  const cutoff = addDays(today, -delay);

  const ready = (source.stops || [])
    .filter(s => (s.end || s.start) <= cutoff)
    .sort((a, b) => (a.start < b.start ? -1 : 1));

  console.log(`Today ${today}, delay ${delay} days: publishing stops that ended on or before ${cutoff}.`);
  console.log(`${ready.length} of ${(source.stops || []).length} stops are ready.\n`);

  const out = [];
  for (const s of ready) {
    console.log(`${s.name} (${s.start} to ${s.end || s.start})`);
    const { photos, cover } = await publishPhotos(s);
    out.push({
      slug: s.slug,
      name: s.name,
      region: s.region || '',
      start: s.start,
      end: s.end || s.start,
      lat: Math.round(s.lat * 100) / 100,
      lon: Math.round(s.lon * 100) / 100,
      note: s.note || '',
      album: s.album || '',
      cover: cover || undefined,
      photos,
      posts: s.posts || [],
    });
    console.log(`  ✓ ${photos.length} photos, ${(s.posts || []).length} posts`);
  }

  // Last check before writing: nothing newer than the cutoff may leave this machine.
  if (out.some(s => s.end > cutoff)) throw new Error('Refusing to publish a stop newer than the cutoff.');

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify({ stops: out }, null, 2) + '\n');
  console.log(`\nWrote ${path.relative(ROOT, OUT_JSON)}. Review it, then commit and push.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
