import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  parseUrlOverrides,
  loadStorageOverrides,
  saveStorageOverrides,
  loadOverrides,
  updateUrlOverrides,
} from '../../utils/overrides';

describe('parseUrlOverrides', () => {
  beforeEach(() => {
    // Mock window.location
    delete (global as any).window;
    (global as any).window = {};
  });

  it('should parse simple override from URL', () => {
    window.location = new URL('http://localhost?ff_override=feature1:true') as any;

    const overrides = parseUrlOverrides();

    expect(overrides).toEqual({ feature1: true });
  });

  it('should parse multiple overrides', () => {
    window.location = new URL(
      'http://localhost?ff_override=feature1:true,feature2:false,feature3:true'
    ) as any;

    const overrides = parseUrlOverrides();

    expect(overrides).toEqual({
      feature1: true,
      feature2: false,
      feature3: true,
    });
  });

  it('should handle spaces in parameter', () => {
    window.location = new URL(
      'http://localhost?ff_override= feature1 : true , feature2 : false '
    ) as any;

    const overrides = parseUrlOverrides();

    expect(overrides).toEqual({
      feature1: true,
      feature2: false,
    });
  });

  it('should return empty object when no overrides', () => {
    window.location = new URL('http://localhost') as any;

    const overrides = parseUrlOverrides();

    expect(overrides).toEqual({});
  });

  it('should ignore invalid format', () => {
    window.location = new URL('http://localhost?ff_override=invalid') as any;

    const overrides = parseUrlOverrides();

    expect(overrides).toEqual({});
  });

  it('should handle malformed values', () => {
    window.location = new URL(
      'http://localhost?ff_override=feature1:true,invalid,feature2:false'
    ) as any;

    const overrides = parseUrlOverrides();

    expect(overrides).toEqual({
      feature1: true,
      feature2: false,
    });
  });
});

describe('loadStorageOverrides', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should load overrides from localStorage', () => {
    localStorage.setItem(
      'feature_flag_overrides',
      JSON.stringify({ feature1: true, feature2: false })
    );

    const overrides = loadStorageOverrides();

    expect(overrides).toEqual({
      feature1: true,
      feature2: false,
    });
  });

  it('should return empty object when no overrides stored', () => {
    const overrides = loadStorageOverrides();

    expect(overrides).toEqual({});
  });

  it('should use custom storage key', () => {
    localStorage.setItem('custom_key', JSON.stringify({ feature: true }));

    const overrides = loadStorageOverrides('custom_key');

    expect(overrides).toEqual({ feature: true });
  });

  it('should handle invalid JSON', () => {
    localStorage.setItem('feature_flag_overrides', 'invalid json');

    const overrides = loadStorageOverrides();

    expect(overrides).toEqual({});
  });

  it('should filter out non-boolean values', () => {
    localStorage.setItem(
      'feature_flag_overrides',
      JSON.stringify({
        feature1: true,
        feature2: 'invalid',
        feature3: 123,
        feature4: false,
      })
    );

    const overrides = loadStorageOverrides();

    expect(overrides).toEqual({
      feature1: true,
      feature4: false,
    });
  });

  it('should handle null or non-object values', () => {
    localStorage.setItem('feature_flag_overrides', 'null');

    const overrides = loadStorageOverrides();

    expect(overrides).toEqual({});
  });
});

describe('saveStorageOverrides', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should save overrides to localStorage', () => {
    const overrides = { feature1: true, feature2: false };

    saveStorageOverrides(overrides);

    const stored = localStorage.getItem('feature_flag_overrides');
    expect(JSON.parse(stored!)).toEqual(overrides);
  });

  it('should use custom storage key', () => {
    const overrides = { feature: true };

    saveStorageOverrides(overrides, 'custom_key');

    const stored = localStorage.getItem('custom_key');
    expect(JSON.parse(stored!)).toEqual(overrides);
  });

  it('should remove item when overrides are empty', () => {
    localStorage.setItem('feature_flag_overrides', JSON.stringify({ feature: true }));

    saveStorageOverrides({});

    expect(localStorage.getItem('feature_flag_overrides')).toBeNull();
  });

  it('should handle storage errors gracefully', () => {
    // Mock localStorage to throw error
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    setItemSpy.mockImplementation(() => {
      throw new Error('Storage full');
    });

    expect(() => saveStorageOverrides({ feature: true })).not.toThrow();

    setItemSpy.mockRestore();
  });
});

