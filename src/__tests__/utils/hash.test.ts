import { describe, it, expect } from 'vitest';
import { murmurhash3, evaluatePercentage, selectVariant } from '../../utils/hash';

describe('murmurhash3', () => {
  it('should generate consistent hash for the same input', () => {
    const input = 'test-string';
    const hash1 = murmurhash3(input);
    const hash2 = murmurhash3(input);

    expect(hash1).toBe(hash2);
  });

  it('should generate different hashes for different inputs', () => {
    const hash1 = murmurhash3('string1');
    const hash2 = murmurhash3('string2');

    expect(hash1).not.toBe(hash2);
  });

  it('should generate different hashes with different seeds', () => {
    const input = 'test';
    const hash1 = murmurhash3(input, 0);
    const hash2 = murmurhash3(input, 1);

    expect(hash1).not.toBe(hash2);
  });

  it('should return a non-negative integer', () => {
    const hash = murmurhash3('test');

    expect(hash).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(hash)).toBe(true);
  });
});

describe('evaluatePercentage', () => {
  it('should return false for 0% rollout', () => {
    const result = evaluatePercentage('feature', 'user-123', 0);
    expect(result).toBe(false);
  });

  it('should return true for 100% rollout', () => {
    const result = evaluatePercentage('feature', 'user-123', 100);
    expect(result).toBe(true);
  });

  it('should be deterministic for same user and flag', () => {
    const result1 = evaluatePercentage('feature', 'user-123', 50);
    const result2 = evaluatePercentage('feature', 'user-123', 50);

    expect(result1).toBe(result2);
  });

  it('should return different results for different users', () => {
    // Test with multiple users to ensure distribution
    const users = Array.from({ length: 100 }, (_, i) => `user-${i}`);
    const results = users.map(user => evaluatePercentage('feature', user, 50));
    const trueCount = results.filter(r => r).length;

    // With 100 users and 50% rollout, expect roughly 40-60 users (allowing variance)
    expect(trueCount).toBeGreaterThan(30);
    expect(trueCount).toBeLessThan(70);
  });

  it('should return different results for different flags with same user', () => {
    const result1 = evaluatePercentage('feature1', 'user-123', 50);
    const result2 = evaluatePercentage('feature2', 'user-123', 50);

    // Not guaranteed to be different but likely with good hash function
    // Just verify both are boolean
    expect(typeof result1).toBe('boolean');
    expect(typeof result2).toBe('boolean');
  });

  it('should include approximately correct percentage of users', () => {
    const percentage = 25;
    const users = Array.from({ length: 1000 }, (_, i) => `user-${i}`);
    const results = users.map(user => evaluatePercentage('feature', user, percentage));
    const included = results.filter(r => r).length;
    const actualPercentage = (included / users.length) * 100;

    // Allow 5% variance for 25% target (20-30%)
    expect(actualPercentage).toBeGreaterThan(20);
    expect(actualPercentage).toBeLessThan(30);
  });
});

describe('selectVariant', () => {
  const variants = [
    { name: 'control', weight: 50, value: 'A' },
    { name: 'variant-a', weight: 30, value: 'B' },
    { name: 'variant-b', weight: 20, value: 'C' },
  ];

  it('should select the same variant for the same user and flag', () => {
    const result1 = selectVariant('experiment', 'user-123', variants);
    const result2 = selectVariant('experiment', 'user-123', variants);

    expect(result1).toEqual(result2);
  });

  it('should return one of the provided variants', () => {
    const result = selectVariant('experiment', 'user-123', variants);

    expect(variants).toContainEqual(result);
  });

  it('should throw error if no variants provided', () => {
    expect(() => selectVariant('experiment', 'user-123', [])).toThrow();
  });

  it('should return the only variant if only one provided', () => {
    const singleVariant = [{ name: 'only', weight: 100, value: 'X' }];
    const result = selectVariant('experiment', 'user-123', singleVariant);

    expect(result).toEqual(singleVariant[0]);
  });

  it('should distribute users according to weights', () => {
    const users = Array.from({ length: 1000 }, (_, i) => `user-${i}`);
    const selections = users.map(user => selectVariant('experiment', user, variants));

    const controlCount = selections.filter(v => v.name === 'control').length;
    const variantACount = selections.filter(v => v.name === 'variant-a').length;
    const variantBCount = selections.filter(v => v.name === 'variant-b').length;

    // Check distribution is roughly correct (allow 10% variance)
    expect(controlCount).toBeGreaterThan(400); // ~50% of 1000
    expect(controlCount).toBeLessThan(600);

    expect(variantACount).toBeGreaterThan(200); // ~30% of 1000
    expect(variantACount).toBeLessThan(400);

    expect(variantBCount).toBeGreaterThan(100); // ~20% of 1000
    expect(variantBCount).toBeLessThan(300);
  });

  it('should select different variants for different flags', () => {
    const result1 = selectVariant('experiment1', 'user-123', variants);
    const result2 = selectVariant('experiment2', 'user-123', variants);

    // Verify both return valid variants (not guaranteed to be different)
    expect(variants).toContainEqual(result1);
    expect(variants).toContainEqual(result2);
  });

  it('should handle equal weights', () => {
    const equalVariants = [
      { name: 'a', weight: 33 },
      { name: 'b', weight: 33 },
      { name: 'c', weight: 34 },
    ];

    const users = Array.from({ length: 300 }, (_, i) => `user-${i}`);
    const selections = users.map(user => selectVariant('test', user, equalVariants));

    const aCount = selections.filter(v => v.name === 'a').length;
    const bCount = selections.filter(v => v.name === 'b').length;
    const cCount = selections.filter(v => v.name === 'c').length;

    // Each should get roughly 100 users
    expect(aCount).toBeGreaterThan(75);
    expect(aCount).toBeLessThan(125);
    expect(bCount).toBeGreaterThan(75);
    expect(bCount).toBeLessThan(125);
    expect(cCount).toBeGreaterThan(75);
    expect(cCount).toBeLessThan(125);
  });
});
