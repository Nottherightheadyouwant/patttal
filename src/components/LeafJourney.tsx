import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/motion';

interface LeafJourneyProps {
  reducedMotion: boolean;
}

interface LeafCourse {
  step: string;
  label: string;
  note: string;
}

const LEAF_COURSES: LeafCourse[] = [
  {
    step: '01',
    label: 'Chutneys',
    note: 'Orange & herb-coconut chutneys',
  },
  {
    step: '02',
    label: 'Sambar',
    note: 'Hot sambar in a stitched leaf dona',
  },
  {
    step: '03',
    label: 'Benne Dosa',
    note: 'Crisp golden garlic benne style',
  },
];

/**
 * Signature pinned scroll scene: "Served on the leaf".
 * Uses the refined high-resolution stitched leaf plate (pattal) photography:
 *  - Empty stitched pattal plate base
 *  - Real chutneys, sambar leaf-bowl (dona), and golden Benne Dosa
 *    revealing sequentially onto the plate.
 * Respects `prefers-reduced-motion` by showing the full plated spread without pinning.
 */
export function LeafJourney({ reducedMotion }: LeafJourneyProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(reducedMotion ? 2 : 0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !stageRef.current) {
      setActiveIndex(2);
      return;
    }

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.leaf-course-item');
      const labels = gsap.utils.toArray<HTMLElement>('.leaf-course-label');

      gsap.set(items, { opacity: 0, scale: 0.94, y: 12 });
      gsap.set(labels, { opacity: 0, y: 8 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=1500',
          pin: stageRef.current,
          scrub: 0.45,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(2, Math.floor(self.progress * 3));
            setActiveIndex(idx);
          },
        },
      });

      items.forEach((item, idx) => {
        const at = idx * 0.9;
        tl.to(
          item,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
          },
          at
        );
        if (labels[idx]) {
          tl.to(
            labels[idx],
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: 'power2.out',
            },
            at + 0.16
          );
        }
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [reducedMotion]);

  return (
    <section
      id="served-on-leaf"
      ref={sectionRef}
      aria-labelledby="leaf-journey-heading"
      className="relative overflow-x-clip py-8 sm:py-12"
    >
      <div
        ref={stageRef}
        className="mx-auto flex min-h-[100svh] max-w-5xl flex-col justify-center px-4 pt-18 pb-20 sm:px-6 sm:py-16"
      >
        {/* Editorial header */}
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#6E9B3A] uppercase">
            The Ritual
          </p>
          <h2
            id="leaf-journey-heading"
            className="mt-1 font-display text-3xl text-[#1F4D2B] sm:text-4xl"
          >
            Served on the leaf
          </h2>
          <p className="mt-1.5 text-sm text-[#4A2C17]/80 sm:text-base">
            Stitched leaf pattal &amp; dona — chutneys, hot sambar, and golden
            Benne Dosa arrive one by one.
          </p>
        </div>

        {/* High-res Stitched Pattal Leaf Plate Stage */}
        <div className="relative mx-auto mt-5 w-full max-w-[540px]">
          <div className="relative mx-auto aspect-[3/4] h-[50svh] min-h-[320px] max-h-[480px] overflow-hidden rounded-3xl border border-[#4A2C17]/20 bg-[#D7BE98] shadow-[0_22px_44px_rgba(74,44,23,0.22)]">
            {/* Base empty stitched dried-leaf pattal plate */}
            <img
              src="/assets/photos/pattal-plate-empty.webp"
              alt="Overhead view of an empty stitched dried-leaf pattal plate on a woven bamboo mat"
              className="absolute inset-0 h-full w-full object-cover"
              decoding="async"
            />

            {/* Course 1: Chutneys (feathered radial masks revealing orange & green chutneys) */}
            <div className="leaf-course-item pointer-events-none absolute inset-0 will-change-transform">
              <img
                src="/assets/photos/pattal-plate-meal.webp"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 11% 8.5% at 23.5% 67.5%, #000 72%, transparent 100%), radial-gradient(ellipse 11% 8.5% at 39.5% 75.5%, #000 72%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 11% 8.5% at 23.5% 67.5%, #000 72%, transparent 100%), radial-gradient(ellipse 11% 8.5% at 39.5% 75.5%, #000 72%, transparent 100%)',
                }}
              />
            </div>

            {/* Course 2: Sambar in stitched leaf dona */}
            <div className="leaf-course-item pointer-events-none absolute inset-0 will-change-transform">
              <img
                src="/assets/photos/pattal-plate-meal.webp"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 21% 17.5% at 71% 68.5%, #000 84%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 21% 17.5% at 71% 68.5%, #000 84%, transparent 100%)',
                }}
              />
            </div>

            {/* Course 3: Golden Triangular Benne Dosa */}
            <div className="leaf-course-item pointer-events-none absolute inset-0 will-change-transform">
              <img
                src="/assets/photos/pattal-plate-meal.webp"
                alt="Crisp golden triangular Benne Dosa served with chutneys and sambar on a stitched pattal leaf plate"
                className="h-full w-full object-cover"
                style={{
                  clipPath:
                    'polygon(47% 14%, 90% 52%, 88% 56.5%, 8% 58%, 6.5% 53.5%)',
                }}
              />
            </div>

            {/* Floating crisp course tags over the stage */}
            <span className="leaf-course-label pointer-events-none absolute bottom-[10%] left-[5%] rounded-full bg-[#1F4D2B]/92 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#F7EFDC] shadow-sm backdrop-blur-xs sm:text-xs">
              1 · Chutneys
            </span>
            <span className="leaf-course-label pointer-events-none absolute right-[5%] bottom-[10%] rounded-full bg-[#1F4D2B]/92 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#F7EFDC] shadow-sm backdrop-blur-xs sm:text-xs">
              2 · Sambar
            </span>
            <span className="leaf-course-label pointer-events-none absolute top-[34%] left-1/2 -translate-x-1/2 rounded-full bg-[#4A2C17]/90 px-3 py-1 text-[10px] font-semibold tracking-wide text-[#F7EFDC] shadow-sm backdrop-blur-xs sm:text-xs">
              3 · Benne Dosa
            </span>
          </div>

          {/* Serving-order progress strip */}
          <ol
            aria-label="Serving order on the pattal leaf plate"
            className="mt-4 grid grid-cols-3 gap-2 sm:gap-3"
          >
            {LEAF_COURSES.map((course, idx) => {
              const active = idx <= activeIndex;
              return (
                <li
                  key={course.step}
                  className={`min-w-0 rounded-xl border px-2 py-2.5 text-center transition-all duration-300 sm:px-3 ${
                    active
                      ? 'border-[#1F4D2B]/35 bg-[#EFE3C6] shadow-xs'
                      : 'border-[#4A2C17]/10 bg-[#F7EFDC]/60 opacity-55'
                  }`}
                >
                  <span className="block text-[10px] font-semibold tracking-wider text-[#6E9B3A]">
                    {course.step}
                  </span>
                  <span className="block truncate font-display text-xs text-[#1F4D2B] sm:text-sm">
                    {course.label}
                  </span>
                  <span className="mt-0.5 hidden text-[11px] leading-tight text-[#4A2C17]/75 sm:block">
                    {course.note}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
