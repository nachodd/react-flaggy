import React from 'react';
import { FlagsProps } from '../types';
import { useFeatureFlags } from '../hooks/useFeatureFlags';

/**
 * Flags component for conditional rendering based on multiple flags
 *
 * Provides a declarative way to conditionally render content based on
 * one or more feature flags, with support for exact matching and render props.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Flags authorizedFlags={['adminOnly']}>
 *   <AdminPanel />
 * </Flags>
 *
 * // With renderOn/renderOff
 * <Flags
 *   authorizedFlags={['feature1', 'feature2']}
 *   exactFlags={true}
 *   renderOn={(matchingFlags) => <NewFeature flags={matchingFlags} />}
 *   renderOff={() => <Fallback />}
 * />
 * ```
 */
export function Flags({
  authorizedFlags,
  exactFlags = false,
  renderOn,
  renderOff,
  children,
}: FlagsProps) {
  const allFlags = useFeatureFlags();

  // Find matching flags
  const matchingFlags = authorizedFlags.filter((flagName) => allFlags[flagName]);

  // Determine if we should render
  const shouldRender = exactFlags
    ? matchingFlags.length === authorizedFlags.length
    : matchingFlags.length > 0;

  // Resolve what to render
  if (shouldRender) {
    if (children) {
      return <>{children}</>;
    }
    if (renderOn) {
      return <>{renderOn(matchingFlags)}</>;
    }
    return null;
  } else {
    if (renderOff) {
      return <>{renderOff(matchingFlags)}</>;
    }
    return null;
  }
}
