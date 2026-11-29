import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, UserPlus, X } from 'lucide-react';

interface AddMemberModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    role: string;
    email: string;
    department: string;
    is_available: boolean;
  }) => Promise<void>;
}

const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Analytics',
  'Infrastructure',
  'Quality',
  'Security',
  'Operations',
];

export function AddMemberModal({
  open,
  onClose,
  onSubmit,
}: AddMemberModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [isAvailable, setIsAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedRole = role.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter a full name (at least 2 characters).');
      return;
    }
    if (trimmedRole.length < 2) {
      setErrorMsg('Please enter a job designation (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        role: trimmedRole,
        email: trimmedEmail,
        department,
        is_available: isAvailable,
      });
      setName('');
      setRole('');
      setEmail('');
      setDepartment('Engineering');
      setIsAvailable(true);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-member-title"
    >
      <div
        className="fixed inset-0 bg-[#080B16]/75 backdrop-blur-sm"
        onClick={() => !submitting && onClose()}
      />

      <div className="animate-fade-up relative z-10 w-full max-w-md rounded-2xl border border-white/15 bg-[#101629]/95 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/20 text-[#C4B5FD]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="add-member-title"
                className="font-display text-lg font-bold text-[#F8FAFC]"
              >
                Add Team Member
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Register a teammate to track live availability.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#F87171]/35 bg-[#F87171]/15 px-3.5 py-2.5 text-xs font-medium text-[#FCA5A5]"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="member-name"
              className="block text-xs font-semibold text-[#F8FAFC]"
            >
              Full Name
            </label>
            <input
              id="member-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nisha Kapoor"
              className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#8B5CF6]/65 focus:shadow-[0_0_16px_-4px_rgba(139,92,246,0.5)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="member-role"
                className="block text-xs font-semibold text-[#F8FAFC]"
              >
                Job Designation
              </label>
              <input
                id="member-role"
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Product Engineer"
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#8B5CF6]/65 focus:shadow-[0_0_16px_-4px_rgba(139,92,246,0.5)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="member-department"
                className="block text-xs font-semibold text-[#F8FAFC]"
              >
                Department
              </label>
              <select
                id="member-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6]/65 focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option
                    key={dept}
                    value={dept}
                    className="bg-[#101629] text-[#F8FAFC]"
                  >
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="member-email"
              className="block text-xs font-semibold text-[#F8FAFC]"
            >
              Email Address
            </label>
            <input
              id="member-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. nisha.kapoor@teampulse.io"
              className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#8B5CF6]/65 focus:shadow-[0_0_16px_-4px_rgba(139,92,246,0.5)] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#F8FAFC]">
              Initial Availability
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#080B16]/75 p-1">
              <button
                type="button"
                onClick={() => setIsAvailable(true)}
                className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                  isAvailable
                    ? 'bg-[#22C55E]/20 text-[#22C55E]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Available
              </button>
              <button
                type="button"
                onClick={() => setIsAvailable(false)}
                className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                  !isAvailable
                    ? 'bg-[#F87171]/20 text-[#F87171]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Unavailable
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_-4px_rgba(139,92,246,0.6)] transition-all hover:shadow-[0_0_28px_-2px_rgba(139,92,246,0.8)] disabled:cursor-wait disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? 'Adding...' : 'Add Member'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
