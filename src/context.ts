import { createContext } from 'react';
import { FlagsContextValue } from './types';

/**
 * React context for feature flags
 * Provides access to flags, loading state, and control functions
 */
export const FlagsContext = createContext<FlagsContextValue | null>(null);

// Display name for React DevTools
FlagsContext.displayName = 'FeatureFlags';
