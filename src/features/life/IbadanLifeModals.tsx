import { useState } from 'react';
import {
  Activity,
  BedDouble,
  Briefcase,
  Car,
  CheckCircle2,
  Flame,
  Home,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wallet
} from 'lucide-react';
import type { LocalProfile, QuestionCategory } from '../../types/domain';
import {
  FIRST_HEALTH_ITEMS,
  formatNaira,
  getCarById,
  getHomeById,
  hasPeakHealthSynergy,
  IBADAN_BUSINESSES,
  IBADAN_CARS,
  IBADAN_FOODS,
  IBADAN_FURNITURE,
  IBADAN_HOMES,
  IBADAN_JOBS,
  IBADAN_LIVE_EVENTS,
  IBADAN_MALL_ITEMS
} from '../../data/ibadanLife';
import {
  buyAndEatFood,
  buyHomeFurniture,
  buyHouse,
  buyIbadanBusiness,
  buyMallOrWellnessItem,
  buyOrSelectCar,
  claimDailyBonusChest,
  depositToSavings,
  payHomeRent,
  performWorkShift,
  sleepAtHome,
  withdrawFromSavings
} from '../../db/repositories/progressRepository';

interface FeedbackProps {
  onToast: (message: string) => void;
}

/** 1. PLAYER HOME — Sleep, Pay Rent, & Buy Houses in Ibadan */
export function MyHomeView({
  profile,
  onToast,
  onEnter3DRoom
}: { profile: LocalProfile; onEnter3DRoom?: () => void } & FeedbackProps) {
  const lang = profile.preferred_language;
  const currentHome = getHomeById(profile.home_id);
  const rentDueNow = profile.is_renting && profile.day_number >= profile.rent_due_day;
  const [error, setError] = useState<string | null>(null);

  const handleSleep = async () => {
    setError(null);
    const res = await sleepAtHome();
    if (res.ok) {
      onToast(
        res.rentOverdue
          ? `Good morning! Day ${profile.day_number + 1} — Energy restored, rent is due!`
          : `Good morning! Day ${profile.day_number + 1} in Ibadan — Energy restored!`
      );
    }
  };

  const handlePayRent = async () => {
    setError(null);
    const res = await payHomeRent();
    if (!res.ok) {
      setError(res.reason ?? 'Could not pay rent');
    } else {
      onToast(`Rent paid (${formatNaira(currentHome.rentPerCycle)})! Next rent due Day ${Math.max(profile.day_number, profile.rent_due_day) + 3}.`);
    }
  };

  const handleBuyHouse = async (homeId: string, name: string, price: number) => {
    setError(null);
    const res = await buyHouse(homeId);
    if (!res.ok) {
      setError(res.reason ?? 'Cannot purchase');
    } else {
      onToast(`Congratulations! You bought ${name} (${formatNaira(price)}) — No more rent!`);
    }
  };

  const handleBuyFurniture = async (furnId: string, name: string) => {
    setError(null);
    const res = await buyHomeFurniture(furnId);
    if (!res.ok) {
      setError(res.reason ?? 'Could not purchase');
    } else {
      onToast(`Installed ${name} in your 3D House! Walk inside to see it!`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Current Residence Card */}
      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-950/30 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              <Home className="h-3.5 w-3.5" />
              {profile.is_renting ? 'RENTED APARTMENT' : 'OWNED PROPERTY'}
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">
              {currentHome.translations[lang].name}
            </h3>
            <p className="text-xs text-slate-300">{currentHome.area}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Wallet</div>
            <div className="text-xl font-extrabold text-amber-300">
              {formatNaira(profile.naira)}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {onEnter3DRoom && (
            <button
              type="button"
              onClick={onEnter3DRoom}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-teal-300"
            >
              <Home className="h-4 w-4" />
              <span>Walk Inside 3D Room (TV, Bath, Bed)</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSleep}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
          >
            <BedDouble className="h-4 w-4" />
            <span>
              {lang === 'en'
                ? `Sleep & Wake Up (Day ${profile.day_number + 1}, +${currentHome.energyRestore}% Energy)`
                : `Sleep Wake Up Tomorrow (Day ${profile.day_number + 1})`}
            </span>
          </button>

          {profile.is_renting && (
            <button
              type="button"
              onClick={handlePayRent}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                rentDueNow
                  ? 'bg-rose-500 text-white hover:bg-rose-400'
                  : 'border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              <Wallet className="h-4 w-4" />
              <span>
                Pay Rent ({formatNaira(currentHome.rentPerCycle)}) • Due Day {profile.rent_due_day}
              </span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      {/* Furniture & Appliances Shop (Physically appears in 3D Home!) */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-bold text-white">
          {lang === 'en'
            ? '3D Home Furniture & Appliances (Appears Inside Your Room!)'
            : 'Buy Furniture & Appliances (E Go Show Inside Your 3D Room!)'}
        </h4>
        <div className="grid gap-3 sm:grid-cols-2">
          {IBADAN_FURNITURE.map((f) => {
            const owned = (profile.owned_furniture ?? []).includes(f.id);
            return (
              <div
                key={f.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">
                      {f.translations[lang].name}
                    </span>
                    <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                      {f.perk}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{f.translations[lang].desc}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-amber-300">
                    {formatNaira(f.price)}
                  </span>
                  {owned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Installed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBuyFurniture(f.id, f.translations[lang].name)}
                      className="rounded-xl bg-teal-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-teal-300"
                    >
                      Buy & Install
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real Estate Upgrade List */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-bold text-white">
          {lang === 'en' ? 'Ibadan Real Estate (Buy a House — End Rent Forever)' : 'Buy Your Own House for Ibadan (No More Rent)'}
        </h4>
        <div className="grid gap-3 sm:grid-cols-2">
          {IBADAN_HOMES.filter((h) => !h.isRental).map((h) => {
            const owned = profile.home_id === h.id;
            return (
              <div
                key={h.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">
                      {h.translations[lang].name}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {h.area}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{h.translations[lang].desc}</p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-amber-300">
                    {formatNaira(h.price)}
                  </span>
                  {owned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Owned
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBuyHouse(h.id, h.translations[lang].name, h.price)}
                      className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Buy House
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** 2. WORK HUB — Go to Work in Ibadan & Make Money */
export function WorkHubView({
  profile,
  onToast
}: { profile: LocalProfile } & FeedbackProps) {
  const lang = profile.preferred_language;
  const activeCar = getCarById(profile.active_car_id);
  const [error, setError] = useState<string | null>(null);

  const handleWork = async (jobId: string) => {
    setError(null);
    const res = await performWorkShift(jobId);
    if (!res.ok) {
      setError(res.reason ?? 'Unable to start shift');
    } else {
      onToast(
        `Shift complete! Earned +${formatNaira(res.nairaEarned ?? 0)} and +${res.xpEarned ?? 0} Civic XP!`
      );
    }
  };

  const handleBuyBusiness = async (bizId: string, name: string) => {
    setError(null);
    const res = await buyIbadanBusiness(bizId);
    if (!res.ok) {
      setError(res.reason ?? 'Could not purchase business');
    } else {
      onToast(`Congrats! You now own ${name} — earns passive ₦ every time you rest!`);
    }
  };

  const ownedBiz = profile.owned_businesses ?? [];
  const totalPassive = IBADAN_BUSINESSES.filter((b) => ownedBiz.includes(b.id)).reduce(
    (s, b) => s + b.passiveIncome,
    0
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center gap-2.5">
          <Briefcase className="h-5 w-5 text-sky-400" />
          <div>
            <div className="text-sm font-bold text-white">Ibadan Daily Jobs & Hustle</div>
            <div className="text-xs text-slate-400">
              Active ride bonus ({activeCar.translations[lang].name}): +
              {formatNaira(activeCar.jobBonusNaira)} / shift
            </div>
          </div>
        </div>
        <div className="text-xs font-bold text-emerald-300">
          Energy {profile.energy}% • Hunger {profile.hunger}%
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {IBADAN_JOBS.map((job) => {
          const locked = profile.civic_level < job.minLevel;
          return (
            <div
              key={job.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 ${
                locked
                  ? 'border-slate-800 bg-slate-900/50 opacity-70'
                  : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">
                    {job.translations[lang].title}
                  </span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    Lv.{job.minLevel}+
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-sky-300">
                  {job.locationName}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">{job.translations[lang].desc}</p>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-amber-300">
                    +{formatNaira(job.payNaira + activeCar.jobBonusNaira)} • +{job.xpReward} XP
                  </span>
                  <span className="text-slate-400">
                    -{job.energyCost} ⚡ / -{job.hungerCost} 🍲
                  </span>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => handleWork(job.id)}
                  className="w-full rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-sky-400 disabled:bg-slate-700 disabled:text-slate-400"
                >
                  {locked ? `Unlock at Civic Level ${job.minLevel}` : 'Work Shift'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ibadan Side-Businesses & Passive Income */}
      <div className="space-y-2.5 border-t border-slate-800 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-white">
            Ibadan Side-Businesses (Passive Income Every Rest)
          </h4>
          {totalPassive > 0 && (
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">
              +{formatNaira(totalPassive)} / rest
            </span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {IBADAN_BUSINESSES.map((biz) => {
            const owned = ownedBiz.includes(biz.id);
            return (
              <div
                key={biz.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">
                      {biz.translations[lang].name}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {biz.area}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{biz.translations[lang].desc}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-amber-300">
                    {formatNaira(biz.price)}
                  </span>
                  {owned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Owned (+{formatNaira(biz.passiveIncome)})
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBuyBusiness(biz.id, biz.translations[lang].name)}
                      className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                    >
                      Buy Business
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** 3. IYA BASIRA AMALA BUKA — Buy & Eat Ibadan Food */
export function FoodBukaView({
  profile,
  onToast
}: { profile: LocalProfile } & FeedbackProps) {
  const lang = profile.preferred_language;
  const [error, setError] = useState<string | null>(null);

  const handleEat = async (foodId: string, name: string) => {
    setError(null);
    const res = await buyAndEatFood(foodId);
    if (!res.ok) {
      setError(res.reason ?? 'Not enough ₦');
    } else {
      onToast(`Delicious! You ate ${name} — Hunger & Energy restored!`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-orange-500/30 bg-orange-950/30 p-4">
        <div className="flex items-center gap-2.5">
          <Utensils className="h-5 w-5 text-orange-400" />
          <div>
            <div className="text-sm font-bold text-white">Iya Basira Amala Buka</div>
            <div className="text-xs text-orange-200/80">
              Hunger: {profile.hunger}% • Energy: {profile.energy}%
            </div>
          </div>
        </div>
        <div className="text-base font-extrabold text-amber-300">
          {formatNaira(profile.naira)}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {IBADAN_FOODS.map((food) => (
          <div
            key={food.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
          >
            <div>
              <h4 className="text-sm font-bold text-white">{food.translations[lang].name}</h4>
              <p className="mt-1 text-xs text-slate-400">{food.translations[lang].desc}</p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-extrabold text-amber-300">
                {formatNaira(food.price)}
              </span>
              <button
                type="button"
                onClick={() => handleEat(food.id, food.translations[lang].name)}
                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-orange-400"
              >
                Buy & Eat
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 4. RING ROAD AUTO MART — Buy & Equip Ibadan Rides */
export function AutoMartView({
  profile,
  onToast,
  onInspectCar
}: { profile: LocalProfile; onInspectCar?: (carId: string) => void } & FeedbackProps) {
  const lang = profile.preferred_language;
  const [error, setError] = useState<string | null>(null);
  const owned = profile.owned_cars ?? ['car_foot'];

  const handleCar = async (carId: string, name: string, alreadyOwned: boolean) => {
    setError(null);
    const res = await buyOrSelectCar(carId);
    if (!res.ok) {
      setError(res.reason ?? 'Cannot purchase');
    } else {
      onToast(
        alreadyOwned
          ? `Switched to ${name}!`
          : `New ride unlocked! You bought ${name} — faster speed across Ibadan!`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-950/30 p-4">
        <div className="flex items-center gap-2.5">
          <Car className="h-5 w-5 text-amber-400" />
          <div>
            <div className="text-sm font-bold text-white">Ring Road Auto Mart</div>
            <div className="text-xs text-slate-300">
              Own rides to move faster around 3D Ibadan & earn higher shift bonuses!
            </div>
          </div>
        </div>
        <div className="text-base font-extrabold text-amber-300">
          {formatNaira(profile.naira)}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {IBADAN_CARS.map((car) => {
          const isOwned = owned.includes(car.id);
          const isActive = profile.active_car_id === car.id;
          return (
            <div
              key={car.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 ${
                isActive
                  ? 'border-emerald-400 bg-emerald-950/30'
                  : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">
                    {car.translations[lang].name}
                  </span>
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: car.color }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-400">{car.translations[lang].desc}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-amber-300">
                  {car.price === 0 ? 'Free' : formatNaira(car.price)}
                </span>
                <div className="flex items-center gap-1.5">
                  {onInspectCar && car.id !== 'car_foot' && (
                    <button
                      type="button"
                      onClick={() => onInspectCar(car.id)}
                      className="rounded-xl border border-sky-400/50 bg-sky-950/60 px-3 py-1.5 text-xs font-extrabold text-sky-300 hover:bg-sky-900/70"
                    >
                      👁️ 3D Interior
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isActive}
                    onClick={() => handleCar(car.id, car.translations[lang].name, isOwned)}
                    className={`rounded-xl px-4 py-1.5 text-xs font-extrabold ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : isOwned
                          ? 'bg-slate-700 text-white hover:bg-slate-600'
                          : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    }`}
                  >
                    {isActive ? 'Equipped' : isOwned ? 'Use Ride' : 'Buy Ride'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 5. IWO ROAD LIVE EVENTS & DAILY IBADAN GOALS CHEST */
export function LiveEventsView({
  profile,
  onLaunchEvent,
  onToast
}: {
  profile: LocalProfile;
  onLaunchEvent: (actionType: 'academy' | 'election_sim' | 'work', category?: QuestionCategory) => void;
  onToast?: (msg: string) => void;
}) {
  const lang = profile.preferred_language;
  const doneIds = new Set(profile.completed_event_ids ?? []);
  const d = new Date();
  const todayKey = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const isToday = profile.daily_date_key === todayKey;
  const goals = [
    { id: 'work', label: 'Complete 1 Work Shift (City or Home Laptop)', done: isToday && Boolean(profile.daily_worked) },
    { id: 'eat', label: 'Eat a Meal (Item7Go, Iya Basira, or Home Kitchen)', done: isToday && Boolean(profile.daily_ate) },
    { id: 'civic', label: 'Complete 1 Civic Quiz, Election Sim, or Arena Blitz', done: isToday && Boolean(profile.daily_civic) },
    { id: 'synergy', label: 'Reach Peak First Health Synergy (+25%)', done: hasPeakHealthSynergy(profile) }
  ];
  const doneGoalsCount = goals.filter((g) => g.done).length;
  const alreadyClaimed = isToday && Boolean(profile.daily_claimed);
  const [claimErr, setClaimErr] = useState<string | null>(null);

  const handleClaim = async () => {
    setClaimErr(null);
    const res = await claimDailyBonusChest();
    if (!res.ok) {
      setClaimErr(res.reason ?? 'Complete 3 goals first.');
    } else {
      onToast?.('Daily Ibadan Bonus Chest claimed! +₦25,000 & +100 Civic XP!');
    }
  };

  return (
    <div className="space-y-4">
      {/* Daily Ibadan Goals Chest */}
      <div className="rounded-3xl border border-amber-500/35 bg-amber-950/25 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-extrabold text-white">
              Today’s Ibadan Daily Goals ({doneGoalsCount}/4)
            </div>
            <div className="text-xs text-amber-200/80">
              Finish any 3 goals today to claim +₦25,000 & +100 Civic XP!
            </div>
          </div>
          {alreadyClaimed ? (
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              ✓ Claimed Today
            </span>
          ) : (
            <button
              type="button"
              disabled={doneGoalsCount < 3}
              onClick={handleClaim}
              className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400"
            >
              Claim +₦25,000 Chest
            </button>
          )}
        </div>
        {claimErr && <p className="mt-2 text-xs text-rose-300">{claimErr}</p>}
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {goals.map((g) => (
            <div
              key={g.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                g.done
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300'
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${g.done ? 'text-emerald-400' : 'text-slate-600'}`}
              />
              <span>{g.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-pink-500/30 bg-pink-950/30 p-4">
        <Flame className="h-5 w-5 text-pink-400" />
        <div>
          <div className="text-sm font-bold text-white">Live Ibadan Events & Challenges</div>
          <div className="text-xs text-pink-200/80">
            Complete live city challenges to earn massive ₦ Naira & Civic XP payouts!
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {IBADAN_LIVE_EVENTS.map((evt) => {
          const completed = doneIds.has(evt.id);
          return (
            <div
              key={evt.id}
              className={`rounded-2xl border p-4 ${
                completed
                  ? 'border-emerald-500/30 bg-emerald-950/20'
                  : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-pink-500/20 px-2 py-0.5 text-[10px] font-extrabold text-pink-300">
                      {evt.badgeTag}
                    </span>
                    <span className="text-xs text-slate-400">{evt.landmarkName}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    {evt.translations[lang].title}
                  </h4>
                  <p className="text-xs text-slate-300">{evt.translations[lang].desc}</p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    +{formatNaira(evt.rewardNaira)} • +{evt.rewardXp} XP
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Reward Claimed!
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onLaunchEvent(evt.actionType, evt.category)}
                      className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                    >
                      {evt.translations[lang].cta}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 6. IBADAN SHOPPING MALLS — Shoprite Palms, FoodCo, Ventura Mall & Osuntokun */
export function ShoppingMallView({
  profile,
  onToast
}: { profile: LocalProfile } & FeedbackProps) {
  const lang = profile.preferred_language;
  const [error, setError] = useState<string | null>(null);

  const handleBuy = async (itemId: string, name: string) => {
    setError(null);
    const res = await buyMallOrWellnessItem(itemId);
    if (!res.ok) {
      setError(res.reason ?? 'Purchase failed');
    } else {
      onToast(
        res.synergyActive
          ? `Enjoyed ${name}! Peak Dynamic Synergy (+25% bonus) is ACTIVE!`
          : `Enjoyed ${name}! Stats & XP boosted.`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-purple-500/30 bg-purple-950/30 p-4">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-purple-300" />
          <div>
            <div className="text-sm font-bold text-white">
              Ibadan Malls & Osuntokun Lifestyle
            </div>
            <div className="text-xs text-purple-200/80">
              Shoprite (Palms) • FoodCo • Ventura Mall • Osuntokun Avenue
            </div>
          </div>
        </div>
        <div className="text-base font-extrabold text-amber-300">
          {formatNaira(profile.naira)}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {IBADAN_MALL_ITEMS.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
          >
            <div>
              <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                {item.store}
              </span>
              <h4 className="mt-1.5 text-sm font-bold text-white">
                {item.translations[lang].name}
              </h4>
              <p className="mt-1 text-xs text-slate-400">{item.translations[lang].desc}</p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-extrabold text-amber-300">
                {formatNaira(item.price)}
              </span>
              <button
                type="button"
                onClick={() => handleBuy(item.id, item.translations[lang].name)}
                className="rounded-xl bg-purple-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-purple-400"
              >
                Buy / Enjoy
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 7. FIRST HEALTH DYNAMIC SYNERGY WELLNESS CENTRE */
export function FirstHealthSynergyView({
  profile,
  onToast
}: { profile: LocalProfile } & FeedbackProps) {
  const lang = profile.preferred_language;
  const [error, setError] = useState<string | null>(null);
  const peakActive = hasPeakHealthSynergy(profile);

  const handleBuy = async (itemId: string, name: string) => {
    setError(null);
    const res = await buyMallOrWellnessItem(itemId);
    if (!res.ok) {
      setError(res.reason ?? 'Could not complete purchase');
    } else {
      onToast(
        res.synergyActive
          ? `${name} applied! Peak Dynamic Synergy (+25% income & XP) is ACTIVE!`
          : `${name} applied! Health & Energy boosted.`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`rounded-3xl border p-5 ${
          peakActive
            ? 'border-emerald-400/50 bg-emerald-950/40'
            : 'border-teal-500/30 bg-slate-900'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <div className="text-base font-extrabold text-white">
                First Health Dynamic Synergy
              </div>
              <div className="text-xs text-slate-300">
                Keep Health ≥ 80%, Energy ≥ 75%, Hunger ≥ 75% for{' '}
                <strong className="text-emerald-300">+25% Work Pay & XP</strong>!
              </div>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              peakActive
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            {peakActive ? 'SYNERGY ACTIVE (+25%)' : 'Synergy Inactive'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold">
          <div className="rounded-xl bg-slate-950/70 p-2.5">
            <div className="text-slate-400">Health</div>
            <div className="mt-0.5 text-base text-rose-300">{profile.health ?? 100}%</div>
          </div>
          <div className="rounded-xl bg-slate-950/70 p-2.5">
            <div className="text-slate-400">Energy</div>
            <div className="mt-0.5 text-base text-sky-300">{profile.energy}%</div>
          </div>
          <div className="rounded-xl bg-slate-950/70 p-2.5">
            <div className="text-slate-400">Hunger</div>
            <div className="mt-0.5 text-base text-orange-300">{profile.hunger}%</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {FIRST_HEALTH_ITEMS.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
          >
            <div>
              <h4 className="text-sm font-bold text-white">{item.translations[lang].name}</h4>
              <p className="mt-1 text-xs text-slate-400">{item.translations[lang].desc}</p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-extrabold text-amber-300">
                {formatNaira(item.price)}
              </span>
              <button
                type="button"
                onClick={() => handleBuy(item.id, item.translations[lang].name)}
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                Activate
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 8. IBADAN SAVINGS BANK VAULT (+5% interest on rest, protected from street scams) */
export function BankSavingsView({
  profile,
  onToast
}: { profile: LocalProfile } & FeedbackProps) {
  const [error, setError] = useState<string | null>(null);
  const savings = profile.bank_savings ?? 0;

  const doDeposit = async (amt: number) => {
    setError(null);
    const res = await depositToSavings(amt);
    if (!res.ok) setError(res.reason ?? 'Deposit failed');
    else onToast(`Saved ${formatNaira(amt)} in your Ibadan Bank Vault!`);
  };

  const doWithdraw = async (amt: number) => {
    setError(null);
    const res = await withdrawFromSavings(amt);
    if (!res.ok) setError(res.reason ?? 'Withdrawal failed');
    else onToast(`Withdrew ${formatNaira(amt)} to your Wallet!`);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border border-amber-500/30 bg-amber-950/25 p-5">
          <div className="text-xs font-semibold text-amber-200/80">Cash in Wallet</div>
          <div className="mt-1 text-2xl font-black text-amber-300">{formatNaira(profile.naira)}</div>
          <div className="mt-1 text-[11px] text-slate-400">Used for daily food, rent & shopping</div>
        </div>
        <div className="rounded-3xl border border-emerald-500/35 bg-emerald-950/30 p-5">
          <div className="text-xs font-semibold text-emerald-200/80">Ibadan Savings Vault (+5% / rest)</div>
          <div className="mt-1 text-2xl font-black text-emerald-300">{formatNaira(savings)}</div>
          <div className="mt-1 text-[11px] text-emerald-200/70">100% safe from Dugbe scams & night muggings</div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Deposit to Savings</div>
          <div className="flex flex-wrap gap-2">
            {[5000, 10000, 25000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => doDeposit(amt)}
                className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                +{formatNaira(amt)}
              </button>
            ))}
            {profile.naira > 0 && (
              <button
                type="button"
                onClick={() => doDeposit(profile.naira)}
                className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
              >
                Save All
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Withdraw to Wallet</div>
          <div className="flex flex-wrap gap-2">
            {[5000, 10000, 25000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => doWithdraw(amt)}
                className="rounded-xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
              >
                -{formatNaira(amt)}
              </button>
            ))}
            {savings > 0 && (
              <button
                type="button"
                onClick={() => doWithdraw(savings)}
                className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
              >
                Withdraw All
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
