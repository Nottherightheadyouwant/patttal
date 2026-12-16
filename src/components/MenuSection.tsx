import { useRef, useState } from 'react';
import {
  MENU_CATEGORIES,
  type MenuCategory,
  type MenuItem,
} from '../content';
import { gsap } from '../lib/motion';

interface MenuSectionProps {
  reducedMotion: boolean;
  items: MenuItem[];
  praisedDish: string;
}

/**
 * Tabbed cafe menu driven by live cafeStore (initialized from src/content.ts).
 * Features Garlic Benne Dosa first, marks sample items clearly with "Sample",
 * and animates tab changes with a banana-leaf fold transition.
 */
export function MenuSection({
  reducedMotion,
  items,
  praisedDish,
}: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Dosa');
  const panelRef = useRef<HTMLDivElement>(null);
  const isAnimatingRef = useRef(false);

  const visibleItems = items.filter(
    (item) => item.category === activeCategory
  );

  const switchCategory = (nextCategory: MenuCategory) => {
    if (nextCategory === activeCategory) return;

    const panel = panelRef.current;
    if (reducedMotion || !panel) {
      setActiveCategory(nextCategory);
      return;
    }

    if (isAnimatingRef.current) {
      gsap.killTweensOf(panel);
    }
    isAnimatingRef.current = true;

    // Leaf-fold close -> swap items -> leaf-unfold open
    gsap.to(panel, {
      rotateX: -14,
      scaleY: 0.92,
      opacity: 0,
      transformOrigin: 'top center',
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setActiveCategory(nextCategory);
        window.requestAnimationFrame(() => {
          gsap.fromTo(
            panel,
            { rotateX: 12, scaleY: 0.92, opacity: 0, transformOrigin: 'top center' },
            {
              rotateX: 0,
              scaleY: 1,
              opacity: 1,
              duration: 0.28,
              ease: 'power2.out',
              onComplete: () => {
                isAnimatingRef.current = false;
              },
            }
          );
        });
      },
    });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = MENU_CATEGORIES[(idx + 1) % MENU_CATEGORIES.length];
      switchCategory(next);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        MENU_CATEGORIES[
          (idx - 1 + MENU_CATEGORIES.length) % MENU_CATEGORIES.length
        ];
      switchCategory(prev);
    }
  };

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-[#6E9B3A] uppercase">
          Menu Preview
        </p>
        <h2
          id="menu-heading"
          className="mt-1.5 font-display text-3xl text-[#1F4D2B] sm:text-4xl"
        >
          From the tawa &amp; kitchen
        </h2>
        <p className="mt-2 text-sm text-[#4A2C17]/80">
          Featuring guest-praised{' '}
          <span className="font-semibold text-[#1F4D2B]">
            {praisedDish}
          </span>
          . Entries tagged{' '}
          <span className="inline-block rounded-full border border-[#E9A81C]/50 bg-[#E9A81C]/18 px-2 py-0.5 text-[11px] font-semibold text-[#4A2C17]">
            Sample
          </span>{' '}
          are placeholders in <code className="text-xs">src/content.ts</code>{' '}
          pending final cafe pricing.
        </p>
      </div>

      {/* Category tabs */}
      <div
        role="tablist"
        aria-label="Menu categories"
        className="mt-8 flex flex-wrap items-center justify-center gap-2"
      >
        {MENU_CATEGORIES.map((category, idx) => {
          const selected = category === activeCategory;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="menu-tabpanel"
              id={`tab-${category.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => switchCategory(category)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`min-h-[42px] rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition sm:px-5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B] ${
                selected
                  ? 'bg-[#1F4D2B] text-[#F7EFDC] shadow-[0_6px_18px_rgba(31,77,43,0.2)]'
                  : 'border border-[#4A2C17]/20 bg-[#EFE3C6]/80 text-[#4A2C17] hover:border-[#1F4D2B]/40 hover:bg-[#EFE3C6]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Leaf-fold panel */}
      <div style={{ perspective: '1000px' }} className="mt-7">
        <div
          id="menu-tabpanel"
          role="tabpanel"
          aria-labelledby={`tab-${activeCategory.toLowerCase().replace(/\s+/g, '-')}`}
          ref={panelRef}
          className="grid gap-4 will-change-transform sm:grid-cols-2"
        >
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-5 transition ${
                item.guestPraised
                  ? 'border-[#1F4D2B]/35 bg-[#EFE3C6] shadow-[0_10px_28px_rgba(31,77,43,0.1)] sm:col-span-2'
                  : 'border-[#4A2C17]/14 bg-[#F7EFDC]/85'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl text-[#1F4D2B]">
                      {item.name}
                    </h3>
                    {item.guestPraised && (
                      <span className="rounded-full bg-[#1F4D2B] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#F7EFDC]">
                        Praised by guests
                      </span>
                    )}
                    {item.isSample && (
                      <span className="rounded-full border border-[#E9A81C]/50 bg-[#E9A81C]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#4A2C17]">
                        Sample
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold tracking-wide text-[#4A2C17]/75">
                    {item.priceLabel}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[#4A2C17]/85">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
