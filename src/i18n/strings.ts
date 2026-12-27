import type { LanguageCode, QuestionCategory } from '../types/domain';

export const UI_STRINGS: Record<LanguageCode, Record<string, string>> = {
  en: {
    appTitle: 'Ibadan Life',
    appSubtitle: 'The Voter Challenge',
    disclaimerShort:
      'Independent civic education game — not affiliated with INEC or any political party. All simulation parties and candidates are fictional.',
    navHome: 'Dashboard',
    navTown: 'Ibadan 3D',
    navAcademy: 'Academy',
    navMission: 'Election Sim',
    navProfile: 'Profile',
    navHelp: 'Help',
    offlineReady: 'Offline Ready',
    welcomeTitle: 'E kaabo to Ibadan Life!',
    welcomeDesc:
      'Explore 3D Ibadan—from Cocoa House & Mapo Hall to UI Gate, Bodija Market, Agodi Gardens, and Challenge—meet locals, and master your voter rights 100% offline.',
    chooseLanguage: 'Choose your language',
    chooseGraphics: 'Visual mode for 3D Ibadan',
    graphicsAuto: 'Auto (Recommended — adapts to device memory)',
    graphics3d: '3D Ibadan Life (Interactive low-poly city)',
    graphics2d: 'Lite 2D Map (Best for 2 GB RAM & battery saving)',
    startLearning: 'Enter Ibadan (Guest Mode)',
    civicXp: 'Civic XP',
    level: 'Level',
    nextLevelAt: 'Next level at',
    dailyChallenge: 'Recommended Next Step',
    exploreTown: 'Explore Unity Town (3D)',
    startAcademy: 'Open Voter Academy',
    startMission: 'Play Election Day Simulator',
    questionsCount: 'questions',
    startQuiz: 'Start Practice Quiz',
    nextQuestion: 'Next Question',
    finishQuiz: 'See Results',
    correct: 'Correct!',
    incorrect: 'Not quite — here is why:',
    sourceLabel: 'Verified reference:',
    quizComplete: 'Quiz Complete!',
    xpEarned: 'Civic XP Earned',
    playAgain: 'Practice Again',
    backToCategories: 'All Categories',
    missionComplete: 'Mission Complete!',
    step: 'Step',
    of: 'of',
    continue: 'Continue',
    comingSoon: 'Coming in Phase 2',
    lockedMultiplayer: 'Coming in Phase 4',
    toggle2d: 'Switch to 2D Map',
    toggle3d: 'Switch to 3D Town',
    syncPending: 'offline events queued for future cloud sync',
    achievementsTitle: 'Civic Badges',
    settingsTitle: 'Preferences',
    displayName: 'Display Name',
    resetProgress: 'Reset Local Progress',
    resetConfirm: 'Reset all local XP, badges, and progress on this device?',
    helpTitle: 'Official Resources & Neutrality',
    neutralityHeading: 'Strict Non-Partisan Commitment',
    neutralityBody:
      'Nigeria Decides never endorses parties or candidates, never collects your voting intention or Voter Identification Number (VIN), and measures learning progress only.'
  },
  pcm: {
    appTitle: 'Ibadan Life',
    appSubtitle: 'The Voter Challenge',
    disclaimerShort:
      'Dis na independent civic education game — e no get tie with INEC or any political party. All parties and candidates for simulation na make-believe.',
    navHome: 'Dashboard',
    navTown: 'Ibadan 3D',
    navAcademy: 'Academy',
    navMission: 'Election Sim',
    navProfile: 'Profile',
    navHelp: 'Help',
    offlineReady: 'Dey Work Offline',
    welcomeTitle: 'E kaabo to Ibadan Life!',
    welcomeDesc:
      'Waka enter 3D Ibadan—from Cocoa House & Mapo Hall reach UI Gate, Bodija Market, Agodi Gardens, and Challenge—yarn with people and sabi your voter rights 100% offline.',
    chooseLanguage: 'Choose your language',
    chooseGraphics: 'How you wan see 3D Ibadan',
    graphicsAuto: 'Auto (Recommended — e go match your phone power)',
    graphics3d: '3D Ibadan Life (Interactive low-poly city)',
    graphics2d: 'Lite 2D Map (Best for 2 GB RAM & battery saving)',
    startLearning: 'Enter Ibadan (Guest Mode)',
    civicXp: 'Civic XP',
    level: 'Level',
    nextLevelAt: 'Next level na',
    dailyChallenge: 'Wetin Make You Do Next',
    exploreTown: 'Waka Enter Unity Town (3D)',
    startAcademy: 'Open Voter Academy',
    startMission: 'Play Election Day Practice',
    questionsCount: 'questions',
    startQuiz: 'Start Practice Quiz',
    nextQuestion: 'Next Question',
    finishQuiz: 'See Your Result',
    correct: 'Correct! You sabi!',
    incorrect: 'No be dat one — see why:',
    sourceLabel: 'Official source:',
    quizComplete: 'You Don Finish Quiz!',
    xpEarned: 'Civic XP Wey You Win',
    playAgain: 'Try Am Again',
    backToCategories: 'All Categories',
    missionComplete: 'Mission Complete!',
    step: 'Step',
    of: 'out of',
    continue: 'Continue',
    comingSoon: 'Dey Come for Phase 2',
    lockedMultiplayer: 'Dey Come for Phase 4',
    toggle2d: 'Switch to 2D Map',
    toggle3d: 'Switch to 3D Town',
    syncPending: 'offline events dey wait for cloud sync later',
    achievementsTitle: 'Civic Badges',
    settingsTitle: 'Settings',
    displayName: 'Your Name',
    resetProgress: 'Reset Local Progress',
    resetConfirm: 'You sure say you wan wipe all your XP and badges for dis phone?',
    helpTitle: 'Official Links & Neutrality',
    neutralityHeading: 'We No Support Any Party',
    neutralityBody:
      'Nigeria Decides no dey support any party or candidate, we no dey ask who you wan vote for or your VIN, and XP na only for wetin you learn.'
  }
};

