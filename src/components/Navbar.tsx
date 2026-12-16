import { forwardRef, useState } from 'react';
import { ASSETS, BUSINESS } from '../content';
import type { CafeStatus } from '../lib/hours';

interface NavbarProps {
  status: CafeStatus;
  scrolledPastHero: boolean;
}

/**
 * Sticky editorial navbar containing the dock target for the hero logo's
 * continuous scroll transition, section links, and live IST status dot.
 */
export const Navbar = forwardRef<HTMLDivElement, NavbarProps>(
  function Navbar({ status, scrolledPastHero }, logoDockRef) {
    const [candidateIdx, setCandidateIdx] = useState(0);
    const dockImgSrc =
      candidateIdx < ASSETS.logoCandidates.length
        ? ASSETS.logoCandidates[candidateIdx]
        : null;

    return (
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          scrolledPastHero
            ? 'border-b border-[#4A2C17]/12 bg-[#F7EFDC]/92 shadow-[0_6px_24px_rgba(74,44,23,0.08)] backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Left slot: exact square target where the hero logo shrinks and docks */}
          <a
            href="#top"
            aria-label={`${BUSINESS.name} — back to top`}
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D2B]"
          >
            <div
              ref={logoDockRef}
              className="relative flex h-11 w-11 items-center justify-center"
            >
              {/* Docked compact logo fades in once hero logo arrives at the top */}
              <div
                className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-[#F4F6C7] ring-1 ring-[#1F4D2B]/15 shadow-xs transition-opacity duration-200 ${
                  scrolledPastHero ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                {dockImgSrc ? (
                  <img
                    src={dockImgSrc}
                    alt={BUSINESS.name}
                    onError={() => setCandidateIdx((prev) => prev + 1)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="font-display text-xs font-semibold text-[#1F4D2B]">
                    Patttal
                  </span>
                )}
              </div>
            </div>
            <span
              className={`font-display text-sm tracking-wide text-[#1F4D2B] transition-opacity duration-200 sm:text-base ${
                scrolledPastHero ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              {BUSINESS.name}
            </span>
          </a>

          {/* Desktop nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#4A2C17] md:flex"
          >
            <a
              href="#served-on-leaf"
              className="transition hover:text-[#1F4D2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D2B]"
            >
              The Leaf
            </a>
            <a
              href="#menu"
              className="transition hover:text-[#1F4D2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D2B]"
            >
              Menu
            </a>
            <a
              href="#guest-words"
              className="transition hover:text-[#1F4D2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D2B]"
            >
              Reviews
            </a>
            <a
              href="#visit"
              className="transition hover:text-[#1F4D2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D2B]"
            >
              Visit
            </a>
          </nav>

          {/* Compact live IST status badge */}
          <div className="flex items-center gap-2 rounded-full border border-[#4A2C17]/15 bg-[#F7EFDC]/90 px-3 py-1.5 text-xs font-medium text-[#4A2C17] shadow-xs">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                status.isOpen
                  ? 'bg-[#6E9B3A] shadow-[0_0_0_3px_rgba(110,155,58,0.25)]'
                  : 'bg-[#E9A81C]'
              }`}
            />
            <span className="hidden sm:inline">{status.pillText}</span>
            <span className="sm:hidden">{status.isOpen ? 'Open' : 'Closed'}</span>
          </div>
        </div>
      </header>
    );
  }
);
