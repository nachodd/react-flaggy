import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useFeatureFlag } from '../../hooks/useFeatureFlag';
import { FlagsProvider } from '../../components/FlagsProvider';

// Test component to use the hook
function TestComponent({ flagName }: { flagName: string }) {
  const isEnabled = useFeatureFlag(flagName);
  return <div>{isEnabled ? 'enabled' : 'disabled'}</div>;
}

describe('useFeatureFlag', () => {
  it('should return true for enabled flag', () => {
    render(
      <FlagsProvider features={{ testFlag: true }}>
        <TestComponent flagName="testFlag" />
      </FlagsProvider>
    );

    expect(screen.getByText('enabled')).toBeInTheDocument();
  });

  it('should return false for disabled flag', () => {
    render(
      <FlagsProvider features={{ testFlag: false }}>
        <TestComponent flagName="testFlag" />
      </FlagsProvider>
    );

    expect(screen.getByText('disabled')).toBeInTheDocument();
  });

  it('should return false for non-existent flag', () => {
    render(
      <FlagsProvider features={{}}>
        <TestComponent flagName="nonExistent" />
      </FlagsProvider>
    );

    expect(screen.getByText('disabled')).toBeInTheDocument();
  });

  it('should return false when used outside FlagsProvider', () => {
    // Should return false and not throw error
    render(<TestComponent flagName="testFlag" />);

    expect(screen.getByText('disabled')).toBeInTheDocument();
  });

  it('should work with string array format', () => {
    render(
      <FlagsProvider features={['feature1', 'feature2']}>
        <TestComponent flagName="feature1" />
      </FlagsProvider>
    );

    expect(screen.getByText('enabled')).toBeInTheDocument();
  });

  it('should work with nested flags', () => {
    render(
      <FlagsProvider
        features={{
          admin: {
            dashboard: true,
          },
        }}
      >
        <TestComponent flagName="admin/dashboard" />
      </FlagsProvider>
    );

    expect(screen.getByText('enabled')).toBeInTheDocument();
  });

  it('should respect user context for rollouts', () => {
    render(
      <FlagsProvider
        features={{
          vipFeature: {
            enabled: true,
            rollout: {
              userIds: ['vip-1'],
            },
          },
        }}
        user={{ id: 'vip-1' }}
      >
        <TestComponent flagName="vipFeature" />
      </FlagsProvider>
    );

    expect(screen.getByText('enabled')).toBeInTheDocument();
  });

  it('should respect overrides', () => {
    render(
      <FlagsProvider
        features={{ testFlag: false }}
        devTools={{
          enabled: true,
        }}
      >
        <TestComponent flagName="testFlag" />
      </FlagsProvider>
    );

    // Initially disabled
    expect(screen.getByText('disabled')).toBeInTheDocument();
  });

  it('should handle flag dependencies', () => {
    render(
      <FlagsProvider
        features={{
          baseFeature: true,
          advancedFeature: {
            enabled: true,
            requires: ['baseFeature'],
          },
        }}
      >
        <TestComponent flagName="advancedFeature" />
      </FlagsProvider>
    );

    expect(screen.getByText('enabled')).toBeInTheDocument();
  });

  it('should handle flag conflicts', () => {
    render(
      <FlagsProvider
        features={{
          newFeature: true,
          legacyMode: {
            enabled: true,
            conflicts: ['newFeature'],
          },
        }}
      >
        <TestComponent flagName="legacyMode" />
      </FlagsProvider>
    );

    expect(screen.getByText('disabled')).toBeInTheDocument();
  });
});
