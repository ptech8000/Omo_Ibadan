-- Nigeria Decides: The Voter Challenge — Initial Supabase PostgreSQL Schema
-- Phase 1–3 foundation with Row-Level Security (RLS)

CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Civic Learner',
  avatar_id TEXT NOT NULL DEFAULT 'avatar_01',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'pcm', 'yo', 'ha', 'ig')),
  graphics_mode TEXT NOT NULL DEFAULT 'auto' CHECK (graphics_mode IN ('auto', '3d', '2d')),
  civic_xp INTEGER NOT NULL DEFAULT 0 CHECK (civic_xp >= 0),
  civic_level SMALLINT NOT NULL DEFAULT 1 CHECK (civic_level BETWEEN 1 AND 5),
  competitive_points INTEGER NOT NULL DEFAULT 0 CHECK (competitive_points >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  url TEXT NOT NULL,
  verified_at DATE NOT NULL,
  review_due_at DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS content_packs (
  id TEXT PRIMARY KEY,
  module TEXT NOT NULL CHECK (module IN ('academy', 'election_sim', 'fact_checker', 'governance')),
  version INTEGER NOT NULL DEFAULT 1,
  languages TEXT[] NOT NULL DEFAULT ARRAY['en', 'pcm'],
  checksum TEXT NOT NULL,
  is_bundled BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  pack_id TEXT NOT NULL REFERENCES content_packs(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  difficulty SMALLINT NOT NULL CHECK (difficulty BETWEEN 1 AND 3),
  question_type TEXT NOT NULL DEFAULT 'single_choice' CHECK (question_type IN ('single_choice', 'fact_check')),
  translations JSONB NOT NULL,
  correct_option SMALLINT NOT NULL,
  source_id TEXT NOT NULL REFERENCES sources(id),
  review_status TEXT NOT NULL DEFAULT 'approved' CHECK (review_status IN ('draft', 'in_review', 'approved', 'archived')),
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS missions (
  id TEXT PRIMARY KEY,
  pack_id TEXT NOT NULL REFERENCES content_packs(id) ON DELETE CASCADE,
  module TEXT NOT NULL,
  scene_key TEXT NOT NULL,
  required_level SMALLINT NOT NULL DEFAULT 1,
  xp_reward INTEGER NOT NULL DEFAULT 100,
  translations JSONB NOT NULL,
  source_id TEXT NOT NULL REFERENCES sources(id),
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS mission_steps (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  step_order SMALLINT NOT NULL,
  hotspot_id TEXT,
  step_type TEXT NOT NULL CHECK (step_type IN ('dialogue', 'choice', 'inspect', 'quiz')),
  payload JSONB NOT NULL,
  UNIQUE (mission_id, step_order)
);

CREATE TABLE IF NOT EXISTS user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('mission', 'quiz_category')),
  entity_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed')),
  best_score INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 1,
  completed_at TIMESTAMPTZ,
  last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entity_type, entity_id)
);

CREATE TABLE IF NOT EXISTS processed_sync_events (
  event_id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE processed_sync_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission_steps ENABLE ROW LEVEL SECURITY;

-- Public read access for approved educational content
CREATE POLICY "Public read sources" ON sources FOR SELECT USING (true);
CREATE POLICY "Public read content_packs" ON content_packs FOR SELECT USING (true);
CREATE POLICY "Public read approved questions" ON questions FOR SELECT USING (review_status = 'approved');
CREATE POLICY "Public read missions" ON missions FOR SELECT USING (true);
CREATE POLICY "Public read mission_steps" ON mission_steps FOR SELECT USING (true);

-- Per-user policies
CREATE POLICY "Users read own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON user_profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users manage own progress" ON user_progress FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users read own sync events" ON processed_sync_events FOR SELECT USING (auth.uid() = user_id);
