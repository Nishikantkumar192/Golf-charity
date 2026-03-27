-- Golf Charity Subscription Platform - Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  role VARCHAR(20) DEFAULT 'subscriber' CHECK (role IN ('subscriber', 'admin')),
  handicap DECIMAL(4,1),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHARITIES TABLE
CREATE TABLE IF NOT EXISTS charities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  short_description VARCHAR(500),
  image_url TEXT,
  website_url TEXT,
  category VARCHAR(100),
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  total_received DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHARITY EVENTS TABLE
CREATE TABLE IF NOT EXISTS charity_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  charity_id UUID REFERENCES charities(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  location VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SUBSCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  plan_type VARCHAR(20) NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'cancelled', 'lapsed', 'past_due')),
  stripe_subscription_id VARCHAR(255),
  stripe_customer_id VARCHAR(255),
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'GBP',
  charity_id UUID REFERENCES charities(id),
  charity_percentage DECIMAL(5,2) DEFAULT 10.00,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- GOLF SCORES TABLE
CREATE TABLE IF NOT EXISTS golf_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 45),
  played_at DATE NOT NULL,
  course_name VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for efficient score retrieval
CREATE INDEX IF NOT EXISTS idx_golf_scores_user_date ON golf_scores(user_id, played_at DESC);

-- DRAWS TABLE
CREATE TABLE IF NOT EXISTS draws (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  draw_month INTEGER NOT NULL CHECK (draw_month >= 1 AND draw_month <= 12),
  draw_year INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'simulated', 'published')),
  draw_type VARCHAR(20) DEFAULT 'random' CHECK (draw_type IN ('random', 'algorithmic')),
  winning_numbers INTEGER[] NOT NULL,
  total_pool DECIMAL(12,2) DEFAULT 0,
  jackpot_pool DECIMAL(12,2) DEFAULT 0,
  match4_pool DECIMAL(12,2) DEFAULT 0,
  match3_pool DECIMAL(12,2) DEFAULT 0,
  jackpot_rolled_over BOOLEAN DEFAULT false,
  rollover_amount DECIMAL(12,2) DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DRAW ENTRIES TABLE
CREATE TABLE IF NOT EXISTS draw_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  scores INTEGER[] NOT NULL,
  matches INTEGER DEFAULT 0,
  is_winner BOOLEAN DEFAULT false,
  match_tier VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(draw_id, user_id)
);

-- WINNERS TABLE
CREATE TABLE IF NOT EXISTS winners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  draw_entry_id UUID REFERENCES draw_entries(id),
  match_tier VARCHAR(20) NOT NULL CHECK (match_tier IN ('match5', 'match4', 'match3')),
  prize_amount DECIMAL(12,2) NOT NULL,
  verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid')),
  proof_url TEXT,
  proof_submitted_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHARITY CONTRIBUTIONS TABLE
CREATE TABLE IF NOT EXISTS charity_contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  charity_id UUID REFERENCES charities(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id),
  amount DECIMAL(10,2) NOT NULL,
  contribution_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FUNCTIONS & TRIGGERS

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_draws_updated_at BEFORE UPDATE ON draws FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_winners_updated_at BEFORE UPDATE ON winners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_charities_updated_at BEFORE UPDATE ON charities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to enforce max 5 scores per user
CREATE OR REPLACE FUNCTION enforce_max_five_scores()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete oldest score if user already has 5
  IF (SELECT COUNT(*) FROM golf_scores WHERE user_id = NEW.user_id) >= 5 THEN
    DELETE FROM golf_scores
    WHERE id = (
      SELECT id FROM golf_scores
      WHERE user_id = NEW.user_id
      ORDER BY played_at ASC
      LIMIT 1
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_max_scores_trigger
BEFORE INSERT ON golf_scores
FOR EACH ROW EXECUTE FUNCTION enforce_max_five_scores();

-- SEED DATA - CHARITIES
INSERT INTO charities (name, description, short_description, category, is_featured, is_active) VALUES
('Golf Foundation', 'The Golf Foundation helps young people develop life skills through golf. We work with over 50,000 young people every year across Great Britain and Ireland.', 'Helping young people through golf', 'Youth Development', true, true),
('Prostate Cancer UK', 'Prostate Cancer UK is the leading men''s health charity. We fight to help more men survive prostate cancer and enjoy a better quality of life.', 'Fighting prostate cancer together', 'Health & Medical', true, true),
('Alzheimer''s Research UK', 'Alzheimer''s Research UK is the UK''s leading dementia research charity. We fund the research to find new treatments and ways to prevent dementia.', 'Pioneering dementia research', 'Health & Medical', false, true),
('Children in Need', 'BBC Children in Need helps transform the lives of disadvantaged children and young people across the UK.', 'Transforming young lives across the UK', 'Children & Youth', false, true),
('The Royal British Legion', 'The Royal British Legion is the UK''s leading Armed Forces charity. We provide lifelong support to serving troops, veterans and their families.', 'Supporting our Armed Forces community', 'Veterans', false, true);

-- SEED DATA - ADMIN USER
-- Password is: Admin@123456 (bcrypt hash)
INSERT INTO users (email, password_hash, full_name, role) VALUES
('admin@golfcharity.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBpj2gzS3sN7ku', 'Platform Admin', 'admin');
