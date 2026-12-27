export type LanguageCode = 'en' | 'pcm';

export type GraphicsMode = 'auto' | '3d' | '2d';

export type QuestionCategory =
  | 'democracy'
  | 'electoral_process'
  | 'misinformation'
  | 'governance';

export interface LocalizedQuestionText {
  prompt: string;
  options: string[];
  explanation: string;
}

export interface QuestionRecord {
  id: string;
  pack_id: string;
  category: QuestionCategory;
  difficulty: 1 | 2 | 3;
  question_type: 'single_choice' | 'fact_check';
  correct_option: number;
  source_id: string;
  translations: Record<LanguageCode, LocalizedQuestionText>;
}

export interface SourceRecord {
  id: string;
  title: string;
  organization: string;
  url: string;
  verified_at: string;
  review_due_at: string;
}

export interface ContentPack {
  id: string;
  module: 'academy' | 'election_sim' | 'fact_checker' | 'governance';
  version: number;
  languages: LanguageCode[];
}

export interface MissionChoice {
  text: string;
  is_correct: boolean;
  feedback: string;
}

export interface LocalizedMissionStep {
  speaker: string;
  prompt: string;
  tip?: string;
  choices: MissionChoice[];
}

export interface MissionStep {
  id: string;
  step_order: number;
  hotspot_id: string;
  step_type: 'choice' | 'inspect';
  payload: Record<LanguageCode, LocalizedMissionStep>;
}

export interface MissionRecord {
  id: string;
  pack_id: string;
  module: 'election_sim';
  scene_key: 'polling_unit';
  required_level: number;
  xp_reward: number;
  source_id: string;
  translations: Record<LanguageCode, { title: string; summary: string }>;
  steps: MissionStep[];
}

export interface LocalProfile {
  id: string; // 'local_guest' until upgraded
  display_name: string;
  avatar_id: string;
  preferred_language: LanguageCode;
  graphics_mode: GraphicsMode;
  onboarding_completed: boolean;
  civic_xp: number;
  civic_level: 1 | 2 | 3 | 4 | 5;
  competitive_points: number;
  created_at: string;
  updated_at: string;
}

export interface ProgressRecord {
  id: string; // `${entity_type}:${entity_id}`
  entity_type: 'mission' | 'quiz_category';
  entity_id: string;
  status: 'in_progress' | 'completed';
  best_score: number;
  attempts: number;
  completed_at?: string;
  last_synced_at?: string;
}

export interface UnlockedAchievement {
  achievement_id: string;
  unlocked_at: string;
}

export interface SyncEvent {
  event_id: string;
  event_type: 'QUIZ_COMPLETED' | 'MISSION_COMPLETED' | 'ACHIEVEMENT_UNLOCKED';
  payload: Record<string, unknown>;
  status: 'pending' | 'syncing' | 'failed';
  created_at: string;
}

export interface AchievementDefinition {
  id: string;
  icon: string;
  translations: Record<LanguageCode, { title: string; description: string }>;
}

export type AppScreen =
  | 'home'
  | 'town'
  | 'academy'
  | 'election_sim'
  | 'profile'
  | 'help';
