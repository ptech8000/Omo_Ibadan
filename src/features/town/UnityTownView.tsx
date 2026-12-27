import { Component, lazy, Suspense, type ReactNode, useMemo, useState } from 'react';
import { ArrowRight, Box, Map, Lock } from 'lucide-react';
import type { AppScreen, GraphicsMode, LanguageCode } from '../../types/domain';
import { t } from '../../i18n/strings';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';
import { TownMap2D } from './TownMap2D';
import { updateProfileSettings } from '../../db/repositories/progressRepository';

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
  onNavigate: (screen: AppScreen) => void;
}

export function UnityTownView({ lang, graphicsMode, onNavigate }: UnityTownViewProps) {
  const [selected, setSelected] = useState<TownBuilding>(TOWN_BUILDINGS[0]);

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

  const selectedCopy = selected.translations[lang];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white">Unity Town</h2>
          <p className="text-xs text-slate-400">
            {lang === 'en'
              ? 'Explore modular civic locations. Select a building to launch its module.'
              : 'Waka inside Unity Town. Tap any building to open di learning module.'}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleMode}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
        >
          {shouldUse3D ? <Map className="h-3.5 w-3.5 text-emerald-400" /> : <Box className="h-3.5 w-3.5 text-emerald-400" />}
          <span>{shouldUse3D ? t(lang, 'toggle2d') : t(lang, 'toggle3d')}</span>
        </button>
      </div>

      {shouldUse3D ? (
        <WebGLErrorBoundary
          fallback={
            <TownMap2D
              lang={lang}
              selectedId={selected.id}
              onSelectBuilding={setSelected}
            />
          }
        >
          <Suspense
            fallback={
              <div className="flex h-[360px] items-center justify-center rounded-3xl border border-slate-800 bg-slate-900 text-xs font-semibold text-emerald-300 sm:h-[430px]">
                Loading 3D Unity Town...
              </div>
            }
          >
            <TownCanvas3D
              lang={lang}
              selectedId={selected.id}
              onSelectBuilding={setSelected}
            />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <TownMap2D lang={lang} selectedId={selected.id} onSelectBuilding={setSelected} />
      )}

      {/* Selected Building Action Card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: selected.unlocked ? selected.color : '#64748b' }}
            />
            <h3 className="font-bold text-white">{selectedCopy.name}</h3>
            {!selected.unlocked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                <Lock className="h-3 w-3" />
                {selected.phaseBadge === 'phase4'
                  ? t(lang, 'lockedMultiplayer')
                  : t(lang, 'comingSoon')}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400">{selectedCopy.subtitle}</p>
        </div>

        {selected.unlocked && selected.targetScreen ? (
          <button
            type="button"
            onClick={() => onNavigate(selected.targetScreen!)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <span>{selectedCopy.cta}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <span className="rounded-xl border border-slate-700 px-4 py-2 text-center text-xs font-semibold text-slate-400">
            {selected.phaseBadge === 'phase4'
              ? t(lang, 'lockedMultiplayer')
              : t(lang, 'comingSoon')}
          </span>
        )}
      </div>
    </div>
  );
}
