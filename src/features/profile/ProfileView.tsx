import { useState } from 'react';
import { Award, CloudOff, Shield, Sparkles, Trash2, Vote } from 'lucide-react';
import type {
  GraphicsMode,
  LanguageCode,
  LocalProfile,
  UnlockedAchievement
} from '../../types/domain';
import {
  ACHIEVEMENTS,
  resetLocalProgress,
  updateProfileSettings
} from '../../db/repositories/progressRepository';
import { t } from '../../i18n/strings';
import { PLAYABLE_AVATARS } from '../../data/characters';
import { CharacterPortrait } from '../../components/characters/CharacterPortrait';

interface ProfileViewProps {
  profile: LocalProfile;
  unlocked: UnlockedAchievement[];
  pendingSyncCount: number;
}

export function ProfileView({
  profile,
  unlocked,
  pendingSyncCount
}: ProfileViewProps) {
  const lang = profile.preferred_language;
  const [nameInput, setNameInput] = useState(profile.display_name);
  const [savedToast, setSavedToast] = useState(false);

  const unlockedSet = new Set(unlocked.map((u) => u.achievement_id));

  const saveName = async () => {
    const trimmed = nameInput.trim() || 'Civic Learner';
    await updateProfileSettings({ display_name: trimmed });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleReset = async () => {
    if (window.confirm(t(lang, 'resetConfirm'))) {
      await resetLocalProgress();
    }
  };

  const renderBadgeIcon = (icon: string) => {
    switch (icon) {
      case 'sparkles':
        return <Sparkles className="h-5 w-5" />;
      case 'vote':
        return <Vote className="h-5 w-5" />;
      case 'shield':
        return <Shield className="h-5 w-5" />;
      default:
        return <Award className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Offline Sync Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <CloudOff className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Guest Mode (Offline-First)</div>
            <div className="text-xs text-slate-400">
              {pendingSyncCount} {t(lang, 'syncPending')}
            </div>
          </div>
        </div>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-emerald-300">
          {profile.civic_xp} XP • Lv.{profile.civic_level}
        </span>
      </div>

      {/* Achievements */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-white">{t(lang, 'achievementsTitle')}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = unlockedSet.has(ach.id);
            const copy = ach.translations[lang];
            return (
              <div
                key={ach.id}
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  isUnlocked
                    ? 'border-emerald-500/35 bg-emerald-950/30'
                    : 'border-slate-800 bg-slate-900/50 opacity-60'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isUnlocked
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {renderBadgeIcon(ach.icon)}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{copy.title}</div>
                  <p className="mt-0.5 text-xs text-slate-400">{copy.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Settings */}
      <section className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="text-base font-bold text-white">{t(lang, 'settingsTitle')}</h3>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400">
            {lang === 'en' ? 'Your Character Avatar' : 'Your Character Avatar'}
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PLAYABLE_AVATARS.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => updateProfileSettings({ avatar_id: av.id })}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition ${
                  profile.avatar_id === av.id
                    ? 'border-emerald-400 bg-emerald-500/15 text-white ring-1 ring-emerald-400'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                }`}
              >
                <CharacterPortrait appearance={av.appearance} size="md" />
                <div className="text-xs font-bold">{av.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400">
            {t(lang, 'displayName')}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={32}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={saveName}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {savedToast ? 'Saved!' : 'Save'}
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400">
              {t(lang, 'chooseLanguage')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['en', 'pcm'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => updateProfileSettings({ preferred_language: code })}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    profile.preferred_language === code
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : 'border-slate-700 bg-slate-950 text-slate-400'
                  }`}
                >
                  {code === 'en' ? 'English' : 'Pidgin'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400">
              {t(lang, 'chooseGraphics')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['auto', '3d', '2d'] as GraphicsMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateProfileSettings({ graphics_mode: mode })}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold uppercase transition ${
                    profile.graphics_mode === mode
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : 'border-slate-700 bg-slate-950 text-slate-400'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-950/60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t(lang, 'resetProgress')}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
