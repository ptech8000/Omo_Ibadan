import type { AppScreen, LanguageCode, QuestionCategory } from '../types/domain';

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
  academyCategory?: QuestionCategory;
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
    name: 'Tola',
    vibe: {
      en: 'UI Student • Bodija Vibes',
      pcm: 'UI Student • Bodija Vibes'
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
      en: 'Dugbe Hustler • Street Smart',
      pcm: 'Dugbe Guy • Street Smart'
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
      en: 'Ring Road Advocate • Sharp',
      pcm: 'Ring Road Advocate • Sharp'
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
      en: 'Bodija Tech Bro • First-Time Voter',
      pcm: 'Bodija Tech Bro • First-Time Voter'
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
    id: 'npc_iya_basira',
    name: 'Iya Basira',
    position: [11.5, 0, -11.5],
    rotationY: -0.8,
    actionScreen: 'academy',
    academyCategory: 'electoral_process',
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
        role: 'Amala & Market Leader • Bodija Market',
        greeting: 'E kaabo my dear! Welcome to Bodija Market. Before you eat amala, come know your voter rights!',
        civicTip:
          'Never trade your vote for one-day money—good roads from Bodija to Dugbe last for years.',
        cta: 'Bodija Voter Quiz'
      },
      pcm: {
        role: 'Amala & Market Mama • Bodija Market',
        greeting: 'E kaabo my pikin! Welcome to Bodija Market. Before you chop amala, sabi your voter rights!',
        civicTip:
          'No ever sell your vote for quick cash o—better road from Bodija reach Dugbe last pass one-day money.',
        cta: 'Bodija Voter Quiz'
      }
    }
  },
  {
    id: 'npc_prof_adeyemi',
    name: 'Prof. Adeyemi',
    position: [-3.2, 0, -16.2],
    rotationY: 0.4,
    actionScreen: 'academy',
    academyCategory: 'democracy',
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
        role: 'Civic Lecturer • UI Gate',
        greeting: 'Welcome to the First and the Best! Ready to master how Nigeria’s democracy works?',
        civicTip:
          'The Executive, Legislature, and Judiciary check each other so no single arm holds unchecked power.',
        cta: 'Start UI Democracy Quiz'
      },
      pcm: {
        role: 'Civic Lecturer • UI Gate',
        greeting: 'Welcome to UI Gate! You ready to sabi how Nigeria democracy dey work well?',
        civicTip:
          'Executive, Legislature, and Judiciary dey check each other so one arm no go carry all power.',
        cta: 'Start UI Democracy Quiz'
      }
    }
  },
  {
    id: 'npc_officer_kemi',
    name: 'Officer Kemi',
    position: [3.0, 0, 16.5],
    rotationY: -0.5,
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
        role: 'Fictional Polling Officer • Challenge Unit 04',
        greeting: 'First time voting in Ibadan? Walk into Challenge Polling Unit 04 and practice all 6 steps!',
        civicTip:
          'PVC verification comes first, phones stay out of the voting booth, and fold your ballot lengthwise.',
        cta: 'Play Election Day Sim'
      },
      pcm: {
        role: 'Practice Polling Officer • Challenge Unit 04',
        greeting: 'Na your first time to vote for Ibadan? Enter Challenge Polling Unit 04 make we practice all 6 steps!',
        civicTip:
          'PVC check na first, no camera inside voting booth, and fold your ballot paper lengthwise.',
        cta: 'Play Election Day Sim'
      }
    }
  },
  {
    id: 'npc_seyi',
    name: 'Seyi',
    position: [-11.5, 0, 3.2],
    rotationY: 1.2,
    actionScreen: 'academy',
    academyCategory: 'misinformation',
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
        role: 'Dugbe Broadcaster • Cocoa House',
        greeting: 'Live from Cocoa House, Dugbe! Got a suspicious WhatsApp forward? Let us fact-check it.',
        civicTip:
          'Messages shouting "Forward urgently!" with no official link are the #1 sign of election fake news.',
        cta: 'Cocoa House Fact-Check'
      },
      pcm: {
        role: 'Dugbe Broadcaster • Cocoa House',
        greeting: 'Live from Cocoa House, Dugbe! One suspicious WhatsApp broadcast enter your phone? Come verify am.',
        civicTip:
          'Broadcast wey dey shout "Forward sharp sharp!" without official link plenty time na fake news.',
        cta: 'Cocoa House Fact-Check'
      }
    }
  },
  {
    id: 'npc_baba_mapo',
    name: 'Baba Mapo',
    position: [10.5, 0, 10.8],
    rotationY: -2.4,
    actionScreen: 'academy',
    academyCategory: 'governance',
    appearance: {
      skinColor: '#5c331c',
      outfitColor: '#7c3aed',
      accentColor: '#fde68a',
      pantsColor: '#3b0764',
      hairColor: '#e2e8f0',
      headgear: 'cap'
    },
    translations: {
      en: {
        role: 'Civic Historian • Mapo Hall, Oja Oba',
        greeting: 'Bawo ni! From Mapo Hill you can see all of Ibadan’s brown roofs. Let us talk public accountability!',
        civicTip:
          'Federal, State, and Local Governments each have distinct duties—tracking open budgets keeps leaders honest.',
        cta: 'Mapo Governance Quiz'
      },
      pcm: {
        role: 'Civic Elder • Mapo Hall, Oja Oba',
        greeting: 'Bawo ni! From Mapo Hill you go see all Ibadan brown roofs. Come learn how public budget dey work!',
        civicTip:
          'Federal, State, and Local Government get their own work—when citizens check open budget, governance dey better.',
        cta: 'Mapo Governance Quiz'
      }
    }
  },
  {
    id: 'npc_tobi_micra',
    name: 'Tobi (Micra)',
    position: [3.2, 0, 3.2],
    rotationY: -0.7,
    appearance: {
      skinColor: '#633721',
      outfitColor: '#eab308',
      accentColor: '#7f1d1d',
      pantsColor: '#1e293b',
      hairColor: '#171717',
      headgear: 'fade'
    },
    translations: {
      en: {
        role: 'Ibadan Micra Driver • Ring Road Roundabout',
        greeting: 'Challenge! Dugbe! UI! Bodija! Tap any landmark on the top bar or walk around Ibadan freely!',
        civicTip:
          'Peaceful roads and orderly queues start with every citizen respecting the rules on Election Day.'
      },
      pcm: {
        role: 'Ibadan Micra Driver • Ring Road Roundabout',
        greeting: 'Challenge! Dugbe! UI! Bodija! Enter! Tap any Ibadan landmark for top bar or waka round town!',
        civicTip:
          'Peaceful road and calm queue for polling unit dey start from every citizen wey follow rule.'
      }
    }
  }
];

export function getAvatarById(id?: string): PlayableAvatar {
  return PLAYABLE_AVATARS.find((a) => a.id === id) ?? PLAYABLE_AVATARS[0];
}
