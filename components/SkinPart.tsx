import { withBasePath } from '@/lib/basePath';
import { skinFaces } from '@/lib/skin';

type Props = {
	width: number;
	height: number;
	depth: number;
	origin: [number, number];
	outer: [number, number];
	className?: string;
};
export function SkinPart({ width, height, depth, origin, outer, className }: Props) {
	return (
		<div
			className={className}
			style={{ width: `${width}em`, height: `${height}em`, transformStyle: 'preserve-3d' }}
		>
			{[origin, outer].map(([u, v], layer) =>
				skinFaces(u, v, width, height, depth).map(([x, y, w, h, rx, ry, z]) => {
					const extra = layer ? (height === 8 ? 1 : 0.5) : 0;
					return (
						<i
							key={`${x}-${y}`}
							style={{
								position: 'absolute',
								top: '50%',
								left: '50%',
								backfaceVisibility: 'hidden',
								width: `${w + extra}em`,
								height: `${h + extra}em`,
								transform: `translate(-50%,-50%) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(${(z + extra) / 2}em)`,
								backgroundImage: `url("${withBasePath('/images/skin.png')}")`,
								backgroundSize: `${6400 / w}% ${6400 / h}%`,
								backgroundPosition: `${(100 * x) / (64 - w)}% ${(100 * y) / (64 - h)}%`,
								imageRendering: 'pixelated',
								filter:
									ry === 90
										? 'brightness(.77)'
										: ry === -90
											? 'brightness(.86)'
											: rx === 90
												? 'brightness(1.09)'
												: undefined,
							}}
						/>
					);
				}),
			)}
		</div>
	);
}
