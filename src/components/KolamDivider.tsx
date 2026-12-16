import { useEffect, useRef } from 'react';
import { gsap } from '../lib/motion';

interface KolamDividerProps {
  variant?: 'diamond' | 'lotus' | 'knot';
  reducedMotion: boolean;
}

/**
 * Editorial kolam SVG divider that draws its stroke when scrolled into view.
 */
export function KolamDivider({
  variant = 'diamond',
  reducedMotion,
}: KolamDividerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;

    const ctx = gsap.context(() => {
      const paths = wrapRef.current?.querySelectorAll<SVGPathElement>('.kolam-draw');
      if (!paths?.length) return;

      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 88%',
          once: true,
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="mx-auto flex w-full max-w-4xl items-center gap-4 px-6 py-8 sm:py-10"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#4A2C17]/20 to-[#4A2C17]/30" />

      <svg viewBox="0 0 80 40" className="h-9 w-18 shrink-0">
        {variant === 'diamond' && (
          <>
            <path
              className="kolam-draw"
              d="M40 4 L56 20 L40 36 L24 20 Z"
              fill="none"
              stroke="#1F4D2B"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              className="kolam-draw"
              d="M14 20 C24 8, 56 8, 66 20 C56 32, 24 32, 14 20 Z"
              fill="none"
              stroke="#E9A81C"
              strokeWidth="1.4"
            />
            <circle cx="40" cy="20" r="2.2" fill="#A4231F" />
          </>
        )}

        {variant === 'lotus' && (
          <>
            <path
              className="kolam-draw"
              d="M40 5 C48 14, 48 26, 40 35 C32 26, 32 14, 40 5 Z"
              fill="none"
              stroke="#1F4D2B"
              strokeWidth="1.6"
            />
            <path
              className="kolam-draw"
              d="M20 20 C28 11, 52 11, 60 20 C52 29, 28 29, 20 20 Z"
              fill="none"
              stroke="#E9A81C"
              strokeWidth="1.4"
            />
            <circle cx="40" cy="20" r="2" fill="#A4231F" />
            <circle cx="13" cy="20" r="1.5" fill="#1F4D2B" />
            <circle cx="67" cy="20" r="1.5" fill="#1F4D2B" />
          </>
        )}

        {variant === 'knot' && (
          <>
            <path
              className="kolam-draw"
              d="M18 20 C18 9, 34 9, 40 20 C46 31, 62 31, 62 20 C62 9, 46 9, 40 20 C34 31, 18 31, 18 20 Z"
              fill="none"
              stroke="#1F4D2B"
              strokeWidth="1.6"
            />
            <circle cx="29" cy="20" r="1.8" fill="#E9A81C" />
            <circle cx="51" cy="20" r="1.8" fill="#E9A81C" />
          </>
        )}
      </svg>

      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#4A2C17]/20 to-[#4A2C17]/30" />
    </div>
  );
}
