import { describe, it, expect } from 'vitest';
import { normalizeFlags, denormalizeFlags, mergeFlags } from '../../utils/normalize';

describe('normalizeFlags', () => {
  it('should normalize array of Flag objects', () => {
    const input = [
      { name: 'feature1', isActive: true },
      { name: 'feature2', isActive: false },
    ];

    const result = normalizeFlags(input);

    expect(result.get('feature1')).toEqual({ enabled: true });
    expect(result.get('feature2')).toEqual({ enabled: false });
  });

  it('should normalize array of strings (all enabled)', () => {
    const input = ['feature1', 'feature2'];

    const result = normalizeFlags(input);

    expect(result.get('feature1')).toEqual({ enabled: true });
    expect(result.get('feature2')).toEqual({ enabled: true });
  });

  it('should normalize simple object', () => {
    const input = {
      feature1: true,
      feature2: false,
    };

    const result = normalizeFlags(input);

    expect(result.get('feature1')).toEqual({ enabled: true });
    expect(result.get('feature2')).toEqual({ enabled: false });
  });

  it('should normalize nested object with slash notation', () => {
    const input = {
      admin: {
        dashboard: true,
        settings: false,
      },
    };

    const result = normalizeFlags(input);

    expect(result.get('admin/dashboard')).toEqual({ enabled: true });
    expect(result.get('admin/settings')).toEqual({ enabled: false });
  });

  it('should handle advanced flag config', () => {
    const input = {
      feature: {
        enabled: true,
        rollout: { percentage: 50 },
        value: 'test',
      },
    };

    const result = normalizeFlags(input);

    expect(result.get('feature')).toEqual({
      enabled: true,
      rollout: { percentage: 50 },
      value: 'test',
    });
  });

  it('should handle empty input', () => {
    const result = normalizeFlags(undefined);
    expect(result.size).toBe(0);
  });
});

describe('denormalizeFlags', () => {
  it('should convert normalized flags back to simple object', () => {
    const normalized = new Map([
      ['feature1', { enabled: true }],
      ['feature2', { enabled: false }],
    ]);

    const result = denormalizeFlags(normalized);

    expect(result).toEqual({
      feature1: true,
      feature2: false,
    });
  });

  it('should handle nested flag names', () => {
    const normalized = new Map([
      ['admin/dashboard', { enabled: true }],
      ['user/profile', { enabled: false }],
    ]);

    const result = denormalizeFlags(normalized);

    expect(result).toEqual({
      'admin/dashboard': true,
      'user/profile': false,
    });
  });
});

describe('mergeFlags', () => {
  it('should merge multiple flag sets with later overriding earlier', () => {
    const flags1 = new Map([
      ['feature1', { enabled: true }],
      ['feature2', { enabled: false }],
    ]);

    const flags2 = new Map([
      ['feature2', { enabled: true }],
      ['feature3', { enabled: true }],
    ]);

    const result = mergeFlags(flags1, flags2);

    expect(result.get('feature1')).toEqual({ enabled: true });
    expect(result.get('feature2')).toEqual({ enabled: true }); // Overridden
    expect(result.get('feature3')).toEqual({ enabled: true });
  });

  it('should handle empty flag sets', () => {
    const flags1 = new Map();
    const flags2 = new Map([['feature1', { enabled: true }]]);

    const result = mergeFlags(flags1, flags2);

    expect(result.size).toBe(1);
    expect(result.get('feature1')).toEqual({ enabled: true });
  });
});
