import * as T from 'three';

const { lerp, smoothstep, clamp } = T.MathUtils;

// Reuse the orbiting cubes. Keep their original transforms so reversing the
// scroll always returns each cube to its own place, even after jumping to #about.
export function createTrail(portrait: HTMLElement, cubes: T.InstancedMesh, lite: boolean) {
	const home = Array.from({ length: cubes.count }, (_, i) => {
		const matrix = new T.Matrix4(),
			position = new T.Vector3(),
			quaternion = new T.Quaternion(),
			scale = new T.Vector3();
		cubes.getMatrixAt(i, matrix);
		matrix.decompose(position, quaternion, scale);
		return { matrix, position, quaternion, scale };
	});
	const count = lite ? Math.ceil(home.length / 2) : home.length;
	const tile = new T.Object3D();
	const point = new T.Vector3();
	const rotation = new T.Quaternion();
	const spin = new T.Euler();
	let skinY = 0,
		skinX = 0,
		skinWidth = 0,
		skinHeight = 0,
		buildDistance = 1,
		gutter = 0;
	let gather = 0,
		follow = 0,
		arrival = 0,
		row = 0,
		distance = 0;
	let changed = false;
	let lastRow = 1;

	function measure(top: number, height: number) {
		const rect = portrait.getBoundingClientRect();
		skinY = rect.top - top;
		skinX = rect.left + rect.width / 2;
		skinWidth = rect.width;
		skinHeight = rect.height;
		gutter = rect.left;
		// Finish by the #about anchor, even in landscape or close to the page end.
		const sectionTop = portrait.closest('section')?.getBoundingClientRect().top ?? rect.top;
		const remaining = document.documentElement.scrollHeight - (rect.top + window.scrollY);
		buildDistance = Math.max(
			1,
			Math.min(height * 0.62 + skinHeight / 2, height - (rect.top - sectionTop), remaining),
		);
	}

	function reveal(value: number) {
		if (lastRow === value) return;
		lastRow = value;
		portrait.toggleAttribute('data-building', value < 1);
		if (value < 1) portrait.style.setProperty('--row', `${Math.round(value * 38) - 2}em`);
		else portrait.style.removeProperty('--row');
	}

	function layout(scroll: number, height: number, mobile: boolean, seam: number) {
		// Cross below the preview on phones and along the divider on desktop.
		const span = mobile ? Math.min(290, height * 0.43) : Math.min(seam * 0.8, height * 0.64);
		const across = smoothstep(scroll, span * 0.08, span * 0.87);
		gather = smoothstep(scroll, 0, span * 0.65);
		follow = smoothstep(scroll, span * 0.78, span * 1.21);
		distance = Math.max(0, scroll - span * 0.65);
		const edge = gutter * 0.49;
		const top = skinY - scroll;
		const progress = clamp((height - top) / buildDistance, 0, 1);
		arrival = smoothstep(progress, 0, 0.27);
		row = smoothstep(progress, 0.21, 0.96);
		reveal(row);
		const y = lerp(Math.max(seam - scroll, height * 0.12), height * 0.5, follow);
		return {
			x: lerp(edge, skinX, arrival),
			y: lerp(y, top + ((row * 38 - 2) / 34) * skinHeight, arrival),
			across,
			gather,
			done: row === 1,
			opacity: lerp(1, mobile ? 0.65 : 0.82, gather) * (1 - smoothstep(progress, 0.84, 0.96)),
		};
	}

	function draw(size: number) {
		cubes.count = gather === 1 ? count : home.length;
		if (!gather) {
			if (changed) {
				home.forEach((start, i) => {
					cubes.setMatrixAt(i, start.matrix);
				});
				cubes.instanceMatrix.needsUpdate = true;
				changed = false;
			}
			return;
		}
		changed = true;
		// Positions below are in CSS pixels around the canvas centre. Bake the
		// carousel group's rotation into the starting pose before moving the cubes.
		const units = 3.45 / size;
		const width = Math.min(42, gutter * 0.4);
		const length = size * lerp(0.38, 0.86, follow);
		const wave = distance / 105;
		const spread =
			skinWidth *
			(0.25 + 0.19 * smoothstep(row, 0.21, 0.31) - 0.13 * smoothstep(row, 0.59, 0.68));
		for (let i = 0; i < cubes.count; i++) {
			const start = home[i];
			const seed = i * 2.4;
			const t = (i / count + distance / 450) % 1;
			const envelope = Math.sin(t * Math.PI);
			const strand = Math.sin(wave + t * 5 + seed) * 0.45 + Math.sin(wave + t * 7) * 0.5;
			// Sweep up into the exposed edge of the model, from the left margin.
			const x = lerp(
				width * strand,
				spread * Math.sin(seed) * smoothstep(t, 0, 0.57) - (1 - t) ** 3 * skinWidth * 0.66,
				arrival,
			);
			const y = lerp(
				(t - 0.5) * length,
				skinHeight * ((1 - t) * (0.18 + 0.11 * Math.cos(seed)) - 0.42 * (1 - t) ** 4),
				arrival,
			);
			point.set(x * units, -y * units, Math.cos(seed) * 0.24);
			tile.position
				.copy(start.position)
				.multiply(cubes.scale)
				.applyQuaternion(cubes.quaternion)
				.lerp(point, gather);
			spin.set(seed, wave + seed, t * 4);
			rotation.setFromEuler(spin);
			tile.quaternion
				.multiplyQuaternions(cubes.quaternion, start.quaternion)
				.slerp(rotation, gather);
			const pixels = lerp(lite ? 4 : 7, skinHeight / 31, arrival) * (0.44 + start.scale.x);
			const scale = i < count ? ((pixels * units) / 0.24) * envelope : 0;
			tile.scale
				.copy(cubes.scale)
				.multiplyScalar(start.scale.x)
				.lerp(point.setScalar(scale), gather);
			tile.updateMatrix();
			cubes.setMatrixAt(i, tile.matrix);
		}
		cubes.quaternion.identity();
		cubes.scale.setScalar(1);
		cubes.instanceMatrix.needsUpdate = true;
	}
	return { measure, layout, draw, reset: () => reveal(1) };
}
