import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { NavSection } from '../types.ts';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  availableCount: number;
  totalCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'members', label: 'Team Members', icon: Users },
  { id: 'analytics', label: 'Availability Analytics', icon: BarChart3 },
  { id: 'activity', label: 'Activity History', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  availableCount,
  totalCount,
}: SidebarProps) {
  const handleSelect = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-[#101629]/80 px-3.5 py-5 backdrop-blur-2xl">
        <div>
          {/* Brand Header */}
          <div
            className={`flex items-center ${isCompact ? 'justify-center' : 'justify-between px-1.5'} pb-6`}
          >
            <button
              type="button"
              onClick={() => handleSelect('overview')}
              className="flex items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
              title="TeamPulse"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6366F1] to-[#22D3EE] text-white shadow-[0_0_20px_-2px_rgba(139,92,246,0.6)]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
                </svg>
              </div>
              {!isCompact && (
                <span className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap">
                  TeamPulse
                </span>
              )}
            </button>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              !isCompact && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#94A3B8] transition-colors hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )
            )}
          </div>

          {isCompact && !isMobileDrawer && (
            <div className="mb-4 flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#94A3B8] transition-colors hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <nav aria-label="Primary navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  title={isCompact ? item.label : undefined}
                  className={`group flex w-full items-center ${
                    isCompact ? 'justify-center px-2.5' : 'gap-3 px-3.5'
                  } rounded-xl border py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] ${
                    isActive
                      ? 'border-[#8B5CF6]/45 bg-gradient-to-r from-[#8B5CF6]/25 to-[#6366F1]/15 text-[#F8FAFC] shadow-[0_0_24px_-6px_rgba(139,92,246,0.55)]'
                      : 'border-transparent text-[#94A3B8] hover:border-white/10 hover:bg-white/[0.05] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive
                        ? 'text-[#C4B5FD]'
                        : 'text-[#94A3B8] group-hover:text-[#22D3EE]'
                    }`}
                  />
                  {!isCompact && (
                    <span className="truncate whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Capacity Summary */}
        <div className="border-t border-white/10 pt-4">
          {isCompact ? (
            <div
              title={`${availableCount} of ${totalCount} available`}
              className="text-center font-mono-tabular text-xs font-semibold text-[#22D3EE]"
            >
              {availableCount}/{totalCount}
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">Live Capacity</span>
                <span className="font-mono-tabular font-semibold text-[#22D3EE]">
                  {totalCount > 0
                    ? Math.round((availableCount / totalCount) * 100)
                    : 0}
                  %
                </span>
              </div>
              <p className="mt-1 font-mono-tabular text-sm font-semibold text-[#F8FAFC]">
                {availableCount} of {totalCount} available
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Glass Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-white/10 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#080B16]/75 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw] border-r border-white/10 shadow-2xl">
            {renderContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
