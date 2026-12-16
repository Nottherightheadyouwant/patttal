import { BUSINESS } from '../content';

/**
 * Sticky bottom mobile bar (<768px): quick access to Menu, Directions, and Instagram.
 */
export function MobileStickyBar() {
  return (
    <nav
      aria-label="Mobile quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#4A2C17]/15 bg-[#F7EFDC]/95 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(74,44,23,0.1)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        <a
          href="#menu"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#1F4D2B] px-3 text-xs font-semibold text-[#F7EFDC] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
        >
          Menu
        </a>
        <a
          href={BUSINESS.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#4A2C17]/25 bg-[#EFE3C6] px-3 text-xs font-semibold text-[#4A2C17] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
        >
          Directions
        </a>
        <a
          href={BUSINESS.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#4A2C17]/25 bg-[#F7EFDC] px-3 text-xs font-semibold text-[#4A2C17] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
        >
          Instagram
        </a>
      </div>
    </nav>
  );
}
