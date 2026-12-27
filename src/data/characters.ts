import type { AppScreen, LanguageCode } from '../types/domain';

export type HeadgearStyle = 'afro' | 'cap' | 'gele' | 'hijab' | 'fade';

export interface CharacterAppearance {
  skinColor: string;
  outfitColor: string;
  accentColor: string;
  pantsColor: string;
  hairColor: string;
  headgear: HeadgearStyle;
}

export interface PlayableAvatar {
  id: string;
  name: string;
  vibe: Record<LanguageCode, string>;
  appearance: CharacterAppearance;
}

export interface TownNPC {
  id: string;
  name: string;
  position: [number, number, number];
  rotationY: number;
  appearance: CharacterAppearance;
  actionScreen?: AppScreen;
  translations: Record<
    LanguageCode,
    {
      role: string;
      greeting: string;
      civicTip: string;
      cta?: string;
    }
  >;
}

export const PLAYABLE_AVATARS: PlayableAvatar[] = [
  {
    id: 'avatar_ada',
    name: 'Ada',
    vibe: {
      en: 'Campus Creator • Ankara Chic',
      pcm: 'Campus Creator • Ankara Vibes'
    },
    appearance: {
      skinColor: '#7c4a2d',
      outfitColor: '#f59e0b',
      accentColor: '#059669',
      pantsColor: '#1e293b',
      hairColor: '#171717',
      headgear: 'afro'
    }
  },
  {
    id: 'avatar_tunde',
    name: 'Tunde',
    vibe: {
      en: 'Lagos Hustler • Street Smart',
      pcm: 'Lagos Guy • Street Smart'
    },
    appearance: {
      skinColor: '#633721',
      outfitColor: '#10b981',
      accentColor: '#ffffff',
      pantsColor: '#0f172a',
      hairColor: '#171717',
      headgear: 'cap'
    }
  },
  {
    id: 'avatar_amina',
    name: 'Amina',
    vibe: {
      en: 'Youth Advocate • Calm & Sharp',
      pcm: 'Youth Advocate • Calm & Sharp'
    },
    appearance: {
      skinColor: '#8d5534',
      outfitColor: '#8b5cf6',
      accentColor: '#fde047',
      pantsColor: '#312e81',
      hairColor: '#1f2937',
      headgear: 'hijab'
    }
  },
  {
    id: 'avatar_chidi',
    name: 'Chidi',
    vibe: {
      en: 'Tech Builder • First-Time Voter',
      pcm: 'Tech Bro • First-Time Voter'
    },
    appearance: {
      skinColor: '#5c331c',
      outfitColor: '#0ea5e9',
      accentColor: '#f59e0b',
      pantsColor: '#1e293b',
      hairColor: '#171717',
      headgear: 'fade'
    }
  }
];

export const TOWN_NPCS: TownNPC[] = [
  {
    id: 'npc_mama_ngozi',
    name: 'Mama Ngozi',
    position: [-1.1, 0, 1.35],
    rotationY: 0.4,
    appearance: {
      skinColor: '#6f4026',
      outfitColor: '#e11d48',
      accentColor: '#fbbf24',
      pantsColor: '#881337',
      hairColor: '#171717',
      headgear: 'gele'
    },
    translations: {
      en: {
        role: 'Community Elder • Unity Square',
        greeting: 'Welcome my pikin! Unity Town is alive today. Walk around and meet everybody!',
        civicTip:
          'Never sell your vote for quick cash—good roads, light, and schools last much longer than one-day money.'
      },
      pcm: {
        role: 'Community Mama • Unity Square',
        greeting: 'Welcome my pikin! Unity Town sweet today. Waka round greet everybody!',
        civicTip:
          'No ever sell your vote for small cash o—better road, light, and hospital last pass one-day money.'
      }
    }
  },
  {
    id: 'npc_teacher_bello',
    name: 'Teacher Bello',
    position: [-2.2, 0, -1.1],
    rotationY: 0.7,
    actionScreen: 'academy',
    appearance: {
      skinColor: '#7a492c',
      outfitColor: '#059669',
      accentColor: '#fef3c7',
      pantsColor: '#064e3b',
      hairColor: '#171717',
      headgear: 'cap'
    },
    translations: {
      en: {
        role: 'Civic Educator • Learning Centre',
        greeting: 'Ready to sharpen your civic instincts? Step inside the Learning Centre!',
        civicTip:
          'Knowing which tier of government handles roads, schools, or policing helps you ask the right leaders.',
        cta: 'Enter Voter Academy'
      },
      pcm: {
        role: 'Civic Teacher • Learning Centre',
        greeting: 'You ready to sharpen your civic sense? Enter Learning Centre make we run am!',
        civicTip:
          'When you sabi which tier of government get work for road, school, or hospital, nobody fit whine you.',
        cta: 'Enter Voter Academy'
      }
    }
  },
  {
    id: 'npc_officer_kemi',
    name: 'Officer Kemi',
    position: [2.2, 0, -1.0],
    rotationY: -0.7,
    actionScreen: 'election_sim',
    appearance: {
      skinColor: '#60351f',
      outfitColor: '#d97706',
      accentColor: '#fef9c3',
      pantsColor: '#1e293b',
      hairColor: '#171717',
      headgear: 'afro'
    },
    translations: {
      en: {
        role: 'Fictional Polling Officer • Unit 04',
        greeting: 'First time at a polling unit? No stress—practice every step right here with me!',
        civicTip:
          'Remember: PVC check comes first, no phones inside the voting booth, and fold your ballot lengthwise.',
        cta: 'Start Election Day Mission'
      },
      pcm: {
        role: 'Practice Polling Officer • Unit 04',
        greeting: 'Na your first time for polling unit? No wahala—come practice every step with me!',
        civicTip:
          'Remember: PVC check na first, no camera inside voting booth, and fold your ballot paper lengthwise.',
        cta: 'Start Election Day Practice'
      }
    }
  },
  {
    id: 'npc_seyi',
    name: 'Seyi',
    position: [-2.4, 0, 2.9],
    rotationY: 0.9,
    actionScreen: 'academy',
    appearance: {
      skinColor: '#865031',
      outfitColor: '#0284c7',
      accentColor: '#e0f2fe',
      pantsColor: '#0f172a',
      hairColor: '#171717',
      headgear: 'fade'
    },
    translations: {
      en: {
        role: 'Campus Journalist • Media Centre',
        greeting: 'Hey! Before you forward that hot WhatsApp broadcast, let us verify it together.',
        civicTip:
          'Most election fake news uses old recycled videos and shouts "Forward urgently!"—always check official links.',
        cta: 'Practice Fact-Checking'
      },
      pcm: {
        role: 'Campus Journalist • Media Centre',
        greeting: 'Guy! Before you forward dat hot WhatsApp broadcast, make we check whether e true.',
        civicTip:
          'Plenty election fake news dey recycle old video shout "Forward sharp sharp!"—check official page first.',
        cta: 'Practice Fact-Checking'
      }
    }
  }
];

export function getAvatarById(id?: string): PlayableAvatar {
  return PLAYABLE_AVATARS.find((a) => a.id === id) ?? PLAYABLE_AVATARS[0];
}
