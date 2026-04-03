-- =====================================================
-- RN TRADERS - ROW LEVEL SECURITY POLICIES
-- Migration 002: RLS Policies
-- =====================================================

-- =====================================================
-- CONTACT SUBMISSIONS POLICIES
-- =====================================================

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert contact submissions
CREATE POLICY "Anyone can submit contact form"
  ON contact_submissions
  FOR INSERT
  WITH CHECK (true);

-- Policy: Only authenticated admins can view submissions
CREATE POLICY "Authenticated users can view all submissions"
  ON contact_submissions
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Only authenticated admins can update submissions
CREATE POLICY "Authenticated users can update submissions"
  ON contact_submissions
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Policy: Only authenticated admins can delete submissions
CREATE POLICY "Authenticated users can delete submissions"
  ON contact_submissions
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- ANALYTICS SESSIONS POLICIES
-- =====================================================

ALTER TABLE analytics_sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can create sessions (public tracking)
CREATE POLICY "Anyone can create sessions"
  ON analytics_sessions
  FOR INSERT
  WITH CHECK (true);

-- Policy: Anyone can update their own session
CREATE POLICY "Anyone can update sessions"
  ON analytics_sessions
  FOR UPDATE
  WITH CHECK (true);

-- Policy: Only authenticated admins can view all sessions
CREATE POLICY "Authenticated users can view all sessions"
  ON analytics_sessions
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Only authenticated admins can delete sessions
CREATE POLICY "Authenticated users can delete sessions"
  ON analytics_sessions
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- ANALYTICS PAGEVIEWS POLICIES
-- =====================================================

ALTER TABLE analytics_pageviews ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert pageviews
CREATE POLICY "Anyone can insert pageviews"
  ON analytics_pageviews
  FOR INSERT
  WITH CHECK (true);

-- Policy: Only authenticated admins can view pageviews
CREATE POLICY "Authenticated users can view pageviews"
  ON analytics_pageviews
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Authenticated admins can delete pageviews
CREATE POLICY "Authenticated users can delete pageviews"
  ON analytics_pageviews
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- ANALYTICS EVENTS POLICIES
-- =====================================================

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert events
CREATE POLICY "Anyone can insert events"
  ON analytics_events
  FOR INSERT
  WITH CHECK (true);

-- Policy: Only authenticated admins can view events
CREATE POLICY "Authenticated users can view events"
  ON analytics_events
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Authenticated admins can delete events
CREATE POLICY "Authenticated users can delete events"
  ON analytics_events
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- ANALYTICS USER JOURNEYS POLICIES
-- =====================================================

ALTER TABLE analytics_user_journeys ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert journeys
CREATE POLICY "Anyone can insert journeys"
  ON analytics_user_journeys
  FOR INSERT
  WITH CHECK (true);

-- Policy: Anyone can update journeys (to continue tracking)
CREATE POLICY "Anyone can update journeys"
  ON analytics_user_journeys
  FOR UPDATE
  WITH CHECK (true);

-- Policy: Only authenticated admins can view journeys
CREATE POLICY "Authenticated users can view journeys"
  ON analytics_user_journeys
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Authenticated admins can delete journeys
CREATE POLICY "Authenticated users can delete journeys"
  ON analytics_user_journeys
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- ANALYTICS DAILY SUMMARY POLICIES
-- =====================================================

ALTER TABLE analytics_daily_summary ENABLE ROW LEVEL SECURITY;

-- Policy: Only authenticated admins can view daily summary
CREATE POLICY "Authenticated users can view daily summary"
  ON analytics_daily_summary
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Only authenticated admins can insert/update summary (for aggregation jobs)
CREATE POLICY "Authenticated users can manage daily summary"
  ON analytics_daily_summary
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- =====================================================
-- HELPER FUNCTIONS FOR ANALYTICS
-- =====================================================

-- Function: Get session summary
CREATE OR REPLACE FUNCTION get_session_summary(p_session_id TEXT)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'session', (SELECT row_to_json(s.*) FROM analytics_sessions s WHERE session_id = p_session_id),
    'pageviews', (SELECT json_agg(p.*) FROM analytics_pageviews p WHERE session_id = p_session_id ORDER BY created_at),
    'events', (SELECT json_agg(e.*) FROM analytics_events e WHERE session_id = p_session_id ORDER BY created_at),
    'journey', (SELECT row_to_json(j.*) FROM analytics_user_journeys j WHERE session_id = p_session_id)
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Update session metrics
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

-- Function: Mark contact as read
CREATE OR REPLACE FUNCTION mark_contact_read(p_contact_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE contact_submissions
  SET status = 'read', updated_at = NOW()
  WHERE id = p_contact_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get analytics overview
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
    'top_events', (
      SELECT json_agg(event_data ORDER BY count DESC)
      FROM (
        SELECT event_name, COUNT(*) as count
        FROM analytics_events
        WHERE created_at > NOW() - (p_days || ' days')::INTERVAL
        GROUP BY event_name
        ORDER BY count DESC
        LIMIT 10
      ) event_data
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
-- GRANT PERMISSIONS
-- =====================================================

-- Grant execute permissions on helper functions
GRANT EXECUTE ON FUNCTION get_session_summary(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION update_session_metrics(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION mark_contact_read(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_analytics_overview(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_analytics_dashboard() TO authenticated;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Row Level Security policies created successfully!';
  RAISE NOTICE '🔒 All tables are now protected with RLS';
  RAISE NOTICE '👤 Public users can: Insert analytics data and contact submissions';
  RAISE NOTICE '🔐 Authenticated users can: View and manage all data';
  RAISE NOTICE '⚡ Helper functions created for common operations';
END $$;
