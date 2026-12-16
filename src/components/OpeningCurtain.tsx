import { useEffect, useRef, useState } from 'react';
import { ASSETS, BUSINESS } from '../content';
import { gsap, sampleToranPaletteFromImage } from '../lib/motion';

interface OpeningCurtainProps {
  onComplete: () => void;
}

/**
 * Exact polygon slices from the supplied logo (public/assets/logo.jpg)
 * separating the 3 central banana leaves, left/right lettering, and 7 toran pendants
 * without redrawing, recolouring, or stretching the artwork.
 */
const TORAN_SLICES = [
  { id: 'orange', clip: 'inset(71% 73% 0% 0%)', origin: '22% 71.5%' },
  { id: 'brown', clip: 'inset(71% 64% 0% 27%)', origin: '31.5% 71.5%' },
  { id: 'magenta', clip: 'inset(71% 55% 0% 36%)', origin: '40.5% 71.5%' },
  { id: 'olive', clip: 'inset(71% 46% 0% 45%)', origin: '49.5% 71.5%' },
  { id: 'blue', clip: 'inset(71% 37% 0% 54%)', origin: '58.5% 71.5%' },
  { id: 'red', clip: 'inset(71% 28.2% 0% 63%)', origin: '67.4% 71.5%' },
  { id: 'yellow', clip: 'inset(71% 0% 0% 71.8%)', origin: '76.4% 71.5%' },
] as const;

const LEAF_AND_LETTER_CLIPS = {
  leftLetters:
    'polygon(0% 0%, 39% 0%, 38% 35%, 32.4% 40%, 33.8% 56%, 36% 71%, 0% 71%)',
  leafLeft:
    'polygon(38% 35%, 45.2% 36%, 45.2% 55%, 44.5% 71%, 35.5% 71%, 33.8% 56%, 32.4% 40%)',
  leafCenter:
    'polygon(44.2% 16%, 60.2% 16%, 59.5% 42%, 58.3% 60%, 56.1% 69%, 55.2% 71%, 43.8% 71%, 44.6% 55%, 44.5% 37%)',
  leafRight:
    'polygon(58.5% 40%, 73% 40%, 72.5% 50%, 69% 58%, 65.8% 65%, 65.5% 71%, 55.2% 71%, 56.1% 69%, 58.3% 60%, 59.5% 42%)',
  rightLetters:
    'polygon(73% 0%, 100% 0%, 100% 71%, 65.5% 71%, 65.8% 65%, 69% 58%, 72.5% 50%, 73% 40%)',
} as const;

/**
 * Full-screen loading transition (< 2.8s, skippable, once per session)
 * built directly from the supplied logo:
 *  1. The 3 banana leaves inside the logo emerge & fan out from the centre stem.
 *  2. "P a" & "a l" frame in and the 7 toran pendants drop & sway to form one whole logo.
 *  3. A warm brass light sweeps across the unified logo.
 *  4. The whole logo glides smoothly into the Hero logo slot as the backdrop dissolves.
 */
