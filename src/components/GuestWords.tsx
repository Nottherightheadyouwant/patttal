import { useEffect, useRef } from 'react';
import { BUSINESS, GOOGLE_REVIEWS } from '../content';
import { gsap } from '../lib/motion';

interface GuestWordsProps {
  reducedMotion: boolean;
}

/**
 * Verified Google rating summary (4.9 from 108 ratings as of 16 December 2026)
 * and the 4 verbatim review excerpts labelled "From Google reviews" without reviewer names.
 */
export function GuestWords({ reducedMotion }: GuestWordsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.review-card',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="guest-words"
      ref={sectionRef}
      aria-labelledby="guest-words-heading"
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-[#6E9B3A] uppercase">
            Guest Words
          </p>
          <h2
            id="guest-words-heading"
            className="mt-1.5 font-display text-3xl text-[#1F4D2B] sm:text-4xl"
          >
            What diners share
          </h2>
        </div>

        {/* Verified rating pill */}
        <div className="inline-flex items-center gap-3 rounded-2xl border border-[#1F4D2B]/20 bg-[#EFE3C6] px-5 py-3 shadow-xs">
          <div className="flex items-baseline gap-1">
            <span aria-hidden="true" className="text-xl text-[#E9A81C]">
              ★
            </span>
            <span className="font-display text-3xl text-[#1F4D2B]">
              {BUSINESS.googleRating.score}
            </span>
          </div>
          <div className="border-l border-[#4A2C17]/15 pl-3 text-left text-xs leading-snug text-[#4A2C17]">
            <p className="font-semibold">
              {BUSINESS.googleRating.count} Google ratings
            </p>
            <p className="text-[#4A2C17]/70">
              As of {BUSINESS.googleRating.asOf}
            </p>
          </div>
        </div>
      </div>

      {/* 4 verbatim Google review excerpts */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {GOOGLE_REVIEWS.map((review) => (
          <figure
            key={review.id}
            className="review-card flex flex-col justify-between rounded-2xl border border-[#4A2C17]/12 bg-[#F7EFDC]/90 p-5 shadow-[0_6px_20px_rgba(74,44,23,0.05)]"
          >
            <blockquote className="font-display text-lg leading-relaxed text-[#1F4D2B] sm:text-xl">
              &ldquo;{review.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-2 text-xs font-medium tracking-wide text-[#4A2C17]/70">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[#E9A81C]"
              />
              {review.source}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
