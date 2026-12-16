import { useEffect, useRef, useState, type RefObject } from 'react';
import { BUSINESS, GREETINGS } from '../content';
import type { CafeStatus } from '../lib/hours';
import { gsap, ScrollTrigger } from '../lib/motion';
import { BrandLogo } from './BrandLogo';
import { TempleBorder } from './TempleBorder';

interface HeroProps {
  status: CafeStatus;
  revealReady: boolean;
  fromCurtain: boolean;
  reducedMotion: boolean;
  logoDockRef: RefObject<HTMLDivElement | null>;
  onScrollStateChange: (scrolledPastHero: boolean) => void;
}

/**
 * First-screen Hero (390px-first):
 *  - Animated BrandLogo that shrinks and travels smoothly into the Navbar dock on scroll
 *  - Tagline, quiet 4-script greetings, live IST status pill, View menu + Get directions CTAs
 */
export function Hero({
  status,
  revealReady,
  fromCurtain,
  reducedMotion,
  logoDockRef,
  onScrollStateChange,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const logoTravelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [heroOffscreen, setHeroOffscreen] = useState(false);

  // Continuous scroll handoff: hero logo shrinks & travels to the navbar dock target
  useEffect(() => {
    const heroEl = heroRef.current;
    const travelEl = logoTravelRef.current;
    if (!heroEl || !travelEl) return;

    const ctx = gsap.context(() => {
      // Track when hero leaves viewport to pause idle breathing + toggle navbar dock
      ScrollTrigger.create({
        trigger: heroEl,
        start: 'top top',
        end: 'bottom top+=88',
        onLeave: () => {
          setHeroOffscreen(true);
          onScrollStateChange(true);
        },
        onEnterBack: () => {
          setHeroOffscreen(false);
          onScrollStateChange(false);
        },
      });

      if (reducedMotion) return;

      const getDelta = () => {
        const dockEl = logoDockRef.current;
        if (!dockEl) return { x: 0, y: 0, scale: 0.35 };
        // Reset temporary inline transform before measuring natural resting rects
        const prevTransform = travelEl.style.transform;
        travelEl.style.transform = 'none';
        const fromRect = travelEl.getBoundingClientRect();
        travelEl.style.transform = prevTransform;

        const toRect = dockEl.getBoundingClientRect();
        const scale = Math.max(0.14, Math.min(0.32, toRect.height / Math.max(1, fromRect.height)));
        const fromCenterX = fromRect.left + fromRect.width / 2;
        const fromCenterY = fromRect.top + fromRect.height / 2;
        const toCenterX = toRect.left + toRect.width / 2;
        const toCenterY = toRect.top + toRect.height / 2;

        return {
          x: toCenterX - fromCenterX,
          y: toCenterY - fromCenterY,
          scale,
        };
      };

      gsap.to(travelEl, {
        x: () => getDelta().x,
        y: () => getDelta().y,
        scale: () => getDelta().scale,
        ease: 'none',
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top+=88',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, [logoDockRef, onScrollStateChange, reducedMotion]);

  // Subtle staggered reveal for hero copy once the curtain finishes
  useEffect(() => {
    if (!revealReady || reducedMotion || !contentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          delay: fromCurtain ? 0.04 : 0.25,
        }
      );
    }, contentRef);
    return () => ctx.revert();
  }, [revealReady, fromCurtain, reducedMotion]);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip pt-20"
    >
      {/* Ambient banana-leaf watermark accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-18%] h-72 w-72 rounded-full bg-[#6E9B3A]/10 blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-[-14%] h-64 w-64 rounded-full bg-[#E9A81C]/14 blur-3xl"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pt-4 pb-10 text-center sm:px-8">
        {/* Quiet 4-language greeting accent */}
        <p
          aria-label="Greetings in Tamil, Kannada, Telugu, and Malayalam"
          className="mb-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs tracking-wide text-[#4A2C17]/70 sm:text-sm"
        >
          {GREETINGS.map((g, idx) => (
            <span key={g.script} className="inline-flex items-center gap-3">
              <span lang={g.script.toLowerCase().slice(0, 2)}>{g.text}</span>
              {idx < GREETINGS.length - 1 && (
                <span aria-hidden="true" className="text-[#E9A81C]">
                  ·
                </span>
              )}
            </span>
          ))}
        </p>

        {/* Continuous scroll travel wrapper for Hero Logo */}
        <div
          ref={logoTravelRef}
          className={`relative z-30 mx-auto mb-6 w-fit will-change-transform transition-opacity duration-150 ${
            heroOffscreen ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <BrandLogo
            revealReady={revealReady}
            fromCurtain={fromCurtain}
            reducedMotion={reducedMotion}
            isIdlePaused={heroOffscreen}
          />
        </div>

        {/* Tagline, live IST pill & actions */}
        <div
          ref={contentRef}
          className={`flex w-full max-w-xl flex-col items-center ${
            !revealReady && !reducedMotion ? 'opacity-0' : ''
          }`}
        >
          <h1 className="hero-stagger font-display text-[1.75rem] leading-[1.18] tracking-tight text-[#1F4D2B] sm:text-4xl md:text-[2.65rem]">
            {BUSINESS.tagline}
          </h1>

          <p className="hero-stagger mt-2.5 text-sm font-medium tracking-wide text-[#4A2C17]/80 sm:text-base">
            {BUSINESS.shortLocation}
          </p>

          {/* Live Asia/Kolkata status pill */}
          <div
            role="status"
            aria-live="polite"
            className="hero-stagger mt-5 inline-flex items-center gap-2.5 rounded-full border border-[#1F4D2B]/20 bg-[#EFE3C6]/90 px-4 py-2 text-xs font-medium text-[#4A2C17] shadow-xs sm:text-sm"
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                status.isOpen
                  ? 'bg-[#6E9B3A] shadow-[0_0_0_4px_rgba(110,155,58,0.22)]'
                  : 'bg-[#E9A81C] shadow-[0_0_0_4px_rgba(233,168,28,0.2)]'
              }`}
            />
            <span>{status.pillText}</span>
            <span aria-hidden="true" className="text-[#4A2C17]/35">
              |
            </span>
            <span className="text-[#4A2C17]/70">{status.istTimeFormatted} IST</span>
          </div>

          {/* Primary CTAs */}
          <div className="hero-stagger mt-7 flex w-full max-w-sm flex-col gap-3 sm:max-w-md sm:flex-row sm:justify-center">
            <a
              href="#menu"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full bg-[#1F4D2B] px-7 py-3 text-sm font-semibold tracking-wide text-[#F7EFDC] shadow-[0_8px_22px_rgba(31,77,43,0.24)] transition hover:bg-[#15371E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9A81C]"
            >
              View menu
            </a>
            <a
              href={BUSINESS.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full border border-[#4A2C17]/30 bg-[#F7EFDC] px-7 py-3 text-sm font-semibold tracking-wide text-[#4A2C17] transition hover:border-[#1F4D2B] hover:bg-[#EFE3C6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
            >
              Get directions
            </a>
          </div>

          {/* Subtle rating & service hours summary */}
          <p className="hero-stagger mt-6 text-xs text-[#4A2C17]/75 sm:text-sm">
            <span className="font-semibold text-[#1F4D2B]">
              ★ {BUSINESS.googleRating.score}
            </span>{' '}
            ({BUSINESS.googleRating.count} Google ratings) · Open all 7 days:{' '}
            10 AM–3 PM &amp; 6 PM–11 PM
          </p>
        </div>
      </div>

      {/* Temple-border bottom edge */}
      <TempleBorder />
    </section>
  );
}
