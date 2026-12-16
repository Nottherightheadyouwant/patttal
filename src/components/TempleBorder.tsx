interface TempleBorderProps {
  className?: string;
  flip?: boolean;
}

/**
 * Geometric South Indian temple-border (gopuram/korvai) stripe used as a crisp
 * editorial section edge without clip-art clutter.
 */
export function TempleBorder({ className = '', flip = false }: TempleBorderProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none select-none ${flip ? 'rotate-180' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="block h-[14px] w-full sm:h-[16px]"
      >
        <defs>
          <pattern
            id="patttal-temple-tooth"
            width="24"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <rect width="24" height="3" y="0" fill="#A4231F" />
            <rect width="24" height="2" y="3" fill="#E9A81C" />
            <polygon points="0,18 12,5 24,18" fill="#1F4D2B" />
            <polygon points="6,18 12,10 18,18" fill="#E9A81C" fillOpacity="0.65" />
          </pattern>
        </defs>
        <rect width="1200" height="18" fill="url(#patttal-temple-tooth)" />
      </svg>
    </div>
  );
}
