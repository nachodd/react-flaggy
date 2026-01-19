import {
  FeatureFlags,
  FlagsArray,
  FlagsObject,
  FlagsStringArray,
  NormalizedFlags,
  NormalizedFlag,
  AdvancedFlagConfig,
} from '../types';

/**
 * Check if input is an array of Flag objects
 */
function isFlagsArray(input: FeatureFlags): input is FlagsArray {
  return (
    Array.isArray(input) &&
    input.length > 0 &&
    typeof input[0] === 'object' &&
    'name' in input[0] &&
    'isActive' in input[0]
  );
}

/**
 * Check if input is an array of strings
 */
function isFlagsStringArray(input: FeatureFlags): input is FlagsStringArray {
  return Array.isArray(input) && (input.length === 0 || typeof input[0] === 'string');
}

/**
 * Check if input is an object
 */
function isFlagsObject(input: FeatureFlags): input is FlagsObject {
  return typeof input === 'object' && !Array.isArray(input);
}

/**
 * Check if a value is an advanced flag configuration
 */
function isAdvancedFlagConfig(value: any): value is AdvancedFlagConfig {
  return (
    typeof value === 'object' &&
    value !== null &&
    'enabled' in value &&
    typeof value.enabled === 'boolean'
  );
}

/**
 * Flatten nested object into dot-notation keys
 *
 * @example
 * ```typescript
 * flattenObject({ a: { b: { c: true } } })
 * // Returns: { 'a/b/c': true }
 * ```
 */
function flattenObject(
  obj: FlagsObject,
  prefix: string = ''
): Map<string, NormalizedFlag> {
  const result = new Map<string, NormalizedFlag>();

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}/${key}` : key;

    if (typeof value === 'boolean') {
      // Simple boolean flag
      result.set(fullKey, { enabled: value });
    } else if (isAdvancedFlagConfig(value)) {
      // Advanced configuration
      result.set(fullKey, {
        enabled: value.enabled,
        value: value.value,
        rollout: value.rollout,
        variants: value.variants,
        requires: value.requires,
        conflicts: value.conflicts,
      });
    } else if (typeof value === 'object' && value !== null) {
      // Nested object - recurse
      const nested = flattenObject(value as FlagsObject, fullKey);
      nested.forEach((v, k) => result.set(k, v));
    }
  }

  return result;
}

/**
 * Normalize flags from any supported format into internal representation
 *
 * Supports:
 * 1. Array of Flag objects: [{ name: 'feature', isActive: true }]
 * 2. Array of strings: ['feature1', 'feature2'] (all enabled)
 * 3. Simple object: { feature1: true, feature2: false }
 * 4. Nested object: { admin: { dashboard: true } } -> 'admin/dashboard'
 * 5. Advanced config: { feature: { enabled: true, rollout: { percentage: 50 } } }
 */
export function normalizeFlags(input: FeatureFlags | undefined): NormalizedFlags {
  if (!input) {
    return new Map();
  }

  // Format 1: Array of Flag objects (original format)
  if (isFlagsArray(input)) {
    return new Map(
      input.map((flag) => [
        flag.name,
        {
          enabled: flag.isActive,
          value: flag.value,
          variant: flag.variant,
          rollout: flag.rollout,
          variants: flag.variants,
          requires: flag.requires,
          conflicts: flag.conflicts,
        },
      ])
    );
  }

  // Format 2: Array of strings (all active)
  if (isFlagsStringArray(input)) {
    return new Map(input.map((name) => [name, { enabled: true }]));
  }

  // Format 3 & 4: Object (simple or nested)
  if (isFlagsObject(input)) {
    return flattenObject(input);
  }

  // Fallback: empty map
  return new Map();
}

/**
 * Merge multiple flag configurations
 * Later configurations override earlier ones
 */
export function mergeFlags(...flagSets: NormalizedFlags[]): NormalizedFlags {
  const result = new Map<string, NormalizedFlag>();

  for (const flagSet of flagSets) {
    flagSet.forEach((flag, name) => {
      result.set(name, flag);
    });
  }

  return result;
}

/**
 * Convert normalized flags back to simple object format
 * Useful for serialization and debugging
 */
export function denormalizeFlags(flags: NormalizedFlags): Record<string, boolean> {
  const result: Record<string, boolean> = {};

  flags.forEach((flag, name) => {
    result[name] = flag.enabled;
  });

  return result;
}
