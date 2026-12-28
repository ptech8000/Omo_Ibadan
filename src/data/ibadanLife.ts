import type { LanguageCode, QuestionCategory } from '../types/domain';

export interface IbadanHomeItem {
  id: string;
  area: string;
  price: number;
  rentPerCycle: number; // 0 if owned
  isRental: boolean;
  energyRestore: number;
  translations: Record<LanguageCode, { name: string; desc: string }>;
}

export interface IbadanCarItem {
  id: string;
  price: number;
  walkSpeedMultiplier: number;
  jobBonusNaira: number;
  color: string;
  translations: Record<LanguageCode, { name: string; desc: string }>;
}

export interface IbadanFoodItem {
  id: string;
  price: number;
  hungerRestore: number;
  energyRestore: number;
  translations: Record<LanguageCode, { name: string; desc: string }>;
}

export interface IbadanJobItem {
  id: string;
  locationName: string;
  payNaira: number;
  xpReward: number;
  energyCost: number;
  hungerCost: number;
  minLevel: number;
  translations: Record<LanguageCode, { title: string; desc: string }>;
}

export interface IbadanLiveEvent {
  id: string;
  landmarkName: string;
  rewardNaira: number;
  rewardXp: number;
  badgeTag: string;
  actionType: 'academy' | 'election_sim' | 'work';
  category?: QuestionCategory;
  translations: Record<LanguageCode, { title: string; desc: string; cta: string }>;
}

export const IBADAN_HOMES: IbadanHomeItem[] = [
  {
    id: 'home_mokola_rent',
    area: 'Mokola / Sango',
    price: 0,
    rentPerCycle: 12000,
    isRental: true,
    energyRestore: 85,
    translations: {
      en: {
        name: 'Mokola Rented Self-Contain',
        desc: 'Starter apartment near Sango. Rent of ₦12,000 is due every 3 days.'
      },
      pcm: {
        name: 'Mokola Rented Self-Contain',
        desc: 'Starter room near Sango. You go pay ₦12,000 rent every 3 days.'
      }
    }
  },
  {
    id: 'home_bodija_flat',
    area: 'Old Bodija',
    price: 95000,
    rentPerCycle: 0,
    isRental: false,
    energyRestore: 95,
    translations: {
      en: {
        name: 'Bodija 2-Bedroom Flat (Owned)',
        desc: 'Own your own flat in Bodija! Zero rent forever and better morning rest.'
      },
      pcm: {
        name: 'Bodija 2-Bedroom Flat (Your Own)',
        desc: 'Buy your own flat for Bodija! No more landlord rent forever.'
      }
    }
  },
  {
    id: 'home_akobo_duplex',
    area: 'Akobo Estate',
    price: 220000,
    rentPerCycle: 0,
    isRental: false,
    energyRestore: 100,
    translations: {
      en: {
        name: 'Akobo Modern Duplex (Owned)',
        desc: 'Spacious gated duplex in Akobo with solar inverter — 100% full energy every morning.'
      },
      pcm: {
        name: 'Akobo Modern Duplex (Your Own)',
        desc: 'Fine duplex for Akobo with solar light — 100% full energy every morning.'
      }
    }
  },
  {
    id: 'home_jericho_mansion',
    area: 'Jericho GRA',
    price: 450000,
    rentPerCycle: 0,
    isRental: false,
    energyRestore: 100,
    translations: {
      en: {
        name: 'Jericho GRA Villa (Owned)',
        desc: 'Prestigious Ibadan GRA residence surrounded by quiet palms and full comfort.'
      },
      pcm: {
        name: 'Jericho GRA Big Mansion (Your Own)',
        desc: 'Big oga house for Jericho GRA with full comfort and peace of mind.'
      }
    }
  }
];

