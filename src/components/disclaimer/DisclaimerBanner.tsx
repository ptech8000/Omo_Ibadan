import { ShieldCheck } from 'lucide-react';
import type { LanguageCode } from '../../types/domain';
import { t } from '../../i18n/strings';

interface DisclaimerBannerProps {
  lang: LanguageCode;
  compact?: boolean;
}

export function DisclaimerBanner({ lang, compact = false }: DisclaimerBannerProps) {
  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-950/50 text-emerald-100/90 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
      }`}
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
      <p className="leading-relaxed">{t(lang, 'disclaimerShort')}</p>
    </div>
  );
}
