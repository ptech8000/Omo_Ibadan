import { ArrowRight, BookOpen, Compass, Vote, Sparkles, CheckCircle2 } from 'lucide-react';
import type { AppScreen, LocalProfile, ProgressRecord } from '../../types/domain';
import { CIVIC_LEVELS } from '../../db/dexie';
import { t } from '../../i18n/strings';
import { DisclaimerBanner } from '../../components/disclaimer/DisclaimerBanner';
import { getAvatarById } from '../../data/characters';
import { CharacterPortrait } from '../../components/characters/CharacterPortrait';

interface HomeViewProps {
  profile: LocalProfile;
  progress: ProgressRecord[];
  questionCount: number;
  onNavigate: (screen: AppScreen) => void;
}

export function HomeView({
  profile,
  progress,
  questionCount,
  onNavigate
}: HomeViewProps) {
  const lang = profile.preferred_language;
  const currentTier =
    CIVIC_LEVELS.find((lvl) => lvl.level === profile.civic_level) ?? CIVIC_LEVELS[0];
  const nextTier = CIVIC_LEVELS.find((lvl) => lvl.level === profile.civic_level + 1);

  const progressPct = nextTier
    ? Math.min(
        100,
        Math.round(
          ((profile.civic_xp - currentTier.minXp) / (nextTier.minXp - currentTier.minXp)) *
            100
        )
      )
    : 100;

  const missionDone = progress.some(
    (p) => p.entity_type === 'mission' && p.entity_id === 'mission_election_day_01' && p.status === 'completed'
  );
  const completedCategories = progress.filter(
    (p) => p.entity_type === 'quiz_category' && p.status === 'completed'
  ).length;

  return (
    <div className="space-y-5">
      {/* Hero Civic Level Card */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CharacterPortrait appearance={getAvatarById(profile.avatar_id).appearance} size="lg" />
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                {t(lang, 'level')} {profile.civic_level} — {currentTier[lang]}
              </span>
              <h2 className="text-2xl font-bold text-white">
                {lang === 'en' ? `Welcome back, ${profile.display_name}` : `How far, ${profile.display_name}`}
              </h2>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-slate-950/60 px-4 py-2 text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t(lang, 'civicXp')}
            </div>
            <div className="text-2xl font-extrabold text-emerald-400">{profile.civic_xp}</div>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>
              {completedCategories}/4{' '}
              {lang === 'en' ? 'Academy categories completed' : 'Academy categories don finish'}
            </span>
            {nextTier ? (
              <span>
                {t(lang, 'nextLevelAt')} {nextTier.minXp} XP
              </span>
            ) : (
              <span className="font-semibold text-emerald-300">Max Civic Level!</span>
            )}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-500"
              style={{ width: `${Math.max(progressPct, 6)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Primary Action Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('town')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-left transition hover:border-emerald-500/50 hover:bg-slate-900"
        >
          <div className="space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-white">{t(lang, 'exploreTown')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {lang === 'en'
                  ? 'Visit the low-poly 3D Town Square or Lite 2D Map to launch civic modules.'
                  : 'Enter low-poly 3D Unity Town or Lite 2D Map to open civic modules.'}
              </p>
            </div>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:translate-x-0.5 transition">
            {lang === 'en' ? 'Open Map' : 'Open Map'} <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('academy')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-left transition hover:border-sky-500/50 hover:bg-slate-900"
        >
          <div className="space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-white">{t(lang, 'startAcademy')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {questionCount} {t(lang, 'questionsCount')} •{' '}
                {lang === 'en'
                  ? 'Offline practice with verified explanations.'
                  : 'Offline practice with official explanations.'}
              </p>
            </div>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 group-hover:translate-x-0.5 transition">
            {t(lang, 'startQuiz')} <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('election_sim')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 text-left transition hover:border-amber-500/50 hover:bg-slate-900"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                <Vote className="h-6 w-6" />
              </div>
              {missionDone && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Done
                </span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-white">{t(lang, 'startMission')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {lang === 'en'
                  ? '6-step fictional polling unit walkthrough from PVC check to secret ballot.'
                  : '6-step practice polling unit from PVC check reach secret ballot.'}
              </p>
            </div>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:translate-x-0.5 transition">
            {lang === 'en' ? 'Launch Mission #1' : 'Start Mission #1'}{' '}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      <DisclaimerBanner lang={lang} />
    </div>
  );
}
