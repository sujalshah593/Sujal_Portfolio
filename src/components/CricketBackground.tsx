/**
 * Subtle monochromatic cricket stadium floodlight towers, bats, stumps, and ball
 * line-art illustrations along the left and right viewport edges.
 */
function CricketEdgeArtwork({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 260 900"
      className={`h-full w-48 lg:w-64 select-none text-black/[0.05] dark:text-white/[0.055] ${
        flip ? "-scale-x-100" : ""
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Stadium floodlight tower */}
      <g>
        <rect x="28" y="42" width="66" height="36" rx="4" />
        <line x1="28" y1="54" x2="94" y2="54" />
        <line x1="28" y1="66" x2="94" y2="66" />
        <line x1="45" y1="42" x2="45" y2="78" />
        <line x1="61" y1="42" x2="61" y2="78" />
        <line x1="77" y1="42" x2="77" y2="78" />
        <path d="M52 78 36 330M70 78 86 330" />
        <path d="M47 130h28M44 185h34M41 240h40M38 295h46" />
        <path d="M47 130 78 185M75 130 44 185M44 185 81 240M78 185 41 240M41 240 84 295M81 240 38 295" />
      </g>

      {/* Cricket stumps and bails */}
      <g>
        <line x1="48" y1="420" x2="48" y2="590" />
        <line x1="72" y1="420" x2="72" y2="590" />
        <line x1="96" y1="420" x2="96" y2="590" />
        <path d="M45 418c5-4 18-4 24 0M75 418c5-4 18-4 24 0" />
        <line x1="34" y1="590" x2="112" y2="590" />
      </g>

      {/* Angled cricket bat */}
      <g transform="translate(115 620) rotate(-18)">
        <rect x="0" y="0" width="9" height="62" rx="3" />
        <path d="M-9 62h27l4 135c0 8-6 14-14 14h-7c-8 0-14-6-14-14l4-135Z" />
        <line x1="4.5" y1="62" x2="4.5" y2="195" />
      </g>

      {/* Cricket ball with seam */}
      <g>
        <circle cx="158" cy="515" r="22" />
        <path d="M142 500c11 9 11 21 0 30M174 500c-11 9-11 21 0 30" />
        <path d="M149 504c4 7 4 15 0 22M167 504c-4 7-4 15 0 22" strokeDasharray="2 3" />
      </g>
    </svg>
  );
}

export function CricketBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden md:block"
      aria-hidden="true"
    >
      <div className="absolute inset-y-0 left-0 flex items-center">
        <CricketEdgeArtwork />
      </div>
      <div className="absolute inset-y-0 right-0 flex items-center">
        <CricketEdgeArtwork flip />
      </div>
    </div>
  );
}
