import * as T from 'three';
import { skinFaces } from '@/lib/skin';

export function sampleHead(image: HTMLImageElement, random: () => number, visibleOnly: boolean) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('Canvas 2D unavailable');
	ctx.drawImage(image, 0, 0);
	const rgba = ctx.getImageData(0, 0, 64, 64).data;
	const tiles = [];
	for (const layer of [0, 1]) {
		const step = layer ? 0.4275 : 0.38;
		for (const [u, v, , , pitch, yaw] of skinFaces(layer * 32, 0, 8, 8, 8)) {
			// The fixed camera sees only the front, top and right side of the assembled head.
			if (visibleOnly && (pitch < 0 || yaw < 0 || yaw === 180)) continue;
			const rotation = new T.Quaternion().setFromEuler(
				new T.Euler((-pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0),
			);
			for (let y = 0; y < 8; y++)
				for (let x = 0; x < 8; x++) {
					const k = ((v + y) * 64 + u + x) * 4;
					if (!rgba[k + 3]) continue;
					const color = new T.Color().setRGB(
						rgba[k] / 255,
						rgba[k + 1] / 255,
						rgba[k + 2] / 255,
						T.SRGBColorSpace,
					);
					const center = new T.Vector3(
						(x - 3.5) * step,
						(3.5 - y) * step,
						step * 4 - 0.036,
					).applyQuaternion(rotation);
					const flight = center
						.clone()
						.normalize()
						.multiplyScalar(1 + random() * 3.8);
					tiles.push({ center, flight, color, rotation, step, spin: random() - 0.5 });
				}
		}
	}
	return tiles;
}
