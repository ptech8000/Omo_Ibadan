import { ExternalLink, ShieldCheck, BookMarked } from 'lucide-react';
import type { LanguageCode, SourceRecord } from '../../types/domain';
import { t } from '../../i18n/strings';

interface HelpViewProps {
  lang: LanguageCode;
  sources: SourceRecord[];
}

export function HelpView({ lang, sources }: HelpViewProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-white">{t(lang, 'helpTitle')}</h2>
        <p className="text-xs text-slate-400">
          {lang === 'en'
            ? 'Always verify current election timetables and procedures directly on official channels.'
            : 'Always confirm current election dates and rules directly for official channels.'}
        </p>
      </div>

      <div className="rounded-3xl border border-emerald-500/25 bg-emerald-950/30 p-5">
        <div className="flex items-center gap-2 text-emerald-300">
          <ShieldCheck className="h-5 w-5" />
          <h3 className="font-bold">{t(lang, 'neutralityHeading')}</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">
          {t(lang, 'neutralityBody')}
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <BookMarked className="h-4 w-4 text-emerald-400" />
          <span>{lang === 'en' ? 'Educational Reference Sources' : 'Official Reference Sources'}</span>
        </div>

        <div className="space-y-2.5">
          {sources.map((src) => (
            <a
              key={src.id}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 transition hover:border-emerald-500/40"
            >
              <div>
                <div className="text-sm font-semibold text-white">{src.title}</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {src.organization} • Verified {src.verified_at} (Review due {src.review_due_at})
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-emerald-400" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
