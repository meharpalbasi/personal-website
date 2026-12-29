import { mkdir, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import sharp from 'sharp';

const MAX_IMAGE_WIDTH = 1600;

/** Files made while the pages build. scripts/postbuild.mjs copies them into out/. */
export async function writeBuildFile(path: string, data: string | Buffer) {
  const file = join(process.cwd(), '.build-files', path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);

  return `/${path}`;
}

/**
 * Notion's links to uploaded files stop working after an hour, so a built page needs
 * its own copy. Returns the path the copy is served at.
 */
export async function copyNotionFile(id: string, url: string, data: Buffer) {
  const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'file').replace(
    /[^\w.-]+/g,
    '-',
  );

  if (!/\.(jpe?g|png|webp|heic|tiff?)$/i.test(name)) {
    return writeBuildFile(`notion/${id}/${name}`, data);
  }

  const image = await sharp(data)
    .rotate()
    .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  return writeBuildFile(`notion/${id}/${name.replace(/\.\w+$/, '.webp')}`, image);
}
