import { useEffect, useRef } from 'react';
import { BUSINESS } from '../content';
import { gsap } from '../lib/motion';
import { TempleBorder } from './TempleBorder';

interface FooterProps {
  reducedMotion: boolean;
  onOpenCrm: () => void;
}

/**
 * Editorial footer featuring a self-drawing kolam on scroll,
 * "Nandri, visit again", "Concept by Nexivo", and Owner CRM link.
 */
export function Footer({ reducedMotion, onOpenCrm }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !footerRef.current) return;

    const ctx = gsap.context(() => {
      const strokes = footerRef.current?.querySelectorAll<SVGPathElement>(
        '.footer-kolam-path'
      );
      if (!strokes?.length) return;

      strokes.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.to(strokes, {
        strokeDashoffset: 0,
        duration: 1.35,
        stagger: 0.16,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer
      ref={footerRef}
      className="relative overflow-x-clip bg-[#1F4D2B] text-[#F7EFDC]"
    >
      <TempleBorder flip />

      <div className="mx-auto flex max-w-4xl flex-col items-center px-5 pt-12 pb-28 text-center md:pb-14">
        {/* Self-drawing footer kolam */}
        <svg
          viewBox="0 0 160 160"
          className="h-28 w-28 sm:h-32 sm:w-32"
          aria-hidden="true"
        >
          <path
            className="footer-kolam-path"
            d="M80 14 C104 38, 122 56, 146 80 C122 104, 104 122, 80 146 C56 122, 38 104, 14 80 C38 56, 56 38, 80 14 Z"
            fill="none"
            stroke="#F7EFDC"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            className="footer-kolam-path"
            d="M80 34 C104 34, 126 56, 126 80 C126 104, 104 126, 80 126 C56 126, 34 104, 34 80 C34 56, 56 34, 80 34 Z"
            fill="none"
            stroke="#E9A81C"
            strokeWidth="1.75"
          />
          <path
            className="footer-kolam-path"
            d="M80 54 L106 80 L80 106 L54 80 Z"
            fill="none"
            stroke="#F7EFDC"
            strokeOpacity="0.85"
            strokeWidth="1.5"
          />
          <circle cx="80" cy="80" r="3.5" fill="#E9A81C" />
        </svg>

        <p className="mt-4 font-display text-2xl tracking-wide text-[#F7EFDC] sm:text-3xl">
          Nandri, visit again
        </p>
        <p className="mt-2 text-xs text-[#F7EFDC]/75 sm:text-sm">
          {BUSINESS.name} · {BUSINESS.shortLocation}
        </p>

        <div className="mt-7 h-px w-24 bg-[#F7EFDC]/20" aria-hidden="true" />

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[11px] tracking-[0.18em] text-[#F7EFDC]/65 uppercase">
          <span>Concept by Nexivo</span>
          <span aria-hidden="true">·</span>
          <a
            href="/crm"
            onClick={(e) => {
              e.preventDefault();
              onOpenCrm();
            }}
            className="rounded-full border border-[#F7EFDC]/25 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#F7EFDC]/90 transition hover:border-[#E9A81C] hover:text-[#E9A81C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9A81C]"
          >
            Owner CRM →
          </a>
        </div>
      </div>
    </footer>
  );
}
