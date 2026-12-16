import { useEffect, useRef } from 'react';
import { gsap } from '../lib/motion';

interface FilterCoffeeProps {
  reducedMotion: boolean;
}

/**
 * Scroll-driven filter coffee pour between brass tumbler and davara,
 * with rising liquid level and froth build-up.
 */
export function FilterCoffee({ reducedMotion }: FilterCoffeeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const tumblerRef = useRef<SVGGElement>(null);
  const streamRef = useRef<SVGPathElement>(null);
  const liquidRef = useRef<SVGRectElement>(null);
  const frothRef = useRef<SVGGElement>(null);
  const steamRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const stream = streamRef.current;
      if (stream) {
        const len = stream.getTotalLength();
        gsap.set(stream, { strokeDasharray: len, strokeDashoffset: len });
      }

      gsap.set(liquidRef.current, { scaleY: 0.12, transformOrigin: '50% 100%' });
      gsap.set(frothRef.current, { opacity: 0.15, y: 26, scale: 0.85, transformOrigin: '50% 50%' });
      gsap.set(steamRef.current, { opacity: 0, y: 8 });
      gsap.set(tumblerRef.current, { rotation: -8, transformOrigin: '60% 35%' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          end: 'bottom 45%',
          scrub: 0.5,
        },
      });

      // 1. Tumbler tilts into pour angle
      tl.to(
        tumblerRef.current,
        { rotation: 26, y: 6, duration: 0.35, ease: 'power2.out' },
        0
      );

      // 2. Coffee stream arcs down into the davara
      if (stream) {
        tl.to(
          stream,
          { strokeDashoffset: 0, duration: 0.45, ease: 'none' },
          0.1
        );
      }

      // 3. Coffee rises in davara & froth builds up
      tl.to(
        liquidRef.current,
        { scaleY: 1, duration: 0.65, ease: 'power1.inOut' },
        0.22
      );

      tl.to(
        frothRef.current,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: 'back.out(1.2)',
        },
        0.35
      );

      // 4. Aromatic steam rises as pour completes
      tl.to(
        steamRef.current,
        { opacity: 0.85, y: -6, duration: 0.45, ease: 'power2.out' },
        0.55
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="filter-coffee"
      ref={sectionRef}
      aria-labelledby="coffee-heading"
      className="relative overflow-x-clip bg-[#4A2C17] py-16 text-[#F7EFDC] sm:py-20"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 sm:px-6 md:grid-cols-2">
        {/* Editorial copy */}
        <div className="text-center md:text-left">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#E9A81C] uppercase">
            The Pour
          </p>
          <h2
            id="coffee-heading"
            className="mt-2 font-display text-3xl leading-tight text-[#F7EFDC] sm:text-4xl"
          >
            Brass davara, steady arc, rising froth
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F7EFDC]/80 sm:mx-auto md:mx-0 sm:text-base">
            Scroll to watch the decoction draw between tumbler and davara —
            aeration that turns dark roast and milk into a warm, velvety crown
            of froth.
          </p>
        </div>

        {/* Interactive scroll-driven davara-tumbler SVG */}
        <div className="mx-auto w-full max-w-[320px]">
          <svg
            viewBox="0 0 320 340"
            className="h-auto w-full drop-shadow-[0_18px_34px_rgba(0,0,0,0.35)]"
            role="img"
            aria-label="Illustration of South Indian filter coffee pouring from brass tumbler into davara with froth"
          >
            <defs>
              <linearGradient id="brassBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9D6A13" />
                <stop offset="35%" stopColor="#F3CD68" />
                <stop offset="70%" stopColor="#D7991E" />
                <stop offset="100%" stopColor="#8A5B0F" />
              </linearGradient>
              <linearGradient id="coffeeLiquid" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7C4B27" />
                <stop offset="100%" stopColor="#351C0C" />
              </linearGradient>
              <clipPath id="davaraFillClip">
                <path d="M90 232 L230 232 L212 296 C209 306, 111 306, 108 296 Z" />
              </clipPath>
            </defs>

            {/* Upper tilted brass tumbler */}
            <g ref={tumblerRef}>
              <path
                d="M174 42 L252 64 L222 146 L154 126 Z"
                fill="url(#brassBody)"
                stroke="#F7D982"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              {/* Tumbler inner dark decoction rim */}
              <ellipse
                cx="164"
                cy="84"
                rx="14"
                ry="44"
                transform="rotate(16 164 84)"
                fill="#3E210F"
                stroke="#E9A81C"
                strokeWidth="2"
              />
            </g>

            {/* Pouring coffee arc */}
            <path
              ref={streamRef}
              d="M158 122 C136 154, 146 205, 160 256"
              fill="none"
              stroke="#C88749"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Davara liquid level (rises on scroll) */}
            <g clipPath="url(#davaraFillClip)">
              <rect
                ref={liquidRef}
                x="88"
                y="230"
                width="144"
                height="78"
                fill="url(#coffeeLiquid)"
              />
            </g>

            {/* Froth crown building at the rim */}
            <g ref={frothRef}>
              <ellipse cx="160" cy="233" rx="64" ry="11" fill="#F7EFDC" />
              <ellipse cx="144" cy="232" rx="22" ry="6" fill="#E9D6B0" />
              <ellipse cx="180" cy="234" rx="18" ry="5" fill="#FFF8E8" />
              <circle cx="128" cy="229" r="3" fill="#FFFDF6" />
              <circle cx="158" cy="226" r="4" fill="#FFFDF6" />
              <circle cx="174" cy="228" r="2.6" fill="#E9D6B0" />
              <circle cx="192" cy="231" r="2.4" fill="#FFFDF6" />
            </g>

            {/* Davara brass bowl front rim */}
            <path
              d="M78 232 L242 232 L222 298 C216 312, 104 312, 98 298 Z"
              fill="url(#brassBody)"
              fillOpacity="0.88"
              stroke="#F7D982"
              strokeOpacity="0.55"
              strokeWidth="2"
            />
            <ellipse
              cx="160"
              cy="232"
              rx="82"
              ry="12"
              fill="none"
              stroke="#F7D982"
              strokeWidth="2.5"
            />
            {/* Davara base foot */}
            <path
              d="M118 308 L202 308 L210 320 L110 320 Z"
              fill="url(#brassBody)"
            />

            {/* Aromatic steam wisps */}
            <g
              ref={steamRef}
              fill="none"
              stroke="#F7EFDC"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M128 214 C122 198, 134 186, 127 170" />
              <path d="M162 210 C156 192, 168 178, 161 160" />
              <path d="M194 214 C188 198, 200 186, 193 170" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
