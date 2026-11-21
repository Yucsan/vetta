// Logo "vetta✓" de la guía de cuidados del equipo.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-2xl font-semibold tracking-[-0.03em] ${className}`}>
      vetta
      <svg viewBox="0 0 52 52" className="size-5" aria-hidden>
        <path
          d="M6 30 L19 43 L46 10"
          fill="none"
          stroke="#12A06B"
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
