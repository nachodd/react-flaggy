import { DevToolsConfig } from '../types';

const DEFAULT_STORAGE_KEY = 'feature_flag_overrides';
const URL_PARAM = 'ff_override';

/**
 * Parse URL parameter overrides
 * Format: ?ff_override=flag1:true,flag2:false
 */
export function parseUrlOverrides(): Record<string, boolean> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const overrideParam = params.get(URL_PARAM);

    if (!overrideParam) {
      return {};
    }

    const overrides: Record<string, boolean> = {};
    const pairs = overrideParam.split(',');

    for (const pair of pairs) {
      const [name, value] = pair.split(':');
      if (name && value) {
        overrides[name.trim()] = value.trim().toLowerCase() === 'true';
      }
    }

    return overrides;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to parse URL overrides:', error);
    }
    return {};
  }
}

/**
 * Load overrides from localStorage
 */
export function loadStorageOverrides(storageKey: string = DEFAULT_STORAGE_KEY): Record<string, boolean> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) {
      return {};
    }

    const parsed = JSON.parse(stored);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }

    // Validate all values are booleans
    const overrides: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'boolean') {
        overrides[key] = value;
      }
    }

    return overrides;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to load storage overrides:', error);
    }
    return {};
  }
}

/**
 * Save overrides to localStorage
 */
export function saveStorageOverrides(
  overrides: Record<string, boolean>,
  storageKey: string = DEFAULT_STORAGE_KEY
): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (Object.keys(overrides).length === 0) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, JSON.stringify(overrides));
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to save storage overrides:', error);
    }
  }
}

/**
 * Load all overrides based on DevTools configuration
 */
export function loadOverrides(config?: DevToolsConfig): Record<string, boolean> {
  if (!config || !config.enabled) {
    return {};
  }

  let overrides: Record<string, boolean> = {};

  // Load from localStorage
  if (config.allowLocalStorageOverrides) {
    const storageOverrides = loadStorageOverrides(config.storageKey);
    overrides = { ...overrides, ...storageOverrides };
  }

  // Load from URL (takes precedence)
  if (config.allowUrlOverrides) {
    const urlOverrides = parseUrlOverrides();
    overrides = { ...overrides, ...urlOverrides };
  }

  return overrides;
}

/**
 * Update URL with current overrides
 */
export function updateUrlOverrides(overrides: Record<string, boolean>): void {
  if (typeof window === 'undefined' || typeof history === 'undefined') {
    return;
  }

  try {
    const url = new URL(window.location.href);

    if (Object.keys(overrides).length === 0) {
      url.searchParams.delete(URL_PARAM);
    } else {
      const overrideString = Object.entries(overrides)
        .map(([name, value]) => `${name}:${value}`)
        .join(',');
      url.searchParams.set(URL_PARAM, overrideString);
    }

    history.replaceState({}, '', url.toString());
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to update URL overrides:', error);
    }
  }
}
