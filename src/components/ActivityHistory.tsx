import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  RefreshCw,
  UserCheck,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import type { ActivityLog } from '../types.ts';
import {
  formatExactTimestamp,
  formatRelativeTime,
} from '../utils/formatters.ts';

interface ActivityHistoryProps {
  logs: ActivityLog[];
  loading: boolean;
  onRefresh: () => void;
  compact?: boolean;
  onViewAll?: () => void;
}

type LogFilter = 'all' | 'availability' | 'roster';

function renderStatusLabel(status: boolean | null) {
  if (status === null) return null;
  return (
    <span
      className={`font-semibold ${
        status ? 'text-[#22C55E]' : 'text-[#F87171]'
      }`}
    >
      {status ? 'Available' : 'Unavailable'}
    </span>
  );
}

export function ActivityHistory({
  logs,
  loading,
  onRefresh,
  compact = false,
  onViewAll,
}: ActivityHistoryProps) {
  const [filter, setFilter] = useState<LogFilter>('all');

  const filteredLogs = (compact ? logs.slice(0, 5) : logs).filter((log) => {
    if (compact) return true;
    if (filter === 'availability') {
      return log.action === 'availability_changed';
    }
    if (filter === 'roster') {
      return (
        log.action === 'member_added' || log.action === 'member_removed'
      );
    }
    return true;
  });

  return (
    <section
      aria-label="Recent availability activity"
      className="animate-fade-up flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300 hover:border-[#8B5CF6]/35"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            {compact ? 'Recent Activity' : 'Availability & Roster Timeline'}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            {compact
              ? 'Latest availability transitions persisted in SQLite.'
              : 'Persisted vertical audit log of team availability changes.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && (
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080B16]/60 p-1">
              {(
                [
                  { id: 'all', label: 'All Events' },
                  { id: 'availability', label: 'Status Changes' },
                  { id: 'roster', label: 'Roster Updates' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-[#8B5CF6]/25 text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {compact && onViewAll ? (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-semibold text-[#22D3EE] transition-colors hover:text-[#67E8F9]"
            >
              View full log
            </button>
          ) : (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#8B5CF6]/40 hover:bg-white/10 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>
          )}
        </div>
      </div>

      {loading && logs.length === 0 ? (
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="skeleton-shimmer h-14 rounded-xl bg-white/[0.04]"
            />
          ))}
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 text-[#C4B5FD]">
            <Activity className="h-6 w-6" />
          </div>
          <p className="mt-3 font-display text-sm font-semibold text-[#F8FAFC]">
            No matching activity events
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Toggle any member&apos;s availability to log real-time updates here.
          </p>
        </div>
      ) : (
        <div className="relative mt-5 flex-1 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-gradient-to-b before:from-[#8B5CF6]/60 before:via-[#6366F1]/35 before:to-transparent">
          <div className="space-y-4">
            {filteredLogs.map((log) => {
              const glowRing =
                log.action === 'member_removed'
                  ? 'border-[#F87171]/45 bg-[#101629] text-[#F87171] shadow-[0_0_14px_rgba(248,113,113,0.4)]'
                  : log.action === 'member_added'
                    ? 'border-[#8B5CF6]/55 bg-[#101629] text-[#C4B5FD] shadow-[0_0_14px_rgba(139,92,246,0.45)]'
                    : log.new_status
                      ? 'border-[#22C55E]/55 bg-[#101629] text-[#22C55E] shadow-[0_0_14px_rgba(34,197,94,0.45)]'
                      : 'border-[#F87171]/45 bg-[#101629] text-[#F87171] shadow-[0_0_14px_rgba(248,113,113,0.38)]';

              return (
                <div
                  key={log.id}
                  className="relative flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Glowing Timeline Node */}
                  <div
                    className={`absolute -left-6 top-0.5 flex h-8 w-8 items-center justify-center rounded-full border ${glowRing}`}
                  >
                    {log.action === 'member_added' ? (
                      <UserPlus className="h-3.5 w-3.5" />
                    ) : log.action === 'member_removed' ? (
                      <UserMinus className="h-3.5 w-3.5" />
                    ) : (
                      <UserCheck className="h-3.5 w-3.5" />
                    )}
                  </div>

                  <div className="pl-5">
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      {log.member_name}
                    </p>
                    {log.action === 'availability_changed' &&
                    log.previous_status !== null &&
                    log.new_status !== null ? (
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#94A3B8]">
                        <span>Status changed from</span>
                        {renderStatusLabel(log.previous_status)}
                        <ArrowRight className="h-3 w-3 text-[#94A3B8]/70" />
                        {renderStatusLabel(log.new_status)}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {log.details}
                      </p>
                    )}
                  </div>

                  <div className="pl-5 text-left sm:pl-0 sm:text-right">
                    <p className="font-mono-tabular text-xs font-medium text-[#F8FAFC]/80">
                      {formatRelativeTime(log.created_at)}
                    </p>
                    <p className="font-mono-tabular text-[11px] text-[#94A3B8]/75">
                      {formatExactTimestamp(log.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
