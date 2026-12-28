import { db, computeCivicLevel } from '../dexie';
import type {
  AchievementDefinition,
  GraphicsMode,
  LanguageCode,
  ProgressRecord,
  TimeSlot
} from '../../types/domain';
import {
  FIRST_HEALTH_ITEMS,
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
import type { ScenarioChoice } from '../../data/ibadanScenarios';

export const UCH_REVIVE_COST = 10000;
export const UCH_CLINIC_COST = 4000;

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_quiz',
    icon: 'award',
    translations: {
      en: {
        title: 'First Civic Quiz',
        description: 'Complete your first Voter Academy practice quiz.'
      },
      pcm: {
        title: 'First Civic Quiz',
        description: 'Finish your first Voter Academy practice quiz.'
      }
    }
  },
  {
    id: 'sharp_scholar',
    icon: 'sparkles',
    translations: {
      en: {
        title: 'UI Sharp Scholar',
        description: 'Score 80% or higher on any Ibadan Civic Academy quiz.'
      },
      pcm: {
        title: 'UI Sharp Scholar',
        description: 'Get 80% or more for any Ibadan Civic Academy quiz.'
      }
    }
  },
  {
    id: 'election_ready',
    icon: 'vote',
    translations: {
      en: {
        title: 'Election Day Ready',
        description: 'Complete the fictional Challenge Polling Unit 04 mission.'
      },
      pcm: {
        title: 'Election Day Ready',
        description: 'Finish di practice Challenge Polling Unit 04 mission.'
      }
    }
  },
  {
    id: 'ibadan_landlord',
    icon: 'shield',
    translations: {
      en: {
        title: 'Ibadan Homeowner',
        description: 'Buy your own house in Bodija, Akobo, or Jericho GRA.'
      },
      pcm: {
        title: 'Ibadan Landlord',
        description: 'Buy your own house for Bodija, Akobo, or Jericho GRA.'
      }
    }
  }
];

const TIME_ORDER: TimeSlot[] = ['morning', 'afternoon', 'evening', 'night'];

