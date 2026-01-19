import {
  NormalizedFlag,
  NormalizedFlags,
  UserContext,
  RolloutConfig,
  EvaluationContext,
  FlagEvaluationResult,
} from '../types';
import { evaluatePercentage, selectVariant } from './hash';

/**
 * Check if a user matches rollout criteria
 */
function matchesRollout(
  flagName: string,
  rollout: RolloutConfig,
  user: UserContext
): boolean {
  // Check specific user IDs
  if (rollout.userIds && rollout.userIds.includes(user.id)) {
    return true;
  }

  // Check email domains
  if (rollout.emailDomains && user.email) {
    const emailDomain = user.email.substring(user.email.indexOf('@'));
    if (rollout.emailDomains.some((domain) => emailDomain === domain || user.email?.endsWith(domain))) {
      return true;
    }
  }

  // Check attribute targeting
  if (rollout.attributes && user.attributes) {
    const matchesAttributes = Object.entries(rollout.attributes).every(
      ([key, targetValue]) => {
        const userValue = user.attributes![key];

        if (userValue === undefined) {
          return false;
        }

        // String match
        if (typeof targetValue === 'string') {
          return userValue === targetValue;
        }

        // Array match (string array or number range)
        if (Array.isArray(targetValue)) {
          // Number range match [min, max]
          if (
            targetValue.length === 2 &&
            typeof targetValue[0] === 'number' &&
            typeof targetValue[1] === 'number'
          ) {
            const numValue = Number(userValue);
            const [min, max] = targetValue as [number, number];
            return numValue >= min && numValue <= max;
          }
          // String array match
          if (typeof userValue === 'string') {
            return (targetValue as string[]).includes(userValue);
          }
          return false;
        }

        // Exact match
        return userValue === targetValue;
      }
    );

    if (!matchesAttributes) {
      return false;
    }

    // If attributes matched and no percentage specified, include user
    if (rollout.percentage === undefined) {
      return true;
    }
  }

  // Check percentage rollout (after other criteria)
  if (rollout.percentage !== undefined) {
    return evaluatePercentage(flagName, user.id, rollout.percentage);
  }

  // If only percentage was meant to be checked but was missing, default to false
  // If other criteria were present, they would have already returned true above
  return false;
}

/**
 * Evaluate flag dependencies and conflicts
 */
function evaluateDependencies(
  flagName: string,
  flag: NormalizedFlag,
  allFlags: NormalizedFlags,
  context: EvaluationContext,
  evaluated: Set<string> = new Set()
): boolean {
  // Prevent infinite recursion
  if (evaluated.has(flagName)) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `Circular dependency detected in feature flag: ${flagName}`
      );
    }
    return false;
  }

  evaluated.add(flagName);

  // Check if flag is enabled
  if (!flag.enabled) {
    return false;
  }

  // Check requirements (all must be enabled)
  if (flag.requires && flag.requires.length > 0) {
    const allRequirementsMet = flag.requires.every((requiredFlag) => {
      const requiredFlagConfig = allFlags.get(requiredFlag);
      if (!requiredFlagConfig) {
        if (process.env.NODE_ENV === 'development') {
          console.warn(
            `Required flag "${requiredFlag}" not found for flag "${flagName}"`
          );
        }
        return false;
      }
      return evaluateDependencies(
        requiredFlag,
        requiredFlagConfig,
        allFlags,
        context,
        new Set(evaluated)
      );
    });

    if (!allRequirementsMet) {
      return false;
    }
  }

  // Check conflicts (all must be disabled)
  if (flag.conflicts && flag.conflicts.length > 0) {
    const hasConflicts = flag.conflicts.some((conflictFlag) => {
      const conflictFlagConfig = allFlags.get(conflictFlag);
      if (!conflictFlagConfig) {
        return false; // No conflict if flag doesn't exist
      }
      return evaluateDependencies(
        conflictFlag,
        conflictFlagConfig,
        allFlags,
        context,
        new Set(evaluated)
      );
    });

    if (hasConflicts) {
      return false;
    }
  }

  return true;
}

/**
 * Evaluate a single feature flag with all rules
 *
 * Order of evaluation:
 * 1. Check overrides (DevTools)
 * 2. Check dependencies and conflicts
 * 3. Check rollout rules
 * 4. Return base enabled state
 */
export function evaluateFlag(
  flagName: string,
  flags: NormalizedFlags,
  context: EvaluationContext
): boolean {
  // Check overrides first (for development)
  if (context.overrides && flagName in context.overrides) {
    return context.overrides[flagName];
  }

  const flag = flags.get(flagName);

  // Flag doesn't exist - default to false
  if (!flag) {
    return false;
  }

  // Check dependencies and conflicts
  if (!evaluateDependencies(flagName, flag, flags, context)) {
    return false;
  }

  // Check rollout rules if user context provided
  if (flag.rollout && context.user) {
    return matchesRollout(flagName, flag.rollout, context.user);
  }

  // Return base enabled state
  return flag.enabled;
}

/**
 * Evaluate flag with variant selection
 */
export function evaluateFlagWithVariant(
  flagName: string,
  flags: NormalizedFlags,
  context: EvaluationContext
): FlagEvaluationResult {
  const enabled = evaluateFlag(flagName, flags, context);

  if (!enabled) {
    return { enabled: false, variant: null, value: undefined };
  }

  const flag = flags.get(flagName);

  // No variants - return simple result
  if (!flag || !flag.variants || flag.variants.length === 0) {
    return {
      enabled: true,
      variant: flag?.variant || null,
      value: flag?.value,
    };
  }

  // Select variant using deterministic hashing
  const userId = context.user?.id || 'anonymous';
  const selectedVariant = selectVariant(flagName, userId, flag.variants);

  return {
    enabled: true,
    variant: selectedVariant.name,
    value: selectedVariant.value !== undefined ? selectedVariant.value : flag.value,
  };
}

/**
 * Get all enabled flags as a simple object
 */
export function getEnabledFlags(
  flags: NormalizedFlags,
  context: EvaluationContext
): Record<string, boolean> {
  const result: Record<string, boolean> = {};

  flags.forEach((_, flagName) => {
    result[flagName] = evaluateFlag(flagName, flags, context);
  });

  return result;
}
