type BrandLogoProps = {
  size?: number;
  accent?: string;
  className?: string;
  title?: string;
};

export function BrandLogo({ size = 44, accent = "#F97316", className, title = "DeckFlow logo" }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id="df-case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A2A2D" />
          <stop offset="100%" stopColor="#121214" />
        </linearGradient>
        <linearGradient id="df-accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
        <filter id="df-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="10" y="18" width="108" height="92" rx="14" fill="url(#df-case)" stroke="#3F3F46" strokeWidth="2" />
      <rect x="14" y="22" width="100" height="84" rx="11" fill="#17181B" stroke="#27272A" strokeWidth="1" />

      <circle cx="26" cy="32" r="2.2" fill="#3F3F46" />
      <circle cx="34" cy="32" r="2.2" fill="#3F3F46" />
      <rect x="84" y="29.5" width="4" height="5" rx="1" fill="#52525B" />
      <rect x="91" y="27.5" width="4" height="7" rx="1" fill="#71717A" />
      <rect x="98" y="25.5" width="4" height="9" rx="1" fill={accent} filter="url(#df-glow)" />

      <rect x="24" y="44" width="22" height="20" rx="5" fill="#232427" stroke="#3A3A3E" strokeWidth="1" />
      <rect x="53" y="44" width="22" height="20" rx="5" fill="#232427" stroke="#3A3A3E" strokeWidth="1" />
      <rect x="82" y="44" width="22" height="20" rx="5" fill="url(#df-accent)" stroke={accent} strokeWidth="1" filter="url(#df-glow)" />
      <path d="M89 54h8M93 50v8" stroke="#1A120B" strokeWidth="1.8" strokeLinecap="round" />

      <rect x="24" y="71" width="22" height="20" rx="5" fill="#232427" stroke="#3A3A3E" strokeWidth="1" />
      <rect x="53" y="71" width="22" height="20" rx="5" fill="#232427" stroke="#3A3A3E" strokeWidth="1" />
      <rect x="82" y="71" width="22" height="20" rx="5" fill="#232427" stroke="#3A3A3E" strokeWidth="1" />

      <circle cx="35" cy="54" r="2" fill="#3F3F46" />
      <circle cx="64" cy="54" r="2" fill="#3F3F46" />
      <circle cx="35" cy="81" r="2" fill="#3F3F46" />
      <circle cx="64" cy="81" r="2" fill="#3F3F46" />
      <circle cx="93" cy="81" r="2" fill="#3F3F46" />

      <rect x="52" y="98" width="24" height="4" rx="2" fill="#0F0F10" stroke="#3F3F46" strokeWidth="0.8" />
      <rect x="58" y="99" width="12" height="2" rx="1" fill="#52525B" />
    </svg>
  );
}
