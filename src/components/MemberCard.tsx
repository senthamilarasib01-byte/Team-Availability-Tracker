import { Clock, Mail, Trash2 } from 'lucide-react';
import type { TeamMember } from '../types.ts';
import {
  formatExactTimestamp,
  formatRelativeTime,
} from '../utils/formatters.ts';
import { AvailabilityToggle } from './AvailabilityToggle.tsx';
import { MemberAvatar } from './MemberAvatar.tsx';

interface MemberCardProps {
  member: TeamMember;
  index?: number;
  isPending: boolean;
  onToggleAvailability: (member: TeamMember, nextValue: boolean) => void;
  onRequestDelete: (member: TeamMember) => void;
}

export function MemberCard({
  member,
  index = 0,
  isPending,
  onToggleAvailability,
  onRequestDelete,
}: MemberCardProps) {
  return (
    <article
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
      className="animate-fade-up group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_10px_32px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#8B5CF6]/45 hover:bg-white/[0.08] hover:shadow-[0_16px_40px_-12px_rgba(139,92,246,0.32)]"
    >
      {/* Top Row: Circular Avatar, Name, Designation & Delete Action */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <MemberAvatar
              name={member.name}
              avatarUrl={member.avatar_url}
              size="lg"
              scaleOnGroupHover
            />
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-semibold text-[#F8FAFC]">
                {member.name}
              </h3>
              <p className="mt-0.5 truncate text-xs text-[#94A3B8]">
                <span>{member.role}</span>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span>{member.department}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRequestDelete(member)}
            aria-label={`Remove ${member.name}`}
            title={`Remove ${member.name}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] opacity-75 transition-colors hover:bg-[#F87171]/15 hover:text-[#F87171] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171] group-hover:opacity-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Email & Timestamp */}
        <div className="mt-4 space-y-1.5 border-t border-white/8 pt-3.5 text-xs text-[#94A3B8]">
          <div className="flex items-center gap-2 truncate">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]/70" />
            <span className="truncate">{member.email}</span>
          </div>
          <div
            className="flex items-center gap-2"
            title={formatExactTimestamp(member.updated_at)}
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]/70" />
            <span className="font-mono-tabular text-[11px]">
              Updated {formatRelativeTime(member.updated_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Availability Status & Custom Animated Toggle */}
      <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3.5">
        <span
          className={`text-sm font-semibold transition-colors ${
            member.is_available ? 'text-[#22C55E]' : 'text-[#F87171]'
          }`}
        >
          {member.is_available ? 'Available' : 'Unavailable'}
        </span>

        <AvailabilityToggle
          memberName={member.name}
          isAvailable={member.is_available}
          isPending={isPending}
          onToggle={(next) => onToggleAvailability(member, next)}
        />
      </div>
    </article>
  );
}
