/**
 * Enterprise Analytics Tracker
 * Mixpanel/Amplitude-level tracking system
 */

import { supabase, isSupabaseConfigured } from '../supabase';
import { detectDevice, detectBrowser, extractUTMParams, getDomain } from './device-detection';

// =====================================================
// SESSION MANAGEMENT
// =====================================================

let currentSessionId: string | null = null;
let currentUserId: string | null = null;
let sessionStartTime: number = Date.now();
let currentPageViewId: string | null = null;
let currentJourneyPath: string[] = [];

/**
 * Get or create session ID
 */
export function getSessionId(): string {
  if (currentSessionId) return currentSessionId;

  // Check sessionStorage first
  const stored = sessionStorage.getItem('rn_session_id');
  if (stored) {
    currentSessionId = stored;
    return stored;
  }

  // Create new session
  currentSessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  sessionStorage.setItem('rn_session_id', currentSessionId);
  return currentSessionId;
}

/**
 * Get or create user ID (persists across sessions)
 */
export function getUserId(): string {
  if (currentUserId) return currentUserId;

  // Check localStorage first
  const stored = localStorage.getItem('rn_user_id');
  if (stored) {
    currentUserId = stored;
    return stored;
  }

  // Create new user ID
  currentUserId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  localStorage.setItem('rn_user_id', currentUserId);
  return currentUserId;
}

// =====================================================
// SESSION INITIALIZATION
// =====================================================

/**
 * Initialize analytics session
 */
export async function initializeSession(): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.warn('⚠️ Analytics: Supabase not configured');
    return;
  }

  const sessionId = getSessionId();
  const userId = getUserId();
  
  // Detect device and browser
  const deviceInfo = detectDevice();
  const browserInfo = detectBrowser();
  const utmParams = extractUTMParams();

  try {
    const { error } = await supabase
      .from('analytics_sessions')
      .insert({
        session_id: sessionId,
        user_id: userId,
        started_at: new Date().toISOString(),
        last_activity_at: new Date().toISOString(),
        
        // Device info
        user_agent: navigator.userAgent,
        browser: browserInfo.name,
        browser_version: browserInfo.version,
        os: deviceInfo.os,
        os_version: deviceInfo.osVersion,
        device_type: deviceInfo.type,
        device_vendor: deviceInfo.vendor,
        device_model: deviceInfo.model,
        
        // Screen info
        screen_resolution: `${window.screen.width}x${window.screen.height}`,
        viewport_size: `${window.innerWidth}x${window.innerHeight}`,
        color_depth: window.screen.colorDepth,
        pixel_ratio: window.devicePixelRatio,
        
        // Location (will be enriched server-side via IP)
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        
        // Referrer
        referrer_url: document.referrer || null,
        referrer_domain: document.referrer ? getDomain(document.referrer) : null,
        landing_page: window.location.pathname,
        
        // UTM parameters
        utm_source: utmParams.utm_source,
        utm_medium: utmParams.utm_medium,
        utm_campaign: utmParams.utm_campaign,
        utm_term: utmParams.utm_term,
        utm_content: utmParams.utm_content,
        
        // Technical
        language: navigator.language,
        platform: navigator.platform,
      });

    if (error) {
      console.error('Analytics session error:', error);
    } else {
      console.log('📊 Analytics session initialized:', sessionId);
    }
  } catch (err) {
    console.error('Failed to initialize session:', err);
  }
}

// =====================================================
// PAGE VIEW TRACKING
// =====================================================

let pageViewStartTime: number = Date.now();
let maxScrollDepth: number = 0;
let scrollDepthIntervals: Set<number> = new Set();

/**
 * Track page view
 */
export async function trackPageView(
  pagePath: string,
  pageTitle?: string
): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const sessionId = getSessionId();
  const userId = getUserId();
  
  // Get previous page from journey
  const previousPath = currentJourneyPath[currentJourneyPath.length - 1] || null;
  
  // Add to journey
  currentJourneyPath.push(pagePath);
  if (currentJourneyPath.length > 50) {
    currentJourneyPath.shift(); // Keep last 50 pages
  }

  // Reset page view metrics
  pageViewStartTime = Date.now();
  maxScrollDepth = 0;
  scrollDepthIntervals.clear();

  try {
    // Get performance metrics
    const perfData = window.performance?.timing;
    const loadTime = perfData
      ? perfData.loadEventEnd - perfData.navigationStart
      : null;
    const domLoadTime = perfData
      ? perfData.domContentLoadedEventEnd - perfData.navigationStart
      : null;

    const { data, error } = await supabase
      .from('analytics_pageviews')
      .insert({
        session_id: sessionId,
        user_id: userId,
        page_path: pagePath,
        page_title: pageTitle || document.title,
        page_url: window.location.href,
        page_hash: window.location.hash || null,
        page_query: window.location.search || null,
        previous_path: previousPath,
        navigation_type: window.performance?.navigation?.type === 0 ? 'push' : 'reload',
        load_time_ms: loadTime,
        dom_load_time_ms: domLoadTime,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Page view tracking error:', error);
    } else {
      currentPageViewId = data?.id || null;
      console.log('📄 Page view tracked:', pagePath);
      
      // Update session activity
      await updateSessionActivity();
      
      // Update journey
      await updateUserJourney();
    }
  } catch (err) {
    console.error('Failed to track page view:', err);
  }
}

