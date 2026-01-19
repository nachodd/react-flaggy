import React from 'react';
import { FlagName, WithFeatureFlagOptions } from '../types';
import { useFeatureFlag } from '../hooks/useFeatureFlag';

/**
 * Higher-Order Component to conditionally render a component based on a feature flag
 *
 * @param flagName - Name of the feature flag
 * @param options - Configuration options
 * @returns HOC that wraps the component
 *
 * @example
 * ```tsx
 * // Simple usage
 * const AdminDashboard = withFeatureFlag('adminAccess')(Dashboard);
 *
 * // With fallback component
 * const BetaFeature = withFeatureFlag('betaFeatures', {
 *   fallback: ComingSoonPage
 * })(NewFeature);
 *
 * // With loading state
 * const PremiumFeature = withFeatureFlag('premiumAccess', {
 *   loadingComponent: Spinner,
 *   fallback: UpgradePrompt
 * })(PremiumDashboard);
 *
 * // Pass flag status as prop
 * const FeatureWithStatus = withFeatureFlag('feature', {
 *   propName: 'isFeatureEnabled'
 * })(MyComponent);
 * // MyComponent will receive: isFeatureEnabled: boolean
 * ```
 */
export function withFeatureFlag<P extends object = {}>(
  flagName: FlagName,
  options: WithFeatureFlagOptions<P> = {}
) {
  return function (
    WrappedComponent: React.ComponentType<P>
  ): React.ComponentType<P> {
    const WithFeatureFlag: React.FC<P> = (props) => {
      const isEnabled = useFeatureFlag(flagName);

      // Flag is disabled - show fallback or return null
      if (!isEnabled) {
        if (options.fallback) {
          const FallbackComponent = options.fallback;
          return <FallbackComponent {...props} />;
        }
        return null;
      }

      // Flag is enabled - render the component
      if (options.propName) {
        // Pass flag status as a prop
        const enhancedProps = {
          ...props,
          [options.propName]: isEnabled,
        } as P;
        return <WrappedComponent {...enhancedProps} />;
      }

      return <WrappedComponent {...props} />;
    };

    // Set display name for debugging
    const wrappedName =
      WrappedComponent.displayName || WrappedComponent.name || 'Component';
    WithFeatureFlag.displayName = `withFeatureFlag(${flagName})(${wrappedName})`;

    return WithFeatureFlag;
  };
}
