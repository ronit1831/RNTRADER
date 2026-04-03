-- =====================================================
-- RN TRADERS - ENTERPRISE DATABASE SCHEMA
-- Migration 001: Initial Schema
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLE 1: CONTACT SUBMISSIONS
-- =====================================================

CREATE TABLE contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Contact Information
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  message TEXT NOT NULL,
  
  -- Status Management
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'resolved', 'spam')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  
  -- Metadata
  source TEXT DEFAULT 'website',
  user_agent TEXT,
  ip_address INET,
  referrer TEXT,
  
  -- Admin Management
  admin_notes TEXT,
  assigned_to UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id),
  
  -- Validation
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Indexes for contact_submissions
CREATE INDEX idx_contact_created ON contact_submissions(created_at DESC);
CREATE INDEX idx_contact_status ON contact_submissions(status);
CREATE INDEX idx_contact_email ON contact_submissions(email);
CREATE INDEX idx_contact_updated ON contact_submissions(updated_at DESC);

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_contact_submissions_updated_at
    BEFORE UPDATE ON contact_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 2: ANALYTICS SESSIONS
-- =====================================================

CREATE TABLE analytics_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  
  -- Timestamps
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  
  -- Device & Browser
  user_agent TEXT,
  browser TEXT,
  browser_version TEXT,
  os TEXT,
  os_version TEXT,
  device_type TEXT, -- desktop, mobile, tablet
  device_vendor TEXT,
  device_model TEXT,
  
  -- Screen Info
  screen_resolution TEXT,
  viewport_size TEXT,
  color_depth INTEGER,
  pixel_ratio NUMERIC,
  
  -- Location (approximate, privacy-friendly)
  country TEXT,
  region TEXT,
  city TEXT,
  timezone TEXT,
  
  -- Referrer & UTM
  referrer_url TEXT,
  referrer_domain TEXT,
  landing_page TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  
  -- Engagement Metrics
  total_pageviews INTEGER DEFAULT 0,
  total_events INTEGER DEFAULT 0,
  total_time_seconds INTEGER DEFAULT 0,
  bounce BOOLEAN DEFAULT false,
  
  -- Technical
  language TEXT,
  platform TEXT,
  
  CONSTRAINT valid_session_id CHECK (session_id <> ''),
  CONSTRAINT valid_user_id CHECK (user_id <> '')
);

-- Indexes for analytics_sessions
CREATE INDEX idx_sessions_started ON analytics_sessions(started_at DESC);
CREATE INDEX idx_sessions_user ON analytics_sessions(user_id);
CREATE INDEX idx_sessions_session_id ON analytics_sessions(session_id);
CREATE INDEX idx_sessions_last_activity ON analytics_sessions(last_activity_at DESC);
CREATE INDEX idx_sessions_country ON analytics_sessions(country);
CREATE INDEX idx_sessions_device_type ON analytics_sessions(device_type);

-- =====================================================
-- TABLE 3: ANALYTICS PAGEVIEWS
-- =====================================================

CREATE TABLE analytics_pageviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Session Context
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  
  -- Page Information
  page_path TEXT NOT NULL,
  page_title TEXT,
  page_url TEXT,
  page_hash TEXT, -- URL hash/fragment
  page_query TEXT, -- Query parameters
  
  -- Navigation Context
  previous_path TEXT,
  previous_title TEXT,
  navigation_type TEXT, -- push, pop, replace
  
  -- Engagement Metrics
  time_on_page_seconds INTEGER DEFAULT 0,
  scroll_depth_percentage INTEGER DEFAULT 0,
  max_scroll_depth INTEGER DEFAULT 0,
  engaged BOOLEAN DEFAULT false, -- Spent >10s or scrolled >50%
  
  -- Exit Tracking
  exit_page BOOLEAN DEFAULT false,
  bounce BOOLEAN DEFAULT false,
  
  -- Performance Metrics
  load_time_ms INTEGER,
  dom_load_time_ms INTEGER,
  first_paint_ms INTEGER,
  
  CONSTRAINT valid_scroll_depth CHECK (scroll_depth_percentage >= 0 AND scroll_depth_percentage <= 100)
);

-- Indexes for analytics_pageviews
CREATE INDEX idx_pageviews_created ON analytics_pageviews(created_at DESC);
CREATE INDEX idx_pageviews_session ON analytics_pageviews(session_id);
CREATE INDEX idx_pageviews_path ON analytics_pageviews(page_path);
CREATE INDEX idx_pageviews_user ON analytics_pageviews(user_id);
CREATE INDEX idx_pageviews_engaged ON analytics_pageviews(engaged);

-- =====================================================
-- TABLE 4: ANALYTICS EVENTS
-- =====================================================

CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Context
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  page_path TEXT NOT NULL,
  page_url TEXT,
  
  -- Event Details
  event_name TEXT NOT NULL,
  event_category TEXT,
  event_action TEXT,
  event_label TEXT,
  event_value NUMERIC,
  
  -- Element Details (for click tracking)
  element_type TEXT, -- button, link, input, etc.
  element_id TEXT,
  element_class TEXT,
  element_text TEXT,
  
  -- Position
  click_x INTEGER,
  click_y INTEGER,
  viewport_x INTEGER,
  viewport_y INTEGER,
  
  -- Custom Properties (flexible JSONB for any additional data)
  properties JSONB DEFAULT '{}'::jsonb,
  
  -- Performance
  event_duration_ms INTEGER,
  
  CONSTRAINT valid_event_name CHECK (event_name <> '')
);