/**
 * Update page view metrics (time on page, scroll depth)
 */
export async function updatePageViewMetrics(): Promise<void> {
  if (!isSupabaseConfigured() || !currentPageViewId) return;

  const timeOnPage = Math.round((Date.now() - pageViewStartTime) / 1000);
  const engaged = timeOnPage > 10 || maxScrollDepth > 50;

  try {
    await supabase
      .from('analytics_pageviews')
      .update({
        time_on_page_seconds: timeOnPage,
        scroll_depth_percentage: maxScrollDepth,
        max_scroll_depth: maxScrollDepth,
        engaged,
      })
      .eq('id', currentPageViewId);
      
    // Update session metrics
    await supabase.rpc('update_session_metrics', {
      p_session_id: getSessionId()
    });
  } catch (err) {
    console.error('Failed to update page view metrics:', err);
  }
}

/**
 * Track scroll depth
 */
export function trackScrollDepth(): void {
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = window.scrollY;
  const scrollPercentage = Math.round((scrolled / scrollHeight) * 100);
  
  if (scrollPercentage > maxScrollDepth) {
    maxScrollDepth = Math.min(scrollPercentage, 100);
    
    // Track milestone intervals (25%, 50%, 75%, 100%)
    const milestones = [25, 50, 75, 100];
    milestones.forEach((milestone) => {
      if (scrollPercentage >= milestone && !scrollDepthIntervals.has(milestone)) {
        scrollDepthIntervals.add(milestone);
        trackEvent('scroll_depth', {
          category: 'engagement',
          label: `${milestone}%`,
          value: milestone,
        });
      }
    });
  }
}

// =====================================================
// EVENT TRACKING
// =====================================================

export interface TrackEventOptions {
  category?: string;
  action?: string;
  label?: string;
  value?: number;
  properties?: Record<string, any>;
  element?: HTMLElement;
  clickPosition?: { x: number; y: number };
}

/**
 * Track custom event
 */
export async function trackEvent(
  eventName: string,
  options: TrackEventOptions = {}
): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const sessionId = getSessionId();
  const userId = getUserId();

  try {
    await supabase.from('analytics_events').insert({
      session_id: sessionId,
      user_id: userId,
      page_path: window.location.pathname,
      page_url: window.location.href,
      event_name: eventName,
      event_category: options.category || null,
      event_action: options.action || null,
      event_label: options.label || null,
      event_value: options.value || null,
      
      // Element details
      element_type: options.element?.tagName.toLowerCase() || null,
      element_id: options.element?.id || null,
      element_class: options.element?.className || null,
      element_text: options.element?.textContent?.substring(0, 100) || null,
      
      // Click position
      click_x: options.clickPosition?.x || null,
      click_y: options.clickPosition?.y || null,
      
      // Custom properties
      properties: options.properties || {},
    });

    console.log('🎯 Event tracked:', eventName);
    
    // Update session activity
    await updateSessionActivity();
  } catch (err) {
    console.error('Failed to track event:', err);
  }
}

/**
 * Track link click
 */
export function trackLinkClick(
  link: HTMLAnchorElement,
  eventName: string = 'link_click'
): void {
  trackEvent(eventName, {
    category: 'navigation',
    action: 'click',
    label: link.href,
    element: link,
    properties: {
      destination: link.href,
      text: link.textContent,
      external: link.hostname !== window.location.hostname,
    },
  });
}

/**
 * Track button click
 */
export function trackButtonClick(
  button: HTMLElement,
  eventName: string = 'button_click'
): void {
  trackEvent(eventName, {
    category: 'interaction',
    action: 'click',
    label: button.textContent || 'button',
    element: button,
  });
}

/**
 * Track form submission
 */
