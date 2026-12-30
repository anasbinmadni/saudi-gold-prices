// Generates favicon.ico + PNG icons from public/favicon.svg at build time,
// so binary icon files never need to be committed.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
// Light canvas tile (#FAFAF9) behind the ingot so the PNG/ICO set reads on dark tab bars
// and iOS home screens (which fill transparency with black). favicon.svg stays transparent.
const withBg = svg.replace('>', '><rect width="32" height="32" rx="6" fill="#FAFAF9"/>', 1);
const buf = Buffer.from(withBg);

async function png(size) {
  return sharp(buf, { density: 300 }).resize(size, size).png().toBuffer();
}

for (const [size, name] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), await png(size));
}

// ICO container with PNG-compressed entries (16/32/48).
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = 6 + sizes.length * 16;
const entries = sizes.map((size, i) => {
  const e = Buffer.alloc(16);
  e[0] = size; e[1] = size; e[2] = 0; e[3] = 0;
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(images[i].length, 8); e.writeUInt32LE(offset, 12);
  offset += images[i].length;
  return e;
});
writeFileSync(new URL('../public/favicon.ico', import.meta.url), Buffer.concat([header, ...entries, ...images]));
console.log('icons generated: favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png');

// OG share image: rasterise the SVG source design to the 1200x630 PNG that
// og:image / twitter:image point to, so no binary needs to be committed.
const ogSvg = readFileSync(new URL('../public/og-image.svg', import.meta.url));
await sharp(ogSvg).png().toFile(new URL('../public/og-image.png', import.meta.url).pathname);
console.log('og image generated: og-image.png (1200x630)');