export const IBADAN_CARS: IbadanCarItem[] = [
  {
    id: 'car_foot',
    price: 0,
    walkSpeedMultiplier: 1.0,
    jobBonusNaira: 0,
    color: '#10b981',
    translations: {
      en: { name: 'On Foot (Waka)', desc: 'Standard walking speed around Ibadan.' },
      pcm: { name: 'Legedis Benz (Waka)', desc: 'Normal walking speed around Ibadan.' }
    }
  },
  {
    id: 'car_keke',
    price: 45000,
    walkSpeedMultiplier: 1.35,
    jobBonusNaira: 2500,
    color: '#facc15',
    translations: {
      en: {
        name: 'Ibadan Keke Napep',
        desc: '35% faster movement around Ibadan + ₦2,500 bonus per work shift.'
      },
      pcm: {
        name: 'Ibadan Keke Napep',
        desc: 'Move 35% faster round Ibadan + extra ₦2,500 bonus every work shift.'
      }
    }
  },
  {
    id: 'car_micra',
    price: 90000,
    walkSpeedMultiplier: 1.6,
    jobBonusNaira: 5000,
    color: '#eab308',
    translations: {
      en: {
        name: 'Classic Ibadan Micra',
        desc: 'Iconic yellow-and-maroon Micra! 60% faster travel + ₦5,000 bonus per shift.'
      },
      pcm: {
        name: 'Original Ibadan Micra',
        desc: 'Yellow & maroon Micra! 60% faster movement + extra ₦5,000 every shift.'
      }
    }
  },
  {
    id: 'car_corolla',
    price: 185000,
    walkSpeedMultiplier: 1.85,
    jobBonusNaira: 9000,
    color: '#38bdf8',
    translations: {
      en: {
        name: 'Ring Road Sedan (Corolla)',
        desc: 'Clean AC ride for Dugbe & Jericho commutes + ₦9,000 bonus per shift.'
      },
      pcm: {
        name: 'Clean Corolla (Full AC)',
        desc: 'Sharp AC ride for Dugbe & Jericho runs + extra ₦9,000 every shift.'
      }
    }
  },
  {
    id: 'car_suv',
    price: 360000,
    walkSpeedMultiplier: 2.1,
    jobBonusNaira: 15000,
    color: '#a855f7',
    translations: {
      en: {
        name: 'Jericho Luxury SUV',
        desc: 'Top-tier Ibadan cruiser — 2.1x speed + ₦15,000 executive bonus per shift.'
      },
      pcm: {
        name: 'Jericho Big Boy SUV',
        desc: 'Top-level ride — 2.1x speed + extra ₦15,000 executive bonus every shift.'
      }
    }
  }
];

export const IBADAN_FOODS: IbadanFoodItem[] = [
  {
    id: 'food_puff_zobo',
    price: 1500,
    hungerRestore: 25,
    energyRestore: 15,
    translations: {
      en: { name: 'Puff-Puff & Chilled Zobo', desc: 'Quick Sango roadside snack (+25 Hunger, +15 Energy).' },
      pcm: { name: 'Puff-Puff & Cold Zobo', desc: 'Sharp Sango street snack (+25 Hunger, +15 Energy).' }
    }
  },
  {
    id: 'food_amala',
    price: 3500,
    hungerRestore: 55,
    energyRestore: 35,
    translations: {
      en: {
        name: 'Iya Basira Amala, Ewedu & Gbegiri',
        desc: 'Authentic hot Ibadan amala with assorted meat (+55 Hunger, +35 Energy).'
      },
      pcm: {
        name: 'Iya Basira Hot Amala & Abula',
        desc: 'Original Ibadan hot amala with gbegiri & ewedu (+55 Hunger, +35 Energy).'
      }
    }
  },
  {
    id: 'food_jollof',
    price: 5000,
    hungerRestore: 75,
    energyRestore: 45,
    translations: {
      en: {
        name: 'Smoky Party Jollof & Chicken',
        desc: 'Bodija special jollof with dodo & grilled chicken (+75 Hunger, +45 Energy).'
      },
      pcm: {
        name: 'Smoky Party Jollof & Chicken',
        desc: 'Bodija special jollof with plantain & chicken (+75 Hunger, +45 Energy).'
      }
    }
  },
  {
    id: 'food_item7go',
    price: 4500,
    hungerRestore: 80,
    energyRestore: 50,
    translations: {
      en: {
        name: 'Item7Go Party Jollof, Chicken & Shawarma',
        desc: 'Ibadan legend! Hot Item7Go pack (+80 Hunger, +50 Energy).'
      },
      pcm: {
        name: 'Item7Go Party Jollof & Shawarma',
        desc: 'Ibadan favourite! Sweet Item7Go pack (+80 Hunger, +50 Energy).'
      }
    }
  },
  {
    id: 'food_suya_feast',
    price: 7500,
    hungerRestore: 100,
    energyRestore: 65,
    translations: {
      en: {
        name: 'Ring Road Suya & Pepper Soup Feast',
        desc: 'Full recharge evening feast (+100 Hunger, +65 Energy).'
      },
      pcm: {
        name: 'Ring Road Suya & Pepper Soup',
        desc: 'Full tank evening enjoyment (+100 Hunger, +65 Energy).'
      }
    }
  }
];

