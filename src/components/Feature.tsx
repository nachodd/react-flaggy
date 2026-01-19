import React from 'react';
import { FeatureProps } from '../types';
import { useFeatureFlag } from '../hooks/useFeatureFlag';
import { FeatureErrorBoundary } from './FeatureErrorBoundary';

/**
 * Feature component for declarative feature flag usage
 *
 * Renders children when flag is enabled, otherwise renders fallback
 * Includes error boundary for graceful error handling
 *
 * @example
 * ```tsx
 * // Simple usage
 * <Feature name="newFeature">
 *   <NewFeature />
 * </Feature>
 *
 * // With fallback
 * <Feature name="newFeature" fallback={<LegacyFeature />}>
 *   <NewFeature />
 * </Feature>
 *
 * // With render prop
 * <Feature
 *   name="newFeature"
 *   render={(enabled) => enabled ? <NewFeature /> : <LegacyFeature />}
 * />
 *
 * // With error handling
 * <Feature
 *   name="experimentalFeature"
 *   fallback={<StableVersion />}
 *   errorFallback={<div>Feature unavailable</div>}
 *   onError={(error) => logError(error)}
 * >
 *   <ExperimentalFeature />
 * </Feature>
 * ```
 */
export function Feature({
  name,
  children,
  render,
  fallback,
  errorFallback,
  onError,
}: FeatureProps) {
  const enabled = useFeatureFlag(name);

  // Determine what to render
  let content;

  if (!enabled) {
    // Flag is disabled - show fallback
    content = fallback || null;
  } else if (render) {
    // Use render prop
    content = typeof render === 'function' ? render(enabled) : render;
  } else if (children) {
    // Use children
    content = typeof children === 'function' ? children(enabled) : children;
  } else {
    content = null;
  }

  // Wrap in error boundary if enabled
  if (enabled && (errorFallback || onError)) {
    return (
      <FeatureErrorBoundary fallback={errorFallback} onError={onError}>
        {content}
      </FeatureErrorBoundary>
    );
  }

  return <>{content}</>;
}
