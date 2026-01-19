import { useContext, useMemo } from 'react';
import { FlagsContext } from '../context';
import { getEnabledFlags } from '../utils/evaluate';

/**
 * Hook to get all feature flags as a simple object
 *
 * @returns Object with all flags and their evaluated states
 *
 * @example
 * ```tsx
 * function FlagsList() {
 *   const flags = useFeatureFlags();
 *
 *   return (
 *     <ul>
 *       {Object.entries(flags).map(([name, enabled]) => (
 *         <li key={name}>
 *           {name}: {enabled ? '✓' : '✗'}
 *         </li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useFeatureFlags(): Record<string, boolean> {
  const context = useContext(FlagsContext);

  if (!context) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        '[FeatureFlags] useFeatureFlags called outside FlagsProvider. Returning empty object.'
      );
    }
    return {};
  }

  const { flags, user, overrides } = context;

  // Memoize evaluation result
  return useMemo(() => {
    return getEnabledFlags(flags, { user, overrides });
  }, [flags, user, overrides]);
}
