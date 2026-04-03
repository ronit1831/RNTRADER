-- =====================================================
-- COMPLETE DATABASE SETUP - RUN THIS ONE FILE
-- Copy and paste this entire file into Supabase SQL Editor
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- Contact Submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'resolved', 'spam')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  source TEXT DEFAULT 'website',
  user_agent TEXT,
  ip_address INET,
  referrer TEXT,
  admin_notes TEXT,
  assigned_to UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id),
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Analytics Sessions
CREATE TABLE IF NOT EXISTS analytics_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  user_agent TEXT,
  browser TEXT,
  browser_version TEXT,
  os TEXT,
  os_version TEXT,
  device_type TEXT,
  device_vendor TEXT,
  device_model TEXT,
  screen_resolution TEXT,
  viewport_size TEXT,
  color_depth INTEGER,
  pixel_ratio NUMERIC,
  country TEXT,
  region TEXT,
  city TEXT,
  timezone TEXT,
  referrer_url TEXT,
  referrer_domain TEXT,
  landing_page TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  total_pageviews INTEGER DEFAULT 0,
  total_events INTEGER DEFAULT 0,
  total_time_seconds INTEGER DEFAULT 0,
  bounce BOOLEAN DEFAULT false,
  language TEXT,
  platform TEXT,
  CONSTRAINT valid_session_id CHECK (session_id <> ''),
  CONSTRAINT valid_user_id CHECK (user_id <> '')
);

-- Analytics Pageviews
CREATE TABLE IF NOT EXISTS analytics_pageviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  page_path TEXT NOT NULL,
  page_title TEXT,
  page_url TEXT,
  page_hash TEXT,
  page_query TEXT,
  previous_path TEXT,
  previous_title TEXT,
  navigation_type TEXT,
  time_on_page_seconds INTEGER DEFAULT 0,
  scroll_depth_percentage INTEGER DEFAULT 0,
  max_scroll_depth INTEGER DEFAULT 0,
  engaged BOOLEAN DEFAULT false,
  exit_page BOOLEAN DEFAULT false,
  bounce BOOLEAN DEFAULT false,
  load_time_ms INTEGER,
  dom_load_time_ms INTEGER,
  first_paint_ms INTEGER,
  CONSTRAINT valid_scroll_depth CHECK (scroll_depth_percentage >= 0 AND scroll_depth_percentage <= 100)
);

-- Analytics Events
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  page_path TEXT NOT NULL,
  page_url TEXT,
  event_name TEXT NOT NULL,
  event_category TEXT,
  event_action TEXT,
  event_label TEXT,
  event_value NUMERIC,
  element_type TEXT,
  element_id TEXT,
  element_class TEXT,
  element_text TEXT,
  click_x INTEGER,
  click_y INTEGER,
  viewport_x INTEGER,
  viewport_y INTEGER,
  properties JSONB DEFAULT '{}'::jsonb,
  event_duration_ms INTEGER,
  CONSTRAINT valid_event_name CHECK (event_name <> '')
);

-- Analytics User Journeys
CREATE TABLE IF NOT EXISTS analytics_user_journeys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  path_sequence TEXT[] NOT NULL,
  title_sequence TEXT[],
  timestamp_sequence TIMESTAMPTZ[] NOT NULL,
  duration_sequence INTEGER[],
  total_steps INTEGER NOT NULL,
  journey_duration_seconds INTEGER,
  total_distance INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  conversion_type TEXT,
  conversion_value NUMERIC,
  entry_page TEXT,
  exit_page TEXT,
  deepest_page TEXT,
  CONSTRAINT valid_total_steps CHECK (total_steps > 0)
);

