/**
 * Device Detection Utilities
 * Browser, OS, and device information extraction
 */

export interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet';
  vendor: string | null;
  model: string | null;
  os: string;
  osVersion: string | null;
}

export interface BrowserInfo {
  name: string;
  version: string | null;
}

/**
 * Detect device type and details
 */
export function detectDevice(): DeviceInfo {
  const ua = navigator.userAgent;
  
  // Detect device type
  let type: 'desktop' | 'mobile' | 'tablet' = 'desktop';
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    type = 'tablet';
  } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    type = 'mobile';
  }

  // Detect OS
  let os = 'Unknown';
  let osVersion: string | null = null;
  
  if (/Windows NT 10.0/.test(ua)) { os = 'Windows'; osVersion = '10'; }
  else if (/Windows NT 6.3/.test(ua)) { os = 'Windows'; osVersion = '8.1'; }
  else if (/Windows NT 6.2/.test(ua)) { os = 'Windows'; osVersion = '8'; }
  else if (/Windows NT 6.1/.test(ua)) { os = 'Windows'; osVersion = '7'; }
  else if (/Mac OS X/.test(ua)) {
    os = 'macOS';
    const match = ua.match(/Mac OS X ([\d_]+)/);
    if (match) osVersion = match[1].replace(/_/g, '.');
  }
  else if (/Android/.test(ua)) {
    os = 'Android';
    const match = ua.match(/Android ([\d.]+)/);
    if (match) osVersion = match[1];
  }
  else if (/iOS|iPhone|iPad|iPod/.test(ua)) {
    os = 'iOS';
    const match = ua.match(/OS ([\d_]+)/);
    if (match) osVersion = match[1].replace(/_/g, '.');
  }
  else if (/Linux/.test(ua)) { os = 'Linux'; }

  // Detect vendor and model
  let vendor: string | null = null;
  let model: string | null = null;

  if (/iPhone/.test(ua)) {
    vendor = 'Apple';
    model = 'iPhone';
  } else if (/iPad/.test(ua)) {
    vendor = 'Apple';
    model = 'iPad';
  } else if (/Macintosh/.test(ua)) {
    vendor = 'Apple';
    model = 'Mac';
  } else if (/Samsung/.test(ua)) {
    vendor = 'Samsung';
    const match = ua.match(/Samsung[- ]([A-Za-z0-9]+)/);
    if (match) model = match[1];
  }

  return {
    type,
    vendor,
    model,
    os,
    osVersion,
  };
}

/**
 * Detect browser name and version
 */
export function detectBrowser(): BrowserInfo {
  const ua = navigator.userAgent;
  
  let name = 'Unknown';
  let version: string | null = null;

  // Detect browser
  if (/Edge\//.test(ua)) {
    name = 'Edge';
    const match = ua.match(/Edge\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Edg\//.test(ua)) {
    name = 'Edge Chromium';
    const match = ua.match(/Edg\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Chrome/.test(ua) && !/Chromium/.test(ua)) {
    name = 'Chrome';
    const match = ua.match(/Chrome\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Safari/.test(ua) && !/Chrome/.test(ua)) {
    name = 'Safari';
    const match = ua.match(/Version\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Firefox/.test(ua)) {
    name = 'Firefox';
    const match = ua.match(/Firefox\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/MSIE/.test(ua) || /Trident/.test(ua)) {
    name = 'Internet Explorer';
    const match = ua.match(/(?:MSIE |rv:)([\d.]+)/);
    if (match) version = match[1];
  } else if (/Opera/.test(ua) || /OPR/.test(ua)) {
    name = 'Opera';
    const match = ua.match(/(?:Opera|OPR)\/([\d.]+)/);
    if (match) version = match[1];
  }

  return {
    name,
    version,
  };
}

/**
 * Extract UTM parameters from URL
 */
export function extractUTMParams(): Record<string, string | null> {
  const params = new URLSearchParams(window.location.search);
  
  return {
    utm_source: params.get('utm_source'),
    utm_medium: params.get('utm_medium'),
    utm_campaign: params.get('utm_campaign'),
    utm_term: params.get('utm_term'),
    utm_content: params.get('utm_content'),
  };
}

/**
 * Get domain from URL
 */
export function getDomain(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return null;
  }
}

/**
 * Check if browser supports required features
 */
export function checkBrowserSupport(): {
  supported: boolean;
  missing: string[];
} {
  const missing: string[] = [];

  if (!window.localStorage) missing.push('localStorage');
  if (!window.sessionStorage) missing.push('sessionStorage');
  if (!window.fetch) missing.push('fetch');
  if (!window.performance) missing.push('performance');

  return {
    supported: missing.length === 0,
    missing,
  };
}
