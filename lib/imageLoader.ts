import type { ImageLoaderProps } from 'next/image';
import widths from './image-widths.json';

export default function imageLoader({ src, width }: ImageLoaderProps) {
	if (!widths.includes(width) || !src.endsWith('.webp')) return src;
	return src.replace(/\.webp$/, `.${width}.webp`);
}
