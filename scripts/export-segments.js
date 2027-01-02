// Next 16.5 exports nested RSC segments using OS separators on Windows.
// The client requests dotted filenames, as generated on Linux.
import { copyFile, readdir } from 'node:fs/promises';
import path from 'node:path';

if (process.platform === 'win32') {
	const out = path.resolve('out');
	for (const file of await readdir(out, { recursive: true })) {
		const parts = file.split(path.sep);
		const start = parts.findIndex((part) => part.startsWith('__next.'));
		if (start < 0 || start === parts.length - 1 || !file.endsWith('.txt')) continue;
		const filename = parts.slice(start).join('.');
		await copyFile(path.join(out, file), path.join(out, ...parts.slice(0, start), filename));
	}
}
