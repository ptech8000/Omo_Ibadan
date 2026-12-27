import type { AppScreen, LanguageCode } from '../../types/domain';

export type IbadanLandmarkType =
  | 'cocoa_house'
  | 'mapo_hall'
  | 'ui_gate'
  | 'bodija_market'
  | 'polling_unit'
  | 'bowers_tower'
  | 'agodi_gardens'
  | 'adamasingba_stadium';

export interface TownBuilding {
  id: string;
  landmarkType: IbadanLandmarkType;
  position: [number, number, number];
  walkPoint: [number, number];
  color: string;
  roofColor: string;
  unlocked: boolean;
  targetScreen?: AppScreen;
  academyCategory?: 'democracy' | 'electoral_process' | 'misinformation' | 'governance';
  phaseBadge?: 'phase2' | 'phase4';
  translations: Record<
    LanguageCode,
    { name: string; area: string; subtitle: string; cta: string }
  >;
}

export const TOWN_BUILDINGS: TownBuilding[] = [
  {
    id: 'bldg_ui_gate',
    landmarkType: 'ui_gate',
    position: [-10.5, 0, -9.5],
    walkPoint: [-8.2, -7.0],
    color: '#10b981',
    roofColor: '#7c2d12',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'democracy',
    translations: {
      en: {
        name: 'UI Gate & Trenchard',
        area: 'University of Ibadan',
        subtitle: 'Voter Academy — Democracy & Rights',
        cta: 'Enter UI Academy'
      },
      pcm: {
        name: 'UI Gate & Trenchard',
        area: 'University of Ibadan',
        subtitle: 'Voter Academy — Democracy & Your Rights',
        cta: 'Enter UI Academy'
      }
    }
  },
  {
    id: 'bldg_polling',
    landmarkType: 'polling_unit',
    position: [10.0, 0, -8.5],
    walkPoint: [7.6, -6.2],
    color: '#f59e0b',
    roofColor: '#065f46',
    unlocked: true,
    targetScreen: 'election_sim',
    translations: {
      en: {
        name: 'Challenge Polling Unit 04',
        area: 'Challenge / Ring Road',
        subtitle: 'Fictional Election Day Simulator (6 Steps)',
        cta: 'Start Election Sim'
      },
      pcm: {
        name: 'Challenge Polling Unit 04',
        area: 'Challenge / Ring Road',
        subtitle: 'Practice Election Day Walkthrough (6 Steps)',
        cta: 'Start Election Practice'
      }
    }
  },
  {
    id: 'bldg_cocoa_house',
    landmarkType: 'cocoa_house',
    position: [-11.5, 0, 2.0],
    walkPoint: [-8.5, 2.0],
    color: '#d97706',
    roofColor: '#92400e',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'misinformation',
    translations: {
      en: {
        name: 'Cocoa House',
        area: 'Dugbe Central',
        subtitle: 'Media Hub — Spotting Fake News & Misinformation',
        cta: 'Enter Fact-Check Lab'
      },
      pcm: {
        name: 'Cocoa House',
        area: 'Dugbe Central',
        subtitle: 'Media Hub — Catch WhatsApp Fake News',
        cta: 'Enter Fact-Check Lab'
      }
    }
  },
  {
    id: 'bldg_mapo_hall',
    landmarkType: 'mapo_hall',
    position: [0, 0, -12.5],
    walkPoint: [0, -9.2],
    color: '#f8fafc',
    roofColor: '#9a3412',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'governance',
    translations: {
      en: {
        name: 'Mapo Hall',
        area: 'Oja Oba Hill',
        subtitle: 'Governance, Public Budgets & Accountability',
        cta: 'Enter Mapo Hall'
      },
      pcm: {
        name: 'Mapo Hall',
        area: 'Oja Oba Hill',
        subtitle: 'Government Work, Public Money & Accountability',
        cta: 'Enter Mapo Hall'
      }
    }
  },
  {
    id: 'bldg_bodija_market',
    landmarkType: 'bodija_market',
    position: [11.2, 0, 2.4],
    walkPoint: [8.2, 2.4],
    color: '#ef4444',
    roofColor: '#b45309',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'electoral_process',
    translations: {
      en: {
        name: 'Bodija Market',
        area: 'Bodija',
        subtitle: 'Community Square — Electoral Process & PVC Facts',
        cta: 'Visit Bodija Market'
      },
      pcm: {
        name: 'Bodija Market',
        area: 'Bodija',
        subtitle: 'Market Street — PVC & Voting Process',
        cta: 'Enter Bodija Market'
      }
    }
  },
  {
    id: 'bldg_bowers_tower',
    landmarkType: 'bowers_tower',
    position: [-9.5, 0, 11.0],
    walkPoint: [-7.0, 8.6],
    color: '#e2e8f0',
    roofColor: '#7c2d12',
    unlocked: true,
    targetScreen: 'help',
    translations: {
      en: {
        name: "Bower's Tower",
        area: 'Oke Are Hill',
        subtitle: 'City Lookout — Verified Official Civic Sources',
        cta: 'View Official Sources'
      },
      pcm: {
        name: "Bower's Tower",
        area: 'Oke Are Hill',
        subtitle: 'Oke Are Lookout — Official Civic Links',
        cta: 'See Official Links'
      }
    }
  },
  {
    id: 'bldg_agodi_gardens',
    landmarkType: 'agodi_gardens',
    position: [0, 0, 11.5],
    walkPoint: [0, 8.5],
    color: '#22c55e',
    roofColor: '#15803d',
    unlocked: true,
    targetScreen: 'profile',
    translations: {
      en: {
        name: 'Agodi Gardens',
        area: 'Parliament Road',
        subtitle: 'Civic Park — Your Avatar, Badges & Progress',
        cta: 'Open Civic Profile'
      },
      pcm: {
        name: 'Agodi Gardens',
        area: 'Parliament Road',
        subtitle: 'Chill Park — Your Avatar, Badges & Progress',
        cta: 'Open Your Profile'
      }
    }
  },
  {
    id: 'bldg_adamasingba',
    landmarkType: 'adamasingba_stadium',
    position: [10.0, 0, 11.0],
    walkPoint: [7.4, 8.5],
    color: '#f43f5e',
    roofColor: '#881337',
    unlocked: false,
    phaseBadge: 'phase4',
    translations: {
      en: {
        name: 'Adamasingba Stadium',
        area: 'Lekan Salami Arena',
        subtitle: 'Multiplayer Civic Quiz Tournaments',
        cta: 'Phase 4'
      },
      pcm: {
        name: 'Adamasingba Stadium',
        area: 'Lekan Salami Arena',
        subtitle: 'Multiplayer Civic Quiz Competition',
        cta: 'Phase 4'
      }
    }
  }
];
