import { useState } from 'react';
import {
  Car,
  Landmark,
  MapPin,
  Newspaper,
  Smartphone,
  Utensils,
  X
} from 'lucide-react';
import type { LocalProfile } from '../../types/domain';
import { TOWN_BUILDINGS, type TownBuilding } from '../town/townBuildings';
import {
  formatNaira,
  getCarById,
  getHomeById,
  hasPeakHealthSynergy,
  IBADAN_FOODS
} from '../../data/ibadanLife';
import { buyAndEatFood, db } from './phoneActions';

interface IbadanPhoneModalProps {
  profile: LocalProfile;
  weather: string;
  onClose: () => void;
  onRideTo: (bldg: TownBuilding) => void;
  onOpenBank: () => void;
  onToast: (msg: string) => void;
}

type PhoneTab = 'ride' | 'delivery' | 'news' | 'assets';

export function IbadanPhoneModal({
  profile,
  weather,
  onClose,
  onRideTo,
  onOpenBank,
  onToast
}: IbadanPhoneModalProps) {
  const [tab, setTab] = useState<PhoneTab>('ride');
  const [err, setErr] = useState<string | null>(null);
  const lang = profile.preferred_language;
  const ownsCar = profile.active_car_id !== 'car_foot';
  const rideFee = ownsCar ? 0 : 500;
  const activeCar = getCarById(profile.active_car_id);
  const currentHome = getHomeById(profile.home_id);

  const handleBookRide = async (bldg: TownBuilding) => {
    setErr(null);
    if (rideFee > 0) {
      if (profile.naira < rideFee) {
        setErr('Need ₦500 for Micra/Bolt fare (or buy your own car for free rides!).');
        return;
      }
      await db.profile.put({
        ...profile,
        naira: profile.naira - rideFee,
        updated_at: new Date().toISOString()
      });
    }
    onRideTo(bldg);
    onClose();
  };

  const handleOrderDelivery = async (foodId: string, name: string, basePrice: number) => {
    setErr(null);
    const deliveryFee = 500;
    if (profile.naira < basePrice + deliveryFee) {
      setErr(`Need ${formatNaira(basePrice + deliveryFee)} (includes ₦500 dispatch rider).`);
      return;
    }
    // Deduct ₦500 dispatch fee then run standard buyAndEatFood
    await db.profile.put({
      ...profile,
      naira: profile.naira - deliveryFee,
      updated_at: new Date().toISOString()
    });
    const res = await buyAndEatFood(foodId);
    if (!res.ok) {
      setErr(res.reason ?? 'Delivery failed');
    } else {
      onToast(`Dispatch rider delivered ${name}! Hunger & Energy restored!`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
      <div className="flex max-h-[86vh] w-full max-w-sm flex-col overflow-hidden rounded-[2.2rem] border-4 border-slate-700 bg-slate-950 shadow-2xl">
        {/* Phone Top Notch / Status Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
            <Smartphone className="h-4 w-4" />
            <span>IbadanPhone 5G</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-amber-300">
              {formatNaira(profile.naira)}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-slate-800 p-1 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* App Tabs */}
        <div className="grid grid-cols-4 gap-1 border-b border-slate-800 bg-slate-900/60 p-2 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setTab('ride')}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 ${
              tab === 'ride' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Car className="h-4 w-4" />
            <span>Ride</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('delivery')}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 ${
              tab === 'delivery' ? 'bg-orange-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Utensils className="h-4 w-4" />
            <span>Order</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBank();
            }}
            className="flex flex-col items-center gap-1 rounded-xl py-2 text-slate-300 hover:bg-slate-800"
          >
            <Landmark className="h-4 w-4 text-amber-300" />
            <span>Bank</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('news')}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 ${
              tab === 'news' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>Pulse</span>
          </button>
        </div>

        {err && (
          <div className="mx-3 mt-2 rounded-xl border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-[11px] font-semibold text-rose-200">
            {err}
          </div>
        )}

        {/* Phone Body */}
        <div className="flex-1 overflow-y-auto p-3.5">
          {tab === 'ride' && (
            <div className="space-y-2">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs">
                <div className="font-bold text-white">Ibadan Fast Ride (Instant Drop-Off)</div>
                <div className="text-[11px] text-emerald-200/80">
                  {ownsCar
                    ? `Driving your ${activeCar.translations[lang].name} — FREE instant drop-off!`
                    : 'Book a quick Micra/Bolt drop-off anywhere in Ibadan for ₦500.'}
                </div>
              </div>

              <div className="space-y-1.5">
                {TOWN_BUILDINGS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleBookRide(b)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-left transition hover:border-emerald-400"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span className="truncate">{b.translations[lang].name}</span>
                      </div>
                      <div className="truncate text-[10px] text-slate-400">
                        {b.translations[lang].area}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-extrabold text-emerald-300">
                      {rideFee === 0 ? 'DRIVE' : '₦500'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'delivery' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-orange-500/30 bg-orange-950/30 p-3 text-xs">
                <div className="font-bold text-white">Item7Go & Buka Express Delivery</div>
                <div className="text-[11px] text-orange-200/80">
                  Hot Ibadan food delivered straight to your location (+₦500 dispatch fee).
                </div>
              </div>
              {IBADAN_FOODS.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-white">
                      {f.translations[lang].name}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      +{f.hungerRestore} Hunger • +{f.energyRestore} Energy
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOrderDelivery(f.id, f.translations[lang].name, f.price)}
                    className="shrink-0 rounded-xl bg-orange-500 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-orange-400"
                  >
                    {formatNaira(f.price + 500)}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'news' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-sky-500/30 bg-sky-950/30 p-3.5 text-xs">
                <div className="text-[10px] font-bold uppercase text-sky-300">LIVE IBADAN PULSE</div>
                <div className="mt-1 font-bold text-white">
                  {profile.display_name} reaches Civic Level {profile.civic_level} ({profile.civic_xp} XP)!
                </div>
                <p className="mt-1 text-[11px] text-slate-300">
                  Current Residence: {currentHome.translations[lang].name} • Savings Vault:{' '}
                  {formatNaira(profile.bank_savings ?? 0)}.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                <div className="text-[10px] font-bold uppercase text-amber-300">WEATHER & TRAFFIC</div>
                <p className="mt-1 text-slate-200">
                  Ibadan skies are currently <strong>{weather}</strong>. Mokola Roundabout Micra
                  traffic is flowing smoothly around the monument.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                <div className="text-[10px] font-bold uppercase text-emerald-300">
                  FIRST HEALTH SYNERGY TIP
                </div>
                <p className="mt-1 text-slate-200">
                  {hasPeakHealthSynergy(profile)
                    ? 'Peak Dynamic Synergy (+25% Pay & XP) is ACTIVE right now!'
                    : 'Keep Health ≥ 80%, Energy ≥ 75%, and Hunger ≥ 75% to earn +25% bonus pay!'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