export const CATEGORY_META: Record<
  QuestionCategory,
  { en: { title: string; desc: string }; pcm: { title: string; desc: string }; accent: string }
> = {
  democracy: {
    en: {
      title: 'Democracy & Rights',
      desc: 'Constitutional rights, separation of powers, and citizen duties.'
    },
    pcm: {
      title: 'Democracy & Rights',
      desc: 'Your rights for constitution, how government share power, and citizen duty.'
    },
    accent: 'from-emerald-500 to-teal-600'
  },
  electoral_process: {
    en: {
      title: 'Electoral Process',
      desc: 'Voter registration, PVC, accreditation, secret ballot, and collation.'
    },
    pcm: {
      title: 'How Voting Dey Work',
      desc: 'Voter registration, PVC, accreditation, secret ballot, and result counting.'
    },
    accent: 'from-amber-500 to-orange-600'
  },
  misinformation: {
    en: {
      title: 'Spotting Misinformation',
      desc: 'Verify WhatsApp forwards, doctored screenshots, and fake election dates.'
    },
    pcm: {
      title: 'Catch Fake News',
      desc: 'Check WhatsApp broadcast, edited screenshots, and fake election news.'
    },
    accent: 'from-sky-500 to-indigo-600'
  },
  governance: {
    en: {
      title: 'Government & Accountability',
      desc: 'Federal, State, and Local Government roles and public budgets.'
    },
    pcm: {
      title: 'Government & Accountability',
      desc: 'Work of Federal, State, and Local Government plus public money.'
    },
    accent: 'from-violet-500 to-purple-600'
  }
};

export function t(lang: LanguageCode, key: string): string {
  return UI_STRINGS[lang]?.[key] ?? UI_STRINGS.en[key] ?? key;
}