-- Analytics Daily Summary
CREATE TABLE IF NOT EXISTS analytics_daily_summary (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL UNIQUE,
  total_sessions INTEGER DEFAULT 0,
  unique_users INTEGER DEFAULT 0,
  total_pageviews INTEGER DEFAULT 0,
  total_events INTEGER DEFAULT 0,
  avg_session_duration_seconds INTEGER DEFAULT 0,
  avg_pages_per_session NUMERIC DEFAULT 0,
  bounce_rate NUMERIC DEFAULT 0,
  desktop_sessions INTEGER DEFAULT 0,
  mobile_sessions INTEGER DEFAULT 0,
  tablet_sessions INTEGER DEFAULT 0,
  top_pages JSONB DEFAULT '[]'::jsonb,
  top_events JSONB DEFAULT '[]'::jsonb,
  top_referrers JSONB DEFAULT '[]'::jsonb,
  total_conversions INTEGER DEFAULT 0,
  conversion_rate NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Contact Submissions
CREATE INDEX IF NOT EXISTS idx_contact_created ON contact_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_status ON contact_submissions(status);
CREATE INDEX IF NOT EXISTS idx_contact_email ON contact_submissions(email);
CREATE INDEX IF NOT EXISTS idx_contact_updated ON contact_submissions(updated_at DESC);

-- Analytics Sessions
CREATE INDEX IF NOT EXISTS idx_sessions_started ON analytics_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON analytics_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON analytics_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_last_activity ON analytics_sessions(last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_country ON analytics_sessions(country);
CREATE INDEX IF NOT EXISTS idx_sessions_device_type ON analytics_sessions(device_type);

-- Analytics Pageviews
CREATE INDEX IF NOT EXISTS idx_pageviews_created ON analytics_pageviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pageviews_session ON analytics_pageviews(session_id);
CREATE INDEX IF NOT EXISTS idx_pageviews_path ON analytics_pageviews(page_path);
CREATE INDEX IF NOT EXISTS idx_pageviews_user ON analytics_pageviews(user_id);
CREATE INDEX IF NOT EXISTS idx_pageviews_engaged ON analytics_pageviews(engaged);

-- Analytics Events
CREATE INDEX IF NOT EXISTS idx_events_created ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_events_name ON analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_events_category ON analytics_events(event_category);
CREATE INDEX IF NOT EXISTS idx_events_properties ON analytics_events USING gin(properties);
CREATE INDEX IF NOT EXISTS idx_events_user ON analytics_events(user_id);

-- Analytics Journeys
CREATE INDEX IF NOT EXISTS idx_journeys_session ON analytics_user_journeys(session_id);
CREATE INDEX IF NOT EXISTS idx_journeys_user ON analytics_user_journeys(user_id);
CREATE INDEX IF NOT EXISTS idx_journeys_completed ON analytics_user_journeys(completed);
CREATE INDEX IF NOT EXISTS idx_journeys_conversion_type ON analytics_user_journeys(conversion_type);
CREATE INDEX IF NOT EXISTS idx_journeys_created ON analytics_user_journeys(created_at DESC);

-- Daily Summary
CREATE INDEX IF NOT EXISTS idx_daily_summary_date ON analytics_daily_summary(date DESC);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Auto-update timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
DROP TRIGGER IF EXISTS update_contact_submissions_updated_at ON contact_submissions;
CREATE TRIGGER update_contact_submissions_updated_at
    BEFORE UPDATE ON contact_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_journeys_updated_at ON analytics_user_journeys;
CREATE TRIGGER update_journeys_updated_at
    BEFORE UPDATE ON analytics_user_journeys
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_daily_summary_updated_at ON analytics_daily_summary;
CREATE TRIGGER update_daily_summary_updated_at
    BEFORE UPDATE ON analytics_daily_summary
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Helper: Update session metrics
CREATE OR REPLACE FUNCTION update_session_metrics(p_session_id TEXT)
RETURNS void AS $$
BEGIN
  UPDATE analytics_sessions
  SET
    total_pageviews = (SELECT COUNT(*) FROM analytics_pageviews WHERE session_id = p_session_id),
    total_events = (SELECT COUNT(*) FROM analytics_events WHERE session_id = p_session_id),
    total_time_seconds = (SELECT COALESCE(SUM(time_on_page_seconds), 0) FROM analytics_pageviews WHERE session_id = p_session_id),
    last_activity_at = (
      SELECT GREATEST(
        COALESCE(MAX(created_at), NOW()),
        COALESCE((SELECT MAX(created_at) FROM analytics_events WHERE session_id = p_session_id), NOW())
      )
      FROM analytics_pageviews WHERE session_id = p_session_id
    ),
    bounce = (SELECT COUNT(*) FROM analytics_pageviews WHERE session_id = p_session_id) <= 1
  WHERE session_id = p_session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper: Get analytics overview
CREATE OR REPLACE FUNCTION get_analytics_overview(p_days INTEGER DEFAULT 30)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_sessions', (SELECT COUNT(*) FROM analytics_sessions WHERE started_at > NOW() - (p_days || ' days')::INTERVAL),
    'unique_users', (SELECT COUNT(DISTINCT user_id) FROM analytics_sessions WHERE started_at > NOW() - (p_days || ' days')::INTERVAL),
    'total_pageviews', (SELECT COUNT(*) FROM analytics_pageviews WHERE created_at > NOW() - (p_days || ' days')::INTERVAL),
    'total_events', (SELECT COUNT(*) FROM analytics_events WHERE created_at > NOW() - (p_days || ' days')::INTERVAL),
    'avg_session_duration', (SELECT AVG(duration_seconds) FROM analytics_sessions WHERE started_at > NOW() - (p_days || ' days')::INTERVAL AND duration_seconds IS NOT NULL),
    'bounce_rate', (SELECT COUNT(*) FILTER (WHERE bounce) * 100.0 / NULLIF(COUNT(*), 0) FROM analytics_sessions WHERE started_at > NOW() - (p_days || ' days')::INTERVAL),
    'top_pages', (
      SELECT json_agg(page_data ORDER BY views DESC)
      FROM (
        SELECT page_path, COUNT(*) as views
        FROM analytics_pageviews
        WHERE created_at > NOW() - (p_days || ' days')::INTERVAL
        GROUP BY page_path
        ORDER BY views DESC
        LIMIT 10
      ) page_data
    ),
    'device_breakdown', (
      SELECT json_object_agg(device_type, count)
      FROM (
        SELECT COALESCE(device_type, 'unknown') as device_type, COUNT(*) as count
        FROM analytics_sessions
        WHERE started_at > NOW() - (p_days || ' days')::INTERVAL
        GROUP BY device_type
      ) device_data
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Contact Submissions
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit contact form" ON contact_submissions;
CREATE POLICY "Anyone can submit contact form" ON contact_submissions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view all submissions" ON contact_submissions;
CREATE POLICY "Authenticated users can view all submissions" ON contact_submissions FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update submissions" ON contact_submissions;
CREATE POLICY "Authenticated users can update submissions" ON contact_submissions FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete submissions" ON contact_submissions;
CREATE POLICY "Authenticated users can delete submissions" ON contact_submissions FOR DELETE USING (auth.role() = 'authenticated');

-- Analytics Sessions
ALTER TABLE analytics_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can create sessions" ON analytics_sessions;
CREATE POLICY "Anyone can create sessions" ON analytics_sessions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update sessions" ON analytics_sessions;
CREATE POLICY "Anyone can update sessions" ON analytics_sessions FOR UPDATE WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view all sessions" ON analytics_sessions;
CREATE POLICY "Authenticated users can view all sessions" ON analytics_sessions FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete sessions" ON analytics_sessions;
CREATE POLICY "Authenticated users can delete sessions" ON analytics_sessions FOR DELETE USING (auth.role() = 'authenticated');

-- Analytics Pageviews
ALTER TABLE analytics_pageviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert pageviews" ON analytics_pageviews;
CREATE POLICY "Anyone can insert pageviews" ON analytics_pageviews FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view pageviews" ON analytics_pageviews;
CREATE POLICY "Authenticated users can view pageviews" ON analytics_pageviews FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete pageviews" ON analytics_pageviews;
CREATE POLICY "Authenticated users can delete pageviews" ON analytics_pageviews FOR DELETE USING (auth.role() = 'authenticated');

-- Analytics Events
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert events" ON analytics_events;
CREATE POLICY "Anyone can insert events" ON analytics_events FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view events" ON analytics_events;
CREATE POLICY "Authenticated users can view events" ON analytics_events FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete events" ON analytics_events;
CREATE POLICY "Authenticated users can delete events" ON analytics_events FOR DELETE USING (auth.role() = 'authenticated');

-- Analytics User Journeys
ALTER TABLE analytics_user_journeys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert journeys" ON analytics_user_journeys;
CREATE POLICY "Anyone can insert journeys" ON analytics_user_journeys FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update journeys" ON analytics_user_journeys;
CREATE POLICY "Anyone can update journeys" ON analytics_user_journeys FOR UPDATE WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view journeys" ON analytics_user_journeys;
CREATE POLICY "Authenticated users can view journeys" ON analytics_user_journeys FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete journeys" ON analytics_user_journeys;
CREATE POLICY "Authenticated users can delete journeys" ON analytics_user_journeys FOR DELETE USING (auth.role() = 'authenticated');

-- Analytics Daily Summary
ALTER TABLE analytics_daily_summary ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view daily summary" ON analytics_daily_summary;
CREATE POLICY "Authenticated users can view daily summary" ON analytics_daily_summary FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can manage daily summary" ON analytics_daily_summary;
CREATE POLICY "Authenticated users can manage daily summary" ON analytics_daily_summary FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

GRANT EXECUTE ON FUNCTION update_session_metrics(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_analytics_overview(INTEGER) TO authenticated;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ ✅ ✅ DATABASE SETUP COMPLETE! ✅ ✅ ✅';
  RAISE NOTICE '';
  RAISE NOTICE '📊 Tables created:';
  RAISE NOTICE '   - contact_submissions';
  RAISE NOTICE '   - analytics_sessions';
  RAISE NOTICE '   - analytics_pageviews';
  RAISE NOTICE '   - analytics_events';
  RAISE NOTICE '   - analytics_user_journeys';
  RAISE NOTICE '   - analytics_daily_summary';
  RAISE NOTICE '';
  RAISE NOTICE '🔒 Row Level Security: ENABLED';
  RAISE NOTICE '⚡ Helper Functions: CREATED';
  RAISE NOTICE '🎯 Indexes: OPTIMIZED';
  RAISE NOTICE '';
  RAISE NOTICE '🚀 Next steps:';
  RAISE NOTICE '   1. Copy your Project URL and API keys';
  RAISE NOTICE '   2. Create .env.local file';
  RAISE NOTICE '   3. Run: npm run dev';
  RAISE NOTICE '';
  RAISE NOTICE '✨ You are ready to go!';
END $$;
