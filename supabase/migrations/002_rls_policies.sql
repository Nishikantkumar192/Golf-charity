-- Row Level Security Policies
-- Run this AFTER 001_initial_schema.sql

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE golf_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE charity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE charity_contributions ENABLE ROW LEVEL SECURITY;

-- NOTE: We use service_role key for all server-side operations,
-- which bypasses RLS. These policies apply to anon/authenticated
-- Supabase auth clients if used directly from the browser.

-- Charities: public read
CREATE POLICY "Public can read active charities"
  ON charities FOR SELECT
  USING (is_active = true);

-- Draws: public read for published draws
CREATE POLICY "Public can read published draws"
  ON draws FOR SELECT
  USING (status = 'published');

-- Charity events: public read
CREATE POLICY "Public can read charity events"
  ON charity_events FOR SELECT
  USING (true);
