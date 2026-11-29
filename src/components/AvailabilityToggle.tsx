import { Loader2 } from 'lucide-react';

interface AvailabilityToggleProps {
  memberName: string;
  isAvailable: boolean;
  isPending: boolean;
  onToggle: (nextValue: boolean) => void;
}

export function AvailabilityToggle({
  memberName,
  isAvailable,
  isPending,
  onToggle,
}: AvailabilityToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isAvailable}
      aria-label={`Set ${memberName} availability to ${isAvailable ? 'Unavailable' : 'Available'}`}
      disabled={isPending}
      onClick={() => onToggle(!isAvailable)}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B16] disabled:cursor-wait disabled:opacity-75 ${
        isAvailable
          ? 'border-[#22C55E]/50 bg-[#22C55E] shadow-[0_0_16px_rgba(34,197,94,0.45)]'
          : 'border-[#F87171]/35 bg-[#F87171]/20 shadow-[0_0_12px_rgba(248,113,113,0.18)]'
      }`}
    >
      <span
        className={`flex h-5.5 w-5.5 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isAvailable ? 'translate-x-5' : 'translate-x-0'
        }`}
      >
        {isPending && (
          <Loader2 className="h-3 w-3 animate-spin text-[#6366F1]" />
        )}
      </span>
    </button>
  );
}
