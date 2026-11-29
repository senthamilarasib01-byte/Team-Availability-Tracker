import { useState } from 'react';
import { getInitials } from '../utils/formatters.ts';

interface MemberAvatarProps {
  name: string;
  avatarUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
  scaleOnGroupHover?: boolean;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-12 w-12 text-sm',
};

const DARK_GLASS_TONES = [
  'bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/35',
  'bg-[#6366F1]/20 text-[#A5B4FC] border-[#6366F1]/35',
  'bg-[#22D3EE]/15 text-[#67E8F9] border-[#22D3EE]/30',
  'bg-[#22C55E]/15 text-[#86EFAC] border-[#22C55E]/30',
];

function getDarkTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return DARK_GLASS_TONES[Math.abs(hash) % DARK_GLASS_TONES.length];
}

export function MemberAvatar({
  name,
  avatarUrl,
  size = 'md',
  scaleOnGroupHover = false,
}: MemberAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = SIZE_CLASSES[size];
  const hoverClass = scaleOnGroupHover
    ? 'transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105'
    : '';

  if (avatarUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClass} ${hoverClass} relative shrink-0 overflow-hidden rounded-full border border-white/15 bg-white/5 shadow-[0_0_16px_-4px_rgba(139,92,246,0.3)]`}
      >
        <img
          src={avatarUrl}
          alt={`${name} profile portrait`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`${name} initials`}
      className={`${sizeClass} ${hoverClass} ${getDarkTone(name)} flex shrink-0 items-center justify-center rounded-full border font-display font-semibold tracking-tight backdrop-blur-md`}
    >
      {getInitials(name)}
    </div>
  );
}