export async function trackFormSubmit(
  formName: string,
  success: boolean
): Promise<void> {
  await trackEvent('form_submit', {
    category: 'conversion',
    action: success ? 'success' : 'error',
    label: formName,
    value: success ? 1 : 0,
    properties: {
      form_name: formName,
      success,
    },
  });
}

// =====================================================
// USER JOURNEY TRACKING
// =====================================================

/**
 * Update user journey
 */
async function updateUserJourney(): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const sessionId = getSessionId();
  const userId = getUserId();
  
  // Calculate journey duration
  const journeyDuration = Math.round((Date.now() - sessionStartTime) / 1000);

  try {
    // Check if journey exists
    const { data: existing } = await supabase
      .from('analytics_user_journeys')
      .select('id')
      .eq('session_id', sessionId)
      .single();

    const journeyData = {
      session_id: sessionId,
      user_id: userId,
      path_sequence: currentJourneyPath,
      timestamp_sequence: [new Date().toISOString()],
      total_steps: currentJourneyPath.length,
      journey_duration_seconds: journeyDuration,
      total_distance: new Set(currentJourneyPath).size,
      entry_page: currentJourneyPath[0] || null,
      exit_page: currentJourneyPath[currentJourneyPath.length - 1] || null,
    };

    if (existing) {
      // Update existing journey
      await supabase
        .from('analytics_user_journeys')
        .update(journeyData)
        .eq('id', existing.id);
    } else {
      // Create new journey
      await supabase
        .from('analytics_user_journeys')
        .insert(journeyData);
    }
  } catch (err) {
    console.error('Failed to update journey:', err);
  }
}

/**
 * Mark conversion
 */
export async function trackConversion(
  conversionType: string,
  value?: number
): Promise<void> {
  if (!isSupabaseConfigured()) return;

  await trackEvent('conversion', {
    category: 'conversion',
    action: conversionType,
    value,
    properties: {
      conversion_type: conversionType,
      conversion_value: value,
    },
  });

  // Update journey
  try {
    const sessionId = getSessionId();
    await supabase
      .from('analytics_user_journeys')
      .update({
        completed: true,
        conversion_type: conversionType,
        conversion_value: value,
      })
      .eq('session_id', sessionId);
  } catch (err) {
    console.error('Failed to mark conversion:', err);
  }
}

// =====================================================
// SESSION MANAGEMENT
// =====================================================

/**
 * Update session activity timestamp
 */
async function updateSessionActivity(): Promise<void> {
  if (!isSupabaseConfigured()) return;

  try {
    await supabase
      .from('analytics_sessions')
      .update({
        last_activity_at: new Date().toISOString(),
        duration_seconds: Math.round((Date.now() - sessionStartTime) / 1000),
      })
      .eq('session_id', getSessionId());
  } catch (err) {
    // Silently fail
  }
}

/**
 * End session
 */
export async function endSession(): Promise<void> {
  if (!isSupabaseConfigured()) return;

  // Update final page view metrics
  await updatePageViewMetrics();

  // Update session
  try {
    await supabase
      .from('analytics_sessions')
      .update({
        ended_at: new Date().toISOString(),
        duration_seconds: Math.round((Date.now() - sessionStartTime) / 1000),
      })
      .eq('session_id', getSessionId());
      
    // Update session metrics one final time
    await supabase.rpc('update_session_metrics', {
      p_session_id: getSessionId()
    });
      
    console.log('📊 Session ended:', getSessionId());
  } catch (err) {
    console.error('Failed to end session:', err);
  }
}

// =====================================================
// AUTO-TRACKING SETUP
// =====================================================

/**
 * Setup automatic event tracking
 */
export function setupAutoTracking(): void {
  // Track scroll depth
  let scrollTimeout: NodeJS.Timeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      trackScrollDepth();
    }, 250);
  }, { passive: true });

  // Track page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      updatePageViewMetrics();
    }
  });

  // Track before unload
  window.addEventListener('beforeunload', () => {
    endSession();
  });

  // Track all link clicks
  document.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest('a');
    if (link) {
      trackLinkClick(link);
    }
  }, true);

  console.log('✅ Auto-tracking enabled');
}

// =====================================================
// EXPORTS
// =====================================================

export const analytics = {
  getSessionId,
  getUserId,
  initializeSession,
  trackPageView,
  trackEvent,
  trackLinkClick,
  trackButtonClick,
  trackFormSubmit,
  trackConversion,
  updatePageViewMetrics,
  endSession,
  setupAutoTracking,
};

export default analytics;
