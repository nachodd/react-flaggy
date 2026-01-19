import { ReactNode } from 'react';

/**
 * Base value types that can be stored in feature flags
 */
export type FlagValue = boolean | string | number | object | null;

/**
 * User context for targeting and rollout evaluation
 */
export interface UserContext {
  /** Unique user identifier */
  id: string;
  /** User email address */
  email?: string;
  /** Custom user attributes for targeting */
  attributes?: Record<string, string | number | boolean>;
}

/**
 * Rollout configuration for gradual feature releases
 */
export interface RolloutConfig {
  /** Percentage of users to enable (0-100) */
  percentage?: number;
  /** Specific user IDs that should always see the feature */
  userIds?: string[];
  /** Email domains that should always see the feature (e.g., '@company.com') */
  emailDomains?: string[];
  /** Attribute-based targeting rules */
  attributes?: Record<string, string | string[] | number | [number, number]>;
}

/**
 * A/B testing variant configuration
 */
export interface Variant {
  /** Variant identifier */
  name: string;
  /** Weight for random selection (0-100) */
  weight: number;
  /** Optional value associated with this variant */
  value?: FlagValue;
}

/**
 * Original flag format (backward compatible)
 */
export interface Flag {
  /** Flag name/identifier */
  name: string;
  /** Whether the flag is active */
  isActive: boolean;
  /** Optional value associated with the flag */
  value?: FlagValue;
  /** Optional variant name */
  variant?: string;
  /** Optional rollout configuration */
  rollout?: RolloutConfig;
  /** Optional A/B testing variants */
  variants?: Variant[];
  /** Flags that must be enabled for this flag to work */
  requires?: string[];
  /** Flags that must be disabled for this flag to work */
  conflicts?: string[];
}

/**
 * Simple object format for flags
 */
export type FlagsObject = {
  [key: string]: boolean | FlagsObject | AdvancedFlagConfig;
};

/**
 * Advanced flag configuration with rollouts and variants
 */
export interface AdvancedFlagConfig {
  enabled: boolean;
  value?: FlagValue;
  rollout?: RolloutConfig;
  variants?: Variant[];
  requires?: string[];
  conflicts?: string[];
}

/**
 * Array of active flag names (all enabled)
 */
export type FlagsStringArray = string[];

/**
 * Array of Flag objects (original format)
 */
export type FlagsArray = Flag[];

/**
 * Supported feature flag input formats
 */
export type FeatureFlags = FlagsArray | FlagsObject | FlagsStringArray;

/**
 * Normalized internal representation of a flag
 */
export interface NormalizedFlag {
  enabled: boolean;
  value?: FlagValue;
  variant?: string;
  rollout?: RolloutConfig;
  variants?: Variant[];
  requires?: string[];
  conflicts?: string[];
}

/**
 * Internal normalized flags storage
 */
export type NormalizedFlags = Map<string, NormalizedFlag>;

/**
 * Evaluation context for flag resolution
 */
export interface EvaluationContext {
  user?: UserContext;
  overrides?: Record<string, boolean>;
  timestamp?: number;
}

/**
 * Result of flag evaluation with variant information
 */
export interface FlagEvaluationResult {
  enabled: boolean;
  variant: string | null;
  value: FlagValue | undefined;
}

/**
 * Analytics callbacks for tracking flag usage
 */
export interface AnalyticsConfig {
  /** Called when a flag is evaluated */
  onFlagEvaluated?: (
    flagName: string,
    value: boolean,
    context: EvaluationContext
  ) => void;
  /** Called when a variant is selected for A/B testing */
  onVariantSelected?: (
    flagName: string,
    variant: string,
    context: EvaluationContext
  ) => void;
  /** Called when a flag value changes */
  onFlagChanged?: (
    flagName: string,
    oldValue: boolean,
    newValue: boolean
  ) => void;
}

/**
 * DevTools configuration
 */
