import { useEffect, useRef, useState } from 'react';
import { ASSETS, BUSINESS } from '../content';
import { gsap, sampleToranPaletteFromImage } from '../lib/motion';

interface BrandLogoProps {
  revealReady: boolean;
  /** True when the logo already arrived via the full-screen 3-leaf loading transition */
  fromCurtain: boolean;
  reducedMotion: boolean;
  isIdlePaused: boolean;
}

/**
 * Exact vertical slice boundaries aligned through the sage-bar gaps between the
 * 7 multicolour zigzag pendants in the supplied logo (71%..100% bottom toran band).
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

/**
 * Renders and animates ONLY the supplied logo file in /public/assets/.
 * Never redraws, recolours, stretches, or retypes the logo.
 *
 * Animation sequence when `revealReady` becomes true:
 *  1. Upper "Patttal" + banana-leaf emblem unmasks from the centre outward along
 *     the central leaf midrib while scaling 0.92 -> 1.
 *  2. A single warm brass light sweeps diagonally across the mark.
 *  3. The 7 multicolour zigzag toran pendants drop in below and sway gently before
 *     settling seamlessly into the single unclipped image.
 *  4. Slow 2.5px idle breathing motion (paused off-screen or reduced motion).
 *  5. Pointer & touch 3D tilt (max +/- 6 deg) with a moving specular highlight.
 */