export const IBADAN_JOBS: IbadanJobItem[] = [
  {
    id: 'job_bodija_trade',
    locationName: 'Bodija Market',
    payNaira: 12000,
    xpReward: 25,
    energyCost: 22,
    hungerCost: 18,
    minLevel: 1,
    translations: {
      en: {
        title: 'Bodija Market Supply Run',
        desc: 'Help organize wholesale produce stalls and assist shoppers.'
      },
      pcm: {
        title: 'Bodija Market Hustle',
        desc: 'Help arrange market goods and attend to customers.'
      }
    }
  },
  {
    id: 'job_iwo_transit',
    locationName: 'Iwo Road Interchange',
    payNaira: 16500,
    xpReward: 30,
    energyCost: 28,
    hungerCost: 22,
    minLevel: 1,
    translations: {
      en: {
        title: 'Iwo Road–Challenge Dispatch',
        desc: 'Coordinate safe passenger routes between Iwo Road and Challenge.'
      },
      pcm: {
        title: 'Iwo Road–Challenge Route Run',
        desc: 'Coordinate passenger trips between Iwo Road and Challenge.'
      }
    }
  },
  {
    id: 'job_oluyole_tech',
    locationName: 'Oluyole / Cocoa House',
    payNaira: 24000,
    xpReward: 40,
    energyCost: 30,
    hungerCost: 24,
    minLevel: 2,
    translations: {
      en: {
        title: 'Dugbe & Oluyole Digital Analyst',
        desc: 'Verify civic data and build web dashboards at Cocoa House Hub.'
      },
      pcm: {
        title: 'Dugbe & Oluyole Tech Work',
        desc: 'Verify civic data and build apps for Cocoa House Tech Hub.'
      }
    }
  },
  {
    id: 'job_ui_fellow',
    locationName: 'University of Ibadan',
    payNaira: 32000,
    xpReward: 55,
    energyCost: 32,
    hungerCost: 25,
    minLevel: 3,
    translations: {
      en: {
        title: 'UI Civic Education Fellow',
        desc: 'Lead voter literacy workshops at Trenchard Hall for first-time voters.'
      },
      pcm: {
        title: 'UI Civic Education Fellow',
        desc: 'Teach first-time voters how elections work for Trenchard Hall.'
      }
    }
  }
];

