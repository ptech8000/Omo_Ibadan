import { Component, lazy, Suspense, type ReactNode, useMemo, useState } from 'react';
import { ArrowRight, Box, Map, Lock, Sparkles } from 'lucide-react';
import type { AppScreen, GraphicsMode, LanguageCode } from '../../types/domain';
import { t } from '../../i18n/strings';
import type { TownBuilding } from './townBuildings';
import { TownMap2D } from './TownMap2D';
import { updateProfileSettings } from '../../db/repositories/progressRepository';
import { getAvatarById, TOWN_NPCS, type TownNPC } from '../../data/characters';
import { CharacterPortrait } from '../../components/characters/CharacterPortrait';

const TownCanvas3D = lazy(() =>
  import('./TownCanvas3D').then((m) => ({ default: m.TownCanvas3D }))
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

interface UnityTownViewProps {
  lang: LanguageCode;
  graphicsMode: GraphicsMode;
  avatarId: string;
  playerName: string;
  onNavigate: (screen: AppScreen) => void;
}

export function UnityTownView({
  lang,
  graphicsMode,
  avatarId,
  playerName,
  onNavigate
}: UnityTownViewProps) {
  const [selectedNpc, setSelectedNpc] = useState<TownNPC | null>(TOWN_NPCS[0]);
  const [selectedBuilding, setSelectedBuilding] = useState<TownBuilding | null>(null);

  const playerAvatar = useMemo(() => getAvatarById(avatarId), [avatarId]);

  const shouldUse3D = useMemo(() => {
    if (graphicsMode === '2d') return false;
    if (graphicsMode === '3d') return true;
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
      return false;
    }
    return true;
  }, [graphicsMode]);

  const toggleMode = async () => {
    await updateProfileSettings({
      graphics_mode: shouldUse3D ? '2d' : '3d'
    });
  };

  const handleSelectNpc = (npc: TownNPC) => {
    setSelectedNpc(npc);
    setSelectedBuilding(null);
  };

  const handleSelectBuilding = (bldg: TownBuilding) => {
    setSelectedBuilding(bldg);
    setSelectedNpc(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <CharacterPortrait appearance={playerAvatar.appearance} size="sm" />
          <div>
            <h2 className="text-xl font-bold text-white">Unity Town</h2>
            <p className="text-xs text-slate-400">
              {lang === 'en'
                ? `Playing as ${playerName} (${playerAvatar.name}) • Walk around and meet locals`
                : `You dey play as ${playerName} (${playerAvatar.name}) • Waka round greet people`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMode}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
        >
          {shouldUse3D ? (
            <Map className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Box className="h-3.5 w-3.5 text-emerald-400" />
          )}
          <span>{shouldUse3D ? t(lang, 'toggle2d') : t(lang, 'toggle3d')}</span>
        </button>
      </div>

      {shouldUse3D ? (
        <WebGLErrorBoundary
          fallback={
            <TownMap2D
              lang={lang}
              selectedBuildingId={selectedBuilding?.id ?? null}
              selectedNpcId={selectedNpc?.id ?? null}
              onSelectBuilding={handleSelectBuilding}
              onSelectNpc={handleSelectNpc}
            />
          }
        >
          <Suspense
            fallback={
              <div className="flex h-[380px] items-center justify-center rounded-3xl border border-slate-800 bg-slate-900 text-xs font-semibold text-emerald-300 sm:h-[450px]">
                Loading 3D Unity Town...
              </div>
            }
          >
            <TownCanvas3D
              lang={lang}
              playerAvatar={playerAvatar}
              playerName={playerName}
              selectedBuildingId={selectedBuilding?.id ?? null}
              selectedNpcId={selectedNpc?.id ?? null}
              onSelectBuilding={handleSelectBuilding}
              onSelectNpc={handleSelectNpc}
            />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <TownMap2D
          lang={lang}
          selectedBuildingId={selectedBuilding?.id ?? null}
          selectedNpcId={selectedNpc?.id ?? null}
          onSelectBuilding={handleSelectBuilding}
          onSelectNpc={handleSelectNpc}
        />
      )}

      {/* Interactive NPC Dialogue Card */}
      {selectedNpc && (
        <div className="rounded-3xl border border-amber-500/30 bg-slate-900/95 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <CharacterPortrait appearance={selectedNpc.appearance} size="lg" />
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">{selectedNpc.name}</h3>
                  <p className="text-xs font-medium text-amber-300">
                    {selectedNpc.translations[lang].role}
                  </p>
                </div>
                {selectedNpc.actionScreen && selectedNpc.translations[lang].cta && (
                  <button
                    type="button"
                    onClick={() => onNavigate(selectedNpc.actionScreen!)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                  >
                    <span>{selectedNpc.translations[lang].cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-100">
                “{selectedNpc.translations[lang].greeting}”
              </p>

              <div className="flex items-start gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-950/30 p-3 text-xs leading-relaxed text-emerald-100">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{selectedNpc.translations[lang].civicTip}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Building Action Card */}
      {selectedBuilding && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: selectedBuilding.unlocked
                    ? selectedBuilding.color
                    : '#64748b'
                }}
              />
              <h3 className="font-bold text-white">
                {selectedBuilding.translations[lang].name}
              </h3>
              {!selectedBuilding.unlocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                  <Lock className="h-3 w-3" />
                  {selectedBuilding.phaseBadge === 'phase4'
                    ? t(lang, 'lockedMultiplayer')
                    : t(lang, 'comingSoon')}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-400">
              {selectedBuilding.translations[lang].subtitle}
            </p>
          </div>

          {selectedBuilding.unlocked && selectedBuilding.targetScreen ? (
            <button
              type="button"
              onClick={() => onNavigate(selectedBuilding.targetScreen!)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <span>{selectedBuilding.translations[lang].cta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="rounded-xl border border-slate-700 px-4 py-2 text-center text-xs font-semibold text-slate-400">
              {selectedBuilding.phaseBadge === 'phase4'
                ? t(lang, 'lockedMultiplayer')
                : t(lang, 'comingSoon')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
