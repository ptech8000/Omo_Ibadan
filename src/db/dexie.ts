import Dexie, { type Table } from 'dexie';
import type {
  ContentPack,
  LocalProfile,
  MissionRecord,
  ProgressRecord,
  QuestionRecord,
  SourceRecord,
  SyncEvent,
  UnlockedAchievement
} from '../types/domain';
import corePackRaw from '../data/packs/core_pack_v1.json';

export class NigeriaDecidesDB extends Dexie {
  profile!: Table<LocalProfile, string>;
  contentPacks!: Table<ContentPack, string>;
  sources!: Table<SourceRecord, string>;
  questions!: Table<QuestionRecord, string>;
  missions!: Table<MissionRecord, string>;
  progress!: Table<ProgressRecord, string>;
  achievements!: Table<UnlockedAchievement, string>;
  syncQueue!: Table<SyncEvent, string>;

  constructor() {
    super('NigeriaDecidesDB');
    this.version(1).stores({
      profile: 'id',
      contentPacks: 'id, module, version',
      sources: 'id, review_due_at',
      questions: 'id, pack_id, category, difficulty',
      missions: 'id, pack_id, module, required_level',
      progress: 'id, [entity_type+entity_id], status',
      achievements: 'achievement_id, unlocked_at',
      syncQueue: 'event_id, status, created_at'
    });
  }
}

export const db = new NigeriaDecidesDB();

export const CIVIC_LEVELS = [
  { level: 1 as const, minXp: 0, en: 'Civic Beginner', pcm: 'Civic Beginner' },
  { level: 2 as const, minXp: 150, en: 'Informed Citizen', pcm: 'Citizen Wey Sabi' },
  { level: 3 as const, minXp: 350, en: 'Critical Thinker', pcm: 'Sharp Thinker' },
  { level: 4 as const, minXp: 600, en: 'Civic Advocate', pcm: 'Civic Champion' },
  { level: 5 as const, minXp: 900, en: 'Democracy Champion', pcm: 'Democracy Oga' }
];

export function computeCivicLevel(xp: number): 1 | 2 | 3 | 4 | 5 {
  let current: 1 | 2 | 3 | 4 | 5 = 1;
  for (const tier of CIVIC_LEVELS) {
    if (xp >= tier.minXp) {
      current = tier.level;
    }
  }
  return current;
}

export async function initializeOfflineData(): Promise<LocalProfile> {
  const existingProfile = await db.profile.get('local_guest');
  const now = new Date().toISOString();

  const defaultLifeFields = {
    avatar_id: 'avatar_ada',
    naira: 25000,
    bank_savings: 0,
    health: 100,
    energy: 100,
    hunger: 90,
    is_dead: false,
    death_reason: undefined as string | undefined,
    death_count: 0,
    day_number: 1,
    time_slot: 'morning' as const,
    home_id: 'home_mokola_rent',
    is_renting: true,
    rent_due_day: 3,
    owned_cars: ['car_foot'],
    active_car_id: 'car_foot',
    owned_furniture: [] as string[],
    owned_businesses: [] as string[],
    completed_event_ids: [] as string[]
  };

  const profile: LocalProfile = existingProfile
    ? {
        ...defaultLifeFields,
        ...existingProfile,
        avatar_id: existingProfile.avatar_id || 'avatar_ada',
        owned_cars: existingProfile.owned_cars?.length ? existingProfile.owned_cars : ['car_foot'],
        owned_furniture: existingProfile.owned_furniture ?? [],
        owned_businesses: existingProfile.owned_businesses ?? [],
        completed_event_ids: existingProfile.completed_event_ids ?? []
      }
    : {
        id: 'local_guest',
        display_name: 'Civic Learner',
        preferred_language: 'en',
        graphics_mode: 'auto',
        onboarding_completed: false,
        civic_xp: 0,
        civic_level: 1,
        competitive_points: 0,
        ...defaultLifeFields,
        created_at: now,
        updated_at: now
      };

  if (!existingProfile || existingProfile.naira === undefined || existingProfile.health === undefined) {
    await db.profile.put(profile);
  }

  const packData = corePackRaw as unknown as {
    pack: ContentPack;
    sources: SourceRecord[];
    questions: Omit<QuestionRecord, 'pack_id'>[];
    missions: Omit<MissionRecord, 'pack_id'>[];
  };

  const installedPack = await db.contentPacks.get(packData.pack.id);
  if (!installedPack || installedPack.version < packData.pack.version) {
    await db.transaction(
      'rw',
      [db.contentPacks, db.sources, db.questions, db.missions],
      async () => {
        await db.contentPacks.put(packData.pack);
        await db.sources.bulkPut(packData.sources);
        await db.questions.bulkPut(
          packData.questions.map((q) => ({ ...q, pack_id: packData.pack.id }))
        );
        await db.missions.bulkPut(
          packData.missions.map((m) => ({ ...m, pack_id: packData.pack.id }))
        );
      }
    );
  }

  return profile;
}
