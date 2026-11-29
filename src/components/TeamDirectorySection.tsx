import {
  AlertCircle,
  LayoutGrid,
  RefreshCw,
  Search,
  Table2,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  AvailabilityFilter,
  TeamMember,
  ViewMode,
} from '../types.ts';
import { MemberCard } from './MemberCard.tsx';
import { MemberTable } from './MemberTable.tsx';

interface TeamDirectorySectionProps {
  members: TeamMember[];
  filteredMembers: TeamMember[];
  totalCounts: { all: number; available: number; unavailable: number };
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: AvailabilityFilter;
  onFilterChange: (filter: AvailabilityFilter) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  compactRows: boolean;
  loading: boolean;
  error: string | null;
  pendingIds: Set<number>;
  onToggleAvailability: (member: TeamMember, nextValue: boolean) => void;
  onRequestDelete: (member: TeamMember) => void;
  onOpenAddModal: () => void;
  onRetryFetch: () => void;
}

export function TeamDirectorySection({
  members,
  filteredMembers,
  totalCounts,
  searchQuery,
  onSearchChange,
  statusFilter,
  onFilterChange,
  viewMode,
  onViewModeChange,
  compactRows,
  loading,
  error,
  pendingIds,
  onToggleAvailability,
  onRequestDelete,
  onOpenAddModal,
  onRetryFetch,
}: TeamDirectorySectionProps) {
  const hasFilters = searchQuery.trim().length > 0 || statusFilter !== 'all';

  return (
    <section aria-label="Team members directory" className="space-y-4">
      {/* Glass Toolbar: Search, Filters, Dynamic Count & View Switcher */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 shadow-[0_10px_32px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl md:flex-row md:items-center md:justify-between">
        {/* Search Input with Glow Focus */}
        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by employee name, role, or email..."
            aria-label="Search team members"
            className="h-10 w-full rounded-xl border border-white/10 bg-[#080B16]/70 pr-9 pl-10 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/70 transition-all focus:border-[#8B5CF6]/60 focus:bg-[#080B16] focus:shadow-[0_0_20px_-6px_rgba(139,92,246,0.55)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right Controls: Segmented Filter Tabs + Count + View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
          <div
            role="group"
            aria-label="Filter members by availability"
            className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080B16]/60 p-1"
          >
            {(
              [
                {
                  id: 'all',
                  label: 'All Members',
                  count: totalCounts.all,
                },
                {
                  id: 'available',
                  label: 'Available',
                  count: totalCounts.available,
                },
                {
                  id: 'unavailable',
                  label: 'Unavailable',
                  count: totalCounts.unavailable,
                },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onFilterChange(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-gradient-to-r from-[#8B5CF6]/30 to-[#6366F1]/25 text-[#F8FAFC] shadow-[0_0_16px_-4px_rgba(139,92,246,0.55)]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono-tabular text-[11px] opacity-80">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-xs text-[#94A3B8] whitespace-nowrap">
              Showing {filteredMembers.length} of {members.length}
            </span>

            <div
              role="group"
              aria-label="Switch layout view"
              className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080B16]/60 p-1"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('cards')}
                aria-label="Card view"
                aria-pressed={viewMode === 'cards'}
                className={`flex h-7 w-8 items-center justify-center rounded-lg transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-[#8B5CF6]/25 text-[#C4B5FD]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                className={`flex h-7 w-8 items-center justify-center rounded-lg transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#8B5CF6]/25 text-[#C4B5FD]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Table2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && !loading && (
        <div
          role="alert"
          className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#F87171]/35 bg-[#101629]/85 p-6 text-center backdrop-blur-xl sm:flex-row sm:text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F87171]/15 text-[#F87171]">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-[#F8FAFC]">
                Unable to load team availability
              </p>
              <p className="text-xs text-[#94A3B8]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetryFetch}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_18px_-4px_rgba(139,92,246,0.6)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Shimmer Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="skeleton-shimmer h-[214px] rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-full bg-white/10" />
                <div className="space-y-2">
                  <div className="h-4 w-32 rounded bg-white/10" />
                  <div className="h-3 w-24 rounded bg-white/5" />
                </div>
              </div>
              <div className="mt-6 space-y-2">
                <div className="h-3 w-48 rounded bg-white/5" />
                <div className="h-3 w-36 rounded bg-white/5" />
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="h-4 w-20 rounded bg-white/10" />
                <div className="h-7 w-12 rounded-full bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredMembers.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] px-6 py-14 text-center backdrop-blur-xl">
          <svg
            viewBox="0 0 80 80"
            fill="none"
            className="h-16 w-16"
            aria-hidden="true"
          >
            <circle
              cx="40"
              cy="40"
              r="30"
              className="fill-[#8B5CF6]/10 stroke-[#8B5CF6]/35"
              strokeWidth="1.5"
            />
            <circle
              cx="35"
              cy="34"
              r="6.5"
              className="stroke-[#22D3EE]"
              strokeWidth="2"
            />
            <path
              d="M24 50c2.5-4.5 6.5-6.5 11-6.5s8.5 2 11 6.5"
              className="stroke-[#22D3EE]"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M49 30h9M53.5 25.5v9"
              className="stroke-[#8B5CF6]"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <h3 className="mt-4 font-display text-base font-bold text-[#F8FAFC]">
            {hasFilters
              ? 'No matching team members found'
              : 'Your team roster is empty'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-[#94A3B8]">
            {hasFilters
              ? 'Adjust your search query or reset the availability filter to view everyone.'
              : 'Add your first team member to start monitoring availability in real time.'}
          </p>

          <div className="mt-5 flex items-center gap-3">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onFilterChange('all');
                }}
                className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#8B5CF6]/50 hover:bg-white/10"
              >
                Reset Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_-4px_rgba(139,92,246,0.6)]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Add First Member</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Populated Cards or Table */}
      {!loading &&
        !error &&
        filteredMembers.length > 0 &&
        (viewMode === 'cards' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredMembers.map((member, idx) => (
              <MemberCard
                key={member.id}
                member={member}
                index={idx}
                isPending={pendingIds.has(member.id)}
                onToggleAvailability={onToggleAvailability}
                onRequestDelete={onRequestDelete}
              />
            ))}
          </div>
        ) : (
          <MemberTable
            members={filteredMembers}
            pendingIds={pendingIds}
            compactRows={compactRows}
            onToggleAvailability={onToggleAvailability}
            onRequestDelete={onRequestDelete}
          />
        ))}
    </section>
  );
}
