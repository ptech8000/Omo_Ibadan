import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  Compass,
  HelpCircle,
  Home,
  User,
  Vote,
  WifiOff,
  Wifi
} from 'lucide-react';
import { db, initializeOfflineData } from './db/dexie';
import type { AppScreen } from './types/domain';
import { t } from './i18n/strings';
import { OnboardingModal } from './features/onboarding/OnboardingModal';
import { HomeView } from './features/home/HomeView';
import { UnityTownView } from './features/town/UnityTownView';
import { VoterAcademyView } from './features/academy/VoterAcademyView';
import { ElectionSimulatorView } from './features/election-sim/ElectionSimulatorView';
import { ProfileView } from './features/profile/ProfileView';
import { HelpView } from './features/help/HelpView';

export function App() {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<AppScreen>('home');
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    initializeOfflineData().then(() => setReady(true));

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const profile = useLiveQuery(() => db.profile.get('local_guest'), []);
  const questions = useLiveQuery(() => db.questions.toArray(), []) ?? [];
  const sources = useLiveQuery(() => db.sources.toArray(), []) ?? [];
  const missions = useLiveQuery(() => db.missions.toArray(), []) ?? [];
  const progress = useLiveQuery(() => db.progress.toArray(), []) ?? [];
  const achievements = useLiveQuery(() => db.achievements.toArray(), []) ?? [];
  const pendingSyncCount =
    useLiveQuery(() => db.syncQueue.where('status').equals('pending').count(), []) ?? 0;

  if (!ready || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400">
        <div className="animate-pulse text-sm font-semibold">Loading Nigeria Decides...</div>
      </div>
    );
  }

  const lang = profile.preferred_language;

  const navItems: { id: AppScreen; labelKey: string; icon: typeof Home }[] = [
    { id: 'home', labelKey: 'navHome', icon: Home },
    { id: 'town', labelKey: 'navTown', icon: Compass },
    { id: 'academy', labelKey: 'navAcademy', icon: BookOpen },
    { id: 'election_sim', labelKey: 'navMission', icon: Vote },
    { id: 'profile', labelKey: 'navProfile', icon: User },
    { id: 'help', labelKey: 'navHelp', icon: HelpCircle }
  ];

  return (
    <div className="min-h-screen bg-slate-950 pb-20 text-slate-50 md:pb-8">
      {!profile.onboarding_completed && (
        <OnboardingModal
          initialLanguage={profile.preferred_language}
          initialGraphics={profile.graphics_mode}
          initialAvatarId={profile.avatar_id}
          onComplete={() => setScreen('town')}
        />
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="flex h-1 w-full">
          <div className="flex-1 bg-emerald-600" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-emerald-600" />
        </div>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 font-black text-white shadow-inner">
              ND
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-white">
                {t(lang, 'appTitle')}
              </div>
              <div className="text-[11px] text-emerald-400">{t(lang, 'appSubtitle')}</div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t(lang, item.labelKey)}</span>
                </button>
              );
            })}
          </nav>

          {/* Status pill */}
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isOnline
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              <span>{isOnline ? t(lang, 'offlineReady') : 'Offline'}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-5 sm:py-7">
        {screen === 'home' && (
          <HomeView
            profile={profile}
            progress={progress}
            questionCount={questions.length}
            onNavigate={setScreen}
          />
        )}
        {screen === 'town' && (
          <UnityTownView
            lang={lang}
            graphicsMode={profile.graphics_mode}
            avatarId={profile.avatar_id}
            playerName={profile.display_name}
            onNavigate={setScreen}
          />
        )}
        {screen === 'academy' && (
          <VoterAcademyView
            lang={lang}
            questions={questions}
            sources={sources}
            progress={progress}
          />
        )}
        {screen === 'election_sim' && (
          <ElectionSimulatorView lang={lang} mission={missions[0]} />
        )}
        {screen === 'profile' && (
          <ProfileView
            profile={profile}
            unlocked={achievements}
            pendingSyncCount={pendingSyncCount}
          />
        )}
        {screen === 'help' && <HelpView lang={lang} sources={sources} />}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/95 px-2 py-1.5 backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-6 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-semibold transition ${
                  active ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400'
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                <span className="truncate">{t(lang, item.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
