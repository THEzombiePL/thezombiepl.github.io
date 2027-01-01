import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import widths from '../lib/image-widths.json' with { type: 'json' };

const directory = path.resolve('out/images');
for (const name of await readdir(directory)) {
	if (!name.endsWith('.webp') || /\.\d+\.webp$/.test(name)) continue;
	const source = sharp(path.join(directory, name));
	for (const size of widths) {
		const target = name.replace(/\.webp$/, `.${size}.webp`);
		await source
			.clone()
			.resize({ width: size, withoutEnlargement: true })
			.webp({ quality: 85 })
			.toFile(path.join(directory, target));
	}
}
