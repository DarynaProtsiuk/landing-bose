import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { cutoutBlack } from './cutout.js';

const SOURCE_DIR = 'images-source';
const OUTPUT_DIR = 'src/assets/images';

const PRESETS = {
  hero: { widths: [744, 1260, 2504], ratio: 1912 / 2504 },
  banner: { widths: [744, 1440, 2880], ratio: 1220 / 2880 },
  speaker: { widths: [324, 648], ratio: 1 },
  speaker: { widths: [324, 648], ratio: 1, cutout: true },
  product: { widths: [400, 648, 1344], ratio: null },
};

const QUALITY = { avif: 55, webp: 80, jpg: 82 };
const SOURCE_EXT = /\.(jpe?g|png|webp)$/i;

const files = (await readdir(SOURCE_DIR)).filter((file) => SOURCE_EXT.test(file));

await rm(OUTPUT_DIR, { recursive: true, force: true });
await mkdir(OUTPUT_DIR, { recursive: true });

for (const file of files) {
  const name = path.parse(file).name;
  const preset = PRESETS[name.split('-')[0]];

  if (!preset) {
    console.warn(`Пропущено ${file}: немає пресета для префікса "${name.split('-')[0]}"`);
    continue;
  }

  const inputPath = path.join(SOURCE_DIR, file);
  const input = preset.cutout ? await cutoutBlack(inputPath) : inputPath;
  const metadata = await sharp(input).metadata();
  const ratio = preset.ratio ?? metadata.height / metadata.width;

  for (const width of preset.widths) {
    const height = Math.round(width * ratio);
    const base = sharp(input).resize(width, height, { fit: 'cover' });
    const target = path.join(OUTPUT_DIR, `${name}-${width}`);

    await Promise.all([
      base.clone().avif({ quality: QUALITY.avif }).toFile(`${target}.avif`),
      base.clone().webp({ quality: QUALITY.webp }).toFile(`${target}.webp`),
      base
        .clone()
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: QUALITY.jpg, mozjpeg: true })
        .toFile(`${target}.jpg`),
    ]);
  }

  console.log(`✔ ${file} → ${preset.widths.join(', ')}px (avif, webp, jpg)`);
}
