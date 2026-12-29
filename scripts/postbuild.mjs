// Finishes the static export in out/, after `next build`:
// 1. copies in the files made while the pages built (Notion images, rss.xml)
// 2. draws each page's share image from its title and description
// 3. shrinks the photos, which are camera originals of up to 5 MB
import { ImageResponse } from '@vercel/og';
import { existsSync } from 'fs';
import { cp, mkdir, readFile, readdir, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import { createElement as h } from 'react';
import sharp from 'sharp';

const OUT = 'out';
const MAX_PHOTO_WIDTH = 1000;

const files = async (dir) =>
  (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

if (!existsSync('.build-files/rss.xml')) {
  throw new Error('The notes were not built: .build-files/rss.xml is missing.');
}
await cp('.build-files', OUT, { recursive: true });

// Share images
const font = await readFile('public/assets/font/Inter.ttf');
const avatar = `data:image/jpeg;base64,${await readFile(
  'public/assets/blog/authors/meharpal.jpeg',
  'base64',
)}`;

const card = (title, description) =>
  h(
    'div',
    { tw: 'h-full w-full bg-[#FB2576] pb-1 flex flex-col' },
    h(
      'div',
      { tw: 'w-full h-full flex flex-col items-start justify-start bg-zinc-900 text-zinc-100 p-8' },
      h('div', { tw: 'self-end text-2xl text-zinc-500' }, 'meharpalbasi.com'),
      h(
        'div',
        { tw: 'w-full mt-auto flex items-start justify-start' },
        h(
          'div',
          { tw: 'flex flex-col mt-auto max-w-2xl' },
          h('h1', { tw: 'text-5xl mt-auto' }, title),
          description && h('h2', { tw: 'text-2xl text-zinc-200' }, description),
        ),
        h('img', { tw: 'rounded-lg w-32 h-32 self-end ml-auto', src: avatar }),
      ),
    ),
  );

const decode = (text = '') =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

let cards = 0;
for (const file of (await files(OUT)).filter((name) => name.endsWith('.html'))) {
  const html = await readFile(file, 'utf8');
  const meta = (name) =>
    decode(html.match(new RegExp(`<meta property="${name}" content="([^"]*)"`))?.[1]);
  const image = meta('og:image');
  if (!image) continue;

  const response = new ImageResponse(card(meta('og:title'), meta('og:description')), {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Inter', data: font, style: 'normal' }],
  });
  const target = join(OUT, decodeURIComponent(new URL(image).pathname));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
  cards += 1;
}

// Photos
const photos = (await files(join(OUT, '_next/static/media'))).filter((name) =>
  /\.jpe?g$/.test(name),
);
let before = 0;
let after = 0;
await Promise.all(
  photos.map(async (file) => {
    const original = await readFile(file);
    const small = await sharp(original)
      .rotate()
      .resize({ width: MAX_PHOTO_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
    before += original.length;
    after += Math.min(original.length, small.length);
    if (small.length < original.length) await writeFile(file, small);
  }),
);

const mb = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;
console.log(`${cards} share images; ${photos.length} photos, ${mb(before)} to ${mb(after)}`);
