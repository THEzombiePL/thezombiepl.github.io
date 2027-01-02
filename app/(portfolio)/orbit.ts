import * as T from 'three';
import { withBasePath } from '@/lib/basePath';
import { sampleHead } from './head';
import { createTrail } from './trail';

const { smoothstep, lerp } = T.MathUtils;

export function mount(root: HTMLElement, canvas: HTMLCanvasElement, fail: () => void) {
	const avatar = root.querySelector<HTMLElement>('[data-avatar]');
	const showcase = root.querySelector<HTMLElement>('[data-work]');
	const panel = root.querySelector<HTMLElement>('[data-screen]');
	const page = root.closest('main');
	const portrait = page?.querySelector<HTMLElement>('[data-portrait]');
	const pin = canvas.parentElement;
	if (!pin || !avatar || !showcase || !panel || !page || !portrait)
		throw new Error('Missing stage');
	const lite =
		matchMedia('(pointer: coarse), (max-width: 800px)').matches ||
		navigator.hardwareConcurrency <= 4;
	const renderer = new T.WebGLRenderer({
		canvas,
		alpha: true,
		antialias: !lite,
		powerPreference: 'low-power',
	});
	const camera = new T.PerspectiveCamera(36, 1, 0.1, 150);
	const scene = new T.Scene();
	const key = new T.DirectionalLight(0xfffaf0, 2.4);
	key.position.set(-4, 7, 5);
	const rim = new T.DirectionalLight(0x67ffda, 3.8);
	rim.position.set(6, 2, -4);
	scene.add(key, rim, new T.HemisphereLight(0xe4fdfc, 0x596878, 1.35));
	let seed = 23;
	const random = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};

	const material = lite
		? new T.MeshLambertMaterial()
		: new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.18 });
	const head = new T.InstancedMesh(new T.BoxGeometry(), material, lite ? 384 : 768);
	head.frustumCulled = false;
	const helper = new T.Object3D();
	const orbit = new T.Group();
	const ringMaterial = new T.MeshBasicMaterial({
		color: 0x9afdda,
		transparent: true,
		opacity: 0.43,
		depthWrite: false,
	});
	for (const [radius, arc, offset] of [
		[3.06, 5.75, 0],
		[3.18, 2, 2.6],
		[3.18, 1, 5.4],
	]) {
		const ring = new T.Mesh(
			new T.TorusGeometry(radius, lite ? 0.013 : 0.006, lite ? 3 : 5, lite ? 64 : 160, arc),
			ringMaterial,
		);
		ring.rotation.z = offset;
		orbit.add(ring);
	}
	const glint = new T.MeshBasicMaterial({ color: 0xd9fff5 });
	for (const a of [0, 2.4, 4.6]) {
		const bead = new T.Mesh(
			new T.SphereGeometry(a === 0 ? 0.054 : 0.026, lite ? 6 : 16, lite ? 4 : 12),
			glint,
		);
		bead.position.set(3.06 * Math.cos(a), 3.06 * Math.sin(a), 0);
		orbit.add(bead);
	}
	const fragments = new T.InstancedMesh(new T.BoxGeometry(0.24, 0.24, 0.24), material, 72);
	for (let i = 0; i < fragments.count; i++) {
		const angle = random() * Math.PI * 2;
		// Keep the mobile orbit inside the canvas without a composited CSS mask.
		const r = 2.65 + random() * (lite ? 1.15 : 2);
		helper.position.set(Math.cos(angle) * r, Math.sin(angle) * r * 0.83, random() * 2 - 1);
		helper.rotation.set(random() * 5, random() * 4, random() * 4);
		helper.scale.setScalar(0.11 + random() ** 3 * 0.76);
		helper.updateMatrix();
		fragments.setMatrixAt(i, helper.matrix);
		fragments.setColorAt(
			i,
			new T.Color([0x92eac0, 0x378577, 0xc3eda2, 0x438487, 0x2a6056][i % 5]),
		);
	}
	const trail = createTrail(portrait, fragments, lite);
	const specks = new T.BufferGeometry();
	specks.setAttribute(
		'position',
		new T.Float32BufferAttribute(
			Array.from({ length: lite ? 144 : 650 }, () => [
				(random() - 0.5) * 16,
				(random() - 0.5) * 12,
				random() * 6 - 3,
			]).flat(),
			3,
		),
	);
	const stars = new T.Points(
		specks,
		new T.PointsMaterial({
			color: 0xa0eaca,
			size: 0.016,
			transparent: true,
			opacity: lite ? 0.42 : 0.65,
		}),
	);
	scene.add(head, orbit, fragments, stars);

	let tiles: ReturnType<typeof sampleHead> = [];

	let frame = 0,
		last = 0,
		time = 0;
	let scroll = Number.NaN,
		progress = 0,
		blend = 0,
		lastProgress = -1;
	let active = false,
		enabled = true,
		disposed = false,
		visible = true;
	let height = 0,
		mobile = false,
		sceneSize = 0,
		size = 0,
		gather = 0,
		seam = 0;
	let startSize = 0,
		endSize = 0,
		startX = 0,
		endX = 0,
		startY = 0,
		endY = 0,
		travel = 0;

	const start = () => {
		if (active && enabled && !disposed && tiles.length && !frame)
			frame = requestAnimationFrame(draw);
	};
	const stop = () => {
		cancelAnimationFrame(frame);
		frame = 0;
		last = 0;
	};
	const resize = () => {
		scroll = Number.NaN;
		height = pin.clientHeight;
		mobile = pin.clientWidth <= 800;
		const top = root.getBoundingClientRect().top;
		const a = avatar.getBoundingClientRect(),
			b = panel.getBoundingClientRect();
		startX = a.left + a.width / 2;
		endX = b.left + b.width / 2;
		startY = a.top + a.height / 2 - top;
		endY = b.top + b.height / 2 - top;
		travel = showcase.offsetTop;
		seam = mobile ? b.bottom - top - travel + 18 : root.offsetHeight - travel;
		trail.measure(top + travel, height);
		startSize = Math.min(a.width * 0.53, a.height * 0.55);
		endSize = b.width * 0.52;
		sceneSize = Math.max(startSize, endSize, 1);

		// Only allocate the rectangle covered by the radial mask. Move it with CSS on scroll.
		const w = Math.ceil(sceneSize * 2.52),
			h = Math.ceil(sceneSize * 2.1);
		const ratio = Math.min(
			window.devicePixelRatio,
			lite ? 1 : 1.5,
			Math.sqrt((lite ? 155000 : 2500000) / (w * h)),
		);
		if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
		renderer.setSize(w, h);
		camera.aspect = w / h;
		camera.zoom = height / h;
		camera.position.z = (3.45 * height) / (sceneSize * 2 * Math.tan(Math.PI / 10));
		camera.updateProjectionMatrix();
		start();
	};

	const updateLayout = () => {
		const top = root.getBoundingClientRect().top;
		progress = smoothstep(-top / travel, 0, 1);
		blend = smoothstep(progress, 0.05, 0.97);
		// Curve behind the copy on phones without hiding the swarm or changing its buffer size.
		const anchor = mobile ? lerp(progress, blend, 0.4) : blend;
		const arc = mobile ? Math.sin(Math.PI * anchor) : 0;
		const px = lerp(startX, endX, anchor) + arc * sceneSize * 0.42;
		const py = mobile
			? lerp(startY, endY, anchor) + top
			: lerp(
					Math.max(startY + top, height * 0.48),
					Math.min(endY + top, height * 0.5),
					blend,
				);
		const route = trail.layout(Math.max(0, -top - travel), height, mobile, seam);
		gather = route.gather;
		visible = !route.done;
		if (!visible) {
			canvas.style.opacity = '0';
			return;
		}
		size = lerp(lerp(startSize, endSize, anchor), Math.min(290, height * 0.36), gather);
		const opacity = mobile
			? 1 - 0.72 * smoothstep(progress, 0.08, 0.24) * (1 - smoothstep(progress, 0.43, 0.76))
			: 1;
		const x = lerp(px, route.x, route.across);
		const y = lerp(py, route.y, gather);
		canvas.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${size / sceneSize})`;
		canvas.style.opacity = String(opacity * route.opacity);
		panel.style.setProperty('--depth', `${(1 - progress) * -380}px`);
	};
	let lastWork = '';
	const targetTint = new T.Color();
	const tint = new T.Color();
	const target = new T.Vector3(),
		direction = new T.Vector3();
	const placements = Array.from({ length: head.count }, () => {
		const angle = random() * 2 * Math.PI;
		return { angle, radius: 2.55 + random() * 1.5, size: 0.016 + random() ** 4 * 0.112 };
	});
	const draw = (now: number) => {
		frame = 0;
		const moved = scroll !== window.scrollY;

		if (moved) {
			scroll = window.scrollY;
			updateLayout();
		}
		if (!root.dataset.ready) root.dataset.ready = 'true';
		if (!visible) {
			last = 0;
			return;
		}
		// Once the orbit has gathered, only scrolling changes the scene.
		if (last && (lite || !moved) && now - last < 1000 / 30 - 1) {
			start();
			return;
		}
		if (gather < 1) start();
		// Freeze the particle phase during a pause, even if the tab was hidden for minutes.
		const delta = last ? Math.min(now - last, 100) : 0;
		time += delta / 1000;
		const ease = 1 - Math.exp(-0.006 * delta);
		last = now;
		const work = showcase.dataset.work ?? '';
		if (work !== lastWork) {
			targetTint.set(
				work === 'cordkit' ? 0x007e89 : work === 'zombiebot' ? 0x665ac0 : 0xc96732,
			);
			if (!lastWork) tint.copy(targetTint);
			lastWork = work;
		}
		tint.lerp(targetTint, ease);
		const expansion = smoothstep(progress, 0.01, mobile ? 0.81 : 0.88);
		// On low-power devices the gallery uses a single rotating group, without
		// recomputing and uploading all the skin transforms each frame.
		const fade = lite ? smoothstep(progress, 0.76, 0.96) : gather;
		head.visible = fade < 1;
		const phase = lite ? expansion : time;
		const floating = Math.sin(time * 1.1) * 0.07;
		head.position.y = floating;
		head.rotation.set(
			0.25 * (1 - expansion),
			(-0.49 + Math.sin(time * 0.66) * 0.05) * (1 - expansion),
			-0.092 * (1 - expansion),
		);
		// On mobile the scatter follows scroll alone. Between gestures the whole mesh
		// floats without any per-tile work.
		if (head.visible && (lastProgress !== progress || (!lite && expansion > 0))) {
			lastProgress = progress;
			const spread = Math.sin(expansion * Math.PI) * 0.52;
			tiles.forEach(({ center, rotation, step, spin: twist, flight }, i) => {
				const p = placements[i];
				const angle = p.angle + phase * 0.14 + expansion * twist * 1.8;
				const radius = p.radius;
				target.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62, twist * 2);
				direction.copy(flight).multiplyScalar(spread);
				helper.position.lerpVectors(center, target, expansion).add(direction);
				helper.rotation.set(
					twist * expansion * 6,
					twist * expansion * 8,
					expansion * (twist * 5 + phase * 0.42),
				);
				helper.quaternion.multiply(rotation);
				const small = p.size * 0.8 * (1 - fade);
				const side = lerp(step, small, expansion);
				helper.scale.set(side, side, lerp(0.075, small, expansion));
				helper.updateMatrix();
				head.setMatrixAt(i, helper.matrix);
			});
			head.instanceMatrix.needsUpdate = true;
		}
		orbit.rotation.set(1.2 - 0.32 * blend, 0.12, time * 0.21);
		orbit.rotation.order = 'YXZ';
		orbit.rotateOnWorldAxis(axis, -0.35 + blend * 0.48);
		orbit.position.y = floating;
		orbit.visible = stars.visible = gather < 1;
		orbit.scale.setScalar(1 - gather);
		stars.material.opacity = (lite ? 0.42 : 0.65) * (1 - gather);
		ringMaterial.color.set(0x91fbd6).lerp(tint, blend);
		ringMaterial.opacity = 0.5 - 0.3 * blend;
		stars.rotation.z = time * 0.011;
		const compact = lite ? fade : 0;
		fragments.rotation.set(0, blend * (0.92 - 0.65 * compact), time * 0.048);
		fragments.scale.setScalar(1 - 0.55 * blend * (1 - compact));
		if (lite) fragments.scale.y *= 0.85 - 0.1 * compact;
		trail.draw(size);
		renderer.render(scene, camera);
	};
	const axis = new T.Vector3(0, 0, 1);
	window.addEventListener('scroll', start, { passive: true });
	const observer = new IntersectionObserver(([entry]) => {
		active = entry.isIntersecting;
		if (active) start();
		else stop();
	});
	observer.observe(page);
	const resizer = new ResizeObserver(resize);
	resizer.observe(pin);
	resizer.observe(avatar);
	resizer.observe(root);
	resizer.observe(panel);
	resizer.observe(page);
	resizer.observe(portrait);
	resize();
	const texture = new T.TextureLoader().load(
		withBasePath('/images/skin.png'),
		(tex) => {
			if (disposed) return;
			tiles = sampleHead(tex.image, random, lite);
			head.count = tiles.length;
			tiles.forEach(({ color }, i) => {
				head.setColorAt(i, color);
			});
			start();
		},
		undefined,
		() => {
			if (!disposed) fail();
		},
	);
	return {
		setMotion(on: boolean) {
			enabled = on;
			if (on) {
				scroll = Number.NaN;
				start();
			} else {
				stop();
				trail.reset();
				delete root.dataset.ready;
				panel.style.removeProperty('--depth');
			}
		},
		dispose() {
			disposed = true;
			stop();
			trail.reset();
			window.removeEventListener('scroll', start);
			observer.disconnect();
			resizer.disconnect();
			delete root.dataset.ready;
			texture.dispose();
			scene.traverse((obj) => {
				if (obj instanceof T.Mesh || obj instanceof T.Points) {
					obj.geometry.dispose();
					obj.material.dispose();
				}
				if (obj instanceof T.InstancedMesh) obj.dispose();
			});
			renderer.dispose();
		},
	};
}
