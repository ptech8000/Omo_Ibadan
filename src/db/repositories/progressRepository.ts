import { db, computeCivicLevel } from '../dexie';
import type {
  AchievementDefinition,
  GraphicsMode,
  LanguageCode,
  ProgressRecord
} from '../../types/domain';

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
        title: 'Sharp Scholar',
        description: 'Score 80% or higher on any Voter Academy quiz.'
      },
      pcm: {
        title: 'Sharp Scholar',
        description: 'Get 80% or more for any Voter Academy quiz.'
      }
    }
  },
  {
    id: 'election_ready',
    icon: 'vote',
    translations: {
      en: {
        title: 'Election Day Ready',
        description: 'Complete the fictional Election Day Simulator mission.'
      },
      pcm: {
        title: 'Election Day Ready',
        description: 'Finish di practice Election Day Simulator mission.'
      }
    }
  },
  {
    id: 'fact_guardian',
    icon: 'shield',
    translations: {
      en: {
        title: 'Fact Guardian',
        description: 'Complete a quiz in the Spotting Misinformation category.'
      },
      pcm: {
        title: 'Fact Guardian',
        description: 'Finish one quiz for Spotting Misinformation category.'
      }
    }
  }
];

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
  const now = new Date().toISOString();
  const progressId = `quiz_category:${category}`;

  await db.transaction('rw', [db.profile, db.progress, db.achievements, db.syncQueue], async () => {
    const profile = await db.profile.get('local_guest');
    if (profile) {
      const nextXp = profile.civic_xp + xpEarned;
      await db.profile.put({
        ...profile,
        civic_xp: nextXp,
        civic_level: computeCivicLevel(nextXp),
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
      payload: { category, correctCount, totalCount, percent, xpEarned },
      status: 'pending',
      created_at: now
    });

    await unlockAchievementIfNew('first_quiz');
    if (percent >= 80) {
      await unlockAchievementIfNew('sharp_scholar');
    }
    if (category === 'misinformation') {
      await unlockAchievementIfNew('fact_guardian');
    }
  });

  return { xpEarned, percent };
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

  await db.transaction('rw', [db.profile, db.progress, db.achievements, db.syncQueue], async () => {
    const existing = await db.progress.get(progressId);
    // Replay gives smaller practice XP so learners aren't farming infinite XP
    if (existing?.status === 'completed') {
      awardedXp = Math.round(xpReward * 0.25);
    }

    const profile = await db.profile.get('local_guest');
    if (profile) {
      const nextXp = profile.civic_xp + awardedXp;
      await db.profile.put({
        ...profile,
        civic_xp: nextXp,
        civic_level: computeCivicLevel(nextXp),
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
      payload: { missionId, correctSteps, totalSteps, percent, xpEarned: awardedXp },
      status: 'pending',
      created_at: now
    });

    await unlockAchievementIfNew('election_ready');
  });

  return { xpEarned: awardedXp, percent };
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
        updated_at: now
      });
    }
    await db.progress.clear();
    await db.achievements.clear();
    await db.syncQueue.clear();
  });
}
