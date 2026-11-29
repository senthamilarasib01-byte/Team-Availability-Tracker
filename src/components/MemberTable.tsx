import { Trash2 } from 'lucide-react';
import type { TeamMember } from '../types.ts';
import {
  formatExactTimestamp,
  formatRelativeTime,
} from '../utils/formatters.ts';
import { AvailabilityToggle } from './AvailabilityToggle.tsx';
import { MemberAvatar } from './MemberAvatar.tsx';

interface MemberTableProps {
  members: TeamMember[];
  pendingIds: Set<number>;
  compactRows: boolean;
  onToggleAvailability: (member: TeamMember, nextValue: boolean) => void;
  onRequestDelete: (member: TeamMember) => void;
}

export function MemberTable({
  members,
  pendingIds,
  compactRows,
  onToggleAvailability,
  onRequestDelete,
}: MemberTableProps) {
  const rowPad = compactRows ? 'py-2.5' : 'py-3.5';

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] shadow-[0_10px_32px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-xs font-semibold text-[#94A3B8]">
              <th className="px-5 py-3">Member</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Last Updated</th>
              <th className="px-5 py-3 text-right">Availability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8 text-sm">
            {members.map((member) => {
              const isPending = pendingIds.has(member.id);
              return (
                <tr
                  key={member.id}
                  className="transition-colors hover:bg-white/[0.04]"
                >
                  <td className={`px-5 ${rowPad}`}>
                    <div className="flex items-center gap-3">
                      <MemberAvatar
                        name={member.name}
                        avatarUrl={member.avatar_url}
                        size="sm"
                      />
                      <span className="font-display font-semibold text-[#F8FAFC]">
                        {member.name}
                      </span>
                    </div>
                  </td>

                  <td className={`px-4 ${rowPad} text-[#F8FAFC]/85`}>
                    <span>{member.role}</span>
                    <span aria-hidden="true" className="mx-1.5 text-white/25">
                      ·
                    </span>
                    <span className="text-xs text-[#94A3B8]">
                      {member.department}
                    </span>
                  </td>

                  <td className={`px-4 ${rowPad} text-xs text-[#94A3B8]`}>
                    {member.email}
                  </td>

                  <td className={`px-4 ${rowPad}`}>
                    <span
                      className={`text-xs font-semibold ${
                        member.is_available
                          ? 'text-[#22C55E]'
                          : 'text-[#F87171]'
                      }`}
                    >
                      {member.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>

                  <td
                    className={`px-4 ${rowPad} text-right font-mono-tabular text-xs text-[#94A3B8]`}
                    title={formatExactTimestamp(member.updated_at)}
                  >
                    {formatRelativeTime(member.updated_at)}
                  </td>

                  <td className={`px-5 ${rowPad}`}>
                    <div className="flex items-center justify-end gap-3">
                      <AvailabilityToggle
                        memberName={member.name}
                        isAvailable={member.is_available}
                        isPending={isPending}
                        onToggle={(next) => onToggleAvailability(member, next)}
                      />
                      <button
                        type="button"
                        onClick={() => onRequestDelete(member)}
                        aria-label={`Remove ${member.name}`}
                        title={`Remove ${member.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#F87171]/15 hover:text-[#F87171] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