export const IBADAN_LIVE_EVENTS: IbadanLiveEvent[] = [
  {
    id: 'evt_challenge_rally',
    landmarkName: 'Challenge Polling Unit 04',
    rewardNaira: 20000,
    rewardXp: 80,
    badgeTag: 'LIVE TODAY',
    actionType: 'election_sim',
    translations: {
      en: {
        title: 'Challenge Election Readiness Drive',
        desc: 'Complete the 6-step fictional Election Day Simulator to claim a ₦20,000 civic bonus!',
        cta: 'Join Challenge Event'
      },
      pcm: {
        title: 'Challenge Election Practice Drive',
        desc: 'Finish di 6-step Election Day Simulator to collect ₦20,000 bonus!',
        cta: 'Join Challenge Event'
      }
    }
  },
  {
    id: 'evt_cocoa_factcheck',
    landmarkName: 'Cocoa House, Dugbe',
    rewardNaira: 15000,
    rewardXp: 65,
    badgeTag: 'HOT CHALLENGE',
    actionType: 'academy',
    category: 'misinformation',
    translations: {
      en: {
        title: 'Cocoa House Fake News Bust',
        desc: 'Pass the Spotting Misinformation challenge at Cocoa House for ₦15,000 + 65 XP.',
        cta: 'Start Fact-Check Challenge'
      },
      pcm: {
        title: 'Cocoa House Fake News Catch',
        desc: 'Pass di Fake News challenge for Cocoa House collect ₦15,000 + 65 XP.',
        cta: 'Start Fact-Check Challenge'
      }
    }
  },
  {
    id: 'evt_mapo_townhall',
    landmarkName: 'Mapo Hall, Oja Oba',
    rewardNaira: 18000,
    rewardXp: 70,
    badgeTag: 'TOWN HALL LIVE',
    actionType: 'academy',
    category: 'governance',
    translations: {
      en: {
        title: 'Mapo Hall Open Budget Forum',
        desc: 'Complete the Governance & Accountability challenge at Mapo Hill for ₦18,000!',
        cta: 'Attend Mapo Forum'
      },
      pcm: {
        title: 'Mapo Hall Open Budget Meeting',
        desc: 'Finish di Governance & Budget challenge for Mapo Hill collect ₦18,000!',
        cta: 'Enter Mapo Forum'
      }
    }
  },
  {
    id: 'evt_bodija_hustle',
    landmarkName: 'Bodija Market & Oluyole',
    rewardNaira: 10000,
    rewardXp: 45,
    badgeTag: 'DAILY HUSTLE',
    actionType: 'work',
    translations: {
      en: {
        title: 'Ibadan Morning Hustle Bonus',
        desc: 'Complete any work shift today to earn an extra ₦10,000 + 45 XP reward!',
        cta: 'Go to Work Hub'
      },
      pcm: {
        title: 'Ibadan Morning Hustle Bonus',
        desc: 'Finish any work shift today collect extra ₦10,000 + 45 XP bonus!',
        cta: 'Go Work Hub'
      }
    }
  }
];

export interface MallItem {
  id: string;
  store: 'Shoprite (Palms)' | 'FoodCo' | 'Ventura Mall' | 'Osuntokun' | 'First Health Synergy';
  price: number;
  healthDelta: number;
  energyDelta: number;
  hungerDelta: number;
  xpDelta: number;
  translations: Record<LanguageCode, { name: string; desc: string }>;
}

export const IBADAN_MALL_ITEMS: MallItem[] = [
  {
    id: 'mall_foodco_groceries',
    store: 'FoodCo',
    price: 6000,
    healthDelta: 15,
    energyDelta: 25,
    hungerDelta: 70,
    xpDelta: 10,
    translations: {
      en: { name: 'FoodCo Fresh Bread & Grocery Basket', desc: 'Stock up at FoodCo (+70 Hunger, +25 Energy, +15 Health).' },
      pcm: { name: 'FoodCo Fresh Bread & Provisions', desc: 'Shop for FoodCo (+70 Hunger, +25 Energy, +15 Health).' }
    }
  },
  {
    id: 'mall_shoprite_combo',
    store: 'Shoprite (Palms)',
    price: 9500,
    healthDelta: 20,
    energyDelta: 45,
    hungerDelta: 85,
    xpDelta: 20,
    translations: {
      en: { name: 'Shoprite Palms Mega Shopping & Lounge', desc: 'Full Ring Road mall spree (+85 Hunger, +45 Energy, +20 Health).' },
      pcm: { name: 'Shoprite Palms Big Shopping', desc: 'Ring Road mall flex (+85 Hunger, +45 Energy, +20 Health).' }
    }
  },
  {
    id: 'mall_ventura_cinema',
    store: 'Ventura Mall',
    price: 5500,
    healthDelta: 15,
    energyDelta: 55,
    hungerDelta: 20,
    xpDelta: 25,
    translations: {
      en: { name: 'Ventura Samonda Cinema & Popcorn', desc: 'Relax with a movie at Samonda (+55 Energy, +15 Health, +25 XP).' },
      pcm: { name: 'Ventura Samonda Cinema & Popcorn', desc: 'Watch film chill for Samonda (+55 Energy, +15 Health, +25 XP).' }
    }
  },
  {
    id: 'mall_osuntokun_cafe',
    store: 'Osuntokun',
    price: 7000,
    healthDelta: 20,
    energyDelta: 40,
    hungerDelta: 50,
    xpDelta: 30,
    translations: {
      en: { name: 'Osuntokun Avenue Cafe & Networking', desc: 'Meet Ibadan builders on Osuntokun (+50 Hunger, +40 Energy, +30 XP).' },
      pcm: { name: 'Osuntokun Avenue Cafe & Chill', desc: 'Connect with sharp Ibadan people (+50 Hunger, +40 Energy, +30 XP).' }
    }
  }
];