export interface DevToolsConfig {
  /** Enable DevTools (default: process.env.NODE_ENV === 'development') */
  enabled?: boolean;
  /** Allow URL parameter overrides (?ff_override=flag:true) */
  allowUrlOverrides?: boolean;
  /** Allow localStorage overrides */
  allowLocalStorageOverrides?: boolean;
  /** localStorage key for overrides */
  storageKey?: string;
  /** Callback when overrides change */
  onOverrideChange?: (overrides: Record<string, boolean>) => void;
}

/**
 * Provider configuration props
 */
export interface FlagsProviderProps {
  /** Feature flags configuration */
  features?: FeatureFlags;
  /** Async function to load flags */
  loadFeatures?: () => Promise<FeatureFlags>;
  /** Auto-refresh interval in milliseconds */
  refreshInterval?: number;
  /** User context for rollouts and targeting */
  user?: UserContext;
  /** Analytics configuration */
  analytics?: AnalyticsConfig;
  /** DevTools configuration */
  devTools?: DevToolsConfig;
  /** Fallback UI while loading flags */
  fallback?: ReactNode;
  /** Error boundary fallback */
  errorFallback?: ReactNode | ((error: Error) => ReactNode);
  /** Called when flags are loaded */
  onFlagsLoaded?: (flags: FeatureFlags) => void;
  /** Called on error */
  onError?: (error: Error) => void;
  /** Children components */
  children: ReactNode;
  /** Hydration key for SSR (window key to read initial flags from) */
  hydrateFrom?: string;
}

/**
 * Context value provided by FlagsProvider
 */
export interface FlagsContextValue {
  /** Normalized flags */
  flags: NormalizedFlags;
  /** User context */
  user?: UserContext;
  /** Loading state */
  isLoading: boolean;
  /** Error state */
  error: Error | null;
  /** Refresh flags from source */
  refresh: () => Promise<void>;
  /** Update flags programmatically */
  updateFlags: (
    updater: FeatureFlags | ((prev: NormalizedFlags) => FeatureFlags)
  ) => void;
  /** DevTools overrides */
  overrides: Record<string, boolean>;
  /** Set a flag override */
  setOverride: (flagName: string, value: boolean) => void;
  /** Clear all overrides */
  clearOverrides: () => void;
  /** Analytics config */
  analytics?: AnalyticsConfig;
}

/**
 * Feature component props
 */
export interface FeatureProps {
  /** Flag name to check */
  name: string;
  /** Children to render when flag is enabled */
  children?: ReactNode | ((enabled: boolean) => ReactNode);
  /** Alternative render prop */
  render?: ReactNode | ((enabled: boolean) => ReactNode);
  /** Fallback when flag is disabled */
  fallback?: ReactNode;
  /** Error fallback */
  errorFallback?: ReactNode | ((error: Error) => ReactNode);
  /** Error handler */
  onError?: (error: Error) => void;
}

/**
 * Props for the Flags component
 */
export interface FlagsProps {
  /** Array of flag names to check */
  authorizedFlags: string[];
  /** Require all flags to match (default: false) */
  exactFlags?: boolean;
  /** Render function when flags match */
  renderOn?: (matchingFlags: string[]) => ReactNode;
  /** Render function when flags don't match */
  renderOff?: (matchingFlags: string[]) => ReactNode;
  /** Children to render when flags match */
  children?: ReactNode;
}

/**
 * HOC options for withFeatureFlag
 */
export interface WithFeatureFlagOptions<P = any> {
  /** Fallback component when flag is disabled */
  fallback?: React.ComponentType<P>;
  /** Loading component */
  loadingComponent?: React.ComponentType<P>;
  /** Pass flag status as prop */
  propName?: string;
}

/**
 * Type-safe flag names (can be augmented by users via declaration merging)
 *
 * @example
 * ```typescript
 * declare module 'react-feature-flags' {
 *   export interface FeatureFlagNames {
 *     'newCheckout': true;
 *     'adminPanel': true;
 *   }
 * }
 * ```
 */
export interface FeatureFlagNames {}

/**
 * Flag name type - uses FeatureFlagNames if defined, otherwise allows any string
 */
export type FlagName = keyof FeatureFlagNames extends never
  ? string
  : keyof FeatureFlagNames;
