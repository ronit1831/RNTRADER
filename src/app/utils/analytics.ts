import { projectId, publicAnonKey } from '/utils/supabase/info';

// TEMPORARY: Local-only analytics until new backend is deployed
// This version stores data locally and doesn't make API calls

// Generate unique session ID
function getSessionId(): string {
  let sessionId = sessionStorage.getItem('analyticsSessionId');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    sessionStorage.setItem('analyticsSessionId', sessionId);
  }
  return sessionId;
}

// Generate unique user ID (persists across sessions)
function getUserId(): string {
  let userId = localStorage.getItem('analyticsUserId');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem('analyticsUserId', userId);
  }
  return userId;
}

// Store analytics data locally
function storeLocally(type: string, data: any) {
  try {
    const key = `analytics_${type}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.push({ ...data, timestamp: new Date().toISOString() });
    
    // Keep only last 100 entries per type
    if (existing.length > 100) {
      existing.shift();
    }
    
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (error) {
    // Silently fail if localStorage is full
  }
}

// Track page view
export async function trackPageView(pagePath: string, pageTitle: string) {
  try {
    const sessionId = getSessionId();
    const userId = getUserId();
    
    const data = {
      sessionId,
      userId,
      pagePath,
      pageTitle,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
    };
    
    console.log('📊 [LOCAL] Page view:', { pagePath, pageTitle });
    storeLocally('pageviews', data);
  } catch (error) {
    // Silently fail
  }
}

// Track user interaction/event
export async function trackEvent(
  eventName: string,
  eventData?: Record<string, any>
) {
  try {
    const sessionId = getSessionId();
    const userId = getUserId();
    
    const data = {
      sessionId,
      userId,
      eventName,
      eventData,
      pagePath: window.location.pathname,
    };
    
    console.log('📊 [LOCAL] Event:', eventName);
    storeLocally('events', data);
  } catch (error) {
    // Silently fail
  }
}

// Track search query
export async function trackSearch(searchQuery: string, resultsCount?: number) {
  try {
    const sessionId = getSessionId();
    const userId = getUserId();
    
    const data = {
      sessionId,
      userId,
      searchQuery: searchQuery.toLowerCase().trim(),
      resultsCount,
      pagePath: window.location.pathname,
    };
    
    console.log('📊 [LOCAL] Search:', searchQuery);
    storeLocally('searches', data);
  } catch (error) {
    // Silently fail
  }
}

// Track time spent on page
export class TimeTracker {
  private startTime: number;
  private pagePath: string;
  private pageTitle: string;
  private isActive: boolean = true;
  private totalTime: number = 0;

  constructor(pagePath: string, pageTitle: string) {
    this.startTime = Date.now();
    this.pagePath = pagePath;
    this.pageTitle = pageTitle;

    // Track when user leaves/returns to tab
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    
    // Track before unload
    window.addEventListener('beforeunload', this.sendTimeData);
  }

  private handleVisibilityChange = () => {
    if (document.hidden) {
      // User left the tab
      this.totalTime += Date.now() - this.startTime;
      this.isActive = false;
    } else {
      // User returned to tab
      this.startTime = Date.now();
      this.isActive = true;
    }
  };

  private sendTimeData = () => {
    const timeSpent = this.isActive 
      ? this.totalTime + (Date.now() - this.startTime)
      : this.totalTime;

    if (timeSpent > 0) {
      const sessionId = getSessionId();
      const userId = getUserId();

      const data = {
        sessionId,
        userId,
        pagePath: this.pagePath,
        pageTitle: this.pageTitle,
        timeSpent: Math.round(timeSpent / 1000), // Convert to seconds
      };

      console.log('📊 [LOCAL] Time on page:', Math.round(timeSpent / 1000) + 's');
      storeLocally('timespent', data);
    }
  };

  public destroy() {
    this.sendTimeData();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('beforeunload', this.sendTimeData);
  }
}

// Track session start
export async function trackSessionStart() {
  try {
    const sessionId = getSessionId();
    const userId = getUserId();
    
    const data = {
      sessionId,
      userId,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      language: navigator.language,
      platform: navigator.platform,
    };
    
    console.log('📊 [LOCAL] Session started');
    storeLocally('sessions', data);
  } catch (error) {
    // Silently fail
  }
}