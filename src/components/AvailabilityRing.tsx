import { AnimatedCounter } from './AnimatedCounter.tsx';

interface AvailabilityRingProps {
  available: number;
  unavailable: number;
  total: number;
  percentage: number;
  loading?: boolean;
}

export function AvailabilityRing({
  available,
  unavailable,
  total,
  percentage,
  loading = false,
}: AvailabilityRingProps) {
  const size = 196;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  if (loading) {
    return (
      <div className="skeleton-shimmer flex h-full min-h-[290px] flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
        <div className="h-4 w-36 rounded bg-white/10" />
        <div className="mx-auto my-4 h-44 w-44 rounded-full border-[14px] border-white/10" />
        <div className="h-3 w-48 rounded bg-white/10" />
      </div>
    );
  }

  return (
    <section
      aria-label="Team availability progress ring"
      className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300 hover:border-[#8B5CF6]/35"
    >
      {/* Subtle internal glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[#8B5CF6]/15 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Team Availability
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Live capacity from SQLite records
          </p>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-[#22D3EE]">
          {available}/{total} active
        </span>
      </div>

      {/* Circular SVG Progress Ring */}
      <div className="relative my-5 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-40 w-40 rounded-full bg-gradient-to-tr from-[#8B5CF6]/20 via-[#6366F1]/15 to-[#22D3EE]/20 blur-2xl"
        />

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 drop-shadow-[0_0_18px_rgba(139,92,246,0.38)]"
          role="img"
          aria-label={`Team availability is ${clamped} percent`}
        >
          <defs>
            <linearGradient
              id="teampulse-ring-gradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="55%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>

          {/* Outer subtle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
          />

          {/* Animated Gradient Progress Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#teampulse-ring-gradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition:
                'stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            <AnimatedCounter value={clamped} suffix="%" />
          </span>
          <span className="mt-1 text-xs font-medium text-[#94A3B8]">
            Team Availability
          </span>
        </div>
      </div>

      {/* Clean Footer Breakdown */}
      <div className="relative grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
        <div>
          <p className="text-[#94A3B8]">Available</p>
          <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#22C55E]">
            {available} members
          </p>
        </div>
        <div className="text-right">
          <p className="text-[#94A3B8]">Unavailable</p>
          <p className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#F87171]">
            {unavailable} members
          </p>
        </div>
      </div>
    </section>
  );
}