function nextTimeSlot(current: TimeSlot, day: number): { time_slot: TimeSlot; day_number: number } {
  const idx = TIME_ORDER.indexOf(current);
  if (idx === -1 || idx === TIME_ORDER.length - 1) {
    return { time_slot: 'morning', day_number: day + 1 };
  }
  return { time_slot: TIME_ORDER[idx + 1], day_number: day };
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function withDailyFlag(
  profile: {
    daily_date_key?: string;
    daily_worked?: boolean;
    daily_ate?: boolean;
    daily_civic?: boolean;
    daily_claimed?: boolean;
  },
  flag?: 'daily_worked' | 'daily_ate' | 'daily_civic' | 'daily_claimed'
) {
  const today = getTodayKey();
  const sameDay = profile.daily_date_key === today;
  const base = {
    daily_date_key: today,
    daily_worked: sameDay ? Boolean(profile.daily_worked) : false,
    daily_ate: sameDay ? Boolean(profile.daily_ate) : false,
    daily_civic: sameDay ? Boolean(profile.daily_civic) : false,
    daily_claimed: sameDay ? Boolean(profile.daily_claimed) : false
  };
  if (flag) base[flag] = true;
  return base;
}

function createEventId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function updateProfileSettings(updates: {
  display_name?: string;
  avatar_id?: string;
  preferred_language?: LanguageCode;
  graphics_mode?: GraphicsMode;
  onboarding_completed?: boolean;
}) {
  const profile = await db.profile.get('local_guest');
  if (!profile) return;
  await db.profile.put({
    ...profile,
    ...updates,
    updated_at: new Date().toISOString()
  });
}

async function unlockAchievementIfNew(achievementId: string) {
  const existing = await db.achievements.get(achievementId);
  if (existing) return false;

  const now = new Date().toISOString();
  await db.achievements.put({ achievement_id: achievementId, unlocked_at: now });
  await db.syncQueue.put({
    event_id: createEventId(),
    event_type: 'ACHIEVEMENT_UNLOCKED',
    payload: { achievement_id: achievementId },
    status: 'pending',
    created_at: now
  });
  return true;
}

export async function recordQuizCompletion(params: {
  category: string;
  correctCount: number;
  totalCount: number;
}) {
  const { category, correctCount, totalCount } = params;
  const percent = Math.round((correctCount / Math.max(totalCount, 1)) * 100);
  const xpEarned = correctCount * 15 + (percent >= 80 ? 25 : 0);
  let nairaEarned = correctCount * 2000 + (percent >= 80 ? 4000 : 0);
  let eventBonusTitle: string | null = null;
  const now = new Date().toISOString();
  const progressId = `quiz_category:${category}`;

  await db.transaction('rw', [db.profile, db.progress, db.achievements, db.syncQueue], async () => {
    const profile = await db.profile.get('local_guest');
    if (profile) {
      let bonusXp = 0;
      const completedEvents = [...(profile.completed_event_ids ?? [])];
      const matchingEvent = IBADAN_LIVE_EVENTS.find(
        (e) =>
          e.actionType === 'academy' &&
          e.category === category &&
          !completedEvents.includes(e.id)
      );
      if (matchingEvent && percent >= 50) {
        nairaEarned += matchingEvent.rewardNaira;
        bonusXp += matchingEvent.rewardXp;
        completedEvents.push(matchingEvent.id);
        eventBonusTitle = matchingEvent.translations[profile.preferred_language].title;
      }

      const nextXp = profile.civic_xp + xpEarned + bonusXp;
      await db.profile.put({
        ...profile,
        civic_xp: nextXp,
        civic_level: computeCivicLevel(nextXp),
        naira: profile.naira + nairaEarned,
        completed_event_ids: completedEvents,
        ...withDailyFlag(profile, 'daily_civic'),
        updated_at: now
      });
    }

    const existing = await db.progress.get(progressId);
    const updatedProgress: ProgressRecord = {
      id: progressId,
      entity_type: 'quiz_category',
      entity_id: category,
      status: 'completed',
      best_score: Math.max(existing?.best_score ?? 0, percent),
      attempts: (existing?.attempts ?? 0) + 1,
      completed_at: now
    };
    await db.progress.put(updatedProgress);

    await db.syncQueue.put({
      event_id: createEventId(),
      event_type: 'QUIZ_COMPLETED',
      payload: { category, correctCount, totalCount, percent, xpEarned, nairaEarned },
      status: 'pending',
      created_at: now
    });

    await unlockAchievementIfNew('first_quiz');
    if (percent >= 80) {
      await unlockAchievementIfNew('sharp_scholar');
    }
  });

  return { xpEarned, nairaEarned, percent, eventBonusTitle };
}

export async function recordMissionCompletion(params: {
  missionId: string;
  correctSteps: number;
  totalSteps: number;
  xpReward: number;
}) {
  const { missionId, correctSteps, totalSteps, xpReward } = params;
  const percent = Math.round((correctSteps / Math.max(totalSteps, 1)) * 100);
  const now = new Date().toISOString();
  const progressId = `mission:${missionId}`;

  let awardedXp = xpReward;
  let nairaEarned = 15000;
  let eventBonusTitle: string | null = null;

  await db.transaction('rw', [db.profile, db.progress, db.achievements, db.syncQueue], async () => {
    const existing = await db.progress.get(progressId);
    if (existing?.status === 'completed') {
      awardedXp = Math.round(xpReward * 0.25);
      nairaEarned = 5000;
    }

    const profile = await db.profile.get('local_guest');
    if (profile) {
      const completedEvents = [...(profile.completed_event_ids ?? [])];
      const liveEvt = IBADAN_LIVE_EVENTS.find(
        (e) => e.actionType === 'election_sim' && !completedEvents.includes(e.id)
      );
      if (liveEvt) {
        nairaEarned += liveEvt.rewardNaira;
        awardedXp += liveEvt.rewardXp;
        completedEvents.push(liveEvt.id);
        eventBonusTitle = liveEvt.translations[profile.preferred_language].title;
      }

      const nextXp = profile.civic_xp + awardedXp;
      await db.profile.put({
        ...profile,
        civic_xp: nextXp,
        civic_level: computeCivicLevel(nextXp),
        naira: profile.naira + nairaEarned,
        completed_event_ids: completedEvents,
        ...withDailyFlag(profile, 'daily_civic'),
        updated_at: now
      });
    }

    await db.progress.put({
      id: progressId,
      entity_type: 'mission',
      entity_id: missionId,
      status: 'completed',
      best_score: Math.max(existing?.best_score ?? 0, percent),
      attempts: (existing?.attempts ?? 0) + 1,
      completed_at: now
    });

    await db.syncQueue.put({
      event_id: createEventId(),
      event_type: 'MISSION_COMPLETED',
      payload: { missionId, correctSteps, totalSteps, percent, xpEarned: awardedXp, nairaEarned },
      status: 'pending',
      created_at: now
    });

    await unlockAchievementIfNew('election_ready');
  });

  return { xpEarned: awardedXp, nairaEarned, percent, eventBonusTitle };
}

/** Perform an Ibadan work shift to earn Naira & XP */
export async function performWorkShift(jobId: string): Promise<{
  ok: boolean;
  reason?: string;
  nairaEarned?: number;
  xpEarned?: number;
}> {
  const job = IBADAN_JOBS.find((j) => j.id === jobId);
  const profile = await db.profile.get('local_guest');
  if (!job || !profile) return { ok: false, reason: 'Job unavailable' };

  if (profile.civic_level < job.minLevel) {
    return { ok: false, reason: `Requires Civic Level ${job.minLevel}` };
  }
  if (profile.energy < job.energyCost) {
    return { ok: false, reason: 'Too tired! Go Home to sleep or eat at Bodija Buka.' };
  }
  if (profile.hunger < job.hungerCost) {
    return { ok: false, reason: 'Too hungry! Buy food at Iya Basira Amala Buka first.' };
  }

  const activeCar = getCarById(profile.active_car_id);
  const synergyMultiplier = hasPeakHealthSynergy(profile) ? 1.25 : 1.0;
  let totalPay = Math.round((job.payNaira + activeCar.jobBonusNaira) * synergyMultiplier);
  let totalXp = Math.round(job.xpReward * synergyMultiplier);
  const completedEvents = [...(profile.completed_event_ids ?? [])];
  const workEvent = IBADAN_LIVE_EVENTS.find(
    (e) => e.actionType === 'work' && !completedEvents.includes(e.id)
  );
  if (workEvent) {
    totalPay += workEvent.rewardNaira;
    totalXp += workEvent.rewardXp;
    completedEvents.push(workEvent.id);
  }

  const nextTime = nextTimeSlot(profile.time_slot, profile.day_number);
  const nextXp = profile.civic_xp + totalXp;

  await db.profile.put({
    ...profile,
    naira: profile.naira + totalPay,
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    energy: Math.max(0, profile.energy - job.energyCost),
    hunger: Math.max(0, profile.hunger - job.hungerCost),
    time_slot: nextTime.time_slot,
    day_number: nextTime.day_number,
    completed_event_ids: completedEvents,
    ...withDailyFlag(profile, 'daily_worked'),
    updated_at: new Date().toISOString()
  });

  return { ok: true, nairaEarned: totalPay, xpEarned: totalXp };
}

/** Buy & eat Ibadan food to refill Hunger & Energy */
export async function buyAndEatFood(foodId: string): Promise<{ ok: boolean; reason?: string }> {
  const food = IBADAN_FOODS.find((f) => f.id === foodId);
  const profile = await db.profile.get('local_guest');
  if (!food || !profile) return { ok: false, reason: 'Item not found' };
  if (profile.naira < food.price) {
    return { ok: false, reason: 'Not enough ₦! Complete a work shift or civic mission.' };
  }

  await db.profile.put({
    ...profile,
    naira: profile.naira - food.price,
    hunger: Math.min(100, profile.hunger + food.hungerRestore),
    energy: Math.min(100, profile.energy + food.energyRestore),
    ...withDailyFlag(profile, 'daily_ate'),
    updated_at: new Date().toISOString()
  });

  return { ok: true };
}

/** Sleep/rest at home: restores energy, pays +5% Bank Vault interest & Ibadan Business passive income! */
export async function sleepAtHome(): Promise<{
  ok: boolean;
  rentOverdue: boolean;
  passiveIncome: number;
}> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, rentOverdue: false, passiveIncome: 0 };

  const home = getHomeById(profile.home_id);
  const rentOverdue = profile.is_renting && profile.day_number >= profile.rent_due_day;
  const ownedBiz = profile.owned_businesses ?? [];
  const bizIncome = IBADAN_BUSINESSES.filter((b) => ownedBiz.includes(b.id)).reduce(
    (sum, b) => sum + b.passiveIncome,
    0
  );
  const bizXp = IBADAN_BUSINESSES.filter((b) => ownedBiz.includes(b.id)).reduce(
    (sum, b) => sum + b.xpBonus,
    0
  );
  const nextXp = profile.civic_xp + bizXp;

  await db.profile.put({
    ...profile,
    naira: profile.naira + bizIncome,
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    energy: Math.max(profile.energy, home.energyRestore),
    hunger: Math.max(15, profile.hunger - 8),
    bank_savings: Math.round((profile.bank_savings ?? 0) * 1.05),
    updated_at: new Date().toISOString()
  });

  return { ok: true, rentOverdue, passiveIncome: bizIncome };
}

