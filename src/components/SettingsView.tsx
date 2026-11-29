import { Download, LayoutGrid, Table2 } from 'lucide-react';
import type { TeamMember, WorkspaceSettings } from '../types.ts';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  onUpdateSettings: (next: Partial<WorkspaceSettings>) => void;
  members: TeamMember[];
  onExportCsv: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  members,
  onExportCsv,
}: SettingsViewProps) {
  return (
    <div className="animate-fade-up max-w-3xl space-y-6">
      {/* Layout & Visual Preferences */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <h2 className="font-display text-base font-bold text-[#F8FAFC]">
          Dashboard &amp; Glassmorphism Preferences
        </h2>
        <p className="mt-0.5 text-xs text-[#94A3B8]">
          Customize directory layout defaults, ambient backdrop motion, and safety prompts.
        </p>

        <div className="mt-5 divide-y divide-white/8 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Default Member Layout
              </p>
              <p className="text-xs text-[#94A3B8]">
                Choose between interactive glass profile cards or a data table.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080B16]/70 p-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ defaultView: 'cards' })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  settings.defaultView === 'cards'
                    ? 'bg-[#8B5CF6]/25 text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ defaultView: 'table' })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  settings.defaultView === 'table'
                    ? 'bg-[#8B5CF6]/25 text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Ambient Gradient Motion
              </p>
              <p className="text-xs text-[#94A3B8]">
                Animate subtle purple and electric blue ambient backdrop blobs.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.ambientMotion}
              onClick={() =>
                onUpdateSettings({ ambientMotion: !settings.ambientMotion })
              }
              className={`inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-all ${
                settings.ambientMotion
                  ? 'border-[#8B5CF6]/50 bg-[#8B5CF6] shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                  : 'border-white/15 bg-white/10'
              }`}
            >
              <span
                className={`h-5.5 w-5.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  settings.ambientMotion ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Compact Table Density
              </p>
              <p className="text-xs text-[#94A3B8]">
                Reduce vertical padding when viewing team members in table mode.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.compactRows}
              onClick={() =>
                onUpdateSettings({ compactRows: !settings.compactRows })
              }
              className={`inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-all ${
                settings.compactRows
                  ? 'border-[#8B5CF6]/50 bg-[#8B5CF6] shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                  : 'border-white/15 bg-white/10'
              }`}
            >
              <span
                className={`h-5.5 w-5.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  settings.compactRows ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Confirm Before Removing Member
              </p>
              <p className="text-xs text-[#94A3B8]">
                Display a confirmation modal before deleting a team member.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.confirmBeforeDelete}
              onClick={() =>
                onUpdateSettings({
                  confirmBeforeDelete: !settings.confirmBeforeDelete,
                })
              }
              className={`inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-all ${
                settings.confirmBeforeDelete
                  ? 'border-[#8B5CF6]/50 bg-[#8B5CF6] shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                  : 'border-white/15 bg-white/10'
              }`}
            >
              <span
                className={`h-5.5 w-5.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  settings.confirmBeforeDelete
                    ? 'translate-x-5'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Data Export */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Export Availability Snapshot
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Download the current {members.length} SQLite team member records as a CSV file.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportCsv}
            disabled={members.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_-4px_rgba(139,92,246,0.55)] transition-all hover:shadow-[0_0_26px_-2px_rgba(139,92,246,0.75)] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV</span>
          </button>
        </div>
      </section>
    </div>
  );
}
