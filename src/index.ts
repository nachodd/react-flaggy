/**
 * React Feature Flags - Modern feature flag library for React
 *
 * @packageDocumentation
 */

// Core components
export { FlagsProvider } from './components/FlagsProvider';
export { Feature } from './components/Feature';
export { Flags } from './components/Flags';
export { FeatureErrorBoundary } from './components/FeatureErrorBoundary';

// Hooks
export { useFeatureFlag } from './hooks/useFeatureFlag';
export { useFeatureFlags } from './hooks/useFeatureFlags';
export { useFlagsContext } from './hooks/useFlagsContext';
export { useFeatureVariant } from './hooks/useFeatureVariant';
export { useFlagsLoader } from './hooks/useFlagsLoader';
export { useDevTools } from './hooks/useDevTools';

// HOC
export { withFeatureFlag } from './hoc/withFeatureFlag';

// DevTools
export { FeatureFlagsDevTools } from './devtools/FeatureFlagsDevTools';

// Server utilities (for SSR)
export {
  hydrateFlags,
  serializeFlagsForSSR,
  createServerFlags,
  useSSRSafe,
} from './server';

// Types
export type {
  // Core types
  FlagValue,
  Flag,
  FeatureFlags,
  FlagsArray,
  FlagsObject,
  FlagsStringArray,
  FlagName,

  // User and targeting
  UserContext,
  RolloutConfig,

  // Variants
  Variant,

  // Configuration
  FlagsProviderProps,
  FeatureProps,
  FlagsProps,
  AnalyticsConfig,
  DevToolsConfig,
  WithFeatureFlagOptions,

  // Context
  FlagsContextValue,
  EvaluationContext,

  // Advanced
  AdvancedFlagConfig,
  NormalizedFlag,
  NormalizedFlags,
  FlagEvaluationResult,

  // Type augmentation interface
  FeatureFlagNames,
} from './types';

// Re-export hook result types
export type { VariantResult } from './hooks/useFeatureVariant';
export type { FlagsLoaderResult } from './hooks/useFlagsLoader';
export type { DevToolsResult } from './hooks/useDevTools';

// Utilities (mostly for advanced use cases)
export { normalizeFlags, denormalizeFlags } from './utils/normalize';
export { evaluateFlag, evaluateFlagWithVariant } from './utils/evaluate';

// Context export for advanced use cases
export { FlagsContext } from './context';

/**
 * @example Basic usage
 * ```tsx
 * import { FlagsProvider, useFeatureFlag } from 'react-feature-flags';
 *
 * const flags = {
 *   newFeature: true,
 *   betaFeatures: false
 * };
 *
 * function App() {
 *   return (
 *     <FlagsProvider features={flags}>
 *       <MyApp />
 *     </FlagsProvider>
 *   );
 * }
 *
 * function MyApp() {
 *   const hasNewFeature = useFeatureFlag('newFeature');
 *   return hasNewFeature ? <NewFeature /> : <LegacyFeature />;
 * }
 * ```
 *
 * @example With TypeScript
 * ```tsx
 * // feature-flags.d.ts
 * declare module 'react-feature-flags' {
 *   export interface FeatureFlagNames {
 *     'newFeature': true;
 *     'betaFeatures': true;
 *   }
 * }
 *
 * // Now get autocomplete!
 * const isEnabled = useFeatureFlag('newFeature'); // ✅ Typed
 * ```
 */