export const FIRST_HEALTH_ITEMS: MallItem[] = [
  {
    id: 'fh_vitamins',
    store: 'First Health Synergy',
    price: 2500,
    healthDelta: 30,
    energyDelta: 25,
    hungerDelta: 0,
    xpDelta: 15,
    translations: {
      en: { name: 'First Health Multivitamin & Electrolytes', desc: 'Boost immunity & synergy (+30 Health, +25 Energy).' },
      pcm: { name: 'First Health Vitamin & Boosters', desc: 'Charge body well (+30 Health, +25 Energy).' }
    }
  },
  {
    id: 'fh_first_aid',
    store: 'First Health Synergy',
    price: 4500,
    healthDelta: 65,
    energyDelta: 20,
    hungerDelta: 0,
    xpDelta: 20,
    translations: {
      en: { name: 'First Health Rapid Care Pack', desc: 'Fast clinic recovery (+65 Health, +20 Energy).' },
      pcm: { name: 'First Health Sharp Recovery Pack', desc: 'Quick clinic care (+65 Health, +20 Energy).' }
    }
  },
  {
    id: 'fh_synergy_gym',
    store: 'First Health Synergy',
    price: 6000,
    healthDelta: 100,
    energyDelta: 100,
    hungerDelta: 60,
    xpDelta: 35,
    translations: {
      en: { name: 'Dynamic Synergy Full Wellness Reset', desc: 'Maxes Health & Energy to 100% + Smoothie — triggers +25% Peak Synergy!' },
      pcm: { name: 'Dynamic Synergy Full Body Reset', desc: 'Full Health & Energy 100% + Smoothie — unlock +25% Peak Synergy!' }
    }
  }
];

export interface HomeFurnitureItem {
  id: string;
  price: number;
  perk: string;
  translations: Record<LanguageCode, { name: string; desc: string }>;
}

export const IBADAN_FURNITURE: HomeFurnitureItem[] = [
  {
    id: 'furn_plants',
    price: 12000,
    perk: '+Cozy Aesthetics & +10% Rest',
    translations: {
      en: {
        name: 'Indoor Palms & Ibadan Wall Art',
        desc: 'Adds lush indoor potted plants and framed art to your 3D living room.'
      },
      pcm: {
        name: 'Fine Indoor Plants & Wall Art',
        desc: 'Decorate your 3D parlour with fine flowers and wall frame.'
      }
    }
  },
  {
    id: 'furn_ac',
    price: 22000,
    perk: '+Cool Comfort & Better Sleep',
    translations: {
      en: {
        name: 'Split Air Conditioner (1.5 HP)',
        desc: 'Installs a cool split AC unit on your 3D wall — beats Ibadan heat!'
      },
      pcm: {
        name: 'Original Split AC (1.5 HP)',
        desc: 'Mount sharp AC for your 3D wall — no more Ibadan heat!'
      }
    }
  },
  {
    id: 'furn_console',
    price: 28000,
    perk: '+2x TV Relaxation Bonus',
    translations: {
      en: {
        name: 'Next-Gen Gaming Console',
        desc: 'Appears on your 3D TV stand and doubles Energy & XP when relaxing at the TV.'
      },
      pcm: {
        name: 'Next-Gen PlayStation Setup',
        desc: 'Show for your 3D TV stand and double Energy & XP when you chill.'
      }
    }
  },
  {
    id: 'furn_laptop',
    price: 30000,
    perk: 'Unlocks Remote Work Desk',
    translations: {
      en: {
        name: 'Executive Desk & Tech Laptop',
        desc: 'Places a study desk & glowing laptop in your 3D room for remote Ibadan tech work!'
      },
      pcm: {
        name: 'Tech Desk & Laptop Setup',
        desc: 'Put work desk & laptop inside your 3D room to hustle from house!'
      }
    }
  },
  {
    id: 'furn_inverter',
    price: 35000,
    perk: '24/7 Solar Power (No NEPA Stress)',
    translations: {
      en: {
        name: 'Solar Inverter & Battery Bank',
        desc: 'Installs a glowing solar inverter unit in your 3D house — constant light!'
      },
      pcm: {
        name: 'Solar Inverter & Big Battery',
        desc: '24/7 constant light inside your 3D house — NEPA no fit disturb you!'
      }
    }
  }
];

