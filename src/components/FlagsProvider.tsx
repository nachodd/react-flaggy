import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { FlagsContext } from '../context';
import {
  FlagsProviderProps,
  FeatureFlags,
  NormalizedFlags,
  FlagsContextValue,
} from '../types';
import { normalizeFlags } from '../utils/normalize';
import { loadOverrides, saveStorageOverrides } from '../utils/overrides';

/**
 * FlagsProvider - Main provider component for feature flags
 *
 * Features:
 * - Multiple flag format support
 * - Async flag loading
 * - Auto-refresh capability
 * - DevTools overrides
 * - SSR hydration support
 * - Error handling
 *
 * @example
 * ```tsx
 * <FlagsProvider features={{ newFeature: true, beta: false }}>
 *   <App />
 * </FlagsProvider>
 * ```
 */
export function FlagsProvider({
  features,
  loadFeatures,
  refreshInterval,
  user,
  analytics,
  devTools,
  fallback,
  errorFallback,
  onFlagsLoaded,
  onError,
  children,
  hydrateFrom,
}: FlagsProviderProps) {
  // State management
  const [flags, setFlags] = useState<NormalizedFlags>(() => {
    // Try to hydrate from SSR if specified
    if (hydrateFrom && typeof window !== 'undefined') {
      const hydratedFlags = (window as any)[hydrateFrom];
      if (hydratedFlags) {
        return normalizeFlags(hydratedFlags);
      }
    }
    // Otherwise use provided features
    return normalizeFlags(features);
  });

  const [isLoading, setIsLoading] = useState<boolean>(
    !features && typeof loadFeatures === 'function'
  );

  const [error, setError] = useState<Error | null>(null);

  const [overrides, setOverrides] = useState<Record<string, boolean>>(() => {
    // Load initial overrides from DevTools config
    return loadOverrides(devTools);
  });

  // Refs for cleanup
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  /**
   * Load flags from async source
   */
  const loadFlagsAsync = useCallback(async () => {
    if (!loadFeatures) return;

    try {
      setIsLoading(true);
      setError(null);

      const loadedFlags = await loadFeatures();

      if (!isMountedRef.current) return;

      const normalized = normalizeFlags(loadedFlags);
      setFlags(normalized);

      if (onFlagsLoaded) {
        onFlagsLoaded(loadedFlags);
      }

      // Track analytics if configured
      if (analytics && analytics.onFlagChanged) {
        // Compare with previous flags and trigger onChange events
        const onFlagChanged = analytics.onFlagChanged;
        flags.forEach((prevFlag, flagName) => {
          const newFlag = normalized.get(flagName);
          if (newFlag && prevFlag.enabled !== newFlag.enabled) {
            onFlagChanged(flagName, prevFlag.enabled, newFlag.enabled);
          }
        });
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));

      if (!isMountedRef.current) return;

      setError(error);

      if (onError) {
        onError(error);
      }

      if (process.env.NODE_ENV === 'development') {
        console.error('[FeatureFlags] Failed to load flags:', error);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [loadFeatures, onFlagsLoaded, onError, analytics, flags]);

  /**
   * Refresh flags (exposed via context)
   */
  const refresh = useCallback(async () => {
    await loadFlagsAsync();
  }, [loadFlagsAsync]);

  /**
   * Update flags programmatically (exposed via context)
   */
  const updateFlags = useCallback(
    (updater: FeatureFlags | ((prev: NormalizedFlags) => FeatureFlags)) => {
      setFlags((prevFlags) => {
        const newFlags =
          typeof updater === 'function' ? updater(prevFlags) : updater;
        return normalizeFlags(newFlags);
      });
    },
    []
  );

  /**
   * Set a single flag override (exposed via context)
   */
  const setOverride = useCallback(
    (flagName: string, value: boolean) => {
      setOverrides((prev) => {
        const updated = { ...prev, [flagName]: value };

        // Persist to storage if configured
        if (devTools?.allowLocalStorageOverrides) {
          saveStorageOverrides(updated, devTools.storageKey);
        }

        // Call onChange callback
        if (devTools?.onOverrideChange) {
          devTools.onOverrideChange(updated);
        }

        return updated;
      });
    },
    [devTools]
  );

  /**
   * Clear all overrides (exposed via context)
   */
  const clearOverrides = useCallback(() => {
    setOverrides({});

    // Clear from storage
    if (devTools?.allowLocalStorageOverrides) {
      saveStorageOverrides({}, devTools.storageKey);
    }

    // Call onChange callback
    if (devTools?.onOverrideChange) {
      devTools.onOverrideChange({});
    }
  }, [devTools]);

  /**
   * Initial load effect
   */
  useEffect(() => {
    if (loadFeatures && !features) {
      loadFlagsAsync();
    }
  }, []); // Only run on mount

  /**
   * Auto-refresh effect
   */
  useEffect(() => {
    if (!refreshInterval || !loadFeatures) {
      return;
    }

    refreshIntervalRef.current = setInterval(() => {
      loadFlagsAsync();
    }, refreshInterval);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [refreshInterval, loadFeatures, loadFlagsAsync]);

  /**
   * Update flags when features prop changes
   */
  useEffect(() => {
    if (features) {
      setFlags(normalizeFlags(features));
    }
  }, [features]);

  /**
   * Track mount state for cleanup
   */
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  /**
   * Memoized context value
   */
  const contextValue = useMemo<FlagsContextValue>(
    () => ({
      flags,
      user,
      isLoading,
      error,
      refresh,
      updateFlags,
      overrides,
      setOverride,
      clearOverrides,
      analytics,
    }),
    [
      flags,
      user,
      isLoading,
      error,
      refresh,
      updateFlags,
      overrides,
      setOverride,
      clearOverrides,
      analytics,
    ]
  );

  // Show loading fallback
  if (isLoading && fallback) {
    return <>{fallback}</>;
  }

  // Show error fallback
  if (error && errorFallback) {
    return <>{typeof errorFallback === 'function' ? errorFallback(error) : errorFallback}</>;
  }

  return (
    <FlagsContext.Provider value={contextValue}>
      {children}
    </FlagsContext.Provider>
  );
}
