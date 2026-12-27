import { Building2, Lock, CheckCircle2, MessageCircle } from 'lucide-react';
import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';
import { TOWN_NPCS, type TownNPC } from '../../data/characters';
import { CharacterPortrait } from '../../components/characters/CharacterPortrait';

interface TownMap2DProps {
  lang: LanguageCode;
  selectedBuildingId: string | null;
  selectedNpcId: string | null;
  onSelectBuilding: (building: TownBuilding) => void;
  onSelectNpc: (npc: TownNPC) => void;
}

export function TownMap2D({
  lang,
  selectedBuildingId,
  selectedNpcId,
  onSelectBuilding,
  onSelectNpc
}: TownMap2DProps) {
  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
          Unity Town — Lite 2D Map
        </span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-300">
          2 GB RAM Friendly
        </span>
      </div>

      {/* People in Unity Town */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-400">
          {lang === 'en' ? 'People in Unity Square (Tap to chat)' : 'People for Unity Square (Tap to yarn)'}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TOWN_NPCS.map((npc) => {
            const selected = selectedNpcId === npc.id;
            return (
              <button
                key={npc.id}
                type="button"
                onClick={() => onSelectNpc(npc)}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  selected
                    ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400'
                    : 'border-slate-700 bg-slate-900/80 hover:border-amber-500/50'
                }`}
              >
                <CharacterPortrait appearance={npc.appearance} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-white">{npc.name}</span>
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  </div>
                  <p className="truncate text-xs text-slate-400">{npc.translations[lang].role}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Buildings */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-400">
          {lang === 'en' ? 'Town Locations' : 'Unity Town Places'}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOWN_BUILDINGS.map((bldg) => {
            const copy = bldg.translations[lang];
            const selected = selectedBuildingId === bldg.id;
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
    </div>
  );
}