export interface IbadanBusinessItem {
  id: string;
  area: string;
  price: number;
  passiveIncome: number;
  xpBonus: number;
  translations: Record<LanguageCode, { name: string; desc: string }>;
}

export const IBADAN_BUSINESSES: IbadanBusinessItem[] = [
  {
    id: 'biz_pos',
    area: 'Sango / UI Gate',
    price: 55000,
    passiveIncome: 6500,
    xpBonus: 5,
    translations: {
      en: {
        name: 'POS & Mobile Money Kiosk',
        desc: 'Busy UI Gate POS stand paying +₦6,500 passive profit every time you rest.'
      },
      pcm: {
        name: 'POS & Transfer Shop (UI Gate)',
        desc: 'Sharp POS stand dey bring +₦6,500 profit every time you rest.'
      }
    }
  },
  {
    id: 'biz_amala',
    area: 'Bodija Market',
    price: 110000,
    passiveIncome: 14000,
    xpBonus: 10,
    translations: {
      en: {
        name: 'Bodija Amala & Bole Joint',
        desc: 'Popular lunch spot paying +₦14,000 passive profit every rest.'
      },
      pcm: {
        name: 'Bodija Amala & Bole Spot',
        desc: 'Sweet food joint dey pay +₦14,000 passive profit every rest.'
      }
    }
  },
  {
    id: 'biz_micra_fleet',
    area: 'Iwo Road – Challenge',
    price: 190000,
    passiveIncome: 25000,
    xpBonus: 15,
    translations: {
      en: {
        name: 'Ibadan Micra Taxi Fleet',
        desc: '2 commercial Micras plying Ring Road — +₦25,000 passive profit every rest!'
      },
      pcm: {
        name: 'Ibadan Micra Taxi Fleet',
        desc: '2 yellow Micra dey run Ring Road — +₦25,000 profit every rest!'
      }
    }
  },
  {
    id: 'biz_tech_studio',
    area: 'Cocoa House, Dugbe',
    price: 320000,
    passiveIncome: 45000,
    xpBonus: 30,
    translations: {
      en: {
        name: 'Dugbe Civic Tech & Media Studio',
        desc: 'Top Ibadan studio — +₦45,000 passive income & +30 Civic XP every rest!'
      },
      pcm: {
        name: 'Dugbe Tech & Media Studio',
        desc: 'Big Ibadan studio — +₦45,000 profit & +30 Civic XP every rest!'
      }
    }
  }
];

export function hasPeakHealthSynergy(profile: {
  health?: number;
  energy: number;
  hunger: number;
}): boolean {
  return (profile.health ?? 100) >= 80 && profile.energy >= 75 && profile.hunger >= 75;
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function getHomeById(id: string): IbadanHomeItem {
  return IBADAN_HOMES.find((h) => h.id === id) ?? IBADAN_HOMES[0];
}

export function getCarById(id: string): IbadanCarItem {
  return IBADAN_CARS.find((c) => c.id === id) ?? IBADAN_CARS[0];
}
