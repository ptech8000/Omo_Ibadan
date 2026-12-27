import type { CharacterAppearance } from '../../data/characters';

interface CharacterPortraitProps {
  appearance: CharacterAppearance;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CharacterPortrait({
  appearance,
  size = 'md',
  className = ''
}: CharacterPortraitProps) {
  const dims =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-800 ${dims} ${className}`}
    >
      <svg viewBox="0 0 80 80" className="h-full w-full">
        <rect width="80" height="80" fill="#0f172a" />
        {/* Shoulders / Outfit */}
        <path
          d="M14 80 C14 58, 66 58, 66 80 Z"
          fill={appearance.outfitColor}
        />
        {/* Outfit Accent Strip */}
        <rect x="35" y="60" width="10" height="20" fill={appearance.accentColor} />

        {/* Hijab back drape */}
        {appearance.headgear === 'hijab' && (
          <path
            d="M16 42 C16 14, 64 14, 64 42 L62 66 L18 66 Z"
            fill={appearance.outfitColor}
          />
        )}

        {/* Afro hair */}
        {appearance.headgear === 'afro' && (
          <circle cx="40" cy="30" r="22" fill={appearance.hairColor} />
        )}

        {/* Gele headtie */}
        {appearance.headgear === 'gele' && (
          <g>
            <ellipse cx="40" cy="22" rx="24" ry="12" fill={appearance.outfitColor} />
            <ellipse cx="40" cy="25" rx="20" ry="7" fill={appearance.accentColor} />
          </g>
        )}

        {/* Neck & Face */}
        <rect x="34" y="48" width="12" height="12" rx="4" fill={appearance.skinColor} />
        <circle cx="40" cy="37" r="16" fill={appearance.skinColor} />

        {/* Fade hair */}
        {appearance.headgear === 'fade' && (
          <path
            d="M24 33 C24 19, 56 19, 56 33 C52 26, 28 26, 24 33 Z"
            fill={appearance.hairColor}
          />
        )}

        {/* Fila / Cap */}
        {appearance.headgear === 'cap' && (
          <path
            d="M22 28 C24 14, 54 12, 58 26 L56 30 C48 25, 32 25, 24 30 Z"
            fill={appearance.accentColor}
          />
        )}

        {/* Eyes & Smile */}
        <circle cx="34" cy="37" r="2.3" fill="#0f172a" />
        <circle cx="46" cy="37" r="2.3" fill="#0f172a" />
        <path
          d="M34 44 Q40 49 46 44"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
