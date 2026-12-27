import type { AppScreen, LanguageCode } from '../../types/domain';

export type IbadanLandmarkType =
  | 'cocoa_house'
  | 'mapo_hall'
  | 'ui_gate'
  | 'bodija_market'
  | 'polling_unit'
  | 'bowers_tower'
  | 'agodi_gardens'
  | 'adamasingba_stadium'
  | 'player_home'
  | 'oluyole_work'
  | 'amala_buka'
  | 'auto_mart'
  | 'iwo_road_events'
  | 'jericho_estate'
  | 'uch_hospital'
  | 'item7go'
  | 'foodco'
  | 'shoprite_palms'
  | 'ventura_mall'
  | 'osuntokun_strip'
  | 'first_health';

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
    id: 'bldg_uch_hospital',
    landmarkType: 'uch_hospital',
    position: [-5.8, 0, -5.8],
    walkPoint: [-4.0, -4.4],
    color: '#ef4444',
    roofColor: '#991b1b',
    unlocked: true,
    targetScreen: 'uch_hospital',
    translations: {
      en: {
        name: 'UCH Ibadan Hospital',
        area: 'Queen Elizabeth Rd',
        subtitle: 'Health Checkup (₦4,000) & Emergency Revival Centre',
        cta: 'Visit UCH Clinic'
      },
      pcm: {
        name: 'UCH Ibadan Hospital',
        area: 'Queen Elizabeth Rd',
        subtitle: 'Hospital Checkup (₦4,000) & Emergency Revive Centre',
        cta: 'Enter UCH Clinic'
      }
    }
  },
  {
    id: 'bldg_player_home',
    landmarkType: 'player_home',
    position: [-5.8, 0, 5.8],
    walkPoint: [-4.0, 4.4],
    color: '#14b8a6',
    roofColor: '#9a3412',
    unlocked: true,
    targetScreen: 'my_home',
    translations: {
      en: {
        name: 'Your Home',
        area: 'Mokola / Sango',
        subtitle: 'Wake up, sleep to restore energy, pay rent, or buy a house',
        cta: 'Enter Home'
      },
      pcm: {
        name: 'Your House',
        area: 'Mokola / Sango',
        subtitle: 'Sleep recover energy, pay rent, or buy your own Ibadan house',
        cta: 'Enter House'
      }
    }
  },
  {
    id: 'bldg_oluyole_work',
    landmarkType: 'oluyole_work',
    position: [-15.2, 0, -3.5],
    walkPoint: [-12.2, -3.5],
    color: '#3b82f6',
    roofColor: '#1e3a8a',
    unlocked: true,
    targetScreen: 'work',
    translations: {
      en: {
        name: 'Oluyole Work Hub',
        area: 'Oluyole / Dugbe',
        subtitle: 'Go to work, complete shifts & earn ₦ Naira every day',
        cta: 'Go to Work'
      },
      pcm: {
        name: 'Oluyole Work Hub',
        area: 'Oluyole / Dugbe',
        subtitle: 'Go work, hustle shifts & make ₦ Naira every day',
        cta: 'Go Work'
      }
    }
  },
  {
    id: 'bldg_amala_buka',
    landmarkType: 'amala_buka',
    position: [6.0, 0, 5.8],
    walkPoint: [4.2, 4.4],
    color: '#f97316',
    roofColor: '#7c2d12',
    unlocked: true,
    targetScreen: 'food_buka',
    translations: {
      en: {
        name: 'Iya Basira Amala Buka',
        area: 'Bodija / Mokola',
        subtitle: 'Buy & eat hot Amala, Jollof, Suya & Zobo to refill Hunger',
        cta: 'Buy Food & Eat'
      },
      pcm: {
        name: 'Iya Basira Amala Joint',
        area: 'Bodija / Mokola',
        subtitle: 'Buy hot Amala, Jollof, Suya & Zobo fill belle & energy',
        cta: 'Chop Food'
      }
    }
  },
  {
    id: 'bldg_auto_mart',
    landmarkType: 'auto_mart',
    position: [15.5, 0, -3.8],
    walkPoint: [12.4, -3.8],
    color: '#eab308',
    roofColor: '#854d0e',
    unlocked: true,
    targetScreen: 'auto_mart',
    translations: {
      en: {
        name: 'Ring Road Auto Mart',
        area: 'Ring Road',
        subtitle: 'Buy Keke Napep, Ibadan Micra, Corolla, or Luxury SUV',
        cta: 'Buy a Ride'
      },
      pcm: {
        name: 'Ring Road Car Stand',
        area: 'Ring Road',
        subtitle: 'Buy Keke Napep, Ibadan Micra, Corolla, or Big SUV',
        cta: 'Buy Motor'
      }
    }
  },
  {
    id: 'bldg_iwo_road',
    landmarkType: 'iwo_road_events',
    position: [15.2, 0, 7.2],
    walkPoint: [12.2, 6.2],
    color: '#ec4899',
    roofColor: '#831843',
    unlocked: true,
    targetScreen: 'live_events',
    translations: {
      en: {
        name: 'Iwo Road Live Hub',
        area: 'Iwo Road Interchange',
        subtitle: 'Live Ibadan Events & Bonus Challenges (+₦20,000 rewards)',
        cta: 'View Live Events'
      },
      pcm: {
        name: 'Iwo Road Live Events',
        area: 'Iwo Road Interchange',
        subtitle: 'Live Ibadan Events & Challenges (+₦20,000 bonus)',
        cta: 'See Live Events'
      }
    }
  },
  {
    id: 'bldg_jericho_estate',
    landmarkType: 'jericho_estate',
    position: [-15.2, 0, 7.5],
    walkPoint: [-12.2, 6.4],
    color: '#8b5cf6',
    roofColor: '#4c1d95',
    unlocked: true,
    targetScreen: 'my_home',
    translations: {
      en: {
        name: 'Jericho GRA & Akobo',
        area: 'Jericho / Akobo Estates',
        subtitle: 'Buy your own flat, duplex, or villa — end rent forever!',
        cta: 'Browse Houses'
      },
      pcm: {
        name: 'Jericho GRA & Akobo',
        area: 'Jericho / Akobo Estates',
        subtitle: 'Buy your own flat, duplex, or mansion — no more rent!',
        cta: 'Buy House'
      }
    }
  },
  {
    id: 'bldg_ui_gate',
    landmarkType: 'ui_gate',
    position: [-10.5, 0, -11.5],
    walkPoint: [-8.2, -8.8],
    color: '#10b981',
    roofColor: '#7c2d12',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'democracy',
    translations: {
      en: {
        name: 'UI Gate & Trenchard',
        area: 'University of Ibadan',
        subtitle: 'Voter Academy — Democracy & Rights (+₦ & XP rewards)',
        cta: 'Enter UI Academy'
      },
      pcm: {
        name: 'UI Gate & Trenchard',
        area: 'University of Ibadan',
        subtitle: 'Voter Academy — Democracy & Rights (+₦ & XP reward)',
        cta: 'Enter UI Academy'
      }
    }
  },
  {
    id: 'bldg_polling',
    landmarkType: 'polling_unit',
    position: [10.5, 0, -11.2],
    walkPoint: [8.0, -8.6],
    color: '#f59e0b',
    roofColor: '#065f46',
    unlocked: true,
    targetScreen: 'election_sim',
    translations: {
      en: {
        name: 'Challenge Polling Unit 04',
        area: 'Challenge / Ring Road',
        subtitle: 'Fictional Election Day Simulator (+₦15,000 + 120 XP)',
        cta: 'Start Election Sim'
      },
      pcm: {
        name: 'Challenge Polling Unit 04',
        area: 'Challenge / Ring Road',
        subtitle: 'Practice Election Day Walkthrough (+₦15,000 + 120 XP)',
        cta: 'Start Election Practice'
      }
    }
  },
  {
    id: 'bldg_cocoa_house',
    landmarkType: 'cocoa_house',
    position: [-10.8, 0, 1.8],
    walkPoint: [-8.2, 1.8],
    color: '#d97706',
    roofColor: '#92400e',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'misinformation',
    translations: {
      en: {
        name: 'Cocoa House',
        area: 'Dugbe Central',
        subtitle: 'Media Hub — Spotting Fake News (+₦ & XP rewards)',
        cta: 'Enter Fact-Check Lab'
      },
      pcm: {
        name: 'Cocoa House',
        area: 'Dugbe Central',
        subtitle: 'Media Hub — Catch WhatsApp Fake News (+₦ & XP)',
        cta: 'Enter Fact-Check Lab'
      }
    }
  },
  {
    id: 'bldg_mapo_hall',
    landmarkType: 'mapo_hall',
    position: [0, 0, -14.2],
    walkPoint: [0, -10.8],
    color: '#f8fafc',
    roofColor: '#9a3412',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'governance',
    translations: {
      en: {
        name: 'Mapo Hall',
        area: 'Oja Oba Hill',
        subtitle: 'Governance & Open Budgets (+₦ & XP rewards)',
        cta: 'Enter Mapo Hall'
      },
      pcm: {
        name: 'Mapo Hall',
        area: 'Oja Oba Hill',
        subtitle: 'Government Work & Public Money (+₦ & XP)',
        cta: 'Enter Mapo Hall'
      }
    }
  },
  {
    id: 'bldg_bodija_market',
    landmarkType: 'bodija_market',
    position: [10.8, 0, 1.8],
    walkPoint: [8.0, 1.8],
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
    position: [-9.8, 0, 13.5],
    walkPoint: [-7.4, 11.0],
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
    position: [0, 0, 13.8],
    walkPoint: [0, 10.6],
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
    position: [10.0, 0, 13.5],
    walkPoint: [7.5, 10.8],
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
  },
  {
    id: 'bldg_item7go',
    landmarkType: 'item7go',
    position: [-16.2, 0, -14.2],
    walkPoint: [-13.2, -12.0],
    color: '#f97316',
    roofColor: '#c2410c',
    unlocked: true,
    targetScreen: 'food_buka',
    translations: {
      en: {
        name: 'Item7Go',
        area: 'UI / Bodija Express',
        subtitle: 'Famous Ibadan Party Jollof, Shawarma & Grilled Chicken',
        cta: 'Order at Item7Go'
      },
      pcm: {
        name: 'Item7Go',
        area: 'UI / Bodija Express',
        subtitle: 'Original Ibadan Party Jollof, Shawarma & Chicken',
        cta: 'Buy Item7Go'
      }
    }
  },
  {
    id: 'bldg_osuntokun',
    landmarkType: 'osuntokun_strip',
    position: [16.5, 0, -14.0],
    walkPoint: [13.5, -11.8],
    color: '#a855f7',
    roofColor: '#6b21a8',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Osuntokun Avenue',
        area: 'Old Bodija',
        subtitle: 'Upscale Ibadan lounges, cafes, boutiques & lifestyle hub',
        cta: 'Explore Osuntokun'
      },
      pcm: {
        name: 'Osuntokun Avenue',
        area: 'Old Bodija',
        subtitle: 'Big-boy Bodija hangout, cafes, shops & chill spots',
        cta: 'Enter Osuntokun'
      }
    }
  },
  {
    id: 'bldg_foodco',
    landmarkType: 'foodco',
    position: [19.8, 0, 1.8],
    walkPoint: [16.8, 1.8],
    color: '#dc2626',
    roofColor: '#991b1b',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'FoodCo Supermarket',
        area: 'Bodija / Ring Road',
        subtitle: 'Ibadan’s iconic supermarket — groceries, bakery & snacks',
        cta: 'Shop at FoodCo'
      },
      pcm: {
        name: 'FoodCo Supermarket',
        area: 'Bodija / Ring Road',
        subtitle: 'Ibadan top supermarket — groceries, bread & provisions',
        cta: 'Enter FoodCo'
      }
    }
  },
  {
    id: 'bldg_shoprite',
    landmarkType: 'shoprite_palms',
    position: [19.5, 0, 13.5],
    walkPoint: [16.5, 11.8],
    color: '#e11d48',
    roofColor: '#881337',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Shoprite (Palms Mall)',
        area: 'Ring Road',
        subtitle: 'Mega shopping mall — groceries, cinema, electronics & lifestyle',
        cta: 'Enter Palms Mall'
      },
      pcm: {
        name: 'Shoprite (Palms Mall)',
        area: 'Ring Road',
        subtitle: 'Big Ring Road mall — shopping, cinema & chill',
        cta: 'Enter Shoprite'
      }
    }
  },
  {
    id: 'bldg_ventura',
    landmarkType: 'ventura_mall',
    position: [-19.8, 0, -9.0],
    walkPoint: [-16.6, -9.0],
    color: '#0ea5e9',
    roofColor: '#0369a1',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Ventura Mall',
        area: 'Samonda',
        subtitle: 'Samonda cinema, arcade, lounge & weekend fun (+Energy)',
        cta: 'Visit Ventura Mall'
      },
      pcm: {
        name: 'Ventura Mall',
        area: 'Samonda',
        subtitle: 'Samonda cinema, games & weekend enjoyment (+Energy)',
        cta: 'Enter Ventura'
      }
    }
  },
  {
    id: 'bldg_first_health',
    landmarkType: 'first_health',
    position: [-19.5, 0, 13.5],
    walkPoint: [-16.5, 11.8],
    color: '#10b981',
    roofColor: '#047857',
    unlocked: true,
    targetScreen: 'first_health',
    translations: {
      en: {
        name: 'First Health Synergy',
        area: 'Osuntokun / Bodija',
        subtitle: 'Dynamic Health Synergy — Pharmacy, Gym & +25% Peak Boost',
        cta: 'Open First Health'
      },
      pcm: {
        name: 'First Health Synergy',
        area: 'Osuntokun / Bodija',
        subtitle: 'Dynamic Health Synergy — Pharmacy, Gym & +25% Peak Boost',
        cta: 'Enter First Health'
      }
    }
  }
];
