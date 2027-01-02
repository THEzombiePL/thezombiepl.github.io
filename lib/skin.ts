// Minecraft 64 × 64 texture atlas. Faces are ordered front, right, back, left, top, bottom.
export function skinFaces(u: number, v: number, w: number, h: number, d: number) {
	return [
		[u + d, v + d, w, h, 0, 0, d],
		[u + d + w, v + d, d, h, 0, 90, w],
		[u + 2 * d + w, v + d, w, h, 0, 180, d],
		[u, v + d, d, h, 0, -90, w],
		[u + d, v, w, d, 90, 0, h],
		[u + d + w, v, w, d, -90, 0, h],
	] as const;
}
