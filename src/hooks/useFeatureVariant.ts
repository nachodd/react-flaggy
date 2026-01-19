import { useContext, useMemo } from 'react';
import { FlagsContext } from '../context';
import { FlagName, FlagValue } from '../types';
import { evaluateFlagWithVariant } from '../utils/evaluate';

/**
 * Result of variant evaluation
 */
export interface VariantResult {
  /** Whether the flag is enabled */
  enabled: boolean;
  /** Selected variant name (null if not enabled or no variants) */
  variant: string | null;
  /** Value associated with the variant or flag */
  value: FlagValue | undefined;
}

/**
 * Hook to get a feature flag with variant selection (for A/B testing)
 *
 * @param flagName - Name of the feature flag
 * @returns Object with enabled status, variant name, and value
 *
 * @example
 * ```tsx
 * function CheckoutButton() {
 *   const { enabled, variant, value } = useFeatureVariant('checkoutExperiment');
 *
 *   if (!enabled) {
 *     return <button>Checkout</button>;
 *   }
 *
 *   switch (variant) {
 *     case 'control':
 *       return <button>Checkout</button>;
 *     case 'variant-a':
 *       return <button style={{ backgroundColor: value.color }}>Buy Now</button>;
 *     case 'variant-b':
 *       return <button className="animated">🛒 Add to Cart</button>;
 *     default:
 *       return <button>Checkout</button>;
 *   }
 * }
 * ```
 */
export function useFeatureVariant(flagName: FlagName): VariantResult {
  const context = useContext(FlagsContext);

  if (!context) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[FeatureFlags] useFeatureVariant("${flagName}") called outside FlagsProvider. Returning disabled.`
      );
    }
    return { enabled: false, variant: null, value: undefined };
  }

  const { flags, user, overrides, analytics } = context;

  // Memoize evaluation result
  return useMemo(() => {
    const result = evaluateFlagWithVariant(flagName as string, flags, {
      user,
      overrides,
    });

    // Track variant selection for analytics
    if (analytics?.onVariantSelected && result.enabled && result.variant) {
      analytics.onVariantSelected(flagName as string, result.variant, {
        user,
        overrides,
      });
    }

    // Track flag evaluation for analytics
    if (analytics?.onFlagEvaluated) {
      analytics.onFlagEvaluated(flagName as string, result.enabled, {
        user,
        overrides,
      });
    }

    return result;
  }, [flagName, flags, user, overrides, analytics]);
}
