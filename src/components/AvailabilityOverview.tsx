import { CheckCircle2, Clock } from 'lucide-react';
import type { TeamMember } from '../types.ts';
import { formatRelativeTime } from '../utils/formatters.ts';
import { AvailabilityToggle } from './AvailabilityToggle.tsx';
import { MemberAvatar } from './MemberAvatar.tsx';

interface AvailabilityOverviewProps {
  members: TeamMember[];
  pendingIds: Set<number>;
  onToggleAvailability: (member: TeamMember, nextValue: boolean) => void;
}

export function AvailabilityOverview({
  members,
  pendingIds,
  onToggleAvailability,
}: AvailabilityOverviewProps) {
  const departmentMap = new Map<
    string,
    { total: number; available: number }
  >();

  for (const m of members) {
    const dept = m.department || 'Engineering';
    const current = departmentMap.get(dept) ?? { total: 0, available: 0 };
    current.total += 1;
    if (m.is_available) current.available += 1;
    departmentMap.set(dept, current);
  }

  const departments = Array.from(departmentMap.entries())
    .map(([name, counts]) => ({
      name,
      total: counts.total,
      available: counts.available,
      rate:
        counts.total > 0
          ? Math.round((counts.available / counts.total) * 100)
          : 0,
    }))
    .sort((a, b) => b.rate - a.rate || b.total - a.total);

  const availableMembers = members.filter((m) => m.is_available);
  const unavailableMembers = members.filter((m) => !m.is_available);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Departmental Readiness Breakdown */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Department Capacity Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Real-time availability ratio across every team discipline.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-medium text-[#22D3EE]">
            {departments.length} departments
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {departments.map((dept) => (
            <div key={dept.name} className="space-y-2 py-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#F8FAFC]">
                  {dept.name}
                </span>
                <span className="font-mono-tabular text-xs text-[#94A3B8]">
                  {dept.available}/{dept.total} available · {dept.rate}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#22D3EE] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: `${dept.rate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Split Available vs Unavailable Lists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#22C55E]" />
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                Available Now
              </h3>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#22C55E]">
              {availableMembers.length}
            </span>
          </div>

          <div className="mt-3 divide-y divide-white/8">
            {availableMembers.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#94A3B8]">
                No team members are currently marked available.
              </p>
            ) : (
              availableMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MemberAvatar
                      name={member.name}
                      avatarUrl={member.avatar_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F8FAFC]">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-[#94A3B8]">
                        {member.role} · {formatRelativeTime(member.updated_at)}
                      </p>
                    </div>
                  </div>
                  <AvailabilityToggle
                    memberName={member.name}
                    isAvailable={member.is_available}
                    isPending={pendingIds.has(member.id)}
                    onToggle={(next) => onToggleAvailability(member, next)}
                  />
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-[#F87171]" />
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                Currently Unavailable
              </h3>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#F87171]">
              {unavailableMembers.length}
            </span>
          </div>

          <div className="mt-3 divide-y divide-white/8">
            {unavailableMembers.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#94A3B8]">
                Everyone on the team is currently available.
              </p>
            ) : (
              unavailableMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MemberAvatar
                      name={member.name}
                      avatarUrl={member.avatar_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F8FAFC]">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-[#94A3B8]">
                        {member.role} · {formatRelativeTime(member.updated_at)}
                      </p>
                    </div>
                  </div>
                  <AvailabilityToggle
                    memberName={member.name}
                    isAvailable={member.is_available}
                    isPending={pendingIds.has(member.id)}
                    onToggle={(next) => onToggleAvailability(member, next)}
                  />
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
