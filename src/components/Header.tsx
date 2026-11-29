import { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Plus, UserCheck, UserMinus, UserPlus } from 'lucide-react';
import type { ActivityLog, NavSection } from '../types.ts';
import { formatHeaderDate, formatRelativeTime } from '../utils/formatters.ts';

interface HeaderProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
  recentLogs: ActivityLog[];
  unreadCount: number;
  onMarkNotificationsRead: () => void;
  onNavigateActivity: () => void;
}

const SECTION_META: Record<
  NavSection,
  { greeting: string; title: string; subtitle: string }
> = {
  overview: {
    greeting: 'Welcome Back!',
    title: 'Team Overview',
    subtitle: "Monitor your team's availability in real time.",
  },
  members: {
    greeting: 'Directory & Controls',
    title: 'Team Members',
    subtitle: 'Manage profiles and toggle live member availability.',
  },
  analytics: {
    greeting: 'Capacity Insights',
    title: 'Availability Analytics',
    subtitle: 'Real-time departmental capacity and readiness metrics.',
  },
  activity: {
    greeting: 'Audit Timeline',
    title: 'Activity History',
    subtitle: 'Chronological record of availability updates stored in SQLite.',
  },
  settings: {
    greeting: 'Workspace Configuration',
    title: 'Settings',
    subtitle: 'Configure dashboard layout, ambient motion, and CSV exports.',
  },
};

export function Header({
  activeSection,
  onOpenMobileMenu,
  onOpenAddModal,
  recentLogs,
  unreadCount,
  onMarkNotificationsRead,
  onNavigateActivity,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const meta = SECTION_META[activeSection];
  const todayLabel = formatHeaderDate();

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const handleToggleNotifications = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080B16]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Greeting, Title, Date */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#F8FAFC] transition-colors hover:border-[#8B5CF6]/40 hover:bg-white/10 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="hidden items-center gap-2 text-xs text-[#94A3B8] sm:flex">
              <span className="font-medium text-[#22D3EE]">
                {meta.greeting}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{todayLabel}</span>
            </div>
            <h1 className="truncate font-display text-lg font-bold tracking-tight text-[#F8FAFC] sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-[#94A3B8] md:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Notification Bell, Add Member CTA, Profile Avatar */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={handleToggleNotifications}
              aria-label="Recent activity notifications"
              aria-expanded={notifOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#94A3B8] transition-all hover:border-[#8B5CF6]/40 hover:bg-white/10 hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#8B5CF6] px-1 font-mono-tabular text-[10px] font-semibold text-white shadow-[0_0_10px_rgba(139,92,246,0.7)]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-white/15 bg-[#101629]/95 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <span className="font-display text-sm font-semibold text-[#F8FAFC]">
                    Recent Activity
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigateActivity();
                    }}
                    className="text-xs font-medium text-[#22D3EE] hover:text-[#67E8F9]"
                  >
                    View all
                  </button>
                </div>

                <div className="max-h-72 divide-y divide-white/8 overflow-y-auto">
                  {recentLogs.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-[#94A3B8]">
                      No availability updates logged yet.
                    </p>
                  ) : (
                    recentLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 px-4 py-3 text-xs"
                      >
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06]">
                          {log.action === 'member_added' ? (
                            <UserPlus className="h-3.5 w-3.5 text-[#8B5CF6]" />
                          ) : log.action === 'member_removed' ? (
                            <UserMinus className="h-3.5 w-3.5 text-[#F87171]" />
                          ) : (
                            <UserCheck
                              className={`h-3.5 w-3.5 ${
                                log.new_status
                                  ? 'text-[#22C55E]'
                                  : 'text-[#F87171]'
                              }`}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-[#F8FAFC]">
                            {log.member_name}
                          </p>
                          <p className="mt-0.5 text-[#94A3B8]">{log.details}</p>
                          <p className="mt-1 font-mono-tabular text-[11px] text-[#94A3B8]/70">
                            {formatRelativeTime(log.created_at)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-4 text-sm font-semibold text-white shadow-[0_0_24px_-4px_rgba(139,92,246,0.55)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_0_28px_-2px_rgba(139,92,246,0.75)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Member</span>
          </button>

          <div className="hidden items-center gap-2.5 border-l border-white/10 pl-3 sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8B5CF6]/40 bg-gradient-to-br from-[#8B5CF6]/30 to-[#6366F1]/25 font-display text-xs font-bold text-[#F8FAFC] shadow-[0_0_16px_-4px_rgba(139,92,246,0.5)]">
              WA
            </div>
            <div className="hidden leading-tight xl:block">
              <p className="text-xs font-semibold text-[#F8FAFC]">
                Workspace Admin
              </p>
              <p className="text-[11px] text-[#94A3B8]">Operations Lead</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