export function OpeningCurtain({ onComplete }: OpeningCurtainProps) {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const logoStageRef = useRef<HTMLDivElement>(null);
  const unifiedImgRef = useRef<HTMLImageElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const doneRef = useRef(false);

  const imgSrc =
    candidateIdx < ASSETS.logoCandidates.length
      ? ASSETS.logoCandidates[candidateIdx]
      : null;

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete();
  };

  const handleSkip = () => {
    tlRef.current?.kill();
    if (!rootRef.current) {
      finish();
      return;
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.22,
      ease: 'power2.out',
      onComplete: finish,
    });
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      const stageEl = logoStageRef.current;
      if (!stageEl) {
        finish();
        return;
      }

      const tl = gsap.timeline({
        onComplete: finish,
      });
      tlRef.current = tl;

      // 1. Tall centre banana leaf rises along the midrib (0.00s -> 0.58s)
      tl.fromTo(
        '.intro-leaf-center',
        { y: 34, scale: 0.88, opacity: 0, transformOrigin: '51% 70%' },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.58,
          ease: 'power3.out',
        },
        0.04
      );

      // 2. Left & right banana leaves fan outward from behind the centre leaf (0.20s -> 0.85s)
      tl.fromTo(
        '.intro-leaf-left',
        {
          x: 24,
          y: 14,
          rotation: 11,
          scale: 0.9,
          opacity: 0,
          transformOrigin: '45% 70%',
        },
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          ease: 'back.out(1.35)',
        },
        0.22
      );

      tl.fromTo(
        '.intro-leaf-right',
        {
          x: -24,
          y: 14,
          rotation: -11,
          scale: 0.9,
          opacity: 0,
          transformOrigin: '56% 70%',
        },
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          ease: 'back.out(1.35)',
        },
        0.22
      );

      // 3. Outer "P a" & "a l" embrace the 3 leaves to spell "Patttal" (0.55s -> 1.05s)
      tl.fromTo(
        '.intro-letters-left',
        { x: -24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
        0.55
      );
      tl.fromTo(
        '.intro-letters-right',
        { x: 24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
        0.55
      );

      // 4. All 7 multicolour zigzag toran pendants drop in & sway gently (0.72s -> 1.38s)
      tl.fromTo(
        '.intro-toran-slice',
        {
          y: -12,
          opacity: 0,
          rotation: (idx: number) => (idx % 2 === 0 ? -2.8 : 2.8),
        },
        {
          y: 0,
          opacity: 1,
          rotation: (idx: number) => (idx % 2 === 0 ? 1.4 : -1.4),
          duration: 0.42,
          stagger: 0.035,
          ease: 'back.out(1.6)',
        },
        0.72
      ).to(
        '.intro-toran-slice',
        {
          rotation: 0,
          duration: 0.28,
          ease: 'sine.out',
        },
        1.14
      );

      // 5. Cross-fade to the single seamless whole logo + warm brass light sweep (1.35s -> 1.85s)
      tl.set(unifiedImgRef.current, { opacity: 1 }, 1.4);

      tl.fromTo(
        sweepRef.current,
        { xPercent: -135, opacity: 0 },
        {
          xPercent: 135,
          opacity: 1,
          duration: 0.72,
          ease: 'power2.inOut',
        },
        1.08
      ).set(sweepRef.current, { opacity: 0 }, 1.82);

      // Fade caption before moving the unified logo into the Hero slot
      tl.to(
        captionRef.current,
        { opacity: 0, y: 6, duration: 0.26, ease: 'power2.in' },
        1.55
      );

      // 6. Glide assembled whole logo into the Hero's resting logo box while dissolving backdrop (1.68s -> 2.38s)
      const getHeroDockDelta = () => {
        const target = document.querySelector<HTMLElement>('[data-hero-logo]');
        if (!target || !stageEl) return { x: 0, y: -40, scale: 0.82 };
        const prev = stageEl.style.transform;
        stageEl.style.transform = 'none';
        const fromRect = stageEl.getBoundingClientRect();
        stageEl.style.transform = prev;

        const toRect = target.getBoundingClientRect();
        const scale = toRect.width / Math.max(1, fromRect.width);
        const x =
          toRect.left +
          toRect.width / 2 -
          (fromRect.left + fromRect.width / 2);
        const y =
          toRect.top +
          toRect.height / 2 -
          (fromRect.top + fromRect.height / 2);
        return { x, y, scale };
      };

      tl.to(
        stageEl,
        {
          x: () => getHeroDockDelta().x,
          y: () => getHeroDockDelta().y,
          scale: () => getHeroDockDelta().scale,
          boxShadow: '0 16px 38px rgba(31,77,43,0.14)',
          borderRadius: '28px',
          duration: 0.68,
          ease: 'power3.inOut',
        },
        1.68
      );

      tl.to(
        backdropRef.current,
        {
          opacity: 0,
          duration: 0.56,
          ease: 'power2.out',
        },
        1.78
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="Patttal Cafe opening logo transition"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Background matching the supplied logo canvas, framed by subtle leaf accents */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[#F4F6C7]"
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#1F4D2B] via-[#E9A81C] to-[#A4231F]" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#6E9B3A]/12 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-[#1F4D2B]/10 blur-3xl" />
      </div>

      {/* Assembling logo stage */}
      <div
        ref={logoStageRef}
        className="relative z-10 aspect-square w-[280px] overflow-hidden rounded-[32px] bg-[#F4F6C7] sm:w-[320px]"
      >
        {imgSrc ? (
          <>
            {/* Outer letters "P a" and "a l" (behind leaves) */}
            <img
              src={imgSrc}
              alt=""
              aria-hidden="true"
              className="intro-letters-left absolute inset-0 z-10 h-full w-full object-contain will-change-transform"
              style={{ clipPath: LEAF_AND_LETTER_CLIPS.leftLetters }}
            />
            <img
              src={imgSrc}
              alt=""
              aria-hidden="true"
              className="intro-letters-right absolute inset-0 z-10 h-full w-full object-contain will-change-transform"
              style={{ clipPath: LEAF_AND_LETTER_CLIPS.rightLetters }}
            />

            {/* Left & Right banana leaves fanning out from behind the centre leaf */}
            <img
              src={imgSrc}
              alt=""
              aria-hidden="true"
              className="intro-leaf-left absolute inset-0 z-20 h-full w-full object-contain will-change-transform"
              style={{ clipPath: LEAF_AND_LETTER_CLIPS.leafLeft }}
            />
            <img
              src={imgSrc}
              alt=""
              aria-hidden="true"
              className="intro-leaf-right absolute inset-0 z-20 h-full w-full object-contain will-change-transform"
              style={{ clipPath: LEAF_AND_LETTER_CLIPS.leafRight }}
            />

            {/* Tall centre banana leaf (top layer of the 3-leaf crown) */}
            <img
              src={imgSrc}
              alt=""
              aria-hidden="true"
              className="intro-leaf-center absolute inset-0 z-30 h-full w-full object-contain will-change-transform"
              style={{ clipPath: LEAF_AND_LETTER_CLIPS.leafCenter }}
            />

            {/* 7 multicolour zigzag toran pendants */}
            {TORAN_SLICES.map((slice) => (
              <img
                key={slice.id}
                src={imgSrc}
                alt=""
                aria-hidden="true"
                className="intro-toran-slice absolute inset-0 z-30 h-full w-full object-contain will-change-transform"
                style={{
                  clipPath: slice.clip,
                  transformOrigin: slice.origin,
                }}
              />
            ))}

            {/* Seamless unified logo revealed once all parts lock into place */}
            <img
              ref={unifiedImgRef}
              src={imgSrc}
              alt={`${BUSINESS.name} — ${BUSINESS.tagline}`}
              onError={() => setCandidateIdx((prev) => prev + 1)}
              onLoad={(e) => sampleToranPaletteFromImage(e.currentTarget)}
              className="absolute inset-0 z-40 h-full w-full object-contain opacity-0"
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-xl text-[#1F4D2B]">
              {BUSINESS.name}
            </span>
          </div>
        )}

        {/* Warm brass sweep across the completed logo */}
        <div
          ref={sweepRef}
          aria-hidden="true"
          className="brass-sweep pointer-events-none absolute inset-y-0 -inset-x-8 z-50 opacity-0"
        />
      </div>

      {/* Subtle caption during assembly */}
      <p
        ref={captionRef}
        className="relative z-10 mt-4 font-display text-xs tracking-[0.24em] text-[#1F4D2B]/80 uppercase sm:text-sm"
      >
        {BUSINESS.tagline}
      </p>

      {/* Skip control */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-4 right-4 z-50 rounded-full border border-[#1F4D2B]/25 bg-[#F7EFDC]/90 px-4 py-2 text-xs font-medium tracking-wide text-[#1F4D2B] shadow-xs backdrop-blur-sm transition hover:bg-[#EFE3C6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
      >
        Skip intro
      </button>
    </div>
  );
}
