import { Component, lazy, Suspense, type ReactNode, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  HelpCircle,
  Lock,
  Map,
  MapPin,
  Sparkles,
  Sun,
  Sunset,
  User,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import { CIVIC_LEVELS, db, initializeOfflineData } from './db/dexie';
import type { QuestionCategory } from './types/domain';
import { t } from './i18n/strings';
import { OnboardingModal } from './features/onboarding/OnboardingModal';
import { VoterAcademyView } from './features/academy/VoterAcademyView';
import { ElectionSimulatorView } from './features/election-sim/ElectionSimulatorView';
import { ProfileView } from './features/profile/ProfileView';
import { HelpView } from './features/help/HelpView';
import { TownMap2D } from './features/town/TownMap2D';
import { TOWN_BUILDINGS, type TownBuilding } from './features/town/townBuildings';
import { getAvatarById, TOWN_NPCS, type TownNPC } from './data/characters';
import { CharacterPortrait } from './components/characters/CharacterPortrait';
import { updateProfileSettings } from './db/repositories/progressRepository';
import type { DpadVector } from './features/town/TownCanvas3D';

const TownCanvas3D = lazy(() =>
  import('./features/town/TownCanvas3D').then((m) => ({ default: m.TownCanvas3D }))
);

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

type ActiveModal =
  | null
  | { type: 'academy'; category?: QuestionCategory }
  | { type: 'election_sim' }
  | { type: 'profile' }
  | { type: 'help' };

export function App() {
  const [ready, setReady] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [selectedNpc, setSelectedNpc] = useState<TownNPC | null>(TOWN_NPCS[5]); // Tobi (Micra) welcomes you
  const [selectedBuilding, setSelectedBuilding] = useState<TownBuilding | null>(null);
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const [dpad, setDpad] = useState<DpadVector>({ x: 0, z: 0 });
  const [timeOfDay, setTimeOfDay] = useState<'day' | 'sunset'>('day');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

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

  const shouldUse3D = useMemo(() => {
    if (!profile) return true;
    if (profile.graphics_mode === '2d') return false;
    if (profile.graphics_mode === '3d') return true;
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
      return false;
    }
    return true;
  }, [profile]);

  if (!ready || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-emerald-400">
        <div className="animate-pulse text-sm font-semibold">Loading Ibadan Life 3D...</div>
      </div>
    );
  }

  const lang = profile.preferred_language;
  const playerAvatar = getAvatarById(profile.avatar_id);
  const currentTier =
    CIVIC_LEVELS.find((lvl) => lvl.level === profile.civic_level) ?? CIVIC_LEVELS[0];
  const nextTier = CIVIC_LEVELS.find((lvl) => lvl.level === profile.civic_level + 1);
  const xpPct = nextTier
    ? Math.min(
        100,
        Math.round(
          ((profile.civic_xp - currentTier.minXp) / (nextTier.minXp - currentTier.minXp)) * 100
        )
      )
    : 100;

  const handleSelectLandmark = (bldg: TownBuilding) => {
    setSelectedBuilding(bldg);
    setSelectedNpc(null);
    setWalkTarget([...bldg.walkPoint]);
  };

  const handleSelectNpc = (npc: TownNPC) => {
    setSelectedNpc(npc);
    setSelectedBuilding(null);
    const offsetX = npc.position[0] > 0 ? -0.95 : 0.95;
    setWalkTarget([npc.position[0] + offsetX, npc.position[2] + 0.65]);
  };

  const openBuildingAction = (bldg: TownBuilding) => {
    if (!bldg.unlocked || !bldg.targetScreen) return;
    if (bldg.targetScreen === 'academy') {
      setActiveModal({ type: 'academy', category: bldg.academyCategory });
    } else if (bldg.targetScreen === 'election_sim') {
      setActiveModal({ type: 'election_sim' });
    } else if (bldg.targetScreen === 'profile') {
      setActiveModal({ type: 'profile' });
    } else if (bldg.targetScreen === 'help') {
      setActiveModal({ type: 'help' });
    }
  };

  const openNpcAction = (npc: TownNPC) => {
    if (!npc.actionScreen) return;
    if (npc.actionScreen === 'academy') {
      setActiveModal({ type: 'academy', category: npc.academyCategory });
    } else if (npc.actionScreen === 'election_sim') {
      setActiveModal({ type: 'election_sim' });
    }
  };

  const toggleGraphics = async () => {
    await updateProfileSettings({
      graphics_mode: shouldUse3D ? '2d' : '3d'
    });
  };

  const toggleLanguage = async () => {
    await updateProfileSettings({
      preferred_language: lang === 'en' ? 'pcm' : 'en'
    });
  };

  const bindDpad = (x: number, z: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      setDpad({ x, z });
    },
    onPointerUp: () => setDpad({ x: 0, z: 0 }),
    onPointerLeave: () => setDpad({ x: 0, z: 0 }),
    onPointerCancel: () => setDpad({ x: 0, z: 0 })
  });

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-50 select-none">
      {/* Onboarding Modal */}
      {!profile.onboarding_completed && (
        <OnboardingModal
          initialLanguage={profile.preferred_language}
          initialGraphics={profile.graphics_mode}
          initialAvatarId={profile.avatar_id}
          onComplete={() => setActiveModal(null)}
        />
      )}

      {/* FULL-VIEWPORT 3D IBADAN WORLD (or 2D Lite Fallback) */}
      <div className="absolute inset-0">
        {shouldUse3D ? (
          <WebGLErrorBoundary
            fallback={
              <div className="h-full overflow-y-auto px-4 pb-44 pt-28">
                <TownMap2D
                  lang={lang}
                  selectedBuildingId={selectedBuilding?.id ?? null}
                  selectedNpcId={selectedNpc?.id ?? null}
                  onSelectBuilding={handleSelectLandmark}
                  onSelectNpc={handleSelectNpc}
                />
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center bg-slate-950 text-sm font-semibold text-emerald-300">
                  Loading 3D Ibadan City...
                </div>
              }
            >
              <TownCanvas3D
                lang={lang}
                playerAvatar={playerAvatar}
                playerName={profile.display_name}
                selectedBuildingId={selectedBuilding?.id ?? null}
                selectedNpcId={selectedNpc?.id ?? null}
                externalWalkTarget={walkTarget}
                dpadVector={dpad}
                timeOfDay={timeOfDay}
                onSelectBuilding={handleSelectLandmark}
                onSelectNpc={handleSelectNpc}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          <div className="h-full overflow-y-auto px-4 pb-48 pt-32">
            <div className="mx-auto max-w-4xl">
              <TownMap2D
                lang={lang}
                selectedBuildingId={selectedBuilding?.id ?? null}
                selectedNpcId={selectedNpc?.id ?? null}
                onSelectBuilding={handleSelectLandmark}
                onSelectNpc={handleSelectNpc}
              />
            </div>
          </div>
        )}
      </div>

      {/* TOP LAGOS-LIFE STYLE GAME HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 p-3 sm:p-4">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Player Stats HUD Pill */}
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'profile' })}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-slate-950/85 px-3 py-2 text-left shadow-xl backdrop-blur-md transition hover:border-emerald-400"
            >
              <CharacterPortrait appearance={playerAvatar.appearance} size="sm" />
              <div className="min-w-[120px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-white">{profile.display_name}</span>
                  <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    Lv.{profile.civic_level}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  {currentTier[lang]} • {profile.civic_xp} XP
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300"
                    style={{ width: `${Math.max(xpPct, 8)}%` }}
                  />
                </div>
              </div>
            </button>

            {/* Right Quick Controls */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={toggleLanguage}
                className="rounded-xl border border-slate-700/90 bg-slate-950/85 px-2.5 py-2 text-[11px] font-bold text-amber-300 backdrop-blur-md hover:border-amber-400"
                title="Switch Language"
              >
                {lang === 'en' ? 'EN / Pidgin' : 'Pidgin / EN'}
              </button>

              {shouldUse3D && (
                <button
                  type="button"
                  onClick={() => setTimeOfDay((v) => (v === 'day' ? 'sunset' : 'day'))}
                  className="rounded-xl border border-slate-700/90 bg-slate-950/85 p-2 text-amber-300 backdrop-blur-md hover:border-amber-400"
                  title="Toggle Day / Ibadan Sunset"
                >
                  {timeOfDay === 'day' ? <Sunset className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={toggleGraphics}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700/90 bg-slate-950/85 px-2.5 py-2 text-[11px] font-semibold text-slate-200 backdrop-blur-md hover:border-emerald-400"
              >
                {shouldUse3D ? (
                  <Map className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Box className="h-3.5 w-3.5 text-emerald-400" />
                )}
                <span className="hidden sm:inline">{shouldUse3D ? '2D Lite' : '3D City'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal({ type: 'profile' })}
                className="rounded-xl border border-slate-700/90 bg-slate-950/85 p-2 text-slate-200 backdrop-blur-md hover:border-emerald-400"
                title="Profile & Badges"
              >
                <User className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveModal({ type: 'help' })}
                className="rounded-xl border border-slate-700/90 bg-slate-950/85 p-2 text-slate-200 backdrop-blur-md hover:border-emerald-400"
                title="Official Sources & Neutrality"
              >
                <HelpCircle className="h-4 w-4" />
              </button>

              <span
                className={`hidden items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-semibold backdrop-blur-md md:inline-flex ${
                  isOnline
                    ? 'border-emerald-500/30 bg-slate-950/80 text-emerald-300'
                    : 'border-amber-500/30 bg-slate-950/80 text-amber-300'
                }`}
              >
                {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                <span>{isOnline ? 'Offline Ready' : 'Offline'}</span>
              </span>
            </div>
          </div>

          {/* IBADAN LANDMARKS FAST-TRAVEL BAR */}
          <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1">
            {TOWN_BUILDINGS.map((bldg) => {
              const active = selectedBuilding?.id === bldg.id;
              return (
                <button
                  key={bldg.id}
                  type="button"
                  onClick={() => handleSelectLandmark(bldg)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md transition ${
                    active
                      ? 'border-emerald-300 bg-emerald-500 text-slate-950 shadow-lg'
                      : 'border-slate-700/80 bg-slate-950/75 text-slate-200 hover:border-emerald-400/60'
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  <span>{bldg.translations[lang].name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* BOTTOM HUD: TOUCH D-PAD (Left) + LIVE DIALOGUE / LANDMARK CARD (Center/Right) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-3 sm:p-4">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-3">
          {/* Touch D-Pad for walking around 3D Ibadan */}
          {shouldUse3D && (
            <div className="pointer-events-auto grid grid-cols-3 gap-1 rounded-2xl border border-slate-700/80 bg-slate-950/75 p-1.5 backdrop-blur-md">
              <div />
              <button
                type="button"
                aria-label="Walk North"
                {...bindDpad(0, -1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/90 text-white active:bg-emerald-500 active:text-slate-950"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Walk West"
                {...bindDpad(-1, 0)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/90 text-white active:bg-emerald-500 active:text-slate-950"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-[9px] font-bold text-emerald-300">
                WALK
              </div>
              <button
                type="button"
                aria-label="Walk East"
                {...bindDpad(1, 0)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/90 text-white active:bg-emerald-500 active:text-slate-950"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Walk South"
                {...bindDpad(0, 1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/90 text-white active:bg-emerald-500 active:text-slate-950"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <div />
            </div>
          )}

          {/* Active NPC Dialogue or Landmark Card */}
          <div className="pointer-events-auto min-w-0 flex-1 max-w-xl">
            {selectedNpc && (
              <div className="rounded-3xl border border-amber-500/40 bg-slate-950/90 p-3.5 shadow-2xl backdrop-blur-md sm:p-4">
                <div className="flex items-start gap-3">
                  <CharacterPortrait appearance={selectedNpc.appearance} size="md" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-extrabold text-white">
                          {selectedNpc.name}
                        </span>
                        <span className="ml-2 text-[11px] font-medium text-amber-300">
                          {selectedNpc.translations[lang].role}
                        </span>
                      </div>
                      {selectedNpc.actionScreen && selectedNpc.translations[lang].cta && (
                        <button
                          type="button"
                          onClick={() => openNpcAction(selectedNpc)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow hover:bg-emerald-400"
                        >
                          <span>{selectedNpc.translations[lang].cta}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-100 sm:text-sm">
                      “{selectedNpc.translations[lang].greeting}”
                    </p>
                    <p className="flex items-start gap-1.5 text-[11px] text-emerald-300/90">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{selectedNpc.translations[lang].civicTip}</span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedBuilding && (
              <div className="rounded-3xl border border-emerald-500/40 bg-slate-950/90 p-3.5 shadow-2xl backdrop-blur-md sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: selectedBuilding.unlocked
                            ? selectedBuilding.color
                            : '#64748b'
                        }}
                      />
                      <h3 className="truncate text-sm font-extrabold text-white sm:text-base">
                        {selectedBuilding.translations[lang].name}
                      </h3>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                        {selectedBuilding.translations[lang].area}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {selectedBuilding.translations[lang].subtitle}
                    </p>
                  </div>

                  {selectedBuilding.unlocked && selectedBuilding.targetScreen ? (
                    <button
                      type="button"
                      onClick={() => openBuildingAction(selectedBuilding)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400"
                    >
                      <span>{selectedBuilding.translations[lang].cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-400">
                      <Lock className="h-3.5 w-3.5" />
                      {t(lang, 'lockedMultiplayer')}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* IN-WORLD OVERLAY MODAL (Keeps you inside 3D Ibadan Life!) */}
      {activeModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm font-bold text-white">
                  {activeModal.type === 'academy' && 'Ibadan Civic Academy'}
                  {activeModal.type === 'election_sim' && 'Challenge Polling Unit 04 — Simulator'}
                  {activeModal.type === 'profile' && 'Agodi Civic Profile & Avatar'}
                  {activeModal.type === 'help' && "Bower's Tower — Official Sources & Neutrality"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-emerald-400 hover:text-white"
              >
                <X className="h-4 w-4" />
                <span>{lang === 'en' ? 'Back to Ibadan' : 'Back to Ibadan'}</span>
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6">
              {activeModal.type === 'academy' && (
                <VoterAcademyView
                  lang={lang}
                  questions={questions}
                  sources={sources}
                  progress={progress}
                  initialCategory={activeModal.category ?? null}
                />
              )}
              {activeModal.type === 'election_sim' && (
                <ElectionSimulatorView lang={lang} mission={missions[0]} />
              )}
              {activeModal.type === 'profile' && (
                <ProfileView
                  profile={profile}
                  unlocked={achievements}
                  pendingSyncCount={pendingSyncCount}
                />
              )}
              {activeModal.type === 'help' && <HelpView lang={lang} sources={sources} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
