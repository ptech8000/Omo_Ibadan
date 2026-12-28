import type { LanguageCode } from '../types/domain';

export interface ScenarioChoice {
  id: string;
  healthDelta: number;
  energyDelta: number;
  hungerDelta: number;
  nairaDelta: number;
  xpDelta: number;
  fatalRisk?: boolean; // Can directly drop health to 0 if chosen recklessly
  translations: Record<
    LanguageCode,
    {
      label: string;
      outcome: string;
      deathReason?: string;
    }
  >;
}

export interface RealLifeScenario {
  id: string;
  area: string;
  tag: string;
  position: [number, number, number];
  walkPoint: [number, number];
  translations: Record<LanguageCode, { title: string; situation: string }>;
  choices: ScenarioChoice[];
}

export const IBADAN_REAL_LIFE_SCENARIOS: RealLifeScenario[] = [
  {
    id: 'scn_gen_fumes',
    area: 'Mokola / Sango',
    tag: 'HOME SAFETY',
    position: [-14.2, 0, -9.8],
    walkPoint: [-12.2, -9.8],
    translations: {
      en: {
        title: 'Midnight Blackout & Generator Fumes',
        situation:
          'IBEDC takes light at 11 PM during hot weather in Mokola. A neighbor suggests putting your small "I-better-pass-my-neighbor" generator right inside your corridor so nobody steals it.'
      },
      pcm: {
        title: 'Midnight Light Out & Gen Smoke',
        situation:
          'NEPA carry light 11 PM for hot Mokola night. Neighbor talk say make you put your small gen inside corridor so thief no go carry am.'
      }
    },
    choices: [
      {
        id: 'inside',
        healthDelta: -100,
        energyDelta: -30,
        hungerDelta: 0,
        nairaDelta: 0,
        xpDelta: 0,
        fatalRisk: true,
        translations: {
          en: {
            label: 'Put the generator inside the corridor & lock the door',
            outcome: 'Carbon monoxide fumes filled the room while you slept! You collapsed and were rushed to UCH Ibadan.',
            deathReason: 'Carbon monoxide poisoning from running a generator indoors.'
          },
          pcm: {
            label: 'Put di gen inside corridor lock door',
            outcome: 'Gen smoke (carbon monoxide) full everywhere as you sleep! You faint and dem rush you go UCH Ibadan.',
            deathReason: 'Carbon monoxide smoke from running generator indoors.'
          }
        }
      },
      {
        id: 'outside',
        healthDelta: 0,
        energyDelta: 15,
        hungerDelta: -5,
        nairaDelta: -2000,
        xpDelta: 30,
        translations: {
          en: {
            label: 'Chain the generator outside in open air & buy fuel (₦2,000)',
            outcome: 'Safe choice! Fresh air kept you safe all night and you rested well.'
          },
          pcm: {
            label: 'Chain di gen outside for open air buy fuel (₦2,000)',
            outcome: 'Wise move! Fresh air save your life and you sleep well.'
          }
        }
      },
      {
        id: 'fan',
        healthDelta: 5,
        energyDelta: 5,
        hungerDelta: -5,
        nairaDelta: 0,
        xpDelta: 20,
        translations: {
          en: {
            label: 'Use rechargeable fan and save your fuel money',
            outcome: 'Smart and budget-friendly! You stayed safe and kept your cash.'
          },
          pcm: {
            label: 'Use rechargeable fan save your fuel money',
            outcome: 'Sharp move! You stay safe and your money remain intact.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_iwo_micra',
    area: 'Iwo Road Interchange',
    tag: 'STREET COMMUTE',
    position: [15.8, 0, -0.4],
    walkPoint: [15.8, 2.2],
    translations: {
      en: {
        title: 'Moving Micra Rush at Iwo Road',
        situation:
          'You are running late for work. A packed yellow Micra slows down slightly at Iwo Road without stopping while the conductor shouts "Challenge! Enter fast!"'
      },
      pcm: {
        title: 'Moving Micra Rush for Iwo Road',
        situation:
          'You dey late for work. One full yellow Micra slow down small for Iwo Road without stopping, conductor dey shout "Challenge! Jump enter!"'
      }
    },
    choices: [
      {
        id: 'jump',
        healthDelta: -55,
        energyDelta: -20,
        hungerDelta: -5,
        nairaDelta: -3000,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Sprint and jump onto the moving Micra',
            outcome: 'You slipped on the wet asphalt and hit your knee hard! Lost 55 Health and paid ₦3,000 for first aid.',
            deathReason: 'Fatal fall while trying to board a moving Micra at Iwo Road.'
          },
          pcm: {
            label: 'Run jump enter di moving Micra',
            outcome: 'Your leg slip for road you jam ground! You lose 55 Health spend ₦3,000 for bandage.',
            deathReason: 'Serious accident trying to jump onto a moving Micra at Iwo Road.'
          }
        }
      },
      {
        id: 'wait',
        healthDelta: 5,
        energyDelta: -5,
        hungerDelta: -5,
        nairaDelta: -500,
        xpDelta: 25,
        translations: {
          en: {
            label: 'Wait 2 minutes for the next Micra that stops properly (₦500)',
            outcome: 'Safe boarding! You arrived at Challenge in one piece and even helped an elder board.'
          },
          pcm: {
            label: 'Wait 2 minutes enter next Micra wey park well (₦500)',
            outcome: 'Correct! You reach Challenge safely with zero scratch.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_malaria',
    area: 'Bodija / UCH',
    tag: 'HEALTH ALERT',
    position: [14.8, 0, -10.0],
    walkPoint: [12.6, -10.0],
    translations: {
      en: {
        title: 'Sudden Fever & Shivering',
        situation:
          'You wake up with a pounding headache, bitter mouth, and chills. Your friend says "Just drink agbo and go hustle," while UCH Ibadan clinic is nearby.'
      },
      pcm: {
        title: 'Body Hot & Malaria Chills',
        situation:
          'You wake up with heavy headache and cold dey catch you. Your guy talk say "Ignore am go hustle," while UCH Ibadan hospital dey near you.'
      }
    },
    choices: [
      {
        id: 'uch',
        healthDelta: 45,
        energyDelta: 15,
        hungerDelta: 0,
        nairaDelta: -4000,
        xpDelta: 30,
        translations: {
          en: {
            label: 'Get tested and treated properly at UCH Ibadan (₦4,000)',
            outcome: 'Doctor confirmed early malaria and treated it fast! Your Health bounced back strong.'
          },
          pcm: {
            label: 'Go do proper test & treatment for UCH Ibadan (₦4,000)',
            outcome: 'Doctor catch di malaria early treat you sharp sharp! Your Health bounce back.'
          }
        }
      },
      {
        id: 'ignore',
        healthDelta: -60,
        energyDelta: -35,
        hungerDelta: -15,
        nairaDelta: 0,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Ignore the fever and force yourself to work',
            outcome: 'Severe malaria hit you hard at Dugbe! You collapsed with -60 Health.',
            deathReason: 'Untreated severe malaria after ignoring fever symptoms.'
          },
          pcm: {
            label: 'Ignore di fever force yourself go hustle',
            outcome: 'Heavy malaria knock you down for Dugbe! You lose 60 Health.',
            deathReason: 'Untreated severe malaria in Ibadan.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_flood',
    area: 'Challenge / Oke-Ado',
    tag: 'IBADAN RAIN',
    position: [2.8, 0, 13.4],
    walkPoint: [2.8, 11.0],
    translations: {
      en: {
        title: 'Heavy Ibadan Rain & Flash Flood',
        situation:
          'A heavy evening storm floods the drainage along Oke-Ado. Water is rushing fast across the street near a hidden open culvert.'
      },
      pcm: {
        title: 'Heavy Ibadan Rain & Flood',
        situation:
          'Heavy rain fall flood Oke-Ado road. Water dey rush fast pass gutter wey nobody fit see.'
      }
    },
    choices: [
      {
        id: 'wade',
        healthDelta: -70,
        energyDelta: -25,
        hungerDelta: -10,
        nairaDelta: -2000,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Wade straight through the knee-deep rushing flood',
            outcome: 'You stepped into a hidden gutter! Badly bruised (-70 Health) and dropped ₦2,000.',
            deathReason: 'Swept into a flooded open drainage during heavy rain at Oke-Ado.'
          },
          pcm: {
            label: 'Enter di rushing flood waka pass by force',
            outcome: 'Your leg enter hidden gutter! You wound badly (-70 Health) and lose ₦2,000.',
            deathReason: 'Fell into flooded drainage during heavy Ibadan rain.'
          }
        }
      },
      {
        id: 'shelter',
        healthDelta: 5,
        energyDelta: 5,
        hungerDelta: -5,
        nairaDelta: 3000,
        xpDelta: 40,
        translations: {
          en: {
            label: 'Wait under shelter & warn other pedestrians about the open gutter',
            outcome: 'A grateful shop owner tipped you ₦3,000 for preventing accidents! +40 Civic XP.'
          },
          pcm: {
            label: 'Wait under shed warn people about di open gutter',
            outcome: 'Shop owner appreciate you with ₦3,000 because you save people! +40 Civic XP.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_dugbe_scam',
    area: 'Dugbe / Cocoa House',
    tag: 'MONEY SCAM',
    position: [-18.0, 0, 8.6],
    walkPoint: [-15.6, 8.6],
    translations: {
      en: {
        title: '“Double Your Money” Pitch at Dugbe',
        situation:
          'A slick stranger outside Cocoa House claims an investment app turns ₦10,000 into ₦40,000 in 30 minutes if you transfer right now.'
      },
      pcm: {
        title: '“Double Your Money” Format for Dugbe',
        situation:
          'One sharp guy outside Cocoa House say if you send ₦10,000 now, e go turn ₦40,000 inside 30 minutes.'
      }
    },
    choices: [
      {
        id: 'send',
        healthDelta: -10,
        energyDelta: -15,
        hungerDelta: 0,
        nairaDelta: -10000,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Transfer ₦10,000 immediately before the "slot closes"',
            outcome: 'Classic scam! The stranger vanished and blocked your number. You lost ₦10,000.'
          },
          pcm: {
            label: 'Send ₦10,000 sharp sharp before slot finish',
            outcome: 'Otilo! Na scam—di guy block you immediately. You lose ₦10,000.'
          }
        }
      },
      {
        id: 'verify',
        healthDelta: 0,
        energyDelta: -5,
        hungerDelta: 0,
        nairaDelta: 5000,
        xpDelta: 45,
        translations: {
          en: {
            label: 'Refuse & warn nearby students about Ponzi red flags',
            outcome: 'You saved two UI students from losing their fees! Earned ₦5,000 civic appreciation + 45 XP.'
          },
          pcm: {
            label: 'Refuse & warn UI students make dem no fall maga',
            outcome: 'You save two students from scam! Collect ₦5,000 reward + 45 XP.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_spoilt_food',
    area: 'Sango Roadside',
    tag: 'FOOD SAFETY',
    position: [-4.2, 0, -14.2],
    walkPoint: [-2.4, -12.4],
    translations: {
      en: {
        title: 'Cheap Uncovered Roadside Meat',
        situation:
          'You are super hungry after a long day. A vendor offers super cheap cold meat sitting uncovered in the sun for ₦500, while Iya Basira’s hot Amala is ₦3,500.'
      },
      pcm: {
        title: 'Cheap Cold Meat for Roadside',
        situation:
          'Belle dey bite you badly. One seller dey sell cheap cold meat under hot sun for ₦500, while Iya Basira hot Amala na ₦3,500.'
      }
    },
    choices: [
      {
        id: 'cheap_meat',
        healthDelta: -50,
        energyDelta: -25,
        hungerDelta: 15,
        nairaDelta: -500,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Buy the ₦500 uncovered cold meat',
            outcome: 'Terrible food poisoning! Severe stomach cramps cost you -50 Health.',
            deathReason: 'Severe food poisoning from contaminated roadside food.'
          },
          pcm: {
            label: 'Buy di ₦500 cold meat chop',
            outcome: 'Running stomach scatter you! Severe food poisoning (-50 Health).',
            deathReason: 'Severe food poisoning in Sango.'
          }
        }
      },
      {
        id: 'clean_buka',
        healthDelta: 15,
        energyDelta: 25,
        hungerDelta: 55,
        nairaDelta: -3500,
        xpDelta: 15,
        translations: {
          en: {
            label: 'Pay ₦3,500 for clean, piping-hot Amala & Ewedu',
            outcome: 'Clean, hot, and nutritious! Your Hunger, Energy, and Health all went up.'
          },
          pcm: {
            label: 'Pay ₦3,500 chop clean hot Amala & Ewedu',
            outcome: 'Better food! Your belle full and your Health & Energy boost.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_night_shortcut',
    area: 'Ring Road Night',
    tag: 'NIGHT SAFETY',
    position: [-9.8, 0, 15.8],
    walkPoint: [-9.8, 13.2],
    translations: {
      en: {
        title: 'Dark Shortcut at 10:30 PM',
        situation:
          'You finished late near Ring Road. Walking through a pitch-black bush shortcut saves ₦1,500 transport fare, or you can take a lit main-road Micra.'
      },
      pcm: {
        title: 'Dark Shortcut for 10:30 PM',
        situation:
          'You close late for Ring Road. Dark bush shortcut go save you ₦1,500 transport, or you fit enter Micra for main road.'
      }
    },
    choices: [
      {
        id: 'shortcut',
        healthDelta: -65,
        energyDelta: -20,
        hungerDelta: -10,
        nairaDelta: -8000,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Take the pitch-black shortcut alone to save ₦1,500',
            outcome: 'You were ambushed in the dark! Lost ₦8,000 and suffered -65 Health injuries.',
            deathReason: 'Fatal injury during a late-night ambush on an unlit shortcut.'
          },
          pcm: {
            label: 'Enter di dark shortcut alone save ₦1,500',
            outcome: 'Area boys jam you for dark! You lose ₦8,000 and wound badly (-65 Health).',
            deathReason: 'Fatal attack on a dark late-night shortcut near Ring Road.'
          }
        }
      },
      {
        id: 'main_road',
        healthDelta: 5,
        energyDelta: 0,
        hungerDelta: -5,
        nairaDelta: -1500,
        xpDelta: 25,
        translations: {
          en: {
            label: 'Take a busy main-road Micra home safely (₦1,500)',
            outcome: 'Smart and safe! You got home peacefully without incident.'
          },
          pcm: {
            label: 'Enter main-road Micra go house safely (₦1,500)',
            outcome: 'Sharp person! You reach house safely without wahala.'
          }
        }
      }
    ]
  },
  {
    id: 'scn_community_borehole',
    area: 'Sango / Bodija',
    tag: 'CIVIC ACTION',
    position: [10.2, 0, -17.4],
    walkPoint: [10.2, -15.0],
    translations: {
      en: {
        title: 'Street Borehole Breakdown',
        situation:
          'Your neighborhood borehole pump stopped working. Residents want someone trustworthy to track contributions transparently so the mechanic fixes it today.'
      },
      pcm: {
        title: 'Street Borehole Don Spoil',
        situation:
          'Compound borehole don spoil. Neighbors need person wey dem trust to write down everybody contribution clearly so plumber go fix am.'
      }
    },
    choices: [
      {
        id: 'organize',
        healthDelta: 10,
        energyDelta: -15,
        hungerDelta: -10,
        nairaDelta: 8000,
        xpDelta: 65,
        translations: {
          en: {
            label: 'Organize an open receipt sheet & help fix the pump',
            outcome: 'Clean water is back! Neighbors thanked you with ₦8,000 appreciation and +65 Civic XP!'
          },
          pcm: {
            label: 'Manage open receipt sheet help fix di pump',
            outcome: 'Water don dey rush again! Neighbors dash you ₦8,000 appreciation + 65 Civic XP!'
          }
        }
      },
      {
        id: 'ignore',
        healthDelta: -15,
        energyDelta: -10,
        hungerDelta: -5,
        nairaDelta: 0,
        xpDelta: 0,
        translations: {
          en: {
            label: 'Ignore the street meeting and fetch dirty stream water',
            outcome: 'The untreated water upset your stomach (-15 Health). Civic teamwork pays off!'
          },
          pcm: {
            label: 'Ignore street meeting go fetch dirty water',
            outcome: 'Dirty water spoil your belle (-15 Health). Community teamwork dey pay!'
          }
        }
      }
    ]
  }
];
