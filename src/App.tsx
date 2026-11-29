import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityHistory } from './components/ActivityHistory.tsx';
import { AddMemberModal } from './components/AddMemberModal.tsx';
import { AvailabilityOverview } from './components/AvailabilityOverview.tsx';
import { AvailabilityRing } from './components/AvailabilityRing.tsx';
import { DeleteConfirmModal } from './components/DeleteConfirmModal.tsx';
import { Header } from './components/Header.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { StatCards } from './components/StatCards.tsx';
import { TeamDirectorySection } from './components/TeamDirectorySection.tsx';
import { ToastContainer } from './components/ToastContainer.tsx';
import type {
  ActivityLog,
  AvailabilityFilter,
  NavSection,
  TeamMember,
  TeamStats,
  ToastMessage,
  ToastVariant,
  ViewMode,
  WorkspaceSettings,
} from './types.ts';

const SETTINGS_STORAGE_KEY = 'teampulse_dark_settings_v1';

const DEFAULT_SETTINGS: WorkspaceSettings = {
  defaultView: 'cards',
  confirmBeforeDelete: true,
  compactRows: false,
  ambientMotion: true,
};

function readInitialSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceSettings>;
      return {
        defaultView: parsed.defaultView === 'table' ? 'table' : 'cards',
        confirmBeforeDelete:
          typeof parsed.confirmBeforeDelete === 'boolean'
            ? parsed.confirmBeforeDelete
            : true,
        compactRows:
          typeof parsed.compactRows === 'boolean' ? parsed.compactRows : false,
        ambientMotion:
          typeof parsed.ambientMotion === 'boolean'
            ? parsed.ambientMotion
            : true,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

export default function App() {
  const [settings, setSettings] =
    useState<WorkspaceSettings>(readInitialSettings);
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [unreadLogsCount, setUnreadLogsCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AvailabilityFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>(
    () => readInitialSettings().defaultView
  );

  const [pendingIds, setPendingIds] = useState<Set<number>>(() => new Set());
  const pendingRef = useRef<Set<number>>(new Set());

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchMembers = useCallback(async () => {
    setLoadingMembers(true);
    setFetchError(null);
    try {
      const response = await fetch('/api/members');
      if (!response.ok) {
        throw new Error('Failed to fetch team members from database.');
      }
      const data = (await response.json()) as { members: TeamMember[] };
      setMembers(Array.isArray(data.members) ? data.members : []);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.';
      setFetchError(message);
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const response = await fetch('/api/activity?limit=50');
      if (!response.ok) return;
      const data = (await response.json()) as { logs: ActivityLog[] };
      setActivityLogs(Array.isArray(data.logs) ? data.logs : []);
    } catch {
      // non-critical background fetch
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    void fetchMembers();
    void fetchActivity();
  }, [fetchMembers, fetchActivity]);

  const stats: TeamStats = useMemo(() => {
    const total = members.length;
    const available = members.filter((m) => m.is_available).length;
    const unavailable = total - available;
    const rate = total > 0 ? Math.round((available / total) * 100) : 0;
    return { total, available, unavailable, rate };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      if (statusFilter === 'available' && !member.is_available) return false;
      if (statusFilter === 'unavailable' && member.is_available) return false;

      if (!query) return true;
      return (
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query)
      );
    });
  }, [members, searchQuery, statusFilter]);

  const handleToggleAvailability = useCallback(
    async (member: TeamMember, nextValue: boolean) => {
      if (pendingRef.current.has(member.id)) {
        return;
      }

      const previousValue = member.is_available;
      const previousUpdatedAt = member.updated_at;

      pendingRef.current.add(member.id);
      setPendingIds(new Set(pendingRef.current));

      // Immediate responsive feedback while PATCH confirms against SQLite
      setMembers((prev) =>
        prev.map((m) =>
          m.id === member.id
            ? {
                ...m,
                is_available: nextValue,
                updated_at: new Date().toISOString(),
              }
            : m
        )
      );

      try {
        const response = await fetch(`/api/members/${member.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_available: nextValue }),
        });

        if (!response.ok) {
          throw new Error('Failed to update availability.');
        }

        const data = (await response.json()) as { member: TeamMember };
        setMembers((prev) =>
          prev.map((m) => (m.id === member.id ? data.member : m))
        );
        setUnreadLogsCount((c) => c + 1);
        void fetchActivity();
        showToast('Availability updated successfully!', 'success');
      } catch {
        // Restore previous toggle state if the API request fails
        setMembers((prev) =>
          prev.map((m) =>
            m.id === member.id
              ? {
                  ...m,
                  is_available: previousValue,
                  updated_at: previousUpdatedAt,
                }
              : m
          )
        );
        showToast('Failed to update availability.', 'error');
      } finally {
        pendingRef.current.delete(member.id);
        setPendingIds(new Set(pendingRef.current));
      }
    },
    [fetchActivity, showToast]
  );

  const handleAddMember = useCallback(
    async (payload: {
      name: string;
      role: string;
      email: string;
      department: string;
      is_available: boolean;
    }) => {
      const response = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        member?: TeamMember;
        error?: string;
      };

      if (!response.ok || !data.member) {
        throw new Error(
          data.error || 'Something went wrong. Please try again.'
        );
      }

      setMembers((prev) => [...prev, data.member!]);
      setUnreadLogsCount((c) => c + 1);
      void fetchActivity();
      showToast('Member added successfully!', 'success');
    },
    [fetchActivity, showToast]
  );

  const performDeleteMember = useCallback(
    async (member: TeamMember) => {
      try {
        const response = await fetch(`/api/members/${member.id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete member');
        }

        setMembers((prev) => prev.filter((m) => m.id !== member.id));
        setMemberToDelete(null);
        setUnreadLogsCount((c) => c + 1);
        void fetchActivity();
        showToast('Member removed successfully!', 'success');
      } catch {
        showToast('Something went wrong. Please try again.', 'error');
      }
    },
    [fetchActivity, showToast]
  );

  const handleRequestDelete = useCallback(
    (member: TeamMember) => {
      if (settings.confirmBeforeDelete) {
        setMemberToDelete(member);
      } else {
        void performDeleteMember(member);
      }
    },
    [settings.confirmBeforeDelete, performDeleteMember]
  );

  const handleUpdateSettings = useCallback(
    (partial: Partial<WorkspaceSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      if (partial.defaultView) {
        setViewMode(partial.defaultView);
      }
      showToast('Preferences saved.', 'info');
    },
    [showToast]
  );

  const handleExportCsv = useCallback(() => {
    const header = [
      'ID',
      'Name',
      'Designation',
      'Department',
      'Email',
      'Availability',
      'Updated At',
    ];
    const escapeCell = (val: string | number) => {
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };
    const rows = members.map((m) =>
      [
        m.id,
        m.name,
        m.role,
        m.department,
        m.email,
        m.is_available ? 'Available' : 'Unavailable',
        m.updated_at,
      ]
        .map(escapeCell)
        .join(',')
    );

    const csvContent = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `teampulse-availability-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Team availability exported to CSV.', 'success');
  }, [members, showToast]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-br from-[#080B16] via-[#0B1022] to-[#101629] text-[#F8FAFC]">
      {/* Ambient Purple, Electric Blue & Neon Cyan Glow Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className={`absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#8B5CF6]/18 blur-[120px] ${
            settings.ambientMotion ? 'animate-ambient-slow' : ''
          }`}
        />
        <div
          className={`absolute top-1/3 -right-28 h-[420px] w-[420px] rounded-full bg-[#6366F1]/16 blur-[120px] ${
            settings.ambientMotion ? 'animate-ambient-reverse' : ''
          }`}
        />
        <div className="absolute -bottom-36 left-1/3 h-[380px] w-[380px] rounded-full bg-[#22D3EE]/10 blur-[120px]" />
      </div>

      <div className="relative flex min-h-screen">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          availableCount={stats.available}
          totalCount={stats.total}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            activeSection={activeSection}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenAddModal={() => setAddModalOpen(true)}
            recentLogs={activityLogs}
            unreadCount={unreadLogsCount}
            onMarkNotificationsRead={() => setUnreadLogsCount(0)}
            onNavigateActivity={() => setActiveSection('activity')}
          />

          <main className="mx-auto w-full max-w-[1380px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            {activeSection === 'overview' && (
              <>
                <StatCards stats={stats} loading={loadingMembers} />

                {/* Circular Progress Ring + Recent Activity Timeline */}
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5 xl:col-span-4">
                    <AvailabilityRing
                      available={stats.available}
                      unavailable={stats.unavailable}
                      total={stats.total}
                      percentage={stats.rate}
                      loading={loadingMembers}
                    />
                  </div>
                  <div className="lg:col-span-7 xl:col-span-8">
                    <ActivityHistory
                      logs={activityLogs}
                      loading={loadingLogs}
                      onRefresh={() => void fetchActivity()}
                      compact
                      onViewAll={() => setActiveSection('activity')}
                    />
                  </div>
                </div>

                <TeamDirectorySection
                  members={members}
                  filteredMembers={filteredMembers}
                  totalCounts={{
                    all: stats.total,
                    available: stats.available,
                    unavailable: stats.unavailable,
                  }}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onFilterChange={setStatusFilter}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                  compactRows={settings.compactRows}
                  loading={loadingMembers}
                  error={fetchError}
                  pendingIds={pendingIds}
                  onToggleAvailability={handleToggleAvailability}
                  onRequestDelete={handleRequestDelete}
                  onOpenAddModal={() => setAddModalOpen(true)}
                  onRetryFetch={() => void fetchMembers()}
                />
              </>
            )}

            {activeSection === 'members' && (
              <TeamDirectorySection
                members={members}
                filteredMembers={filteredMembers}
                totalCounts={{
                  all: stats.total,
                  available: stats.available,
                  unavailable: stats.unavailable,
                }}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onFilterChange={setStatusFilter}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                compactRows={settings.compactRows}
                loading={loadingMembers}
                error={fetchError}
                pendingIds={pendingIds}
                onToggleAvailability={handleToggleAvailability}
                onRequestDelete={handleRequestDelete}
                onOpenAddModal={() => setAddModalOpen(true)}
                onRetryFetch={() => void fetchMembers()}
              />
            )}

            {activeSection === 'analytics' && (
              <>
                <StatCards stats={stats} loading={loadingMembers} />
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <AvailabilityRing
                      available={stats.available}
                      unavailable={stats.unavailable}
                      total={stats.total}
                      percentage={stats.rate}
                      loading={loadingMembers}
                    />
                  </div>
                  <div className="lg:col-span-8">
                    <AvailabilityOverview
                      members={members}
                      pendingIds={pendingIds}
                      onToggleAvailability={handleToggleAvailability}
                    />
                  </div>
                </div>
              </>
            )}

            {activeSection === 'activity' && (
              <ActivityHistory
                logs={activityLogs}
                loading={loadingLogs}
                onRefresh={() => void fetchActivity()}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                members={members}
                onExportCsv={handleExportCsv}
              />
            )}
          </main>
        </div>
      </div>

      <AddMemberModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddMember}
      />

      <DeleteConfirmModal
        member={memberToDelete}
        onCancel={() => setMemberToDelete(null)}
        onConfirm={performDeleteMember}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
