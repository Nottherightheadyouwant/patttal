import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Samples up to 4 vivid accent colours from the upper zigzag toran strip
 * of the supplied logo image and updates `--color-toran-1..4` CSS variables.
 * Fails silently if no logo asset is loaded yet or canvas access is blocked.
 */
export function sampleToranPaletteFromImage(img: HTMLImageElement): void {
  try {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const width = 96;
    const height = Math.max(24, Math.round((img.naturalHeight / img.naturalWidth) * width));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, width, height);
    // Sample the bottom toran band (70%..84% height) where the multicolour zigzags sit
    const startY = Math.floor(height * 0.7);
    const endY = Math.min(height, Math.ceil(height * 0.84));
    const bandHeight = Math.max(8, endY - startY);
    const { data } = ctx.getImageData(0, startY, width, bandHeight);

    const buckets = new Map<string, { r: number; g: number; b: number; count: number; sat: number }>();

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      // Ignore near-white ivory, near-black ink, and low-saturation grays
      if (sat < 0.28 || (r > 235 && g > 235 && b > 235) || (r < 25 && g < 25 && b < 25)) {
        continue;
      }

      // Quantize to coarse buckets so distinct toran hues separate cleanly
      const qr = Math.round(r / 32) * 32;
      const qg = Math.round(g / 32) * 32;
      const qb = Math.round(b / 32) * 32;
      const key = `${qr},${qg},${qb}`;
      const prev = buckets.get(key);
      if (prev) {
        prev.r += r;
        prev.g += g;
        prev.b += b;
        prev.count += 1;
      } else {
        buckets.set(key, { r, g, b, count: 1, sat });
      }
    }

    const ranked = Array.from(buckets.values())
      .filter((c) => c.count >= 3)
      .sort((a, b) => b.count * b.sat - a.count * a.sat);

    if (ranked.length === 0) return;

    const root = document.documentElement;
    for (let idx = 0; idx < Math.min(4, ranked.length); idx += 1) {
      const c = ranked[idx];
      const hex = `#${[
        Math.round(c.r / c.count),
        Math.round(c.g / c.count),
        Math.round(c.b / c.count),
      ]
        .map((v) => Math.min(255, Math.max(0, v)).toString(16).padStart(2, '0'))
        .join('')}`;
      root.style.setProperty(`--color-toran-${idx + 1}`, hex);
    }
  } catch {
    // Keep default palette tokens if sampling is unavailable
  }
}

export { gsap, ScrollTrigger };
