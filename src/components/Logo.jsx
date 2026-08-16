export function Logo({ className = "h-9 w-9" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Yojana Saathi logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="24" cy="24" r="22" className="fill-primary-soft" />
      <path d="M8 16a22 22 0 0 1 32 0Z" className="fill-primary" opacity="0.9" />
      <path d="M8 32a22 22 0 0 0 32 0Z" className="fill-accent" opacity="0.9" />
      <circle
        cx="24"
        cy="24"
        r="8.5"
        className="fill-none stroke-navy"
        strokeWidth="1.6"
        fill="none"
      />
      <g className="stroke-navy" strokeWidth="1" opacity="0.7">
        <line x1="24" y1="15.5" x2="24" y2="32.5" />
        <line x1="15.5" y1="24" x2="32.5" y2="24" />
        <line x1="18" y1="18" x2="30" y2="30" />
        <line x1="30" y1="18" x2="18" y2="30" />
      </g>
      <circle cx="24" cy="24" r="3.2" className="fill-navy" />
    </svg>
  );
}

export function BrandMark({ compact = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo className="h-9 w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight">Yojana Saathi</span>
        {!compact && (
          <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
            Your Benefits. Your Rights.
          </span>
        )}
      </span>
    </span>
  );
}
