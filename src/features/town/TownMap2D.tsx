import { Building2, Lock, CheckCircle2 } from 'lucide-react';
import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';

interface TownMap2DProps {
  lang: LanguageCode;
  selectedId: string | null;
  onSelectBuilding: (building: TownBuilding) => void;
}

export function TownMap2D({ lang, selectedId, onSelectBuilding }: TownMap2DProps) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
          {lang === 'en' ? 'Unity Town — Lite 2D Map' : 'Unity Town — Lite 2D Map'}
        </span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-300">
          2 GB RAM Friendly
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {TOWN_BUILDINGS.map((bldg) => {
          const copy = bldg.translations[lang];
          const selected = selectedId === bldg.id;
          return (
            <button
              key={bldg.id}
              type="button"
              onClick={() => onSelectBuilding(bldg)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                selected
                  ? 'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400'
                  : bldg.unlocked
                    ? 'border-slate-700 bg-slate-900/80 hover:border-emerald-500/50'
                    : 'border-slate-800 bg-slate-900/40 opacity-75'
              }`}
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: bldg.unlocked ? bldg.color : '#475569' }}
              >
                {bldg.unlocked ? <Building2 className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-white">{copy.name}</span>
                  {bldg.unlocked && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">{copy.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
