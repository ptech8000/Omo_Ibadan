import { db, computeCivicLevel } from '../dexie';
import type {
  AchievementDefinition,
  GraphicsMode,
  LanguageCode,
  ProgressRecord,
  TimeSlot
} from '../../types/domain';
import {
  getCarById,
  getHomeById,
  IBADAN_CARS,
  IBADAN_FOODS,
  IBADAN_HOMES,
  IBADAN_JOBS,
  IBADAN_LIVE_EVENTS
} from '../../data/ibadanLife';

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
  let totalPay = job.payNaira + activeCar.jobBonusNaira;
  let totalXp = job.xpReward;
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
    updated_at: new Date().toISOString()
  });

  return { ok: true };
}

/** Sleep at home: wake up next morning with restored energy */
export async function sleepAtHome(): Promise<{ ok: boolean; rentOverdue: boolean }> {
  const profile = await db.profile.get('local_guest');
  if (!profile) return { ok: false, rentOverdue: false };

  const home = getHomeById(profile.home_id);
  const nextDay = profile.day_number + 1;
  const rentOverdue = profile.is_renting && nextDay >= profile.rent_due_day;

  await db.profile.put({
    ...profile,
    day_number: nextDay,
    time_slot: 'morning',
    energy: Math.max(profile.energy, home.energyRestore),
    hunger: Math.max(15, profile.hunger - 12),
    updated_at: new Date().toISOString()
  });

  return { ok: true, rentOverdue };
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
        energy: 100,
        hunger: 90,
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
