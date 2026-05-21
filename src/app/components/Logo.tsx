export function Logo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Waves at bottom */}
      <path
        d="M10 70 Q 20 65, 30 70 T 50 70 T 70 70 T 90 70"
        stroke="#64b5f6"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M10 76 Q 20 71, 30 76 T 50 76 T 70 76 T 90 76"
        stroke="#64b5f6"
        strokeWidth="2"
        fill="none"
        opacity="0.6"
      />

      {/* Modern boat hull */}
      <path
        d="M25 55 L20 65 L80 65 L75 55 Z"
        fill="#0B5ED7"
      />

      {/* Boat deck */}
      <path
        d="M30 45 L25 55 L75 55 L70 45 Z"
        fill="#0B5ED7"
      />

      {/* Cabin */}
      <rect
        x="40"
        y="35"
        width="20"
        height="10"
        fill="#0B5ED7"
        rx="2"
      />

      {/* GPS antenna */}
      <circle cx="50" cy="30" r="3" fill="#64b5f6" />
      <line x1="50" y1="33" x2="50" y2="35" stroke="#64b5f6" strokeWidth="2" />

      {/* GPS signal waves */}
      <path
        d="M50 26 Q 45 20, 40 18"
        stroke="#64b5f6"
        strokeWidth="1.5"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M50 26 Q 55 20, 60 18"
        stroke="#64b5f6"
        strokeWidth="1.5"
        fill="none"
        opacity="0.7"
      />

      {/* Windows */}
      <rect x="43" y="38" width="4" height="4" fill="white" opacity="0.8" rx="0.5" />
      <rect x="53" y="38" width="4" height="4" fill="white" opacity="0.8" rx="0.5" />
    </svg>
  );
}

export function LogoFull({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: { logo: "w-8 h-8", title: "text-lg", subtitle: "text-xs" },
    md: { logo: "w-10 h-10", title: "text-xl", subtitle: "text-xs" },
    lg: { logo: "w-16 h-16", title: "text-3xl", subtitle: "text-sm" },
  };

  const s = sizes[size];

  return (
    <div className="flex items-center gap-3">
      <Logo className={s.logo} />
      <div>
        <h1 className={`font-bold text-primary ${s.title}`}>GEONAVAL</h1>
        <p className={`text-muted-foreground ${s.subtitle}`}>Control Fluvial</p>
      </div>
    </div>
  );
}
