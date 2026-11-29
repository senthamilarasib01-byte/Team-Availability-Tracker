import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import type { TeamMember } from '../types.ts';

interface DeleteConfirmModalProps {
  member: TeamMember | null;
  onCancel: () => void;
  onConfirm: (member: TeamMember) => Promise<void>;
}

export function DeleteConfirmModal({
  member,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!member) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [member, deleting, onCancel]);

  if (!member) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(member);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-member-title"
    >
      <div
        className="fixed inset-0 bg-[#080B16]/75 backdrop-blur-sm"
        onClick={() => !deleting && onCancel()}
      />

      <div className="animate-fade-up relative z-10 w-full max-w-sm rounded-2xl border border-white/15 bg-[#101629]/95 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F87171]/35 bg-[#F87171]/15 text-[#F87171]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <h2
          id="delete-member-title"
          className="mt-4 font-display text-lg font-bold text-[#F8FAFC]"
        >
          Remove {member.name}?
        </h2>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          This will permanently remove{' '}
          <span className="font-medium text-[#F8FAFC]">{member.name}</span> (
          {member.role}) from the TeamPulse database.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F87171] px-4 py-2 text-sm font-semibold text-[#080B16] shadow-[0_0_20px_-4px_rgba(248,113,113,0.6)] transition-all hover:bg-[#FCA5A5] disabled:cursor-wait disabled:opacity-70"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{deleting ? 'Removing...' : 'Remove Member'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
