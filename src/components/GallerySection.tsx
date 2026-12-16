import { useEffect, useRef, useState } from 'react';
import { GALLERY_PHOTOS } from '../content';
import { gsap } from '../lib/motion';

interface GallerySectionProps {
  reducedMotion: boolean;
}

/**
 * "Inside Patttal" photo gallery with leaf-shaped reveal masks.
 * Renders real lazy-loaded WebP images from /public/assets/photos/ when present,
 * or clearly labelled placeholder frames when photos have not been supplied yet.
 */
export function GallerySection({ reducedMotion }: GallerySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gallery-leaf-frame',
        { clipPath: 'inset(10% 18% 10% 18% round 40px 12px)', opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 40px 12px)',
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const markFailed = (id: string) => {
    setFailedIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="inside-patttal"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-[#6E9B3A] uppercase">
          Inside Patttal
        </p>
        <h2
          id="gallery-heading"
          className="mt-1.5 font-display text-3xl text-[#1F4D2B] sm:text-4xl"
        >
          Warmth, hygiene &amp; plates
        </h2>
        <p className="mt-2 text-sm text-[#4A2C17]/80">
          Leaf-framed glimpses of the dining room and dishes. Add cafe photos to{' '}
          <code className="rounded bg-[#1F4D2B]/10 px-1.5 py-0.5 text-xs">
            public/assets/photos/
          </code>{' '}
          to populate these frames.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {GALLERY_PHOTOS.map((photo, index) => {
          const showPlaceholder = photo.isPlaceholder || failedIds[photo.id];
          // Alternating leaf corner silhouette
          const leafRadius =
            index % 2 === 0
              ? 'rounded-tl-[44px] rounded-br-[44px] rounded-tr-xl rounded-bl-xl'
              : 'rounded-tr-[44px] rounded-bl-[44px] rounded-tl-xl rounded-br-xl';

          return (
            <figure
              key={photo.id}
              className={`gallery-leaf-frame group relative overflow-hidden border border-[#1F4D2B]/20 bg-[#EFE3C6]/80 shadow-xs will-change-transform ${leafRadius}`}
            >
              {!showPlaceholder ? (
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed(photo.id)}
                  className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="leaf-vein-surface flex aspect-[4/3] w-full flex-col items-center justify-center px-6 text-center text-[#F7EFDC]">
                  <span className="rounded-full border border-[#F7EFDC]/35 bg-[#15371E]/60 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase">
                    Photo placeholder
                  </span>
                  <p className="mt-3 font-display text-lg text-[#F7EFDC]">
                    {photo.caption}
                  </p>
                  <p className="mt-1 text-xs text-[#F7EFDC]/75">
                    Expected path: <code className="font-mono">{photo.src}</code>
                  </p>
                </div>
              )}

              <figcaption className="flex items-center justify-between border-t border-[#4A2C17]/10 bg-[#F7EFDC]/90 px-4 py-2.5 text-xs text-[#4A2C17]/80">
                <span>{photo.caption}</span>
                {showPlaceholder && (
                  <span className="rounded-full border border-[#E9A81C]/50 bg-[#E9A81C]/18 px-2 py-0.5 text-[10px] font-semibold text-[#4A2C17]">
                    Sample
                  </span>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
