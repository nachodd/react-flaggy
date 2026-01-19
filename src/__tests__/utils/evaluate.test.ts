import { describe, it, expect, beforeEach } from 'vitest';
import {
  evaluateFlag,
  evaluateFlagWithVariant,
  getEnabledFlags,
} from '../../utils/evaluate';
import { NormalizedFlags, EvaluationContext } from '../../types';

describe('evaluateFlag', () => {
  let flags: NormalizedFlags;

  beforeEach(() => {
    flags = new Map([
      ['simple', { enabled: true }],
      ['disabled', { enabled: false }],
    ]);
  });

  it('should return true for enabled flag', () => {
    const context: EvaluationContext = {};
    const result = evaluateFlag('simple', flags, context);
    expect(result).toBe(true);
  });

  it('should return false for disabled flag', () => {
    const context: EvaluationContext = {};
    const result = evaluateFlag('disabled', flags, context);
    expect(result).toBe(false);
  });

  it('should return false for non-existent flag', () => {
    const context: EvaluationContext = {};
    const result = evaluateFlag('nonexistent', flags, context);
    expect(result).toBe(false);
  });

  it('should respect overrides from context', () => {
    const context: EvaluationContext = {
      overrides: {
        disabled: true,
        simple: false,
      },
    };

    expect(evaluateFlag('disabled', flags, context)).toBe(true);
    expect(evaluateFlag('simple', flags, context)).toBe(false);
  });

  it('should handle rollout with percentage', () => {
    const flagsWithRollout = new Map([
      [
        'rolloutFeature',
        {
          enabled: true,
          rollout: { percentage: 50 },
        },
      ],
    ]);

    const context: EvaluationContext = {
      user: { id: 'user-123' },
    };

    // Result should be deterministic for same user
    const result1 = evaluateFlag('rolloutFeature', flagsWithRollout, context);
    const result2 = evaluateFlag('rolloutFeature', flagsWithRollout, context);

    expect(result1).toBe(result2);
    expect(typeof result1).toBe('boolean');
  });

  it('should handle rollout with specific userIds', () => {
    const flagsWithRollout = new Map([
      [
        'vipFeature',
        {
          enabled: true,
          rollout: {
            userIds: ['vip-1', 'vip-2'],
          },
        },
      ],
    ]);

    const vipContext: EvaluationContext = {
      user: { id: 'vip-1' },
    };

    const regularContext: EvaluationContext = {
      user: { id: 'regular-user' },
    };

    expect(evaluateFlag('vipFeature', flagsWithRollout, vipContext)).toBe(true);
    expect(evaluateFlag('vipFeature', flagsWithRollout, regularContext)).toBe(false);
  });

  it('should handle rollout with email domains', () => {
    const flagsWithRollout = new Map([
      [
        'internalFeature',
        {
          enabled: true,
          rollout: {
            emailDomains: ['@company.com'],
          },
        },
      ],
    ]);

    const internalContext: EvaluationContext = {
      user: { id: 'user-1', email: 'john@company.com' },
    };

    const externalContext: EvaluationContext = {
      user: { id: 'user-2', email: 'jane@external.com' },
    };

    expect(evaluateFlag('internalFeature', flagsWithRollout, internalContext)).toBe(true);
    expect(evaluateFlag('internalFeature', flagsWithRollout, externalContext)).toBe(false);
  });

  it('should handle rollout with attribute matching', () => {
    const flagsWithRollout = new Map([
      [
        'premiumFeature',
        {
          enabled: true,
          rollout: {
            attributes: {
              plan: 'premium',
            },
          },
        },
      ],
    ]);

    const premiumContext: EvaluationContext = {
      user: {
        id: 'user-1',
        attributes: { plan: 'premium' },
      },
    };

    const freeContext: EvaluationContext = {
      user: {
        id: 'user-2',
        attributes: { plan: 'free' },
      },
    };

    expect(evaluateFlag('premiumFeature', flagsWithRollout, premiumContext)).toBe(true);
    expect(evaluateFlag('premiumFeature', flagsWithRollout, freeContext)).toBe(false);
  });

  it('should handle flag dependencies (requires)', () => {
    const flagsWithDeps = new Map([
      ['baseFeature', { enabled: true }],
      ['advancedFeature', { enabled: true, requires: ['baseFeature'] }],
      ['disabledBase', { enabled: false }],
      ['dependentFeature', { enabled: true, requires: ['disabledBase'] }],
    ]);

    const context: EvaluationContext = {};

    expect(evaluateFlag('advancedFeature', flagsWithDeps, context)).toBe(true);
    expect(evaluateFlag('dependentFeature', flagsWithDeps, context)).toBe(false);
  });

  it('should handle flag conflicts', () => {
    const flagsWithConflicts = new Map([
      ['newFeature', { enabled: true }],
      ['legacyMode', { enabled: true, conflicts: ['newFeature'] }],
      ['disabledFeature', { enabled: false }],
      ['compatibleFeature', { enabled: true, conflicts: ['disabledFeature'] }],
    ]);

    const context: EvaluationContext = {};

    expect(evaluateFlag('legacyMode', flagsWithConflicts, context)).toBe(false);
    expect(evaluateFlag('compatibleFeature', flagsWithConflicts, context)).toBe(true);
  });

  it('should handle complex dependency chains', () => {
    const flagsWithChain = new Map([
      ['level1', { enabled: true }],
      ['level2', { enabled: true, requires: ['level1'] }],
      ['level3', { enabled: true, requires: ['level2'] }],
    ]);

    const context: EvaluationContext = {};

    expect(evaluateFlag('level3', flagsWithChain, context)).toBe(true);

    // Disable level1 and check cascade
    flagsWithChain.set('level1', { enabled: false });
    expect(evaluateFlag('level3', flagsWithChain, context)).toBe(false);
  });
});

