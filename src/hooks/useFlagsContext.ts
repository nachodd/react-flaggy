import { useContext } from 'react';
import { FlagsContext } from '../context';
import { FlagsContextValue } from '../types';

/**
 * Hook to access the complete flags context
 *
 * Provides access to:
 * - flags: All normalized flags
 * - user: Current user context
 * - isLoading: Loading state
 * - error: Error state
 * - refresh: Function to reload flags
 * - updateFlags: Function to update flags programmatically
 * - overrides: Current DevTools overrides
 * - setOverride: Function to set a single override
 * - clearOverrides: Function to clear all overrides
 *
 * @returns Complete context value
 * @throws Error if used outside FlagsProvider
 *
 * @example
 * ```tsx
 * function FlagsDebug() {
 *   const { flags, isLoading, error, refresh } = useFlagsContext();
 *
 *   if (isLoading) return <div>Loading flags...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <div>
 *       <button onClick={refresh}>Refresh Flags</button>
 *       <pre>{JSON.stringify(Array.from(flags.entries()), null, 2)}</pre>
 *     </div>
 *   );
 * }
 * ```
 */
export function useFlagsContext(): FlagsContextValue {
  const context = useContext(FlagsContext);

  if (!context) {
    throw new Error(
      '[FeatureFlags] useFlagsContext must be used within a FlagsProvider'
    );
  }

  return context;
}
