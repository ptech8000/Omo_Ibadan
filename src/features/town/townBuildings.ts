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
  | 'first_health'
  | 'heritage_mall'
  | 'oyo_secretariat'
  | 'government_house'
  | 'akobo_hub';

export interface TownBuilding {
  id: string;
  landmarkType: IbadanLandmarkType;
  lat: number;
  lng: number;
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

/**
 * Real Ibadan Geographic Layout (Centered on Mokola Roundabout [0, 0]):
 * North (-Z): UI Gate, Samonda (Ventura), Item7Go, Bodija Market, Osuntokun, First Health
 * Center: Mokola (Your Home), UCH Hospital, Adamasingba Stadium, Agodi Gardens, Dugbe (Cocoa House), Bower's Tower
 * East (+X): FoodCo Bodija, Iwo Road Interchange
 * West (-X): Jericho GRA, Oluyole Industrial Estate
 * South (+Z): Mapo Hall (Oja Oba), Ring Road (Shoprite Palms & Auto Mart), Challenge Polling Unit
 */
export const TOWN_BUILDINGS: TownBuilding[] = [
  // --- CENTRAL IBADAN (MOKOLA / UCH / ADAMASINGBA / DUGBE) ---
  {
    id: 'bldg_player_home',
    landmarkType: 'player_home',
    lat: 7.411,
    lng: 3.8915,
    position: [-6.0, 0, -6.0],
    walkPoint: [-4.0, -4.2],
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
    id: 'bldg_uch_hospital',
    landmarkType: 'uch_hospital',
    lat: 7.4021,
    lng: 3.9016,
    position: [6.0, 0, -6.0],
    walkPoint: [4.0, -4.2],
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
    id: 'bldg_secretariat',
    landmarkType: 'oyo_secretariat',
    lat: 7.4095,
    lng: 3.9045,
    position: [14.6, 0, -5.6],
    walkPoint: [12.0, -5.6],
    color: '#059669',
    roofColor: '#064e3b',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'governance',
    translations: {
      en: {
        name: 'Oyo State Secretariat',
        area: 'Agodi (East)',
        subtitle: 'Oyo State Government Complex — Public Budgets, Ministries & Civic Duties',
        cta: 'Enter Secretariat'
      },
      pcm: {
        name: 'Oyo State Secretariat',
        area: 'Agodi (East)',
        subtitle: 'Oyo State Secretariat Complex — Public Budget & Civic Duty',
        cta: 'Enter Secretariat'
      }
    }
  },
  {
    id: 'bldg_government_house',
    landmarkType: 'government_house',
    lat: 7.4055,
    lng: 3.9145,
    position: [20.2, 0, 6.2],
    walkPoint: [17.4, 5.4],
    color: '#10b981',
    roofColor: '#047857',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'governance',
    translations: {
      en: {
        name: 'Oyo Government House',
        area: 'Agodi GRA (East)',
        subtitle: 'Official Oyo State Governor’s Residence — Leadership, Constitution & Governance',
        cta: 'Enter Government House'
      },
      pcm: {
        name: 'Oyo Government House',
        area: 'Agodi GRA (East)',
        subtitle: 'Agodi GRA Government House — Leadership & Governance Hub',
        cta: 'Enter Govt House'
      }
    }
  },
  {
    id: 'bldg_adamasingba',
    landmarkType: 'adamasingba_stadium',
    lat: 7.399,
    lng: 3.884,
    position: [-6.2, 0, 6.2],
    walkPoint: [-4.2, 4.4],
    color: '#f43f5e',
    roofColor: '#881337',
    unlocked: true,
    targetScreen: 'civic_arena',
    translations: {
      en: {
        name: 'Adamasingba Stadium',
        area: 'Lekan Salami Arena',
        subtitle: 'Timed Civic Blitz Arena — Speed & Streak Bonus (+₦25,000)',
        cta: 'Enter Civic Arena'
      },
      pcm: {
        name: 'Adamasingba Stadium',
        area: 'Lekan Salami Arena',
        subtitle: 'Fast-Fast Civic Arena — Speed & Streak Bonus (+₦25,000)',
        cta: 'Enter Civic Arena'
      }
    }
  },
  {
    id: 'bldg_bowers_tower',
    landmarkType: 'bowers_tower',
    lat: 7.3863,
    lng: 3.9006,
    position: [6.2, 0, 6.2],
    walkPoint: [4.2, 4.4],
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

  // --- NORTH IBADAN (UI / SAMONDA / BODIJA / OSUNTOKUN) ---
  {
    id: 'bldg_ui_gate',
    landmarkType: 'ui_gate',
    lat: 7.4433,
    lng: 3.9003,
    position: [-5.5, 0, -19.5],
    walkPoint: [-3.5, -16.5],
    color: '#10b981',
    roofColor: '#7c2d12',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'democracy',
    translations: {
      en: {
        name: 'UI Gate & Trenchard',
        area: 'University of Ibadan (North)',
        subtitle: 'Voter Academy — Democracy & Rights (+₦ & XP rewards)',
        cta: 'Enter UI Academy'
      },
      pcm: {
        name: 'UI Gate & Trenchard',
        area: 'University of Ibadan (North)',
        subtitle: 'Voter Academy — Democracy & Rights (+₦ & XP reward)',
        cta: 'Enter UI Academy'
      }
    }
  },
  {
    id: 'bldg_item7go',
    landmarkType: 'item7go',
    lat: 7.439,
    lng: 3.9065,
    position: [5.5, 0, -19.5],
    walkPoint: [3.5, -16.5],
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
    id: 'bldg_ventura',
    landmarkType: 'ventura_mall',
    lat: 7.4342,
    lng: 3.8975,
    position: [-14.5, 0, -14.5],
    walkPoint: [-11.8, -12.0],
    color: '#0ea5e9',
    roofColor: '#0369a1',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Ventura Mall',
        area: 'Samonda (NW)',
        subtitle: 'Samonda cinema, arcade, lounge & weekend fun (+Energy)',
        cta: 'Visit Ventura Mall'
      },
      pcm: {
        name: 'Ventura Mall',
        area: 'Samonda (NW)',
        subtitle: 'Samonda cinema, games & weekend enjoyment (+Energy)',
        cta: 'Enter Ventura'
      }
    }
  },
  {
    id: 'bldg_bodija_market',
    landmarkType: 'bodija_market',
    lat: 7.4348,
    lng: 3.9135,
    position: [14.5, 0, -14.5],
    walkPoint: [11.8, -12.0],
    color: '#ef4444',
    roofColor: '#b45309',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'electoral_process',
    translations: {
      en: {
        name: 'Bodija Market',
        area: 'Bodija (NE)',
        subtitle: 'Community Square — Electoral Process & PVC Facts',
        cta: 'Visit Bodija Market'
      },
      pcm: {
        name: 'Bodija Market',
        area: 'Bodija (NE)',
        subtitle: 'Market Street — PVC & Voting Process',
        cta: 'Enter Bodija Market'
      }
    }
  },
  {
    id: 'bldg_osuntokun',
    landmarkType: 'osuntokun_strip',
    lat: 7.4258,
    lng: 3.911,
    position: [20.0, 0, -10.5],
    walkPoint: [16.8, -10.2],
    color: '#a855f7',
    roofColor: '#6b21a8',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Osuntokun Avenue',
        area: 'Old Bodija (NE)',
        subtitle: 'Upscale Ibadan lounges, cafes, boutiques & lifestyle hub',
        cta: 'Explore Osuntokun'
      },
      pcm: {
        name: 'Osuntokun Avenue',
        area: 'Old Bodija (NE)',
        subtitle: 'Big-boy Bodija hangout, cafes, shops & chill spots',
        cta: 'Enter Osuntokun'
      }
    }
  },
  {
    id: 'bldg_first_health',
    landmarkType: 'first_health',
    lat: 7.4285,
    lng: 3.918,
    position: [20.0, 0, -17.5],
    walkPoint: [16.8, -15.5],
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
  },
  {
    id: 'bldg_amala_buka',
    landmarkType: 'amala_buka',
    lat: 7.419,
    lng: 3.907,
    position: [6.0, 0, -14.5],
    walkPoint: [4.2, -12.2],
    color: '#f97316',
    roofColor: '#7c2d12',
    unlocked: true,
    targetScreen: 'food_buka',
    translations: {
      en: {
        name: 'Iya Basira Amala Buka',
        area: 'Bodija / Secretariat',
        subtitle: 'Buy & eat hot Amala, Jollof, Suya & Zobo to refill Hunger',
        cta: 'Buy Food & Eat'
      },
      pcm: {
        name: 'Iya Basira Amala Joint',
        area: 'Bodija / Secretariat',
        subtitle: 'Buy hot Amala, Jollof, Suya & Zobo fill belle & energy',
        cta: 'Chop Food'
      }
    }
  },

  // --- EAST IBADAN (AGODI / FOODCO / IWO ROAD) ---
  {
    id: 'bldg_agodi_gardens',
    landmarkType: 'agodi_gardens',
    lat: 7.4071,
    lng: 3.9102,
    position: [20.0, 0, -5.4],
    walkPoint: [17.4, -3.8],
    color: '#22c55e',
    roofColor: '#15803d',
    unlocked: true,
    targetScreen: 'profile',
    translations: {
      en: {
        name: 'Agodi Gardens',
        area: 'Parliament Road (East)',
        subtitle: 'Civic Park — Your Avatar, Badges & Progress',
        cta: 'Open Civic Profile'
      },
      pcm: {
        name: 'Agodi Gardens',
        area: 'Parliament Road (East)',
        subtitle: 'Chill Park — Your Avatar, Badges & Progress',
        cta: 'Open Your Profile'
      }
    }
  },
  {
    id: 'bldg_foodco',
    landmarkType: 'foodco',
    lat: 7.3965,
    lng: 3.9175,
    position: [15.0, 0, 5.5],
    walkPoint: [12.0, 3.8],
    color: '#dc2626',
    roofColor: '#991b1b',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'FoodCo Supermarket',
        area: 'Agodi / Gate (East)',
        subtitle: 'Ibadan’s iconic supermarket — groceries, bakery & snacks',
        cta: 'Shop at FoodCo'
      },
      pcm: {
        name: 'FoodCo Supermarket',
        area: 'Agodi / Gate (East)',
        subtitle: 'Ibadan top supermarket — groceries, bread & provisions',
        cta: 'Enter FoodCo'
      }
    }
  },
  {
    id: 'bldg_iwo_road',
    landmarkType: 'iwo_road_events',
    lat: 7.4045,
    lng: 3.9385,
    position: [25.8, 0, 0],
    walkPoint: [22.6, 0],
    color: '#ec4899',
    roofColor: '#831843',
    unlocked: true,
    targetScreen: 'live_events',
    translations: {
      en: {
        name: 'Iwo Road Interchange',
        area: 'Iwo Road (Far East)',
        subtitle: 'Live Ibadan Events & Bonus Challenges (+₦20,000 rewards)',
        cta: 'View Live Events'
      },
      pcm: {
        name: 'Iwo Road Interchange',
        area: 'Iwo Road (Far East)',
        subtitle: 'Live Ibadan Events & Challenges (+₦20,000 bonus)',
        cta: 'See Live Events'
      }
    }
  },

  // --- WEST IBADAN (DUGBE / COCOA HOUSE / JERICHO / OLUYOLE) ---
  {
    id: 'bldg_cocoa_house',
    landmarkType: 'cocoa_house',
    lat: 7.3877,
    lng: 3.8789,
    position: [-14.5, 0, 5.2],
    walkPoint: [-11.8, 3.6],
    color: '#d97706',
    roofColor: '#92400e',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'misinformation',
    translations: {
      en: {
        name: 'Cocoa House',
        area: 'Dugbe (West)',
        subtitle: 'Media Hub — Spotting Fake News (+₦ & XP rewards)',
        cta: 'Enter Fact-Check Lab'
      },
      pcm: {
        name: 'Cocoa House',
        area: 'Dugbe (West)',
        subtitle: 'Media Hub — Catch WhatsApp Fake News (+₦ & XP)',
        cta: 'Enter Fact-Check Lab'
      }
    }
  },
  {
    id: 'bldg_jericho_estate',
    landmarkType: 'jericho_estate',
    lat: 7.397,
    lng: 3.8685,
    position: [-15.0, 0, -5.2],
    walkPoint: [-12.0, -3.5],
    color: '#8b5cf6',
    roofColor: '#4c1d95',
    unlocked: true,
    targetScreen: 'my_home',
    translations: {
      en: {
        name: 'Jericho GRA & Akobo',
        area: 'Jericho GRA (West)',
        subtitle: 'Buy your own flat, duplex, or villa — end rent forever!',
        cta: 'Browse Houses'
      },
      pcm: {
        name: 'Jericho GRA & Akobo',
        area: 'Jericho GRA (West)',
        subtitle: 'Buy your own flat, duplex, or mansion — no more rent!',
        cta: 'Buy House'
      }
    }
  },
  {
    id: 'bldg_oluyole_work',
    landmarkType: 'oluyole_work',
    lat: 7.359,
    lng: 3.855,
    position: [-20.5, 0, 12.0],
    walkPoint: [-17.2, 10.8],
    color: '#3b82f6',
    roofColor: '#1e3a8a',
    unlocked: true,
    targetScreen: 'work',
    translations: {
      en: {
        name: 'Oluyole Work Hub',
        area: 'Oluyole Estate (SW)',
        subtitle: 'Go to work, complete shifts & earn ₦ Naira every day',
        cta: 'Go to Work'
      },
      pcm: {
        name: 'Oluyole Work Hub',
        area: 'Oluyole Estate (SW)',
        subtitle: 'Go work, hustle shifts & make ₦ Naira every day',
        cta: 'Go Work'
      }
    }
  },

  // --- SOUTH IBADAN (MAPO HALL / RING ROAD / SHOPRITE / CHALLENGE) ---
  {
    id: 'bldg_mapo_hall',
    landmarkType: 'mapo_hall',
    lat: 7.3765,
    lng: 3.895,
    position: [13.5, 0, 13.8],
    walkPoint: [10.8, 11.2],
    color: '#f8fafc',
    roofColor: '#9a3412',
    unlocked: true,
    targetScreen: 'academy',
    academyCategory: 'governance',
    translations: {
      en: {
        name: 'Mapo Hall',
        area: 'Oja Oba Hill (SE)',
        subtitle: 'Governance & Open Budgets (+₦ & XP rewards)',
        cta: 'Enter Mapo Hall'
      },
      pcm: {
        name: 'Mapo Hall',
        area: 'Oja Oba Hill (SE)',
        subtitle: 'Government Work & Public Money (+₦ & XP)',
        cta: 'Enter Mapo Hall'
      }
    }
  },
  {
    id: 'bldg_shoprite',
    landmarkType: 'shoprite_palms',
    lat: 7.367,
    lng: 3.868,
    position: [-14.0, 0, 14.5],
    walkPoint: [-11.2, 11.8],
    color: '#e11d48',
    roofColor: '#881337',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Shoprite (Palms Mall)',
        area: 'Ring Road (SW)',
        subtitle: 'Mega shopping mall — groceries, cinema, electronics & lifestyle',
        cta: 'Enter Palms Mall'
      },
      pcm: {
        name: 'Shoprite (Palms Mall)',
        area: 'Ring Road (SW)',
        subtitle: 'Big Ring Road mall — shopping, cinema & chill',
        cta: 'Enter Shoprite'
      }
    }
  },
  {
    id: 'bldg_auto_mart',
    landmarkType: 'auto_mart',
    lat: 7.365,
    lng: 3.8785,
    position: [-5.8, 0, 14.2],
    walkPoint: [-3.8, 12.2],
    color: '#eab308',
    roofColor: '#854d0e',
    unlocked: true,
    targetScreen: 'auto_mart',
    translations: {
      en: {
        name: 'Ring Road Auto Mart',
        area: 'Ring Road (South)',
        subtitle: 'Buy Keke Napep, Ibadan Micra, Corolla, or Luxury SUV',
        cta: 'Buy a Ride'
      },
      pcm: {
        name: 'Ring Road Car Stand',
        area: 'Ring Road (South)',
        subtitle: 'Buy Keke Napep, Ibadan Micra, Corolla, or Big SUV',
        cta: 'Buy Motor'
      }
    }
  },
  {
    id: 'bldg_polling',
    landmarkType: 'polling_unit',
    lat: 7.345,
    lng: 3.8825,
    position: [5.5, 0, 19.5],
    walkPoint: [3.4, 16.8],
    color: '#f59e0b',
    roofColor: '#065f46',
    unlocked: true,
    targetScreen: 'election_sim',
    translations: {
      en: {
        name: 'Challenge Polling Unit 04',
        area: 'Challenge (Far South)',
        subtitle: 'Fictional Election Day Simulator (+₦15,000 + 120 XP)',
        cta: 'Enter Polling Unit'
      },
      pcm: {
        name: 'Challenge Polling Unit 04',
        area: 'Challenge (Far South)',
        subtitle: 'Practice Election Day Walkthrough (+₦15,000 + 120 XP)',
        cta: 'Enter Polling Unit'
      }
    }
  },
  {
    id: 'bldg_heritage_mall',
    landmarkType: 'heritage_mall',
    lat: 7.3865,
    lng: 3.8772,
    position: [-20.5, 0, 4.5],
    walkPoint: [-17.2, 4.0],
    color: '#6366f1',
    roofColor: '#3730a3',
    unlocked: true,
    targetScreen: 'shopping_mall',
    translations: {
      en: {
        name: 'Heritage Mall (Dugbe)',
        area: 'Dugbe Central (West)',
        subtitle: 'Modern Dugbe mall beside Cocoa House — cinema, fashion & dining',
        cta: 'Enter Heritage Mall'
      },
      pcm: {
        name: 'Heritage Mall (Dugbe)',
        area: 'Dugbe Central (West)',
        subtitle: 'Modern Dugbe mall near Cocoa House — cinema, shops & chill',
        cta: 'Enter Heritage Mall'
      }
    }
  },
  {
    id: 'bldg_akobo_hub',
    landmarkType: 'akobo_hub',
    lat: 7.438,
    lng: 3.942,
    position: [25.2, 0, -5.2],
    walkPoint: [22.4, -3.4],
    color: '#14b8a6',
    roofColor: '#0f766e',
    unlocked: true,
    targetScreen: 'my_home',
    translations: {
      en: {
        name: 'Akobo / Basorun Hub',
        area: 'Akobo (Far NE)',
        subtitle: 'Fast-growing Ibadan residential estate, lounges & real estate',
        cta: 'Enter Akobo Hub'
      },
      pcm: {
        name: 'Akobo / Basorun Hub',
        area: 'Akobo (Far NE)',
        subtitle: 'Fast-growing Ibadan estate, chill spots & fine houses',
        cta: 'Enter Akobo Hub'
      }
    }
  }
];
