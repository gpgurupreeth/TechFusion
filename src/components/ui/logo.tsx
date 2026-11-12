export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-10 h-10"
      >
        {/* Scales of Justice - Parliament Symbol */}
        <g>
          {/* Central pillar */}
          <rect x="22.5" y="12" width="3" height="24" rx="1.5" fill="#000000" />

          {/* Base */}
          <ellipse cx="24" cy="38" rx="8" ry="2" fill="#000000" opacity="0.6" />

          {/* Top beam */}
          <rect x="8" y="12" width="32" height="2.5" rx="1.25" fill="#000000" />

          {/* Left pan */}
          <path
            d="M10 14.5 L10 22 Q10 24 12 24 L16 24 Q18 24 18 22 L18 14.5"
            stroke="#000000"
            strokeWidth="1.5"
            fill="none"
          />
          <ellipse cx="14" cy="24" rx="4" ry="1.5" fill="#000000" opacity="0.4" />

          {/* Right pan */}
          <path
            d="M30 14.5 L30 22 Q30 24 32 24 L36 24 Q38 24 38 22 L38 14.5"
            stroke="#000000"
            strokeWidth="1.5"
            fill="none"
          />
          <ellipse cx="34" cy="24" rx="4" ry="1.5" fill="#000000" opacity="0.4" />

          {/* AI Circuit dots */}
          <circle cx="14" cy="19" r="1.5" fill="#000000" />
          <circle cx="34" cy="19" r="1.5" fill="#000000" />
          <circle cx="24" cy="8" r="2" fill="#000000" />

          {/* Connection lines */}
          <line x1="14" y1="12" x2="14" y2="17.5" stroke="#000000" strokeWidth="1" opacity="0.6" />
          <line x1="34" y1="12" x2="34" y2="17.5" stroke="#000000" strokeWidth="1" opacity="0.6" />
          <line x1="24" y1="10" x2="24" y2="12" stroke="#000000" strokeWidth="1" opacity="0.6" />
        </g>
      </svg>
      <span className="text-[#E8E8F0] font-bold text-xl tracking-tight">AI PARLIAMENT</span>
    </div>
  );
}

export default Logo;
