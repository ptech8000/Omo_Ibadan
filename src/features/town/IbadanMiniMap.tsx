import type { LanguageCode } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from './townBuildings';

interface IbadanMiniMapProps {
  lang: LanguageCode;
  playerPos: [number, number];
  selectedBuildingId: string | null;
  onSelectBuilding: (bldg: TownBuilding) => void;
}

/**
 * Google-Maps-style Live Ibadan Geographic Radar (North = UI/Bodija, East = Iwo Rd, South = Challenge, West = Jericho/Dugbe)
 */
export function IbadanMiniMap({
  lang,
  playerPos,
  selectedBuildingId,
  onSelectBuilding
}: IbadanMiniMapProps) {
  // Map world [-24..24] -> SVG [8..132]
  const toSvg = (v: number) => 70 + (v / 24) * 58;
  const px = toSvg(playerPos[0]);
  const pz = toSvg(playerPos[1]);

  return (
    <div className="pointer-events-auto hidden overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-950/90 p-2 shadow-2xl backdrop-blur-md md:block">
      <div className="mb-1 flex items-center justify-between px-1 text-[10px] font-bold text-slate-300">
        <a
          href="https://www.google.com/maps/place/Ibadan,+Oyo/@7.3870801,3.822658,12z"
          target="_blank"
          rel="noreferrer"
          className="hover:text-sky-300 hover:underline"
          title="Open Ibadan, Oyo on Google Maps"
        >
          IBADAN MAP ↗
        </a>
        <span className="text-emerald-400">N ↑</span>
      </div>
      <svg viewBox="0 0 140 140" className="h-32 w-32 rounded-xl bg-emerald-950/80">
        {/* Main cross boulevards */}
        <line x1="70" y1="6" x2="70" y2="134" stroke="#334155" strokeWidth="7" />
        <line x1="6" y1="70" x2="134" y2="70" stroke="#334155" strokeWidth="7" />
        {/* Outer Ring Road loop */}
        <rect
          x={toSvg(-10.2)}
          y={toSvg(-10.2)}
          width={toSvg(10.2) - toSvg(-10.2)}
          height={toSvg(10.2) - toSvg(-10.2)}
          fill="none"
          stroke="#475569"
          strokeWidth="4"
          rx="4"
        />
        {/* Mokola Roundabout */}
        <circle cx="70" cy="70" r="8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />
        <circle cx="70" cy="70" r="4" fill="#15803d" />

        {/* District cardinal labels */}
        <text x="70" y="13" textAnchor="middle" fontSize="6" fill="#94a3b8" fontWeight="bold">
          UI / BODIJA
        </text>
        <text x="70" y="135" textAnchor="middle" fontSize="6" fill="#94a3b8" fontWeight="bold">
          CHALLENGE / RING RD
        </text>
        <text x="128" y="67" textAnchor="end" fontSize="5.5" fill="#94a3b8" fontWeight="bold">
          IWO RD
        </text>
        <text x="10" y="67" textAnchor="start" fontSize="5.5" fill="#94a3b8" fontWeight="bold">
          DUGBE
        </text>

        {/* All 21 Ibadan landmarks as clickable map pins */}
        {TOWN_BUILDINGS.map((b) => {
          const cx = toSvg(b.position[0]);
          const cy = toSvg(b.position[2]);
          const active = selectedBuildingId === b.id;
          return (
            <circle
              key={b.id}
              cx={cx}
              cy={cy}
              r={active ? 4.2 : 2.8}
              fill={active ? '#34d399' : b.color}
              stroke="#ffffff"
              strokeWidth={active ? 1.2 : 0.6}
              className="cursor-pointer"
              onClick={() => onSelectBuilding(b)}
            >
              <title>{b.translations[lang].name}</title>
            </circle>
          );
        })}

        {/* Live player dot */}
        <circle cx={px} cy={pz} r="4.2" fill="#34d399" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    </div>
  );
}