describe('evaluateFlagWithVariant', () => {
  it('should return disabled result for disabled flag', () => {
    const flags = new Map([['feature', { enabled: false }]]);
    const context: EvaluationContext = {};

    const result = evaluateFlagWithVariant('feature', flags, context);

    expect(result).toEqual({
      enabled: false,
      variant: null,
      value: undefined,
    });
  });

  it('should return enabled without variant if no variants defined', () => {
    const flags = new Map([['feature', { enabled: true, value: 'test' }]]);
    const context: EvaluationContext = {};

    const result = evaluateFlagWithVariant('feature', flags, context);

    expect(result).toEqual({
      enabled: true,
      variant: null,
      value: 'test',
    });
  });

  it('should select a variant deterministically', () => {
    const flags = new Map([
      [
        'experiment',
        {
          enabled: true,
          variants: [
            { name: 'control', weight: 50 },
            { name: 'variant-a', weight: 50 },
          ],
        },
      ],
    ]);

    const context: EvaluationContext = {
      user: { id: 'user-123' },
    };

    const result1 = evaluateFlagWithVariant('experiment', flags, context);
    const result2 = evaluateFlagWithVariant('experiment', flags, context);

    expect(result1).toEqual(result2);
    expect(result1.enabled).toBe(true);
    expect(['control', 'variant-a']).toContain(result1.variant);
  });

  it('should use variant value if specified', () => {
    const flags = new Map([
      [
        'experiment',
        {
          enabled: true,
          variants: [
            { name: 'control', weight: 50, value: { color: 'blue' } },
            { name: 'variant-a', weight: 50, value: { color: 'green' } },
          ],
        },
      ],
    ]);

    const context: EvaluationContext = {
      user: { id: 'user-123' },
    };

    const result = evaluateFlagWithVariant('experiment', flags, context);

    expect(result.enabled).toBe(true);
    expect(result.value).toBeDefined();
    expect(result.value).toHaveProperty('color');
  });

  it('should fall back to flag value if variant has no value', () => {
    const flags = new Map([
      [
        'experiment',
        {
          enabled: true,
          value: 'default',
          variants: [
            { name: 'control', weight: 100 }, // No value
          ],
        },
      ],
    ]);

    const context: EvaluationContext = {
      user: { id: 'user-123' },
    };

    const result = evaluateFlagWithVariant('experiment', flags, context);

    expect(result.value).toBe('default');
  });

  it('should handle anonymous users', () => {
    const flags = new Map([
      [
        'experiment',
        {
          enabled: true,
          variants: [
            { name: 'control', weight: 50 },
            { name: 'test', weight: 50 },
          ],
        },
      ],
    ]);

    const context: EvaluationContext = {}; // No user

    const result = evaluateFlagWithVariant('experiment', flags, context);

    expect(result.enabled).toBe(true);
    expect(result.variant).toBeDefined();
  });
});

describe('getEnabledFlags', () => {
  it('should return all enabled flags', () => {
    const flags = new Map([
      ['feature1', { enabled: true }],
      ['feature2', { enabled: false }],
      ['feature3', { enabled: true }],
    ]);

    const context: EvaluationContext = {};
    const result = getEnabledFlags(flags, context);

    expect(result).toEqual({
      feature1: true,
      feature2: false,
      feature3: true,
    });
  });

  it('should apply overrides', () => {
    const flags = new Map([
      ['feature1', { enabled: true }],
      ['feature2', { enabled: false }],
    ]);

    const context: EvaluationContext = {
      overrides: {
        feature1: false,
        feature2: true,
      },
    };

    const result = getEnabledFlags(flags, context);

    expect(result).toEqual({
      feature1: false,
      feature2: true,
    });
  });

  it('should handle empty flags', () => {
    const flags = new Map();
    const context: EvaluationContext = {};

    const result = getEnabledFlags(flags, context);

    expect(result).toEqual({});
  });

  it('should evaluate dependencies correctly', () => {
    const flags = new Map([
      ['base', { enabled: true }],
      ['dependent', { enabled: true, requires: ['base'] }],
      ['conflict', { enabled: true, conflicts: ['base'] }],
    ]);

    const context: EvaluationContext = {};
    const result = getEnabledFlags(flags, context);

    expect(result.base).toBe(true);
    expect(result.dependent).toBe(true);
    expect(result.conflict).toBe(false);
  });
});
