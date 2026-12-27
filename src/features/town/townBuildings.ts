import type { AppScreen, LanguageCode } from '../../types/domain';

export interface TownBuilding {
  id: string;
  position: [number, number, number];
  color: string;
  roofColor: string;
  unlocked: boolean;
  targetScreen?: AppScreen;
  phaseBadge?: 'phase2' | 'phase4';
  translations: Record<LanguageCode, { name: string; subtitle: string; cta: string }>;
}

export const TOWN_BUILDINGS: TownBuilding[] = [
  {
    id: 'bldg_academy',
    position: [-3.4, 0, -2.2],
    color: '#10b981',
    roofColor: '#065f46',
    unlocked: true,
    targetScreen: 'academy',
    translations: {
      en: {
        name: 'Learning Centre',
        subtitle: 'Voter Academy Quizzes & Sources',
        cta: 'Enter Academy'
      },
      pcm: {
        name: 'Learning Centre',
        subtitle: 'Voter Academy Quiz & Official Info',
        cta: 'Enter Academy'
      }
    }
  },
  {
    id: 'bldg_polling',
    position: [3.4, 0, -2.0],
    color: '#f59e0b',
    roofColor: '#92400e',
    unlocked: true,
    targetScreen: 'election_sim',
    translations: {
      en: {
        name: 'Polling Unit 04',
        subtitle: 'Fictional Election Day Simulator',
        cta: 'Start Mission'
      },
      pcm: {
        name: 'Polling Unit 04',
        subtitle: 'Practice Election Day Simulator',
        cta: 'Start Mission'
      }
    }
  },
  {
    id: 'bldg_media',
    position: [-3.6, 0, 2.5],
    color: '#38bdf8',
    roofColor: '#075985',
    unlocked: false,
    phaseBadge: 'phase2',
    translations: {
      en: {
        name: 'Media Centre',
        subtitle: 'Misinformation Investigation Lab',
        cta: 'Phase 2'
      },
      pcm: {
        name: 'Media Centre',
        subtitle: 'Fake News Investigation Lab',
        cta: 'Phase 2'
      }
    }
  },
  {
    id: 'bldg_townhall',
    position: [0, 0, -4.4],
    color: '#a78bfa',
    roofColor: '#4c1d95',
    unlocked: false,
    phaseBadge: 'phase2',
    translations: {
      en: {
        name: 'Unity Town Hall',
        subtitle: 'Governance & Budget Simulator',
        cta: 'Phase 2'
      },
      pcm: {
        name: 'Unity Town Hall',
        subtitle: 'Governance & Budget Practice',
        cta: 'Phase 2'
      }
    }
  },
  {
    id: 'bldg_arena',
    position: [3.6, 0, 2.5],
    color: '#f43f5e',
    roofColor: '#881337',
    unlocked: false,
    phaseBadge: 'phase4',
    translations: {
      en: {
        name: 'Civic Arena',
        subtitle: 'Multiplayer Quiz Tournaments',
        cta: 'Phase 4'
      },
      pcm: {
        name: 'Civic Arena',
        subtitle: 'Multiplayer Quiz Competition',
        cta: 'Phase 4'
      }
    }
  }
];