/** Buy an Ibadan Side-Business for automatic passive income */
export async function buyIbadanBusiness(businessId: string): Promise<{ ok: boolean; reason?: string }> {
  const biz = IBADAN_BUSINESSES.find((b) => b.id === businessId);
  const profile = await db.profile.get('local_guest');
  if (!biz || !profile) return { ok: false, reason: 'Business not found' };
  const owned = profile.owned_businesses ?? [];
  if (owned.includes(businessId)) return { ok: false, reason: 'You already own this business!' };
  if (profile.naira < biz.price) return { ok: false, reason: 'Not enough ₦ in wallet yet!' };

  const nextXp = profile.civic_xp + 40;
  await db.profile.put({
    ...profile,
    naira: profile.naira - biz.price,
    owned_businesses: [...owned, businessId],
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Pay rent for rented Ibadan apartment */
export async function payHomeRent(): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  const home = getHomeById(profile.home_id);
  if (!profile.is_renting || home.rentPerCycle <= 0) {
    return { ok: false, reason: 'You already own your home!' };
  }
  if (profile.naira < home.rentPerCycle) {
    return { ok: false, reason: 'Not enough ₦ for rent yet! Work a shift or complete a mission.' };
  }

  await db.profile.put({
    ...profile,
    naira: profile.naira - home.rentPerCycle,
    rent_due_day: Math.max(profile.day_number, profile.rent_due_day) + 3,
    updated_at: new Date().toISOString()
  });

  return { ok: true };
}

/** Buy a house in Ibadan (ends rent forever!) */
export async function buyHouse(homeId: string): Promise<{ ok: boolean; reason?: string }> {
  const targetHome = IBADAN_HOMES.find((h) => h.id === homeId);
  const profile = await db.profile.get('local_guest');
  if (!targetHome || !profile) return { ok: false, reason: 'House not found' };
  if (profile.home_id === homeId) return { ok: false, reason: 'Already your home!' };
  if (profile.naira < targetHome.price) {
    return { ok: false, reason: 'Not enough ₦ yet! Keep working & completing missions.' };
  }

  await db.transaction('rw', [db.profile, db.achievements, db.syncQueue], async () => {
    await db.profile.put({
      ...profile,
      naira: profile.naira - targetHome.price,
      home_id: targetHome.id,
      is_renting: targetHome.isRental,
      energy: 100,
      updated_at: new Date().toISOString()
    });
    if (!targetHome.isRental) {
      await unlockAchievementIfNew('ibadan_landlord');
    }
  });

  return { ok: true };
}

/** Buy or equip an Ibadan car */
export async function buyOrSelectCar(carId: string): Promise<{ ok: boolean; reason?: string }> {
  const car = IBADAN_CARS.find((c) => c.id === carId);
  const profile = await db.profile.get('local_guest');
  if (!car || !profile) return { ok: false, reason: 'Vehicle not found' };

  const owned = profile.owned_cars ?? ['car_foot'];
  if (owned.includes(carId)) {
    await db.profile.put({
      ...profile,
      active_car_id: carId,
      updated_at: new Date().toISOString()
    });
    return { ok: true };
  }

  if (profile.naira < car.price) {
    return { ok: false, reason: 'Not enough ₦ for this ride yet!' };
  }

  await db.profile.put({
    ...profile,
    naira: profile.naira - car.price,
    owned_cars: [...owned, carId],
    active_car_id: carId,
    updated_at: new Date().toISOString()
  });

  return { ok: true };
}

/** Apply real-life Ibadan scenario choice — can heal, reward, injure, or kill the player! */
export async function applyScenarioChoice(choice: ScenarioChoice): Promise<{
  died: boolean;
  deathReason?: string;
  nextHealth: number;
}> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { died: false, nextHealth: 100 };

  const lang = profile.preferred_language;
  const nextHealth = Math.max(0, Math.min(100, (profile.health ?? 100) + choice.healthDelta));
  const nextEnergy = Math.max(0, Math.min(100, profile.energy + choice.energyDelta));
  const nextHunger = Math.max(0, Math.min(100, profile.hunger + choice.hungerDelta));
  const nextNaira = Math.max(0, profile.naira + choice.nairaDelta);
  const nextXp = profile.civic_xp + Math.max(0, choice.xpDelta);
  const died = nextHealth <= 0;
  const deathReason =
    choice.translations[lang].deathReason ??
    'Health dropped to 0% during a dangerous Ibadan street encounter.';

  await db.profile.put({
    ...profile,
    health: nextHealth,
    energy: nextEnergy,
    hunger: nextHunger,
    naira: nextNaira,
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    is_dead: died,
    death_reason: died ? deathReason : undefined,
    death_count: died ? (profile.death_count ?? 0) + 1 : (profile.death_count ?? 0),
    updated_at: new Date().toISOString()
  });

  return { died, deathReason: died ? deathReason : undefined, nextHealth };
}

/** Visit UCH Ibadan Clinic while alive to restore Health */
export async function visitUchClinic(): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  if (profile.naira < UCH_CLINIC_COST) {
    return { ok: false, reason: `Requires ₦${UCH_CLINIC_COST.toLocaleString('en-NG')} for UCH checkup.` };
  }
  await db.profile.put({
    ...profile,
    naira: profile.naira - UCH_CLINIC_COST,
    health: 100,
    energy: Math.min(100, profile.energy + 20),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Pay ₦10,000 at UCH Ibadan to revive with 100% Health & keep all assets */
export async function payToRevive(): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  if (profile.naira < UCH_REVIVE_COST) {
    return { ok: false, reason: `You need ₦${UCH_REVIVE_COST.toLocaleString('en-NG')} for emergency UCH revival.` };
  }

  await db.profile.put({
    ...profile,
    naira: profile.naira - UCH_REVIVE_COST,
    health: 100,
    energy: 80,
    hunger: 80,
    is_dead: false,
    death_reason: undefined,
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Fallback if broke (< ₦10,000): Community Emergency Fund revives you with 50% Health and ₦0 wallet */
export async function emergencyCommunityRevive(): Promise<{ ok: boolean }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false };

  await db.profile.put({
    ...profile,
    naira: 0,
    health: 50,
    energy: 50,
    hunger: 50,
    is_dead: false,
    death_reason: undefined,
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Buy an item at Shoprite, FoodCo, Ventura Mall, Osuntokun, or First Health Synergy */
export async function buyMallOrWellnessItem(itemId: string): Promise<{
  ok: boolean;
  reason?: string;
  synergyActive?: boolean;
}> {
  const allItems = [...IBADAN_MALL_ITEMS, ...FIRST_HEALTH_ITEMS];
  const item = allItems.find((x) => x.id === itemId);
  const profile = await db.profile.get('local_guest');
  if (!item || !profile) return { ok: false, reason: 'Item not found' };
  if (profile.naira < item.price) {
    return { ok: false, reason: 'Not enough ₦ in wallet! Complete a shift or civic mission.' };
  }

  const nextHealth = Math.min(100, (profile.health ?? 100) + item.healthDelta);
  const nextEnergy = Math.min(100, profile.energy + item.energyDelta);
  const nextHunger = Math.min(100, profile.hunger + item.hungerDelta);
  const nextXp = profile.civic_xp + item.xpDelta;

  await db.profile.put({
    ...profile,
    naira: profile.naira - item.price,
    health: nextHealth,
    energy: nextEnergy,
    hunger: nextHunger,
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    updated_at: new Date().toISOString()
  });

  return {
    ok: true,
    synergyActive: hasPeakHealthSynergy({
      health: nextHealth,
      energy: nextEnergy,
      hunger: nextHunger
    })
  };
}

/** Work a Remote Ibadan Tech Shift right from your 3D Home Laptop Desk */
export async function workFromHomeLaptop(): Promise<{
  ok: boolean;
  reason?: string;
  nairaEarned?: number;
  xpEarned?: number;
}> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  if (!(profile.owned_furniture ?? []).includes('furn_laptop')) {
    return { ok: false, reason: 'Buy the Executive Desk & Tech Laptop first!' };
  }
  if (profile.energy < 20) return { ok: false, reason: 'Too tired! Sleep in bed first.' };
  if (profile.hunger < 15) return { ok: false, reason: 'Too hungry! Cook a meal first.' };

  const synergy = hasPeakHealthSynergy(profile) ? 1.25 : 1.0;
  const nairaEarned = Math.round(18000 * synergy);
  const xpEarned = Math.round(35 * synergy);
  const nextXp = profile.civic_xp + xpEarned;

  await db.profile.put({
    ...profile,
    naira: profile.naira + nairaEarned,
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    energy: Math.max(0, profile.energy - 20),
    hunger: Math.max(0, profile.hunger - 15),
    ...withDailyFlag(profile, 'daily_worked'),
    updated_at: new Date().toISOString()
  });

  return { ok: true, nairaEarned, xpEarned };
}

/** Take a refreshing shower in your Home Bathroom (+20 Health, +20 Energy) */
export async function takeHomeShower(): Promise<{ ok: boolean }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false };
  await db.profile.put({
    ...profile,
    health: Math.min(100, (profile.health ?? 100) + 20),
    energy: Math.min(100, profile.energy + 20),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Buy furniture/appliance that physically renders inside your 3D Home */
export async function buyHomeFurniture(furnitureId: string): Promise<{ ok: boolean; reason?: string }> {
  const item = IBADAN_FURNITURE.find((f) => f.id === furnitureId);
  const profile = await db.profile.get('local_guest');
  if (!item || !profile) return { ok: false, reason: 'Item not found' };

  const owned = profile.owned_furniture ?? [];
  if (owned.includes(furnitureId)) return { ok: false, reason: 'Already installed in your home!' };
  if (profile.naira < item.price) return { ok: false, reason: 'Not enough ₦ in wallet yet!' };

  const nextXp = profile.civic_xp + 25;
  await db.profile.put({
    ...profile,
    naira: profile.naira - item.price,
    owned_furniture: [...owned, furnitureId],
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Watch Ibadan Civic TV in your Living Room (+15 Energy, +15 Civic XP — doubled with Gaming Console!) */
export async function watchHomeTv(): Promise<{ ok: boolean }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false };
  const hasConsole = (profile.owned_furniture ?? []).includes('furn_console');
  const energyGain = hasConsole ? 30 : 15;
  const xpGain = hasConsole ? 30 : 15;
  const nextXp = profile.civic_xp + xpGain;
  await db.profile.put({
    ...profile,
    energy: Math.min(100, profile.energy + energyGain),
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Cook a quick meal in your Home Kitchen (₦1,000 -> +45 Hunger, +20 Energy) */
export async function cookHomeMeal(): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  if (profile.naira < 1000) {
    return { ok: false, reason: 'You need ₦1,000 for home cooking ingredients.' };
  }
  await db.profile.put({
    ...profile,
    naira: profile.naira - 1000,
    hunger: Math.min(100, profile.hunger + 45),
    energy: Math.min(100, profile.energy + 20),
    ...withDailyFlag(profile, 'daily_ate'),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Record Adamasingba Stadium Timed Civic Blitz Arena result (awards Naira, XP, and Arena Points) */
export async function recordArenaBlitzCompletion(params: {
  arenaScore: number;
  correctCount: number;
  totalCount: number;
}): Promise<{ nairaEarned: number; xpEarned: number }> {
  const profile = await db.profile.get('local_guest');
  const synergy = profile && hasPeakHealthSynergy(profile) ? 1.25 : 1.0;
  const nairaEarned = Math.round((params.correctCount * 2500 + Math.floor(params.arenaScore * 8)) * synergy);
  const xpEarned = Math.round((params.correctCount * 15 + 30) * synergy);

  if (profile) {
    const nextXp = profile.civic_xp + xpEarned;
    await db.profile.put({
      ...profile,
      naira: profile.naira + nairaEarned,
      civic_xp: nextXp,
      civic_level: computeCivicLevel(nextXp),
      competitive_points: (profile.competitive_points ?? 0) + params.arenaScore,
      ...withDailyFlag(profile, 'daily_civic'),
      updated_at: new Date().toISOString()
    });
  }

  return { nairaEarned, xpEarned };
}

/** Deposit cash from Wallet into Ibadan Savings Vault (protected from street scams + 5% rest interest) */
export async function depositToSavings(amount: number): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  const clean = Math.floor(amount);
  if (clean <= 0) return { ok: false, reason: 'Enter a valid amount.' };
  if (profile.naira < clean) return { ok: false, reason: 'Not enough cash in your Wallet.' };

  await db.profile.put({
    ...profile,
    naira: profile.naira - clean,
    bank_savings: (profile.bank_savings ?? 0) + clean,
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Withdraw savings back into your Wallet */
export async function withdrawFromSavings(amount: number): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  const clean = Math.floor(amount);
  if (clean <= 0) return { ok: false, reason: 'Enter a valid amount.' };
  if ((profile.bank_savings ?? 0) < clean) {
    return { ok: false, reason: 'Not enough funds in your Savings Vault.' };
  }

  await db.profile.put({
    ...profile,
    naira: profile.naira + clean,
    bank_savings: (profile.bank_savings ?? 0) - clean,
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Claim Daily Ibadan Bonus Chest (+₦25,000 + 100 XP) once at least 3 daily goals are done */
export async function claimDailyBonusChest(): Promise<{ ok: boolean; reason?: string }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, reason: 'No profile' };
  const daily = withDailyFlag(profile);
  if (daily.daily_claimed) return { ok: false, reason: 'Already claimed today! Come back tomorrow.' };

  const count =
    (daily.daily_worked ? 1 : 0) +
    (daily.daily_ate ? 1 : 0) +
    (daily.daily_civic ? 1 : 0) +
    (hasPeakHealthSynergy(profile) ? 1 : 0);

  if (count < 3) {
    return { ok: false, reason: `Complete at least 3 daily goals first (${count}/3 done).` };
  }

  const nextXp = profile.civic_xp + 100;
  await db.profile.put({
    ...profile,
    naira: profile.naira + 25000,
    civic_xp: nextXp,
    civic_level: computeCivicLevel(nextXp),
    ...withDailyFlag(profile, 'daily_claimed'),
    updated_at: new Date().toISOString()
  });
  return { ok: true };
}

/** Gentle natural time-of-day, passive needs, & Dynamic Health Synergy drain tick */
export async function applyNaturalLifeTick(params: {
  timeSlot: TimeSlot;
  incrementDay?: boolean;
  hungerDrain?: number;
  energyDrain?: number;
}) {
  const profile = await db.profile.get('local_guest');
  if (!profile || profile.is_dead) return;

  const nextHunger = Math.max(0, profile.hunger - (params.hungerDrain ?? 0));
  const nextEnergy = Math.max(0, profile.energy - (params.energyDrain ?? 0));
  // Dynamic Health Synergy: starving or exhausted slowly drains Health
  const lowNeedsDrain = nextHunger < 20 || nextEnergy < 15 ? 4 : 0;
  const nextHealth = Math.max(0, (profile.health ?? 100) - lowNeedsDrain);
  const died = nextHealth <= 0;

  await db.profile.put({
    ...profile,
    time_slot: params.timeSlot,
    day_number: params.incrementDay ? profile.day_number + 1 : profile.day_number,
    hunger: nextHunger,
    energy: nextEnergy,
    health: nextHealth,
    is_dead: died,
    death_reason: died
      ? 'Severe exhaustion and starvation — neglected Food & Rest.'
      : profile.death_reason,
    death_count: died ? (profile.death_count ?? 0) + 1 : (profile.death_count ?? 0),
    updated_at: new Date().toISOString()
  });
}

export async function resetLocalProgress() {
  const now = new Date().toISOString();
  await db.transaction('rw', [db.profile, db.progress, db.achievements, db.syncQueue], async () => {
    const profile = await db.profile.get('local_guest');
    if (profile) {
      await db.profile.put({
        ...profile,
        civic_xp: 0,
        civic_level: 1,
        naira: 25000,
        health: 100,
        energy: 100,
        hunger: 90,
        is_dead: false,
        death_reason: undefined,
        death_count: 0,
        day_number: 1,
        time_slot: 'morning',
        home_id: 'home_mokola_rent',
        is_renting: true,
        rent_due_day: 3,
        owned_cars: ['car_foot'],
        active_car_id: 'car_foot',
        completed_event_ids: [],
        updated_at: now
      });
    }
    await db.progress.clear();
    await db.achievements.clear();
    await db.syncQueue.clear();
  });
}
