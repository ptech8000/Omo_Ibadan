import { Component, lazy, startTransition, Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Briefcase,
  Car,
  CloudRain,
  Flame,
  Heart,
  HelpCircle,
  Home,
  Lock,
  Map,
  MapPin,
  Menu,
  Moon,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Sun,
  User,
  Utensils,
  Volume2,
  VolumeX,
  Wallet,
  X,
  Zap
} from 'lucide-react';
import { db, initializeOfflineData } from './db/dexie';
import type { QuestionCategory, TimeSlot } from './types/domain';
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
import {
  applyNaturalLifeTick,
  applyScenarioChoice,
  cookHomeMeal,
  sleepAtHome,
  takeHomeShower,
  updateProfileSettings,
  watchHomeTv,
  workFromHomeLaptop
} from './db/repositories/progressRepository';
import {
  IBADAN_REAL_LIFE_SCENARIOS,
  type RealLifeScenario,
  type ScenarioChoice
} from './data/ibadanScenarios';
import type { DpadVector } from './features/town/TownCanvas3D';
import type { IbadanWeather } from './features/town/IbadanSkyAndWeather3D';
import { IbadanMiniMap } from './features/town/IbadanMiniMap';
import { getGoogleMapsUrl } from './features/town/ibadanGeo';
import type { HomeActivity, RoomInteractableId } from './features/town/HomeInterior3D';
import { playCarHorn, playRewardChime, setSoundMuted } from './lib/sound';
import { formatNaira, getCarById, hasPeakHealthSynergy, IBADAN_CARS, IBADAN_LIVE_EVENTS } from './data/ibadanLife';
import {
  AutoMartView,
  BankSavingsView,
  FirstHealthSynergyView,
  FoodBukaView,
  LiveEventsView,
  MyHomeView,
  ShoppingMallView,
  WorkHubView
} from './features/life/IbadanLifeModals';
import {
  DeathReviveOverlay,
  RealLifeScenarioView,
  UchHospitalView
} from './features/life/SurvivalModals';
import { CivicArenaView } from './features/arena/CivicArenaView';
import { IbadanPhoneModal } from './features/life/IbadanPhoneModal';