describe('loadOverrides', () => {
  beforeEach(() => {
    localStorage.clear();
    delete (global as any).window;
    (global as any).window = {};
    window.location = new URL('http://localhost') as any;
  });

  it('should return empty object when DevTools not enabled', () => {
    const overrides = loadOverrides({ enabled: false });

    expect(overrides).toEqual({});
  });

  it('should return empty object when config is undefined', () => {
    const overrides = loadOverrides();

    expect(overrides).toEqual({});
  });

  it('should load from localStorage when enabled', () => {
    localStorage.setItem(
      'feature_flag_overrides',
      JSON.stringify({ feature1: true })
    );

    const overrides = loadOverrides({
      enabled: true,
      allowLocalStorageOverrides: true,
    });

    expect(overrides).toEqual({ feature1: true });
  });

  it('should load from URL when enabled', () => {
    window.location = new URL('http://localhost?ff_override=feature1:true') as any;

    const overrides = loadOverrides({
      enabled: true,
      allowUrlOverrides: true,
    });

    expect(overrides).toEqual({ feature1: true });
  });

  it('should merge localStorage and URL overrides with URL taking precedence', () => {
    localStorage.setItem(
      'feature_flag_overrides',
      JSON.stringify({ feature1: true, feature2: false })
    );
    window.location = new URL(
      'http://localhost?ff_override=feature1:false,feature3:true'
    ) as any;

    const overrides = loadOverrides({
      enabled: true,
      allowLocalStorageOverrides: true,
      allowUrlOverrides: true,
    });

    expect(overrides).toEqual({
      feature1: false, // URL overrides localStorage
      feature2: false, // From localStorage
      feature3: true,  // From URL
    });
  });

  it('should use custom storage key', () => {
    localStorage.setItem('custom_key', JSON.stringify({ feature: true }));

    const overrides = loadOverrides({
      enabled: true,
      allowLocalStorageOverrides: true,
      storageKey: 'custom_key',
    });

    expect(overrides).toEqual({ feature: true });
  });
});

describe('updateUrlOverrides', () => {
  beforeEach(() => {
    delete (global as any).window;
    delete (global as any).history;
    (global as any).window = {};
    (global as any).history = {
      replaceState: vi.fn(),
    };
    window.location = new URL('http://localhost') as any;
  });

  it('should add override to URL', () => {
    updateUrlOverrides({ feature1: true });

    expect(history.replaceState).toHaveBeenCalled();
    const url = (history.replaceState as any).mock.calls[0][2];
    // URL encodes the : and = characters
    expect(url).toContain('ff_override=feature1%3Atrue');
  });

  it('should add multiple overrides to URL', () => {
    updateUrlOverrides({ feature1: true, feature2: false });

    const url = (history.replaceState as any).mock.calls[0][2];
    expect(url).toContain('ff_override=');
    expect(url).toContain('feature1%3Atrue');
    expect(url).toContain('feature2%3Afalse');
  });

  it('should remove override parameter when empty', () => {
    window.location = new URL('http://localhost?ff_override=feature1:true') as any;

    updateUrlOverrides({});

    const url = (history.replaceState as any).mock.calls[0][2];
    expect(url).not.toContain('ff_override');
  });

  it('should preserve other query parameters', () => {
    window.location = new URL('http://localhost?other=value') as any;

    updateUrlOverrides({ feature1: true });

    const url = (history.replaceState as any).mock.calls[0][2];
    expect(url).toContain('other=value');
    expect(url).toContain('ff_override=feature1%3Atrue');
  });

  it('should handle errors gracefully', () => {
    // Mock history.replaceState to throw error
    (history.replaceState as any).mockImplementation(() => {
      throw new Error('History error');
    });

    expect(() => updateUrlOverrides({ feature: true })).not.toThrow();
  });
});
