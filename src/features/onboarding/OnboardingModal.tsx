import { useState } from 'react';
import { Globe, Cpu, ArrowRight, ShieldCheck, Users } from 'lucide-react';
import type { GraphicsMode, LanguageCode } from '../../types/domain';
import { t } from '../../i18n/strings';
import { updateProfileSettings } from '../../db/repositories/progressRepository';
import { PLAYABLE_AVATARS } from '../../data/characters';
import { CharacterPortrait } from '../../components/characters/CharacterPortrait';

interface OnboardingModalProps {
  initialLanguage: LanguageCode;
  initialGraphics: GraphicsMode;
  initialAvatarId: string;
  onComplete: () => void;
}

export function OnboardingModal({
  initialLanguage,
  initialGraphics,
  initialAvatarId,
  onComplete
}: OnboardingModalProps) {
  const [lang, setLang] = useState<LanguageCode>(initialLanguage);
  const [graphics, setGraphics] = useState<GraphicsMode>(initialGraphics);
  const [avatarId, setAvatarId] = useState<string>(initialAvatarId);
  const [saving, setSaving] = useState(false);

  const handleStart = async () => {
    setSaving(true);
    await updateProfileSettings({
      preferred_language: lang,
      graphics_mode: graphics,
      avatar_id: avatarId,
      onboarding_completed: true
    });
    setSaving(false);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/90 p-4 backdrop-blur-md">
      <div className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-900 shadow-2xl">
        {/* Header with subtle Nigerian green-white-green accent bar */}
        <div className="flex h-2 w-full">
          <div className="flex-1 bg-emerald-600" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-emerald-600" />
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t(lang, 'offlineReady')}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t(lang, 'welcomeTitle')}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">{t(lang, 'welcomeDesc')}</p>
          </div>

          {/* Language Picker */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Globe className="h-4 w-4 text-emerald-400" />
              {t(lang, 'chooseLanguage')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { code: 'en', label: 'English', sub: 'Standard English' },
                  { code: 'pcm', label: 'Nigerian Pidgin', sub: 'Naija Pidgin' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`rounded-2xl border p-3.5 text-left transition ${
                    lang === opt.code
                      ? 'border-emerald-400 bg-emerald-500/15 text-white ring-1 ring-emerald-400'
                      : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="font-semibold">{opt.label}</div>
                  <div className="text-xs text-slate-400">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Character Avatar Picker */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Users className="h-4 w-4 text-emerald-400" />
              {lang === 'en' ? 'Choose your character' : 'Choose your character'}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PLAYABLE_AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarId(av.id)}
                  className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                    avatarId === av.id
                      ? 'border-emerald-400 bg-emerald-500/15 text-white ring-1 ring-emerald-400'
                      : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <CharacterPortrait appearance={av.appearance} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">{av.name}</div>
                    <div className="truncate text-[11px] text-slate-400">{av.vibe[lang]}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Mode Picker */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Cpu className="h-4 w-4 text-emerald-400" />
              {t(lang, 'chooseGraphics')}
            </label>
            <div className="space-y-2">
              {(
                [
                  { mode: 'auto', key: 'graphicsAuto' },
                  { mode: '3d', key: 'graphics3d' },
                  { mode: '2d', key: 'graphics2d' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => setGraphics(opt.mode)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                    graphics === opt.mode
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span>{t(lang, opt.key)}</span>
                  <span
                    className={`h-3 w-3 rounded-full border ${
                      graphics === opt.mode
                        ? 'border-emerald-300 bg-emerald-400'
                        : 'border-slate-500'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <p className="rounded-xl bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-400">
            {t(lang, 'disclaimerShort')}
          </p>

          <button
            type="button"
            disabled={saving}
            onClick={handleStart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <span>{t(lang, 'startLearning')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
