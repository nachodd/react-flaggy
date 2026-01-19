/**
 * Simple MurmurHash3 implementation for deterministic percentage rollouts
 * This ensures the same user always gets the same treatment for a given flag
 */
export function murmurhash3(key: string, seed: number = 0): number {
  let h = seed;
  const len = key.length;
  let i = 0;

  while (i < len) {
    let k =
      ((key.charCodeAt(i) & 0xff)) |
      ((key.charCodeAt(++i) & 0xff) << 8) |
      ((key.charCodeAt(++i) & 0xff) << 16) |
      ((key.charCodeAt(++i) & 0xff) << 24);
    i++;

    k = Math.imul(k, 0xcc9e2d51);
    k = (k << 15) | (k >>> 17);
    k = Math.imul(k, 0x1b873593);

    h ^= k;
    h = (h << 13) | (h >>> 19);
    h = Math.imul(h, 5) + 0xe6546b64;
  }

  h ^= len;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;

  return h >>> 0; // Convert to unsigned 32-bit integer
}

/**
 * Evaluate if a user should be included in a percentage rollout
 * Uses deterministic hashing to ensure consistency
 *
 * @param flagName - Name of the feature flag
 * @param userId - User identifier
 * @param percentage - Target percentage (0-100)
 * @returns true if user is in the rollout percentage
 */
export function evaluatePercentage(
  flagName: string,
  userId: string,
  percentage: number
): boolean {
  if (percentage <= 0) return false;
  if (percentage >= 100) return true;

  const hash = murmurhash3(`${flagName}:${userId}`);
  const normalizedHash = (hash % 100) + 1;
  return normalizedHash <= percentage;
}

/**
 * Select a variant for A/B testing based on weights
 * Uses deterministic hashing to ensure consistency
 *
 * @param flagName - Name of the feature flag
 * @param userId - User identifier
 * @param variants - Array of variants with weights
 * @returns Selected variant
 */
export function selectVariant<T extends { name: string; weight: number }>(
  flagName: string,
  userId: string,
  variants: T[]
): T {
  if (variants.length === 0) {
    throw new Error(`No variants defined for flag: ${flagName}`);
  }

  if (variants.length === 1) {
    return variants[0];
  }

  // Calculate total weight
  const totalWeight = variants.reduce((sum, v) => sum + v.weight, 0);

  // Generate a deterministic value between 0 and totalWeight
  const hash = murmurhash3(`${flagName}:${userId}:variant`);
  const selection = hash % totalWeight;

  // Select variant based on cumulative weights
  let cumulativeWeight = 0;
  for (const variant of variants) {
    cumulativeWeight += variant.weight;
    if (selection < cumulativeWeight) {
      return variant;
    }
  }

  // Fallback (shouldn't reach here)
  return variants[variants.length - 1];
}
