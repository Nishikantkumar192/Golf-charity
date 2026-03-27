INSERT INTO charity_events (charity_id, title, description, event_date, location)
SELECT
  c.id,
  'Annual Junior Golf Day',
  'A fun-filled day introducing young people to the sport of golf with coaching sessions and competitions.',
  NOW() + INTERVAL '45 days',
  'Wentworth Club, Surrey'
FROM charities c WHERE c.name = 'Golf Foundation' LIMIT 1;

INSERT INTO charity_events (charity_id, title, description, event_date, location)
SELECT
  c.id,
  'Golf Foundation Charity Gala',
  'An elegant evening of dinner and entertainment raising funds for youth golf programmes across the UK.',
  NOW() + INTERVAL '90 days',
  'The Dorchester, London'
FROM charities c WHERE c.name = 'Golf Foundation' LIMIT 1;

-- Insert events for Prostate Cancer UK
INSERT INTO charity_events (charity_id, title, description, event_date, location)
SELECT
  c.id,
  'PCUK Charity Golf Day',
  'Join us for a fundraising golf day supporting men''s health research. All abilities welcome.',
  NOW() + INTERVAL '30 days',
  'Sunningdale Golf Club, Berkshire'
FROM charities c WHERE c.name = 'Prostate Cancer UK' LIMIT 1;

-- Add a demo subscriber for testing
-- Password: Test@123456
INSERT INTO users (email, password_hash, full_name, phone, role) VALUES
('player@golfcharity.com', '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Smith', '+44 7700 900001', 'subscriber')
ON CONFLICT (email) DO NOTHING;

-- Add subscription for demo user
INSERT INTO subscriptions (user_id, plan_type, status, amount, currency, charity_id, charity_percentage, current_period_start, current_period_end)
SELECT
  u.id,
  'monthly',
  'active',
  19.99,
  'GBP',
  (SELECT id FROM charities WHERE name = 'Golf Foundation' LIMIT 1),
  10,
  NOW(),
  NOW() + INTERVAL '30 days'
FROM users u WHERE u.email = 'player@golfcharity.com'
ON CONFLICT DO NOTHING;

-- Add sample scores for demo user
INSERT INTO golf_scores (user_id, score, played_at, course_name)
SELECT u.id, 36, NOW() - INTERVAL '3 days', 'Wentworth Club'
FROM users u WHERE u.email = 'player@golfcharity.com';

INSERT INTO golf_scores (user_id, score, played_at, course_name)
SELECT u.id, 28, NOW() - INTERVAL '10 days', 'Sunningdale GC'
FROM users u WHERE u.email = 'player@golfcharity.com';

INSERT INTO golf_scores (user_id, score, played_at, course_name)
SELECT u.id, 41, NOW() - INTERVAL '17 days', 'Royal Lytham'
FROM users u WHERE u.email = 'player@golfcharity.com';