export function BrandLogo({
  revealReady,
  fromCurtain,
  reducedMotion,
  isIdlePaused,
}: BrandLogoProps) {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [toranSettled, setToranSettled] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const idleRef = useRef<HTMLDivElement>(null);
  const unmaskRef = useRef<HTMLDivElement>(null);
  const baseImgRef = useRef<HTMLImageElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const toranLayerRef = useRef<HTMLDivElement>(null);
  const idleTweenRef = useRef<gsap.core.Tween | null>(null);
  const hasRevealedRef = useRef(false);

  const imgSrc =
    candidateIdx < ASSETS.logoCandidates.length
      ? ASSETS.logoCandidates[candidateIdx]
      : null;

  const handleImageError = () => {
    setCandidateIdx((prev) => prev + 1);
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    sampleToranPaletteFromImage(e.currentTarget);
  };

  // Reveal + Toran + Idle animation
  useEffect(() => {
    if (!revealReady) return;

    if (reducedMotion || fromCurtain) {
      hasRevealedRef.current = true;
      setToranSettled(true);
      if (unmaskRef.current) {
        gsap.set(unmaskRef.current, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
        });
      }
      if (baseImgRef.current) {
        gsap.set(baseImgRef.current, { clipPath: 'inset(0% 0% 0% 0%)' });
      }
      if (!reducedMotion && fromCurtain) {
        // Begin slow idle breathing seamlessly right after the loading transition docks
        idleTweenRef.current = gsap.to(idleRef.current, {
          y: -2.5,
          duration: 2.3,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
      return;
    }

    if (hasRevealedRef.current) return;
    hasRevealedRef.current = true;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Keep bottom toran hidden on base image while 7-slice pendants drop & sway
      if (baseImgRef.current && toranLayerRef.current) {
        gsap.set(baseImgRef.current, { clipPath: 'inset(0% 0% 29% 0%)' });
      }

      // 1. Centre-outward unmask along the central banana leaf midrib + scale 0.92 -> 1
      tl.fromTo(
        unmaskRef.current,
        {
          clipPath: 'inset(0% 49% 0% 49%)',
          scale: 0.92,
          opacity: 0.88,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
        },
        0
      );

      // 2. Single warm brass light sweep across the logo
      tl.fromTo(
        sweepRef.current,
        { xPercent: -135, opacity: 0 },
        {
          xPercent: 135,
          opacity: 1,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.48
      ).set(sweepRef.current, { opacity: 0 });

      // 3. Multicolour zigzag toran border drops in, sways like a festoon, then settles
      if (toranLayerRef.current) {
        const slices = toranLayerRef.current.querySelectorAll('.toran-slice');

        tl.fromTo(
          slices,
          {
            y: -12,
            opacity: 0,
            rotation: (index: number) => (index % 2 === 0 ? -2.6 : 2.6),
          },
          {
            y: 0,
            opacity: 1,
            rotation: (index: number) => (index % 2 === 0 ? 1.6 : -1.6),
            duration: 0.46,
            stagger: 0.045,
            ease: 'back.out(1.7)',
          },
          0.42
        )
          .to(
            slices,
            {
              rotation: (index: number) => (index % 2 === 0 ? -0.7 : 0.7),
              duration: 0.34,
              stagger: 0.02,
              ease: 'sine.inOut',
            },
            0.94
          )
          .to(
            slices,
            {
              rotation: 0,
              duration: 0.32,
              ease: 'sine.out',
              onComplete: () => {
                // Reveal full unclipped base image first so there is zero frame flicker
                if (baseImgRef.current) {
                  gsap.set(baseImgRef.current, { clipPath: 'inset(0% 0% 0% 0%)' });
                }
                setToranSettled(true);
              },
            },
            1.28
          );
      } else {
        setToranSettled(true);
      }

      // 4. Slow idle breathing motion (2.5px)
      idleTweenRef.current = gsap.to(idleRef.current, {
        y: -2.5,
        duration: 2.3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1.55,
      });
    }, stageRef);

    return () => ctx.revert();
  }, [revealReady, fromCurtain, reducedMotion]);

  // Pause idle breathing when Hero is scrolled off-screen
  useEffect(() => {
    if (!idleTweenRef.current) return;
    if (isIdlePaused || reducedMotion) {
      idleTweenRef.current.pause();
    } else if (hasRevealedRef.current) {
      idleTweenRef.current.resume();
    }
  }, [isIdlePaused, reducedMotion]);

  // Subtle 3D tilt (max 6 deg) + moving highlight on pointer/touch
  useEffect(() => {
    if (reducedMotion) return;
    const tiltEl = tiltRef.current;
    const highlightEl = highlightRef.current;
    if (!tiltEl) return;

    const rotX = gsap.quickTo(tiltEl, 'rotateX', { duration: 0.35, ease: 'power2.out' });
    const rotY = gsap.quickTo(tiltEl, 'rotateY', { duration: 0.35, ease: 'power2.out' });

    const clamp6 = (val: number) => Math.max(-6, Math.min(6, val));

    const updateTilt = (clientX: number, clientY: number) => {
      const rect = tiltEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      rotY(clamp6(nx * 12));
      rotX(clamp6(-ny * 12));

      if (highlightEl) {
        const px = Math.round(((clientX - rect.left) / rect.width) * 100);
        const py = Math.round(((clientY - rect.top) / rect.height) * 100);
        highlightEl.style.opacity = '1';
        highlightEl.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255, 244, 208, 0.34) 0%, rgba(233, 168, 28, 0.14) 38%, transparent 72%)`;
      }
    };

    const resetTilt = () => {
      rotX(0);
      rotY(0);
      if (highlightEl) {
        highlightEl.style.opacity = '0';
      }
    };

    const onPointerMove = (e: PointerEvent) => updateTilt(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updateTilt(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    tiltEl.addEventListener('pointermove', onPointerMove);
    tiltEl.addEventListener('pointerleave', resetTilt);
    tiltEl.addEventListener('pointercancel', resetTilt);
    tiltEl.addEventListener('touchmove', onTouchMove, { passive: true });
    tiltEl.addEventListener('touchend', resetTilt);

    return () => {
      tiltEl.removeEventListener('pointermove', onPointerMove);
      tiltEl.removeEventListener('pointerleave', resetTilt);
      tiltEl.removeEventListener('pointercancel', resetTilt);
      tiltEl.removeEventListener('touchmove', onTouchMove);
      tiltEl.removeEventListener('touchend', resetTilt);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={stageRef}
      data-hero-logo
      className="relative mx-auto w-[238px] select-none sm:w-[274px]"
      style={{ perspective: '900px' }}
    >
      <div
        ref={tiltRef}
        className="relative will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div ref={idleRef} className="relative will-change-transform">
          <div
            ref={unmaskRef}
            className="relative aspect-square overflow-hidden rounded-[28px] bg-[#F4F6C7] ring-1 ring-[#1F4D2B]/14 shadow-[0_16px_38px_rgba(31,77,43,0.14)]"
            style={
              !revealReady && !reducedMotion
                ? { opacity: 0 }
                : undefined
            }
          >
            {imgSrc ? (
              <div className="relative h-full w-full">
                {/* Base supplied logo image (never stretched, recoloured, or redrawn) */}
                <img
                  ref={baseImgRef}
                  src={imgSrc}
                  alt={`${BUSINESS.name} — ${BUSINESS.tagline}`}
                  onError={handleImageError}
                  onLoad={handleImageLoad}
                  className="block h-full w-full object-contain"
                  decoding="async"
                  fetchPriority="high"
                />

                {/* 7-slice zigzag toran pendants during drop + sway entrance */}
                {!toranSettled && !reducedMotion && (
                  <div
                    ref={toranLayerRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                  >
                    {TORAN_SLICES.map((slice) => (
                      <img
                        key={slice.id}
                        src={imgSrc}
                        alt=""
                        className="toran-slice absolute inset-0 h-full w-full object-contain will-change-transform"
                        style={{
                          clipPath: slice.clip,
                          transformOrigin: slice.origin,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center border-2 border-dashed border-[#1F4D2B]/40 bg-[#EFE3C6]/80 px-5 text-center">
                <p className="font-display text-lg text-[#1F4D2B]">
                  {BUSINESS.name}
                </p>
                <p className="mt-1 text-xs text-[#4A2C17]/80">
                  Add logo to <code>public/assets/</code>
                </p>
              </div>
            )}

            {/* Moving specular highlight for pointer/touch tilt */}
            <div
              ref={highlightRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
            />

            {/* Single warm brass light sweep */}
            <div
              ref={sweepRef}
              aria-hidden="true"
              className="brass-sweep pointer-events-none absolute inset-y-0 -inset-x-8 opacity-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
