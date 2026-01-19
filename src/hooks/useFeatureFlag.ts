import { useContext, useMemo } from 'react';
import { FlagsContext } from '../context';
import { FlagName } from '../types';
import { evaluateFlag } from '../utils/evaluate';

/**
 * Hook to check if a feature flag is enabled
 *
 * @param flagName - Name of the feature flag
 * @returns boolean indicating if the flag is enabled
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isNewFeature = useFeatureFlag('newFeature');
 *
 *   if (isNewFeature) {
 *     return <NewFeature />;
 *   }
 *   return <LegacyFeature />;
 * }
 * ```
 */
export function useFeatureFlag(flagName: FlagName): boolean {
  const context = useContext(FlagsContext);

  if (!context) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[FeatureFlags] useFeatureFlag("${flagName}") called outside FlagsProvider. Returning false.`
      );
    }
    return false;
  }

  const { flags, user, overrides } = context;

  // Memoize evaluation result
  return useMemo(() => {
    return evaluateFlag(flagName as string, flags, { user, overrides });
  }, [flagName, flags, user, overrides]);
}