const TownCanvas3D = lazy(() =>
  import('./features/town/TownCanvas3D').then((m) => ({ default: m.TownCanvas3D }))
);
const HomeInterior3D = lazy(() =>
  import('./features/town/HomeInterior3D').then((m) => ({ default: m.HomeInterior3D }))
);
const BuildingInterior3D = lazy(() =>
  import('./features/town/BuildingInterior3D').then((m) => ({ default: m.BuildingInterior3D }))
);
const CarInterior3D = lazy(() =>
  import('./features/town/CarInterior3D').then((m) => ({ default: m.CarInterior3D }))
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
  | { type: 'help' }
  | { type: 'my_home' }
  | { type: 'work' }
  | { type: 'food_buka' }
  | { type: 'auto_mart' }
  | { type: 'live_events' }
  | { type: 'uch_hospital' }
  | { type: 'life_scenario'; scenarioId?: string; isNatural?: boolean }
  | { type: 'shopping_mall' }
  | { type: 'first_health' }
  | { type: 'civic_arena' }
  | { type: 'bank' };

function getRealWorldMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function formatGameClock(totalMinutes: number): string {
  const mins = Math.floor(totalMinutes) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${suffix}`;
}

function getSlotFromMinutes(totalMinutes: number): TimeSlot {
  const h = (totalMinutes % 1440) / 60;
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}

function pickNaturalScenarioId(gameMinutes: number, weather: IbadanWeather): string {
  const h = (gameMinutes % 1440) / 60;
  if (weather === 'rain') {
    return 'scn_flood';
  }
  if (h >= 20 || h < 5.5) {
    return Math.random() < 0.5 ? 'scn_gen_fumes' : 'scn_night_shortcut';
  }
  const daytimePool = [
    'scn_iwo_micra',
    'scn_malaria',
    'scn_dugbe_scam',
    'scn_spoilt_food',
    'scn_community_borehole'
  ];
  return daytimePool[Math.floor(Math.random() * daytimePool.length)];
}

export function App() {
  const [ready, setReady] = useState(false);
  const [selectedNpc, setSelectedNpc] = useState<TownNPC | null>(TOWN_NPCS[5]);
  const [selectedBuilding, setSelectedBuilding] = useState<TownBuilding | null>(null);
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const [teleportTarget, setTeleportTarget] = useState<[number, number] | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [playerPos, setPlayerPos] = useState<[number, number]>([0, 4.6]);
  const [dpad, setDpad] = useState<DpadVector>({ x: 0, z: 0 });
  const [gameMinutes, setGameMinutes] = useState<number>(() => getRealWorldMinutes());
  const [weather, setWeather] = useState<IbadanWeather>('clear');
  const lastDateKeyRef = useRef<string>(getTodayDateKey());
  const gameMinutesRef = useRef(gameMinutes);
  const weatherRef = useRef(weather);
  gameMinutesRef.current = gameMinutes;
  weatherRef.current = weather;
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isInsideHome, setIsInsideHome] = useState(false);
  const [enteredBuilding, setEnteredBuilding] = useState<TownBuilding | null>(null);
  const [insideCarId, setInsideCarId] = useState<string | null>(null);
  const [homeActivity, setHomeActivity] = useState<HomeActivity>('idle');
  const [liveScenario, setLiveScenario] = useState<RealLifeScenario | null>(null);
  const [liveScenarioPicked, setLiveScenarioPicked] = useState<ScenarioChoice | null>(null);
  const [soundMuted, setMutedState] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    initializeOfflineData().then(() => setReady(true));
  }, []);

  const showToast = (msg: string) => {
    if (msg.includes('Earned') || msg.includes('Congratulations') || msg.includes('Bonus') || msg.includes('Revived')) {
      playRewardChime();
    }
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 4000);
  };

  const profile = useLiveQuery(() => db.profile.get('local_guest'), []);

  // Keyboard shortcut: press 'E' to enter the selected Ibadan building (or step back outside)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'e' || activeModal || profile?.is_dead) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (enteredBuilding) {
        setEnteredBuilding(null);
      } else if (isInsideHome) {
        setIsInsideHome(false);
      } else if (selectedBuilding && selectedBuilding.unlocked) {
        openBuildingAction(selectedBuilding);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, profile?.is_dead, enteredBuilding, isInsideHome, selectedBuilding]);

  // Natural real-world 24-hour Ibadan day/night cycle (synced directly to local 24h clock)
  useEffect(() => {
    if (!ready || !profile?.onboarding_completed || profile.is_dead) return;
    let tickCount = 0;

    const syncRealClock = () => {
      tickCount += 1;
      const realMins = getRealWorldMinutes();
      setGameMinutes(realMins);

      const todayKey = getTodayDateKey();
      const crossedMidnight = todayKey !== lastDateKeyRef.current;
      if (crossedMidnight) {
        lastDateKeyRef.current = todayKey;
      }

      // Every 45 real seconds (or at real midnight), sync time slot & gentle passive needs
      if (crossedMidnight || tickCount % 9 === 0) {
        applyNaturalLifeTick({
          timeSlot: getSlotFromMinutes(realMins),
          incrementDay: crossedMidnight,
          hungerDrain: activeModal ? 0 : 1,
          energyDrain: activeModal ? 0 : 1
        });
      }
    };

    syncRealClock();
    const timer = window.setInterval(syncRealClock, 5000);
    return () => window.clearInterval(timer);
  }, [ready, profile?.onboarding_completed, profile?.is_dead, activeModal]);

  // Natural Ibadan weather shifts (Clear -> Rain -> Harmattan) every ~50s
  useEffect(() => {
    if (!ready || !profile?.onboarding_completed || profile.is_dead) return;
    const weatherTimer = window.setInterval(() => {
      const r = Math.random();
      const nextWeather: IbadanWeather = r < 0.62 ? 'clear' : r < 0.86 ? 'rain' : 'harmattan';
      setWeather((curr) => {
        if (curr !== nextWeather) {
          if (nextWeather === 'rain') showToast('Natural weather: Ibadan rain has started falling!');
          if (nextWeather === 'harmattan') showToast('Natural weather: Golden Harmattan breeze across Ibadan.');
          if (nextWeather === 'clear') showToast('Natural weather: Skies are clear over Ibadan.');
        }
        return nextWeather;
      });
    }, 50000);
    return () => window.clearInterval(weatherTimer);
  }, [ready, profile?.onboarding_completed, profile?.is_dead]);

  const triggerInWorldScenario = (scenarioId?: string) => {
    const chosen =
      (scenarioId && IBADAN_REAL_LIFE_SCENARIOS.find((s) => s.id === scenarioId)) ||
      IBADAN_REAL_LIFE_SCENARIOS[Math.floor(Math.random() * IBADAN_REAL_LIFE_SCENARIOS.length)];
    setIsInsideHome(false);
    setActiveModal(null);
    setSelectedNpc(null);
    setSelectedBuilding(null);
    setLiveScenario(chosen);
    setLiveScenarioPicked(null);
    setWalkTarget([...chosen.walkPoint]);
  };

  // Natural spontaneous in-world 3D Ibadan street events while exploring (NO blocking popup!)
  useEffect(() => {
    if (
      !ready ||
      !profile?.onboarding_completed ||
      profile.is_dead ||
      activeModal !== null ||
      isInsideHome ||
      liveScenario !== null
    ) {
      return;
    }
    const eventTimer = window.setTimeout(() => {
      const scenarioId = pickNaturalScenarioId(gameMinutesRef.current, weatherRef.current);
      triggerInWorldScenario(scenarioId);
      showToast('Live Ibadan Street Scene spawned nearby — heading there now!');
    }, 45000);
    return () => window.clearTimeout(eventTimer);
  }, [ready, profile?.onboarding_completed, profile?.is_dead, activeModal, isInsideHome, liveScenario]);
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
  const activeCar = getCarById(profile.active_car_id);
  const rentDueNow = profile.is_renting && profile.day_number >= profile.rent_due_day;
  const remainingEventsCount = IBADAN_LIVE_EVENTS.filter(
    (e) => !(profile.completed_event_ids ?? []).includes(e.id)
  ).length;

  const handleLiveScenarioChoice = async (choice: ScenarioChoice) => {
    if (liveScenarioPicked) return;
    setLiveScenarioPicked(choice);
    const res = await applyScenarioChoice(choice);
    if (res.died) {
      setLiveScenario(null);
      setLiveScenarioPicked(null);
      showToast('Critical emergency! Rushed to UCH Ibadan!');
    } else if (choice.nairaDelta > 0 || choice.xpDelta > 0) {
      showToast(
        `Scene complete! ${choice.nairaDelta > 0 ? `+${formatNaira(choice.nairaDelta)} ` : ''}${
          choice.xpDelta > 0 ? `+${choice.xpDelta} XP` : ''
        }`
      );
    }
  };

  const handleSelectLandmark = (bldg: TownBuilding) => {
    setLiveScenario(null);
    setLiveScenarioPicked(null);
    setSelectedBuilding(bldg);
    setSelectedNpc(null);
    setWalkTarget([...bldg.walkPoint]);
  };

  const handleSelectNpc = (npc: TownNPC) => {
    setLiveScenario(null);
    setLiveScenarioPicked(null);
    setSelectedNpc(npc);
    setSelectedBuilding(null);
    const offsetX = npc.position[0] > 0 ? -0.95 : 0.95;
    setWalkTarget([npc.position[0] + offsetX, npc.position[2] + 0.65]);
  };

  const openBuildingModal = (bldg: TownBuilding) => {
    if (!bldg.unlocked || !bldg.targetScreen) return;
    if (bldg.targetScreen === 'academy') {
      setActiveModal({ type: 'academy', category: bldg.academyCategory });
    } else if (
      bldg.targetScreen === 'election_sim' ||
      bldg.targetScreen === 'profile' ||
      bldg.targetScreen === 'help' ||
      bldg.targetScreen === 'my_home' ||
      bldg.targetScreen === 'work' ||
      bldg.targetScreen === 'food_buka' ||
      bldg.targetScreen === 'auto_mart' ||
      bldg.targetScreen === 'live_events' ||
      bldg.targetScreen === 'uch_hospital' ||
      bldg.targetScreen === 'life_scenario' ||
      bldg.targetScreen === 'shopping_mall' ||
      bldg.targetScreen === 'first_health' ||
      bldg.targetScreen === 'civic_arena'
    ) {
      setActiveModal({ type: bldg.targetScreen });
    }
  };

  const openBuildingAction = (bldg: TownBuilding) => {
    if (!bldg.unlocked || !bldg.targetScreen) return;
    if (bldg.landmarkType === 'player_home' && shouldUse3D) {
      startTransition(() => {
        setEnteredBuilding(null);
        setIsInsideHome(true);
        setActiveModal(null);
      });
      showToast('Welcome inside your Ibadan home! Tap TV, Bed, Kitchen, or Bathroom.');
      return;
    }
    if (shouldUse3D) {
      startTransition(() => {
        setIsInsideHome(false);
        setEnteredBuilding(bldg);
        setActiveModal(null);
      });
      showToast(`Stepped inside ${bldg.translations[lang].name}! Walk to the counter to interact.`);
      return;
    }
    openBuildingModal(bldg);
  };

  const openNpcAction = (npc: TownNPC) => {
    if (!npc.actionScreen) return;
    if (npc.actionScreen === 'academy') {
      setActiveModal({ type: 'academy', category: npc.academyCategory });
    } else if (npc.actionScreen === 'election_sim') {
      setActiveModal({ type: 'election_sim' });
    }
  };

  const handleRoomInteract = async (item: RoomInteractableId) => {
    if (homeActivity !== 'idle' && item !== 'exit_door') return;

    if (item === 'exit_door') {
      setHomeActivity('idle');
      startTransition(() => setIsInsideHome(false));
      showToast('Stepped outside into 3D Ibadan!');
      return;
    }

    if (item === 'tv') {
      setHomeActivity('watching_tv');
      window.setTimeout(async () => {
        await watchHomeTv();
        setHomeActivity('idle');
        showToast('Finished watching Ibadan Civic TV! +15 Energy, +15 Civic XP.');
      }, 3200);
      return;
    }

    if (item === 'bathroom') {
      setHomeActivity('bathing');
      window.setTimeout(async () => {
        await takeHomeShower();
        setHomeActivity('idle');
        showToast('Fresh out of the shower! +20 Health, +20 Energy.');
      }, 3200);
      return;
    }

    if (item === 'kitchen') {
      if (profile.naira < 1000) {
        showToast('You need ₦1,000 for home cooking ingredients.');
        return;
      }
      setHomeActivity('cooking');
      window.setTimeout(async () => {
        const res = await cookHomeMeal();
        setHomeActivity('idle');
        if (!res.ok) {
          showToast(res.reason ?? 'Need ₦1,000 to cook at home.');
        } else {
          showToast('Cooked & ate a hot home meal! +45 Hunger, +20 Energy.');
        }
      }, 3200);
      return;
    }

    if (item === 'laptop') {
      if (!(profile.owned_furniture ?? []).includes('furn_laptop')) {
        showToast('Buy the Executive Desk & Tech Laptop in Home Upgrades first!');
        return;
      }
      if (profile.energy < 20 || profile.hunger < 15) {
        showToast('Rest in bed or cook a meal before working a remote shift!');
        return;
      }
      setHomeActivity('working_remote');
      window.setTimeout(async () => {
        const res = await workFromHomeLaptop();
        setHomeActivity('idle');
        if (!res.ok) {
          showToast(res.reason ?? 'Could not complete remote shift.');
        } else {
          showToast(
            `Remote Ibadan tech shift complete! Earned +${formatNaira(res.nairaEarned ?? 0)} & +${res.xpEarned ?? 0} XP!`
          );
        }
      }, 3200);
      return;
    }

    if (item === 'bed') {
      setHomeActivity('sleeping');
      window.setTimeout(async () => {
        const res = await sleepAtHome();
        setHomeActivity('idle');
        if (res.ok) {
          const passiveNote =
            res.passiveIncome > 0
              ? ` Earned +${formatNaira(res.passiveIncome)} from your Ibadan businesses!`
              : '';
          showToast(
            res.rentOverdue
              ? `Rested in bed! Energy restored — rent is due!${passiveNote}`
              : `Rested well in bed! Energy restored.${passiveNote}`
          );
        }
      }, 3400);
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

  const currentHour = (gameMinutes % 1440) / 60;
  const isNightNow = currentHour < 5.8 || currentHour >= 18.8;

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

      {/* Death & Pay-to-Revive Emergency Overlay */}
      {profile.is_dead && (
        <DeathReviveOverlay
          profile={profile}
          onRevived={(msg) => {
            setActiveModal(null);
            showToast(msg);
          }}
        />
      )}

      {/* Reward / Activity Toast — positioned cleanly below HUD so it never blocks top buttons */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-32 z-40 -translate-x-1/2 rounded-2xl border border-emerald-400/50 bg-emerald-950/95 px-4 py-2 text-center text-xs font-bold text-emerald-100 shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}

      {/* FULL-VIEWPORT 3D IBADAN WORLD, 3D HOUSE INTERIOR, OR ANY BUILDING INTERIOR */}
      <div className="absolute inset-0">
        {shouldUse3D ? (
          isInsideHome ? (
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center bg-slate-950 text-sm font-semibold text-emerald-300">
                  Entering your Ibadan home...
                </div>
              }
            >
              <HomeInterior3D
                playerAvatar={playerAvatar}
                playerName={profile.display_name}
                homeId={profile.home_id}
                ownedFurniture={profile.owned_furniture ?? []}
                activeActivity={homeActivity}
                dpadVector={dpad}
                showLabels={
                  activeModal === null &&
                  !phoneOpen &&
                  !profile.is_dead &&
                  profile.onboarding_completed
                }
                onInteract={handleRoomInteract}
              />
            </Suspense>
          ) : enteredBuilding ? (
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center bg-slate-950 text-sm font-semibold text-emerald-300">
                  Stepping inside {enteredBuilding.translations[lang].name}...
                </div>
              }
            >
              <BuildingInterior3D
                building={enteredBuilding}
                lang={lang}
                playerAvatar={playerAvatar}
                playerName={profile.display_name}
                dpadVector={dpad}
                showLabels={
                  activeModal === null &&
                  !phoneOpen &&
                  !profile.is_dead &&
                  profile.onboarding_completed
                }
                onUseCounter={() => openBuildingModal(enteredBuilding)}
                onExit={() => {
                  startTransition(() => setEnteredBuilding(null));
                  showToast('Stepped back outside into 3D Ibadan!');
                }}
              />
            </Suspense>
          ) : insideCarId ? (
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center bg-slate-950 text-sm font-semibold text-emerald-300">
                  Stepping inside vehicle cabin...
                </div>
              }
            >
              <CarInterior3D
                carId={insideCarId}
                carName={getCarById(insideCarId).translations[lang].name}
                gameMinutes={gameMinutes}
                weather={weather}
                dpadVector={dpad}
                showLabels={
                  activeModal === null &&
                  !phoneOpen &&
                  !profile.is_dead &&
                  profile.onboarding_completed
                }
                onHonk={() => {
                  playCarHorn();
                  showToast('Peep! Peep! Clear road for Ibadan!');
                }}
                onExit={() => {
                  startTransition(() => setInsideCarId(null));
                  showToast('Stepped back out to 3D Ibadan streets!');
                }}
              />
            </Suspense>
          ) : (
            <WebGLErrorBoundary
              fallback={
                <div className="h-full overflow-y-auto px-4 pb-48 pt-36">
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
                  playerHomeId={profile.home_id}
                  activeCarId={profile.active_car_id}
                  speedMultiplier={activeCar.walkSpeedMultiplier}
                  showLabels={
                    activeModal === null &&
                    !profile.is_dead &&
                    profile.onboarding_completed
                  }
                  selectedBuildingId={selectedBuilding?.id ?? null}
                  selectedNpcId={selectedNpc?.id ?? null}
                  activeScenario={liveScenario}
                  scenarioResolved={liveScenarioPicked !== null}
                  scenarioOutcome={
                    !liveScenarioPicked
                      ? 'active'
                      : liveScenarioPicked.healthDelta < 0 || liveScenarioPicked.nairaDelta <= -8000
                        ? 'risky_resolved'
                        : 'safe_resolved'
                  }
                  onSelectScenario={() => {
                    if (liveScenario) setWalkTarget([...liveScenario.walkPoint]);
                  }}
                  externalWalkTarget={walkTarget}
                  teleportTarget={teleportTarget}
                  dpadVector={dpad}
                  gameMinutes={gameMinutes}
                  weather={weather}
                  onSelectBuilding={handleSelectLandmark}
                  onSelectNpc={handleSelectNpc}
                  onPlayerMove={setPlayerPos}
                />
              </Suspense>
            </WebGLErrorBoundary>
          )
        ) : (
          <div className="h-full overflow-y-auto px-4 pb-48 pt-36">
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
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 p-2.5 sm:p-4">
        <div className="mx-auto flex max-w-6xl flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Player Stats HUD Pill (Avatar, Wallet ₦, Energy, Hunger, Day) */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-slate-950/88 px-3 py-2 shadow-xl backdrop-blur-md">
              <button
                type="button"
                onClick={() => setActiveModal({ type: 'profile' })}
                className="flex items-center gap-2.5 text-left"
              >
                <CharacterPortrait appearance={playerAvatar.appearance} size="sm" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-white">{profile.display_name}</span>
                    <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      Lv.{profile.civic_level}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <span>
                      Day {profile.day_number} • {formatGameClock(gameMinutes)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-300">
                      {weather === 'rain' ? (
                        <CloudRain className="h-3 w-3 text-sky-300" />
                      ) : isNightNow ? (
                        <Moon className="h-3 w-3 text-indigo-300" />
                      ) : (
                        <Sun className="h-3 w-3 text-amber-300" />
                      )}
                    </span>
                  </div>
                </div>
              </button>

              <div className="h-7 w-px bg-slate-800" />

              {/* Money & Visual Stat Bars */}
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setActiveModal({ type: 'bank' })}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-amber-300 transition hover:bg-amber-500/25"
                  title="Tap to open Ibadan Savings Bank Vault (+5% Interest)"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  {formatNaira(profile.naira)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal({ type: 'uch_hospital' })}
                  className="flex flex-col gap-0.5 text-left"
                  title="Health (Tap for UCH Hospital)"
                >
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] ${
                      (profile.health ?? 100) <= 35 ? 'text-rose-400 animate-pulse' : 'text-rose-300'
                    }`}
                  >
                    <Heart className="h-3 w-3" /> {profile.health ?? 100}%
                  </span>
                  <span className="h-1 w-11 overflow-hidden rounded-full bg-slate-800">
                    <span
                      className="block h-full rounded-full bg-rose-400"
                      style={{ width: `${profile.health ?? 100}%` }}
                    />
                  </span>
                </button>
                <div className="flex flex-col gap-0.5" title="Energy">
                  <span className="inline-flex items-center gap-1 text-[10px] text-sky-300">
                    <Zap className="h-3 w-3" /> {profile.energy}%
                  </span>
                  <span className="h-1 w-11 overflow-hidden rounded-full bg-slate-800">
                    <span
                      className="block h-full rounded-full bg-sky-400"
                      style={{ width: `${profile.energy}%` }}
                    />
                  </span>
                </div>
                <div className="flex flex-col gap-0.5" title="Hunger">
                  <span className="inline-flex items-center gap-1 text-[10px] text-orange-300">
                    <Utensils className="h-3 w-3" /> {profile.hunger}%
                  </span>
                  <span className="h-1 w-11 overflow-hidden rounded-full bg-slate-800">
                    <span
                      className="block h-full rounded-full bg-orange-400"
                      style={{ width: `${profile.hunger}%` }}
                    />
                  </span>
                </div>
                {hasPeakHealthSynergy(profile) && (
                  <button
                    type="button"
                    onClick={() => setActiveModal({ type: 'first_health' })}
                    className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300"
                    title="First Health Dynamic Synergy Active (+25% Pay & XP)"
                  >
                    +25% SYNERGY
                  </button>
                )}
              </div>
            </div>

            {/* Right Clean Primary Pill Dock + Collapsible Menu (Uncluttered Viewport) */}
            <div className="pointer-events-auto relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setPhoneOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-950/90 px-3 py-2 text-[11px] font-extrabold text-emerald-300 shadow-lg backdrop-blur-md transition hover:border-emerald-300"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Phone</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setActiveModal({ type: 'my_home' });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-bold shadow-lg backdrop-blur-md transition ${
                  rentDueNow
                    ? 'border-rose-400 bg-rose-600 text-white animate-pulse'
                    : 'border-slate-700/90 bg-slate-950/88 text-teal-300 hover:border-teal-400'
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                <span>{rentDueNow ? 'Rent Due!' : 'Home'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setActiveModal({ type: 'work' });
                }}
                className="hidden items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-950/88 px-3 py-2 text-[11px] font-bold text-sky-300 shadow-lg backdrop-blur-md transition hover:border-sky-400 sm:inline-flex"
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>Work</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  triggerInWorldScenario();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-950/88 px-3 py-2 text-[11px] font-bold text-rose-200 shadow-lg backdrop-blur-md transition hover:border-rose-400"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                <span className="hidden sm:inline">Street Life</span>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-bold shadow-lg backdrop-blur-md transition ${
                  menuOpen
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-slate-700/90 bg-slate-950/88 text-slate-200 hover:border-slate-500'
                }`}
                title="City Menu & Settings"
              >
                <Menu className="h-4 w-4" />
                <span>Menu</span>
              </button>

              {menuOpen && (
                <div className="animate-modal-pop absolute right-0 top-12 z-50 w-56 rounded-2xl border border-slate-700/90 bg-slate-950/95 p-2 shadow-2xl backdrop-blur-xl">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveModal({ type: 'work' });
                      }}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-slate-800"
                    >
                      <Briefcase className="h-3.5 w-3.5" /> Work
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveModal({ type: 'food_buka' });
                      }}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-orange-300 hover:bg-slate-800"
                    >
                      <Utensils className="h-3.5 w-3.5" /> Food
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveModal({ type: 'auto_mart' });
                      }}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-slate-800"
                    >
                      <Car className="h-3.5 w-3.5" /> Cars
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveModal({ type: 'live_events' });
                      }}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-pink-300 hover:bg-slate-800"
                    >
                      <Flame className="h-3.5 w-3.5" /> Events ({remainingEventsCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveModal({ type: 'profile' });
                      }}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      <User className="h-3.5 w-3.5" /> Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveModal({ type: 'help' });
                      }}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
                    >
                      <HelpCircle className="h-3.5 w-3.5" /> Sources
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-slate-800 pt-2">
                    <button
                      type="button"
                      onClick={toggleLanguage}
                      className="flex-1 rounded-xl bg-slate-900 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
                    >
                      {lang === 'en' ? 'EN → Pidgin' : 'Pidgin → EN'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !soundMuted;
                        setMutedState(next);
                        setSoundMuted(next);
                      }}
                      className="rounded-xl bg-slate-900 p-1.5 text-slate-200 hover:bg-slate-800"
                      title={soundMuted ? 'Unmute Sound' : 'Mute Sound'}
                    >
                      {soundMuted ? (
                        <VolumeX className="h-4 w-4 text-slate-400" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-emerald-300" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        toggleGraphics();
                      }}
                      className="rounded-xl bg-slate-900 p-1.5 text-emerald-300 hover:bg-slate-800"
                      title="Switch 3D / 2D Lite"
                    >
                      {shouldUse3D ? <Map className="h-4 w-4" /> : <Box className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* WHOLE-OF-IBADAN LANDMARK FAST-TRAVEL BAR (or Indoor Room Bar) */}
          {isInsideHome ? (
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsInsideHome(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400 bg-emerald-500 px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400"
              >
                <span>← Step Outside to 3D Ibadan</span>
              </button>
              <button
                type="button"
                onClick={() => setPhoneOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/60 bg-emerald-950/90 px-2.5 py-2 text-[11px] font-extrabold text-emerald-300 backdrop-blur-md hover:border-emerald-300"
                title="Open Ibadan Smartphone (Ride-Hailing, Delivery, Bank & News)"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Phone</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal({ type: 'my_home' })}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-slate-950/85 px-3.5 py-1 text-xs font-bold text-amber-300 backdrop-blur-md hover:border-amber-300"
              >
                <span>Pay Rent / Furniture / Buy House</span>
              </button>
            </div>
          ) : enteredBuilding ? (
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => startTransition(() => setEnteredBuilding(null))}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400 bg-emerald-500 px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400"
              >
                <span>← Step Outside to 3D Ibadan</span>
              </button>
              <button
                type="button"
                onClick={() => openBuildingModal(enteredBuilding)}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-slate-950/90 px-3.5 py-1 text-xs font-extrabold text-amber-300 backdrop-blur-md hover:border-amber-300"
              >
                <span>✨ Open Counter ({enteredBuilding.translations[lang].name})</span>
              </button>
            </div>
          ) : insideCarId ? (
            <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => startTransition(() => setInsideCarId(null))}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400 bg-emerald-500 px-3.5 py-1 text-xs font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400"
              >
                <span>← Exit Car to 3D Ibadan</span>
              </button>
              {IBADAN_CARS.filter((c) => c.id !== 'car_foot').map((car) => {
                const active = insideCarId === car.id;
                return (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => startTransition(() => setInsideCarId(car.id))}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md transition ${
                      active
                        ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-lg'
                        : 'border-slate-700/80 bg-slate-950/80 text-slate-200 hover:border-amber-400/60'
                    }`}
                  >
                    <Car className="h-3 w-3" />
                    <span>{car.translations[lang].name}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1">
              {profile.active_car_id !== 'car_foot' && (
                <button
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setIsInsideHome(false);
                      setEnteredBuilding(null);
                      setInsideCarId(profile.active_car_id);
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950 shadow-lg hover:bg-amber-300"
                >
                  <Car className="h-3 w-3" />
                  <span>Sit Inside {activeCar.translations[lang].name}</span>
                </button>
              )}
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
          )}
        </div>
      </header>

      {/* BOTTOM HUD: TOUCH D-PAD + LIVE DIALOGUE / LANDMARK CARD */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 p-3 sm:p-4">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-3">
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
              <button
                type="button"
                onClick={() => {
                  if (profile.active_car_id !== 'car_foot') {
                    playCarHorn();
                    showToast('Peep! Peep! Clear road for Ibadan!');
                  }
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-[9px] font-bold text-emerald-300 active:bg-amber-400 active:text-slate-950"
                title={profile.active_car_id !== 'car_foot' ? 'Tap for Car Horn!' : 'Walk'}
              >
                {profile.active_car_id !== 'car_foot' ? 'HORN' : 'WALK'}
              </button>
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

          {/* Indoor Real-Life Activity Dock (Sleep, Watch TV, Cook, Take Bath) */}
          {isInsideHome && (
            <div className="pointer-events-auto flex flex-1 max-w-xl flex-wrap items-center justify-center gap-2 rounded-3xl border border-emerald-500/30 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-md">
              {homeActivity !== 'idle' ? (
                <div className="flex items-center gap-3 px-3 py-1.5 text-xs font-extrabold text-emerald-300">
                  <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400" />
                  <span>
                    {homeActivity === 'sleeping' && 'Resting & sleeping in bed to restore Energy...'}
                    {homeActivity === 'watching_tv' && 'Sitting on sofa watching Ibadan Civic TV...'}
                    {homeActivity === 'cooking' && 'Cooking a hot meal on the gas cooker...'}
                    {homeActivity === 'bathing' && 'Taking a refreshing shower in the bathroom...'}
                    {homeActivity === 'working_remote' && 'Working a remote Ibadan tech shift at your laptop...'}
                  </span>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleRoomInteract('bed')}
                    className="rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
                  >
                    🛏️ Sleep
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoomInteract('tv')}
                    className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    📺 Watch TV
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoomInteract('kitchen')}
                    className="rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-orange-400"
                  >
                    🍳 Cook (₦1,000)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoomInteract('bathroom')}
                    className="rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-300"
                  >
                    🚿 Take Bath
                  </button>
                  {(profile.owned_furniture ?? []).includes('furn_laptop') && (
                    <button
                      type="button"
                      onClick={() => handleRoomInteract('laptop')}
                      className="rounded-xl bg-indigo-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-indigo-300"
                    >
                      💻 Remote Work
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* Active In-World Live 3D Scenario, NPC Dialogue, or Landmark Card */}
          {!isInsideHome && !enteredBuilding && !insideCarId && (
            <div className="pointer-events-auto min-w-0 flex-1 max-w-xl">
            {liveScenario && (
              <div className="rounded-3xl border border-rose-500/50 bg-slate-950/92 p-3.5 shadow-2xl backdrop-blur-md sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold text-rose-300">
                      <span className="h-1.5 w-1.5 animate-ping rounded-full bg-rose-400" />
                      LIVE SCENE • {liveScenario.tag}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {liveScenario.area}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLiveScenario(null);
                      setLiveScenarioPicked(null);
                    }}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                    title="Close Scene"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-1.5 text-sm font-extrabold text-white sm:text-base">
                  {liveScenario.translations[lang].title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {liveScenario.translations[lang].situation}
                </p>

                {!liveScenarioPicked ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {liveScenario.choices.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleLiveScenarioChoice(ch)}
                        className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-left text-xs font-semibold text-slate-100 transition hover:border-amber-400 hover:bg-slate-800"
                      >
                        {ch.translations[lang].label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`mt-3 space-y-2.5 rounded-2xl border p-3 ${
                      liveScenarioPicked.healthDelta < 0
                        ? 'border-rose-500/40 bg-rose-950/40'
                        : 'border-emerald-500/40 bg-emerald-950/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
                      {liveScenarioPicked.healthDelta !== 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            liveScenarioPicked.healthDelta > 0
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/25 text-rose-300'
                          }`}
                        >
                          ❤️ {liveScenarioPicked.healthDelta > 0 ? '+' : ''}
                          {liveScenarioPicked.healthDelta}% Health
                        </span>
                      )}
                      {liveScenarioPicked.nairaDelta !== 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            liveScenarioPicked.nairaDelta > 0
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-orange-500/20 text-orange-200'
                          }`}
                        >
                          {liveScenarioPicked.nairaDelta > 0 ? '+' : '-'}
                          {formatNaira(Math.abs(liveScenarioPicked.nairaDelta))}
                        </span>
                      )}
                      {liveScenarioPicked.energyDelta !== 0 && (
                        <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-sky-300">
                          ⚡ {liveScenarioPicked.energyDelta > 0 ? '+' : ''}
                          {liveScenarioPicked.energyDelta}%
                        </span>
                      )}
                      {liveScenarioPicked.xpDelta > 0 && (
                        <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-purple-200">
                          ✨ +{liveScenarioPicked.xpDelta} XP
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex-1 text-xs font-medium text-slate-100">
                        {liveScenarioPicked.translations[lang].outcome}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLiveScenario(null);
                          setLiveScenarioPicked(null);
                        }}
                        className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!liveScenario && selectedNpc && (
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

            {!liveScenario && selectedBuilding && (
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
                    <a
                      href={getGoogleMapsUrl(selectedBuilding.lat, selectedBuilding.lng)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-sky-300 hover:underline"
                    >
                      <span>
                        GPS: {selectedBuilding.lat.toFixed(4)}°N, {selectedBuilding.lng.toFixed(4)}°E • View on Google Maps ↗
                      </span>
                    </a>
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
          )}

          {/* Google-Maps-style Live Ibadan Radar Mini-Map */}
          {shouldUse3D && !isInsideHome && !enteredBuilding && !insideCarId && (
            <IbadanMiniMap
              lang={lang}
              playerPos={playerPos}
              selectedBuildingId={selectedBuilding?.id ?? null}
              onSelectBuilding={handleSelectLandmark}
            />
          )}
        </div>
      </div>

      {/* Ibadan Smartphone Overlay (Bolt/Micra Ride, Food Delivery, Banking, Live News) */}
      {phoneOpen && (
        <IbadanPhoneModal
          profile={profile}
          weather={weather}
          onClose={() => setPhoneOpen(false)}
          onOpenBank={() => setActiveModal({ type: 'bank' })}
          onToast={showToast}
          onRideTo={(bldg) => {
            setIsInsideHome(false);
            setEnteredBuilding(null);
            setLiveScenario(null);
            setSelectedNpc(null);
            setSelectedBuilding(bldg);
            setTeleportTarget([bldg.walkPoint[0], bldg.walkPoint[1]]);
            playCarHorn();
            showToast(`Arrived at ${bldg.translations[lang].name}!`);
          }}
        />
      )}

      {/* IN-WORLD OVERLAY MODAL */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm font-bold text-white">
                  {activeModal.type === 'academy' && 'Ibadan Civic Academy'}
                  {activeModal.type === 'election_sim' && 'Challenge Polling Unit 04 — Simulator'}
                  {activeModal.type === 'my_home' && 'Your Ibadan Home & Real Estate'}
                  {activeModal.type === 'work' && 'Oluyole & Dugbe Work Hub'}
                  {activeModal.type === 'food_buka' && 'Iya Basira Amala Buka'}
                  {activeModal.type === 'auto_mart' && 'Ring Road Auto Mart'}
                  {activeModal.type === 'live_events' && 'Iwo Road Live Ibadan Events'}
                  {activeModal.type === 'uch_hospital' && 'UCH Ibadan Hospital & Clinic'}
                  {activeModal.type === 'life_scenario' && 'Ibadan Real-Life Street Scenario'}
                  {activeModal.type === 'shopping_mall' && 'Ibadan Malls — Shoprite, FoodCo, Ventura & Osuntokun'}
                  {activeModal.type === 'first_health' && 'First Health Dynamic Synergy Wellness'}
                  {activeModal.type === 'civic_arena' && 'Adamasingba Stadium — Timed Civic Blitz Arena'}
                  {activeModal.type === 'bank' && 'Ibadan Savings Bank Vault (+5% Interest)'}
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
                <span>Back to Ibadan</span>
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
              {activeModal.type === 'my_home' && (
                <MyHomeView
                  profile={profile}
                  onEnter3DRoom={
                    shouldUse3D
                      ? () => {
                          setActiveModal(null);
                          setIsInsideHome(true);
                          showToast('Welcome inside your 3D Ibadan home!');
                        }
                      : undefined
                  }
                  onToast={(msg) => {
                    showToast(msg);
                  }}
                />
              )}
              {activeModal.type === 'work' && (
                <WorkHubView profile={profile} onToast={showToast} />
              )}
              {activeModal.type === 'food_buka' && (
                <FoodBukaView profile={profile} onToast={showToast} />
              )}
              {activeModal.type === 'auto_mart' && (
                <AutoMartView
                  profile={profile}
                  onToast={showToast}
                  onInspectCar={
                    shouldUse3D
                      ? (carId) => {
                          setActiveModal(null);
                          startTransition(() => {
                            setIsInsideHome(false);
                            setEnteredBuilding(null);
                            setInsideCarId(carId);
                          });
                          showToast(
                            `Inspecting 3D interior of ${getCarById(carId).translations[lang].name}!`
                          );
                        }
                      : undefined
                  }
                />
              )}
              {activeModal.type === 'live_events' && (
                <LiveEventsView
                  profile={profile}
                  onToast={showToast}
                  onLaunchEvent={(actionType, category) => {
                    if (actionType === 'academy') {
                      setActiveModal({ type: 'academy', category });
                    } else if (actionType === 'election_sim') {
                      setActiveModal({ type: 'election_sim' });
                    } else {
                      setActiveModal({ type: 'work' });
                    }
                  }}
                />
              )}
              {activeModal.type === 'uch_hospital' && (
                <UchHospitalView profile={profile} onToast={showToast} />
              )}
              {activeModal.type === 'life_scenario' && (
                <RealLifeScenarioView
                  profile={profile}
                  initialScenarioId={activeModal.scenarioId}
                  onToast={showToast}
                />
              )}
              {activeModal.type === 'shopping_mall' && (
                <ShoppingMallView profile={profile} onToast={showToast} />
              )}
              {activeModal.type === 'first_health' && (
                <FirstHealthSynergyView profile={profile} onToast={showToast} />
              )}
              {activeModal.type === 'civic_arena' && (
                <CivicArenaView lang={lang} questions={questions} onToast={showToast} />
              )}
              {activeModal.type === 'bank' && (
                <BankSavingsView profile={profile} onToast={showToast} />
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