-- Indexes for analytics_events
CREATE INDEX idx_events_created ON analytics_events(created_at DESC);
CREATE INDEX idx_events_session ON analytics_events(session_id);
CREATE INDEX idx_events_name ON analytics_events(event_name);
CREATE INDEX idx_events_category ON analytics_events(event_category);
CREATE INDEX idx_events_properties ON analytics_events USING gin(properties);
CREATE INDEX idx_events_user ON analytics_events(user_id);

-- =====================================================
-- TABLE 5: ANALYTICS USER JOURNEYS
-- =====================================================

CREATE TABLE analytics_user_journeys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Session Context
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  
  -- Journey Details
  path_sequence TEXT[] NOT NULL, -- Array of page paths in order
  title_sequence TEXT[], -- Array of page titles
  timestamp_sequence TIMESTAMPTZ[] NOT NULL, -- Timestamps for each step
  duration_sequence INTEGER[], -- Time spent on each page
  
  -- Journey Metrics
  total_steps INTEGER NOT NULL,
  journey_duration_seconds INTEGER,
  total_distance INTEGER DEFAULT 0, -- Number of unique pages
  
  -- Outcome
  completed BOOLEAN DEFAULT false,
  conversion_type TEXT, -- 'contact_form', 'whatsapp_click', etc.
  conversion_value NUMERIC,
  
  -- Patterns
  entry_page TEXT,
  exit_page TEXT,
  deepest_page TEXT, -- Furthest page in site hierarchy
  
  CONSTRAINT valid_total_steps CHECK (total_steps > 0)
);

-- Indexes for analytics_user_journeys
CREATE INDEX idx_journeys_session ON analytics_user_journeys(session_id);
CREATE INDEX idx_journeys_user ON analytics_user_journeys(user_id);
CREATE INDEX idx_journeys_completed ON analytics_user_journeys(completed);
CREATE INDEX idx_journeys_conversion_type ON analytics_user_journeys(conversion_type);
CREATE INDEX idx_journeys_created ON analytics_user_journeys(created_at DESC);

-- Auto-update journey updated_at
CREATE TRIGGER update_journeys_updated_at
    BEFORE UPDATE ON analytics_user_journeys
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 6: ANALYTICS AGGREGATED (Daily Summary)
-- =====================================================

CREATE TABLE analytics_daily_summary (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL UNIQUE,
  
  -- Traffic Metrics
  total_sessions INTEGER DEFAULT 0,
  unique_users INTEGER DEFAULT 0,
  total_pageviews INTEGER DEFAULT 0,
  total_events INTEGER DEFAULT 0,
  
  -- Engagement Metrics
  avg_session_duration_seconds INTEGER DEFAULT 0,
  avg_pages_per_session NUMERIC DEFAULT 0,
  bounce_rate NUMERIC DEFAULT 0,
  
  -- Device Breakdown
  desktop_sessions INTEGER DEFAULT 0,
  mobile_sessions INTEGER DEFAULT 0,
  tablet_sessions INTEGER DEFAULT 0,
  
  -- Top Pages (JSONB for flexibility)
  top_pages JSONB DEFAULT '[]'::jsonb,
  top_events JSONB DEFAULT '[]'::jsonb,
  top_referrers JSONB DEFAULT '[]'::jsonb,
  
  -- Conversions
  total_conversions INTEGER DEFAULT 0,
  conversion_rate NUMERIC DEFAULT 0,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for daily summary
CREATE INDEX idx_daily_summary_date ON analytics_daily_summary(date DESC);

-- Auto-update daily summary updated_at
CREATE TRIGGER update_daily_summary_updated_at
    BEFORE UPDATE ON analytics_daily_summary
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- MATERIALIZED VIEW: Real-time Analytics Dashboard
-- =====================================================

CREATE MATERIALIZED VIEW analytics_dashboard AS
SELECT
  COUNT(DISTINCT session_id) as total_sessions,
  COUNT(DISTINCT user_id) as unique_users,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as sessions_24h,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as sessions_7d,
  COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as sessions_30d,
  AVG(duration_seconds) as avg_session_duration,
  AVG(total_pageviews) as avg_pageviews_per_session,
  SUM(CASE WHEN bounce THEN 1 ELSE 0 END)::NUMERIC / NULLIF(COUNT(*), 0) * 100 as bounce_rate,
  NOW() as last_refreshed
FROM analytics_sessions
WHERE started_at > NOW() - INTERVAL '90 days';

-- Create index on materialized view
CREATE UNIQUE INDEX idx_analytics_dashboard ON analytics_dashboard(last_refreshed);

-- Function to refresh dashboard
CREATE OR REPLACE FUNCTION refresh_analytics_dashboard()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY analytics_dashboard;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE contact_submissions IS 'Stores all contact form submissions from the website';
COMMENT ON TABLE analytics_sessions IS 'Tracks unique user sessions with device, location, and engagement data';
COMMENT ON TABLE analytics_pageviews IS 'Records every page view with engagement and performance metrics';
COMMENT ON TABLE analytics_events IS 'Captures all user interactions and custom events';
COMMENT ON TABLE analytics_user_journeys IS 'Tracks complete user navigation paths and conversion funnels';
COMMENT ON TABLE analytics_daily_summary IS 'Pre-aggregated daily analytics for fast dashboard queries';
COMMENT ON MATERIALIZED VIEW analytics_dashboard IS 'Real-time aggregated metrics for admin dashboard';

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ RN Traders database schema created successfully!';
  RAISE NOTICE '📊 Tables: contact_submissions, analytics_sessions, analytics_pageviews, analytics_events, analytics_user_journeys';
  RAISE NOTICE '🔒 Next step: Run 002_rls_policies.sql for Row Level Security';
END $$;
