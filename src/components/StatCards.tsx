import { Activity, UserCheck, Users, UserX } from 'lucide-react';
import type { TeamStats } from '../types.ts';
import { AnimatedCounter } from './AnimatedCounter.tsx';

interface StatCardsProps {
  stats: TeamStats;
  loading: boolean;
}

export function StatCards({ stats, loading }: StatCardsProps) {
  if (loading) {
    return (
      <section
        aria-label="Team availability statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="skeleton-shimmer h-[126px] rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl"
          >
            <div className="h-4 w-28 rounded bg-white/10" />
            <div className="mt-4 h-8 w-16 rounded bg-white/10" />
            <div className="mt-3 h-3 w-36 rounded bg-white/5" />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="Team availability statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Total Members */}
      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_10px_32px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#8B5CF6]/40 hover:bg-white/[0.07] hover:shadow-[0_14px_36px_-12px_rgba(139,92,246,0.3)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-[#8B5CF6]/15 blur-2xl transition-opacity group-hover:opacity-100"
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-[#94A3B8]">Total Members</p>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/15 text-[#C4B5FD]">
            <Users className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="relative mt-3 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          <AnimatedCounter value={stats.total} />
        </p>
        <p className="relative mt-1 text-xs text-[#94A3B8]">
          Registered in workspace
        </p>
      </div>

      {/* Available Members */}
      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_10px_32px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#22C55E]/40 hover:bg-white/[0.07] hover:shadow-[0_14px_36px_-12px_rgba(34,197,94,0.25)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-[#22C55E]/15 blur-2xl"
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-[#94A3B8]">
            Available Members
          </p>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#22C55E]/25 bg-[#22C55E]/15 text-[#22C55E]">
            <UserCheck className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="relative mt-3 font-display text-3xl font-bold tracking-tight text-[#22C55E]">
          <AnimatedCounter value={stats.available} />
        </p>
        <p className="relative mt-1 text-xs text-[#94A3B8]">
          Online &amp; ready for tasks
        </p>
      </div>

      {/* Unavailable Members */}
      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_10px_32px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#F87171]/40 hover:bg-white/[0.07] hover:shadow-[0_14px_36px_-12px_rgba(248,113,113,0.24)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-[#F87171]/15 blur-2xl"
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-[#94A3B8]">
            Unavailable Members
          </p>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F87171]/25 bg-[#F87171]/15 text-[#F87171]">
            <UserX className="h-4.5 w-4.5" />
          </div>
        </div>
        <p className="relative mt-3 font-display text-3xl font-bold tracking-tight text-[#F87171]">
          <AnimatedCounter value={stats.unavailable} />
        </p>
        <p className="relative mt-1 text-xs text-[#94A3B8]">
          Currently away or offline
        </p>
      </div>

      {/* Availability Percentage */}
      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_10px_32px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#22D3EE]/40 hover:bg-white/[0.07] hover:shadow-[0_14px_36px_-12px_rgba(34,211,238,0.25)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-[#22D3EE]/15 blur-2xl"
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-[#94A3B8]">
            Availability Percentage
          </p>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#22D3EE]/25 bg-[#22D3EE]/15 text-[#22D3EE]">
            <Activity className="h-4.5 w-4.5" />
          </div>
        </div>
        <div className="relative mt-3 flex items-baseline justify-between gap-2">
          <p className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
            <AnimatedCounter value={stats.rate} suffix="%" />
          </p>
          <span className="font-mono-tabular text-xs font-medium text-[#22D3EE]">
            {stats.available}/{stats.total}
          </span>
        </div>
        <div
          aria-hidden="true"
          className="relative mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#22D3EE] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: `${stats.rate}%` }}
          />
        </div>
      </div>
    </section>
  );
}
