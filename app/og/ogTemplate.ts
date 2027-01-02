import path from 'node:path';
import sharp from 'sharp';
import type { Project } from '@/lib/mdx';
import { getMetadataBase } from '@/lib/siteUrl';
import { skinFaces } from '@/lib/skin';

function asset(src: string) {
	return sharp(path.join(process.cwd(), 'public', src));
}

function escapeXml(text: string) {
	return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

// Map the front, right and top of the original texture onto the projected cube.
async function head(accent: string) {
	const pixels = await asset('/images/skin.png').ensureAlpha().raw().toBuffer();
	const faces = skinFaces(0, 0, 8, 8, 8);
	function face(index: number, transform: string) {
		const [u, v] = faces[index];
		let tiles = '';
		for (let y = 0; y < 8; y++) {
			for (let x = 0; x < 8; x++) {
				const base = ((v + y) * 64 + u + x) * 4;
				const hat = base + 32 * 4;
				const start = pixels[hat + 3] ? hat : base;
				const color = pixels.toString('hex', start, start + 3);
				tiles += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="#${color}"/>`;
			}
		}
		return `<g transform="matrix(${transform})">${tiles}</g>`;
	}
	const orbit = 'cx="918" cy="301" rx="261" ry="81" transform="rotate(19 918 301)"';
	return `<ellipse ${orbit} stroke="${accent}" stroke-opacity=".53" fill="none" stroke-width="2"/>
		${face(4, '30 5 -14 10 862 108')}
		${face(1, '14 -10 -2 31 990 228')}
		${face(0, '30 5 -2 31 750 188')}
		<path d="M657 301 A261 81 0 0 0 1179 301" transform="rotate(19 918 301)" stroke="${accent}" stroke-width="2.5" fill="none"/>
		<g fill="${accent}">
			<circle cx="671" cy="216" r="8"/><circle cx="1080" cy="420" r="6"/>
			<path d="M700 141h17v17h-17z M1080 80h11v11h-11z M1064 485h23v23h-23z M789 513h12v12h-12z M695 402h8v8h-8z M1152 223h10v10h-10z"/>
		</g>`;
}

async function projectArt(project: Project) {
	const src =
		project.slug === 'cordkit'
			? '/images/cordkit-studio.webp'
			: project.slug === 'anti-vpn-list'
				? project.images?.[0]?.src
				: project.hero?.src;
	if (!src) return '';
	const {
		data,
		info: { width, height },
	} = await asset(src)
		.resize(540, 412, { fit: 'inside' })
		.png()
		.toBuffer({ resolveWithObject: true });
	const frame = `x="${884 - width / 2}" y="${315 - height / 2}" width="${width}" height="${height}"`;
	return `<defs><clipPath id="frame"><rect ${frame} rx="22"/></clipPath></defs>
		<image ${frame} clip-path="url(#frame)" xlink:href="data:image/png;base64,${data.toString('base64')}"/>
		<rect ${frame} rx="22" stroke="#85f3cb" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
}

export async function ogTemplate(project?: Project) {
	const ink = '#f0faf6';
	const accent = '#85f3cb';
	const background = '#071413';
	const graphic = project ? await projectArt(project) : await head(accent);
	const name = escapeXml(project?.title ?? 'Tworzę boty');
	const line = project ? project.tech.slice(0, 3).join(' · ') : 'i aplikacje.';
	const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Arial, Helvetica, sans-serif">
		<defs>
			<radialGradient id="halo" cx="76%" cy="47%" r="49%">
				<stop stop-color="#196359"/><stop offset="1" stop-color="${background}"/>
			</radialGradient>
			<pattern id="grid" width="52" height="52" patternUnits="userSpaceOnUse">
				<path d="M0 52V0H52" stroke="${accent}" stroke-opacity=".13" stroke-width="1.5" fill="none"/>
			</pattern>
		</defs>
		<rect width="1200" height="630" fill="url(#halo)"/>
		<rect width="1200" height="630" fill="url(#grid)"/>
		<path d="M67 70h16v16H67z M87 70h16v16H87z M67 90h16v16H67z M92 94h12v12H92z" fill="${accent}"/>
		<g fill="${ink}" font-weight="bold">
			<text x="121" y="100" font-size="36" letter-spacing="-1">THEzombiePL</text>
			<text x="62" y="303" font-size="${project ? Math.min(77, 890 / name.length) : 94}" letter-spacing="-3">${name}</text>
			<text x="62" y="${project ? 366 : 402}" font-size="${project ? 26 : 94}" letter-spacing="${project ? 0 : -3}" fill="${accent}">${escapeXml(line)}</text>
		</g>
		<path d="M68 540H122" stroke="${accent}" stroke-width="5"/>
		<text x="142" y="550" font-size="30" fill="${ink}">${project ? escapeXml(getMetadataBase().host) : 'Fullstack developer'}</text>
		${graphic}
	</svg>`;
	return sharp(Buffer.from(svg)).png().toBuffer();
}
